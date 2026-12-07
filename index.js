/**
 * Host half of the SSH remote-workspace bundle.
 *
 * Owns saved SSH connections, the authenticated Client RPC channel, one
 * model-facing `ssh_run` tool, and a prompt section that describes the active
 * remote workspace. SSH work always goes through the local OpenSSH client via
 * `ctx.subprocess`; the remote filesystem is never mounted locally.
 */

import { createHash, randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { mkdir, realpath } from 'node:fs/promises'
import { homedir } from 'node:os'
import { isAbsolute, join, posix } from 'node:path'

export const inject = ['tools', 'subprocess', 'connection', 'systemPrompt']

const ROUTE_PATH = '/api/dsh-ssh-remote'
const ENDPOINT = 'dsh-ssh-remote'
// Storage unit names must match UNIT_NAME_RE (/^[a-z][a-z0-9_]*$/): a hyphen
// would make kv.open() reject with `malformed-medium` and the plugin would
// silently fall back to in-memory state.
const STORE_NAME = 'ssh_workspace'
const STORE_VERSION = 2
const COMPATIBLE_STORE_VERSIONS = [1]
const CONNECTIONS_TABLE = 'connections'
const REMOTE_WORKSPACES_TABLE = 'remote_workspaces'
const WORKSPACES_DIR = join(homedir(), '.dsh', 'ssh-workspaces')
// The right-sidebar terminal launches a configured shell; this dispatcher runs
// the recorded remote directory when one is active and a local shell otherwise.
const TERMINAL_DISPATCHER = join(homedir(), '.dsh', 'ssh-terminal.cmd')
const TERMINAL_TARGET = join(homedir(), '.dsh', 'ssh-terminal-target.cmd')
const DEFAULT_TIMEOUT_MS = 120_000
const MAX_TIMEOUT_MS = 600_000
const OUTPUT_MAX_BYTES = 1024 * 1024
const ERROR_MAX_BYTES = 256 * 1024
const CONNECT_TIMEOUT_MS = 30_000

const HOST_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
const USER_PATTERN = /^[A-Za-z0-9_][A-Za-z0-9._-]*$/
const ID_PATTERN = /^[A-Za-z0-9_-]+$/

/** A failure the panel and the tool both report verbatim. */
class SshWorkspaceError extends Error {}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function shellQuote(value) {
  return `'${String(value).replace(/'/g, `'\\''`)}'`
}

/** Build a shell word that keeps `~` and `~/...` eligible for tilde expansion. */
function cdExpression(path) {
  const value = String(path)
  if (value === '~') return '~'
  if (value.startsWith('~/')) return `~${shellQuote(value.slice(1))}`
  return shellQuote(value)
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function sshTarget(profile) {
  return `${profile.user ? `${profile.user}@` : ''}${profile.host}`
}

function sshEnv() {
  const env = {}
  for (const key of [
    'HOME', 'USERPROFILE', 'HOMEDRIVE', 'HOMEPATH',
    'SSH_AUTH_SOCK', 'SSH_AGENT_PID',
    'SystemRoot', 'windir', 'PATH', 'PATHEXT', 'TEMP', 'TMP',
  ]) {
    const value = process.env[key]
    if (value !== undefined) env[key] = value
  }
  return env
}

function normalizePort(value) {
  if (value === undefined || value === null || value === '') return 22
  const port = typeof value === 'number' ? value : Number(String(value).trim())
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new SshWorkspaceError('Port must be an integer between 1 and 65535.')
  }
  return port
}

function normalizeTimeout(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_TIMEOUT_MS
  return Math.min(Math.max(Math.floor(value), 1_000), MAX_TIMEOUT_MS)
}

function publicProfile(profile) {
  return {
    id: profile.id,
    name: profile.name,
    host: profile.host,
    port: profile.port,
    user: profile.user,
    keyPath: profile.keyPath,
    defaultDir: profile.defaultDir,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  }
}

/** Case-fold and trim separators so a workspace path compares with a session cwd. */
function normalizeLocalPath(value) {
  const trimmed = String(value).replace(/[\\/]+$/, '')
  return process.platform === 'win32' ? trimmed.toLowerCase() : trimmed
}

function normalizeRemoteWorkspace(raw) {
  if (!isRecord(raw)) return undefined
  const connectionId = text(raw.connectionId)
  const remotePath = text(raw.remotePath)
  const workspacePath = text(raw.workspacePath)
  if (!ID_PATTERN.test(connectionId) || remotePath.length === 0 || workspacePath.length === 0) return undefined
  return {
    id: text(raw.id) || `rw_${randomUUID().replace(/-/g, '').slice(0, 16)}`,
    connectionId,
    connectionName: text(raw.connectionName),
    target: text(raw.target),
    remotePath,
    workspacePath,
    title: text(raw.title) || posix.basename(remotePath.replace(/\/+$/, '')) || remotePath,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
  }
}

function publicRemoteWorkspace(record) {
  return { ...record }
}

/**
 * Directory-safe name for one remote folder, used as the placeholder workspace
 * name so the workspace title reads like the remote folder.
 */
function remoteFolderName(remotePath) {
  const base = posix.basename(remotePath.replace(/\/+$/, '')) || 'root'
  return base.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'root'
}

function shortHash(value) {
  return createHash('sha1').update(String(value)).digest('hex').slice(0, 6)
}

function normalizeStoredProfile(id, raw) {
  if (!ID_PATTERN.test(id) || !isRecord(raw)) return undefined
  const host = text(raw.host)
  if (!HOST_PATTERN.test(host)) return undefined
  const port = Number(raw.port)
  const user = text(raw.user)
  return {
    id,
    name: text(raw.name) || `${user ? `${user}@` : ''}${host}`,
    host,
    port: Number.isInteger(port) && port > 0 && port < 65_536 ? port : 22,
    user: USER_PATTERN.test(user) ? user : '',
    keyPath: text(raw.keyPath),
    defaultDir: text(raw.defaultDir) || '~',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  }
}

/** Read and validate one connection submitted by the panel or by a test call. */
function readConnectionInput(raw, now = new Date().toISOString()) {
  if (!isRecord(raw)) throw new SshWorkspaceError('A connection is required.')
  const host = text(raw.host)
  if (host.length === 0) throw new SshWorkspaceError('Host is required.')
  if (!HOST_PATTERN.test(host)) {
    throw new SshWorkspaceError('Host may contain only letters, digits, dots, underscores, and hyphens.')
  }
  const user = text(raw.user)
  if (user.length > 0 && !USER_PATTERN.test(user)) {
    throw new SshWorkspaceError('User name contains unsupported characters.')
  }
  const keyPath = text(raw.keyPath)
  if (keyPath.length > 0) {
    if (!isAbsolute(keyPath)) throw new SshWorkspaceError('Private key path must be an absolute local path.')
    if (!existsSync(keyPath)) throw new SshWorkspaceError(`Private key file does not exist: ${keyPath}`)
  }
  const requestedId = text(raw.id)
  if (requestedId.length > 0 && !ID_PATTERN.test(requestedId)) {
    throw new SshWorkspaceError('Invalid connection id.')
  }
  return {
    id: requestedId,
    name: text(raw.name) || `${user ? `${user}@` : ''}${host}`,
    host,
    port: normalizePort(raw.port),
    user,
    keyPath,
    defaultDir: text(raw.defaultDir) || '~',
    createdAt: text(raw.createdAt) || now,
    updatedAt: now,
  }
}

/**
 * Host plugin body.
 * @param {import('@deepseek-ai/cordis').Context} ctx - host plugin context.
 */
export function apply(ctx) {
  /** @type {Map<string, ReturnType<typeof normalizeStoredProfile>>} */
  const profiles = new Map()
  /** Remote workspaces keyed by normalized placeholder path, so a session cwd resolves one lookup. */
  const remoteWorkspaces = new Map()
  const connected = new Set()
  let activeId = null
  let activePath = null
  let persistent = false
  let sshExecutable
  let sshFailure
  let sshPromise
  let storeUnit
  let storePromise
  let closing = false

  ctx.effect(() => () => {
    closing = true
    const unit = storeUnit
    storeUnit = undefined
    if (unit !== undefined) void unit.close()
  }, 'ssh-workspace: storage unit')

  /** Resolve the local OpenSSH client once and keep the failure for the panel. */
  function ensureSsh() {
    if (sshExecutable !== undefined) return Promise.resolve(sshExecutable)
    sshPromise ??= ctx.subprocess.resolveExecutable('ssh').then(
      (executable) => {
        sshExecutable = executable
        return executable
      },
      (error) => {
        sshFailure = `OpenSSH client (ssh) is unavailable on this machine: ${error instanceof Error ? error.message : String(error)}`
        throw new SshWorkspaceError(sshFailure)
      },
    )
    return sshPromise
  }

  async function sshStatus() {
    try {
      const executable = await ensureSsh()
      return { available: true, executable }
    } catch (error) {
      return { available: false, error: sshFailure ?? (error instanceof Error ? error.message : String(error)) }
    }
  }

  /** Open the profile JSON unit lazily so a missing storage backend only loses persistence. */
  function ensureStore() {
    storePromise ??= (async () => {
      const storage = ctx.get('storage')
      if (storage === undefined) return
      try {
        const backend = storage.backend.names().includes('json')
          ? storage.backend.get('json')
          : undefined
        if (backend === undefined || backend.kv === undefined) return
        const unit = await backend.kv.open({
          name: STORE_NAME,
          version: STORE_VERSION,
          compatibleVersions: COMPATIBLE_STORE_VERSIONS,
          tables: [CONNECTIONS_TABLE, REMOTE_WORKSPACES_TABLE],
          hasGlobal: true,
        })
        if (closing) {
          await unit.close()
          return
        }
        storeUnit = unit
        const snapshot = await unit.loadAll()
        for (const [id, value] of Object.entries(snapshot.tables[CONNECTIONS_TABLE] ?? {})) {
          const profile = normalizeStoredProfile(id, value)
          if (profile !== undefined) profiles.set(id, profile)
        }
        for (const value of Object.values(snapshot.tables[REMOTE_WORKSPACES_TABLE] ?? {})) {
          const record = normalizeRemoteWorkspace(value)
          if (record !== undefined) remoteWorkspaces.set(normalizeLocalPath(record.workspacePath), record)
        }
        // A placeholder directory removed outside the plugin must come back,
        // otherwise the Workspace entity cannot be (re)created on that path.
        for (const record of [...remoteWorkspaces.values()]) {
          void ensurePlaceholder(record).catch((error) => {
            ctx.logger.warn(`ssh-workspace: could not restore the placeholder for ${record.remotePath}: ${String(error)}`)
          })
        }
        const global = isRecord(snapshot.global) ? snapshot.global : {}
        if (typeof global.activeId === 'string' && profiles.has(global.activeId)) activeId = global.activeId
        if (typeof global.activePath === 'string' && global.activePath.length > 0) activePath = global.activePath
        if (activeId === null) activePath = null
        persistent = true
        void refreshTerminalTarget()
      } catch (error) {
        ctx.logger.warn(`ssh-workspace: profile storage is unavailable: ${String(error)}`)
        persistent = false
      }
    })()
    return storePromise
  }

  async function persistProfile(profile) {
    if (storeUnit === undefined) return
    try {
      await storeUnit.putRecord(CONNECTIONS_TABLE, profile.id, profile)
    } catch (error) {
      ctx.logger.warn(`ssh-workspace: could not save connection ${profile.id}: ${String(error)}`)
    }
  }

  async function deleteStoredProfile(id) {
    if (storeUnit === undefined) return
    try {
      await storeUnit.deleteRecord(CONNECTIONS_TABLE, id)
    } catch (error) {
      ctx.logger.warn(`ssh-workspace: could not delete connection ${id}: ${String(error)}`)
    }
  }

  async function persistGlobal() {
    if (storeUnit === undefined) return
    try {
      await storeUnit.setGlobal({ activeId, activePath })
    } catch (error) {
      ctx.logger.warn(`ssh-workspace: could not save the active remote directory: ${String(error)}`)
    }
  }

  async function state() {
    const ssh = await sshStatus()
    const profile = activeId === null ? undefined : profiles.get(activeId)
    return {
      connections: [...profiles.values()].map(publicProfile),
      connectedIds: [...connected],
      active: profile === undefined ? null : {
        id: profile.id,
        path: activePath ?? profile.defaultDir,
        target: sshTarget(profile),
        connected: connected.has(profile.id),
      },
      workspaces: [...remoteWorkspaces.values()].map(publicRemoteWorkspace),
      ssh,
      persistent,
    }
  }

  function requireProfile(id) {
    if (!ID_PATTERN.test(id)) throw new SshWorkspaceError('Invalid connection id.')
    const profile = profiles.get(id)
    if (profile === undefined) throw new SshWorkspaceError('Connection not found.')
    return profile
  }

  /** Resolve the connection a tool call names, falling back to the active one. */
  function resolveProfile(query) {
    const value = text(query)
    if (value.length === 0) {
      if (activeId === null) {
        throw new SshWorkspaceError('No SSH remote workspace is connected. Open the "SSH 远程目录" panel in the left sidebar, connect a host, and select a remote directory first.')
      }
      return requireProfile(activeId)
    }
    if (ID_PATTERN.test(value) && profiles.has(value)) return profiles.get(value)
    const matches = [...profiles.values()].filter(profile => profile.name.toLowerCase() === value.toLowerCase())
    if (matches.length === 1) return matches[0]
    if (matches.length > 1) throw new SshWorkspaceError(`More than one connection is named "${value}".`)
    throw new SshWorkspaceError(`Unknown SSH connection "${value}".`)
  }

  function resolveRemotePath(input, profile) {
    const value = text(input)
    const base = activeId === profile.id && typeof activePath === 'string' && activePath.length > 0
      ? activePath
      : profile.defaultDir
    if (value.length === 0) return base
    if (value === '~' || value.startsWith('/') || value.startsWith('~')) return value
    if (base.startsWith('/')) return posix.join(base, value)
    throw new SshWorkspaceError('Use an absolute remote directory, or connect and select one first.')
  }

  function sshArguments(profile) {
    if (sshExecutable === undefined) throw new SshWorkspaceError(sshFailure ?? 'The SSH client is unavailable.')
    const argv = [
      sshExecutable,
      '-o', 'BatchMode=yes',
      '-o', 'ConnectTimeout=10',
      '-o', 'StrictHostKeyChecking=accept-new',
    ]
    if (profile.keyPath.length > 0) {
      argv.push('-o', 'IdentitiesOnly=yes', '-i', profile.keyPath)
    }
    if (profile.port !== 22) argv.push('-p', String(profile.port))
    argv.push(sshTarget(profile), 'sh', '-s')
    return argv
  }

  async function runRemote(profile, script, signal, timeoutMs) {
    await ensureSsh()
    const controller = new AbortController()
    let timedOut = false
    const forward = () => controller.abort(signal.reason)
    if (signal.aborted) controller.abort(signal.reason)
    else signal.addEventListener('abort', forward, { once: true })
    const timer = setTimeout(() => {
      timedOut = true
      controller.abort(new Error('SSH command timed out'))
    }, timeoutMs)
    timer.unref?.()
    let handle
    try {
      handle = ctx.subprocess.spawn({
        argv: sshArguments(profile),
        cwd: homedir(),
        stdio: {
          stdin: { data: script },
          stdout: { maxBytes: OUTPUT_MAX_BYTES },
          stderr: { maxBytes: ERROR_MAX_BYTES },
        },
        graceMs: 5_000,
        signal: controller.signal,
        env: sshEnv(),
      })
    } catch (error) {
      clearTimeout(timer)
      signal.removeEventListener('abort', forward)
      throw new SshWorkspaceError(`Could not start ssh: ${error instanceof Error ? error.message : String(error)}`)
    }
    let outcome
    try {
      outcome = await handle.done
    } catch (error) {
      clearTimeout(timer)
      signal.removeEventListener('abort', forward)
      throw new SshWorkspaceError(`SSH process failed: ${error instanceof Error ? error.message : String(error)}`)
    } finally {
      clearTimeout(timer)
      signal.removeEventListener('abort', forward)
    }
    const read = (reader) => {
      if (reader === undefined) return { text: '', lossy: false }
      try {
        const result = reader.readFrom(0)
        return { text: result.text, lossy: result.lossy }
      } catch {
        return { text: '', lossy: true }
      }
    }
    return {
      exitCode: outcome.exitCode,
      signal: outcome.signal,
      timedOut,
      stdout: read(handle.collected.stdout),
      stderr: read(handle.collected.stderr),
    }
  }

  /** Resolve a terminal launcher that runs the given ssh command line. */
  async function terminalArgv(sshPath, sshArgs) {
    const resolve = async (name) => {
      try {
        return await ctx.subprocess.resolveExecutable(name)
      } catch {
        return undefined
      }
    }
    if (process.platform === 'win32') {
      const wt = await resolve('wt')
      if (wt !== undefined) return [wt, sshPath, ...sshArgs]
      const cmd = await resolve('cmd')
      if (cmd !== undefined) return [cmd, '/c', 'start', '', sshPath, ...sshArgs]
      throw new SshWorkspaceError('No terminal launcher (Windows Terminal or cmd.exe) was found.')
    }
    if (process.platform === 'darwin') return ['/usr/bin/open', '-a', 'Terminal', '--args', sshPath, ...sshArgs]
    for (const name of ['x-terminal-emulator', 'gnome-terminal', 'konsole', 'xterm']) {
      const executable = await resolve(name)
      if (executable !== undefined) return [executable, '-e', sshPath, ...sshArgs]
    }
    throw new SshWorkspaceError('No terminal emulator was found on this machine.')
  }

  /**
   * Open an interactive terminal attached to the remote directory. The session
   * is a real TTY (`-t`), so password prompts and interactive programs work.
   */
  async function openTerminal(id, rawPath) {
    const profile = requireProfile(id)
    const executable = await ensureSsh()
    const remotePath = text(rawPath) || (activeId === profile.id && activePath !== null ? activePath : profile.defaultDir)
    const command = 'cd -- ' + cdExpression(remotePath)
      + ' 2>/dev/null || echo \'[dsh] cannot enter the remote directory\'; exec "${SHELL:-bash}" -l'
    const sshArgs = [
      '-t',
      '-o', 'ConnectTimeout=10',
      '-o', 'StrictHostKeyChecking=accept-new',
      '-o', 'ServerAliveInterval=30',
    ]
    if (profile.keyPath.length > 0) sshArgs.push('-o', 'IdentitiesOnly=yes', '-i', profile.keyPath)
    if (profile.port !== 22) sshArgs.push('-p', String(profile.port))
    sshArgs.push(sshTarget(profile), command)

    const argv = await terminalArgv(executable, sshArgs)
    let handle
    try {
      handle = ctx.subprocess.spawn({
        argv,
        cwd: homedir(),
        stdio: {
          stdin: { data: '' },
          stdout: { maxBytes: 8192 },
          stderr: { maxBytes: 8192 },
        },
        env: sshEnv(),
      })
    } catch (error) {
      throw new SshWorkspaceError(`Could not open a terminal: ${error instanceof Error ? error.message : String(error)}`)
    }
    let outcome
    try {
      outcome = await handle.done
    } catch {
      outcome = { exitCode: null }
    }
    return { launcher: argv[0], path: remotePath, exitCode: outcome.exitCode ?? null }
  }

  /** Quote one argv element for a Windows batch line. */
  function batchWord(value) {
    return `"${String(value).replace(/"/g, '""')}"`
  }

  /**
   * The right-sidebar terminal can only launch a configured shell, so the
   * dispatcher is that shell: it runs the recorded remote directory when one is
   * active and the local PowerShell otherwise.
   */
  function ensureTerminalDispatcher() {
    const content = [
      '@echo off',
      'setlocal',
      'if not exist "%~dp0ssh-terminal-target.cmd" goto local',
      'call "%~dp0ssh-terminal-target.cmd"',
      'exit /b',
      ':local',
      '"%SystemRoot%\\System32\\WindowsPowerShell\\v1.0\\powershell.exe" -NoLogo',
      'exit /b',
      '',
    ].join('\r\n')
    try {
      mkdirSync(join(homedir(), '.dsh'), { recursive: true })
      if (!existsSync(TERMINAL_DISPATCHER)) writeFileSync(TERMINAL_DISPATCHER, content, 'utf8')
    } catch (error) {
      ctx.logger.warn(`ssh-workspace: could not write the terminal dispatcher: ${String(error)}`)
    }
  }

  /** Rewrite the dispatcher's target with the active remote directory (or clear it). */
  async function refreshTerminalTarget() {
    ensureTerminalDispatcher()
    try {
      const profile = activeId === null ? undefined : profiles.get(activeId)
      if (profile === undefined) {
        rmSync(TERMINAL_TARGET, { force: true })
        return
      }
      const executable = await ensureSsh()
      const remotePath = activePath ?? profile.defaultDir
      const args = [
        '-t',
        '-o', 'ConnectTimeout=10',
        '-o', 'StrictHostKeyChecking=accept-new',
        '-o', 'ServerAliveInterval=30',
      ]
      if (profile.keyPath.length > 0) args.push('-o', 'IdentitiesOnly=yes', '-i', profile.keyPath)
      if (profile.port !== 22) args.push('-p', String(profile.port))
      const remote = `cd -- ${cdExpression(remotePath)} 2>/dev/null || echo '[dsh] cannot enter the remote directory'; exec \${SHELL:-bash} -l`
      const line = [
        batchWord(executable),
        ...args.map(batchWord),
        batchWord(sshTarget(profile)),
        batchWord(remote),
      ].join(' ')
      writeFileSync(TERMINAL_TARGET, `@echo off\r\n${line}\r\n`, 'utf8')
    } catch (error) {
      ctx.logger.warn(`ssh-workspace: could not write the terminal target: ${String(error)}`)
    }
  }

  function describeFailure(result) {
    const detail = result.stderr.text.trim() || result.stdout.text.trim()
    if (detail.length > 0) return detail
    if (result.timedOut) return 'The SSH command timed out.'
    return `ssh exited with code ${result.exitCode === null ? 'unknown' : String(result.exitCode)}.`
  }

  const connectScript = (path) => [
    `cd -- ${cdExpression(path)} 2>/dev/null || { printf '%s\\n' '__DSH_SSH_CD_FAILED__' >&2; exit 97; }`,
    'pwd -P 2>/dev/null || pwd',
    '',
  ].join('\n')

  async function verifyConnection(profile, signal) {
    const result = await runRemote(profile, connectScript(profile.defaultDir || '~'), signal, CONNECT_TIMEOUT_MS)
    if (result.timedOut) throw new SshWorkspaceError(`Timed out connecting to ${sshTarget(profile)}.`)
    if (result.exitCode !== 0) throw new SshWorkspaceError(describeFailure(result))
    const resolved = result.stdout.text.split('\n')[0].trim()
    if (resolved.length === 0) throw new SshWorkspaceError('The remote shell did not report a working directory.')
    return resolved
  }

  async function browse(profile, path, signal) {
    const requested = text(path) || profile.defaultDir || '~'
    const script = [
      `cd -- ${cdExpression(requested)} 2>/dev/null || { printf '%s\\n' '__DSH_SSH_CD_FAILED__' >&2; exit 97; }`,
      'pwd -P 2>/dev/null || pwd',
      'ls -1Ap',
      '',
    ].join('\n')
    const result = await runRemote(profile, script, signal, CONNECT_TIMEOUT_MS)
    if (result.timedOut) throw new SshWorkspaceError('Timed out while listing the remote directory.')
    if (result.stdout.text.includes('__DSH_SSH_CD_FAILED__') || result.exitCode === 97) {
      throw new SshWorkspaceError(`Remote directory not found or not readable: ${requested}`)
    }
    const lines = result.stdout.text.split('\n').map(line => line.replace(/\r$/, ''))
    const resolved = (lines[0] ?? '').trim() || requested
    const entries = lines.slice(1)
      .filter(name => name.length > 0)
      .map((name) => {
        const dir = name.endsWith('/')
        return { name: dir ? name.slice(0, -1) : name, dir }
      })
      .filter(entry => entry.name.length > 0)
    if (result.exitCode !== 0 && entries.length === 0) throw new SshWorkspaceError(describeFailure(result))
    return { path: resolved, entries }
  }

  async function saveConnection(raw) {
    const now = new Date().toISOString()
    const input = readConnectionInput(raw, now)
    let profile
    if (input.id.length > 0) {
      const existing = requireProfile(input.id)
      profile = { ...input, createdAt: existing.createdAt, updatedAt: now }
      if (activeId === profile.id
        && (existing.host !== profile.host
          || existing.port !== profile.port
          || existing.user !== profile.user
          || existing.keyPath !== profile.keyPath)) {
        activeId = null
        activePath = null
        await persistGlobal()
      }
    } else {
      profile = { ...input, id: `c_${randomUUID().replace(/-/g, '').slice(0, 16)}`, updatedAt: now }
    }
    profiles.set(profile.id, profile)
    connected.delete(profile.id)
    await persistProfile(profile)
    return profile
  }

  async function connect(id, signal) {
    const profile = requireProfile(id)
    const path = await verifyConnection(profile, signal)
    connected.add(profile.id)
    activeId = profile.id
    activePath = path
    await persistGlobal()
    await refreshTerminalTarget()
    return path
  }

  async function deleteConnection(id) {
    const profile = requireProfile(id)
    profiles.delete(id)
    connected.delete(id)
    if (activeId === id) {
      activeId = null
      activePath = null
    }
    await deleteStoredProfile(id)
    await persistGlobal()
    await refreshTerminalTarget()
    return profile
  }

  async function selectRemotePath(id, path, signal) {
    const profile = requireProfile(id)
    const listing = await browse(profile, path, signal)
    connected.add(profile.id)
    activeId = profile.id
    activePath = listing.path
    await persistGlobal()
    await refreshTerminalTarget()
    return listing.path
  }

  /** Persist one remote-workspace binding, logging instead of failing the UI on a storage fault. */
  async function persistRemoteWorkspace(record) {
    if (storeUnit === undefined) return
    try {
      await storeUnit.putRecord(REMOTE_WORKSPACES_TABLE, record.id, record)
    } catch (error) {
      ctx.logger.warn(`ssh-workspace: could not save remote workspace ${record.id}: ${String(error)}`)
    }
  }

  async function deleteStoredRemoteWorkspace(record) {
    if (storeUnit === undefined) return
    try {
      await storeUnit.deleteRecord(REMOTE_WORKSPACES_TABLE, record.id)
    } catch (error) {
      ctx.logger.warn(`ssh-workspace: could not delete remote workspace ${record.id}: ${String(error)}`)
    }
  }

  function remoteWorkspaceForPath(localPath) {
    const key = normalizeLocalPath(localPath)
    return remoteWorkspaces.get(key)
  }

  /**
   * Make sure a binding's local placeholder directory still exists. It is
   * ordinary user-visible data that can be removed outside the plugin, while
   * the Workspace entity requires the directory at creation time, so recreate
   * it and keep the record's canonical path current.
   */
  async function ensurePlaceholder(record) {
    await mkdir(record.workspacePath, { recursive: true })
    let canonical = record.workspacePath
    try {
      canonical = await realpath(record.workspacePath)
    } catch {
      return record
    }
    if (normalizeLocalPath(canonical) !== normalizeLocalPath(record.workspacePath)) {
      remoteWorkspaces.delete(normalizeLocalPath(record.workspacePath))
      record.workspacePath = canonical
      remoteWorkspaces.set(normalizeLocalPath(canonical), record)
      await persistRemoteWorkspace(record)
    }
    return record
  }

  /**
   * Bind one existing remote directory as a workspace: verify it exists over
   * SSH, materialize the local placeholder the workspace entity requires, and
   * record the binding. Returns the placeholder path the caller adopts.
   */
  async function addRemoteWorkspace(connectionId, rawPath, signal) {
    const profile = requireProfile(connectionId)
    const listing = await browse(profile, rawPath, signal)
    const remotePath = listing.path
    const existing = [...remoteWorkspaces.values()]
      .find(record => record.connectionId === profile.id && record.remotePath === remotePath)
    if (existing !== undefined) {
      await ensurePlaceholder(existing)
      return { record: existing, workspace: await ensureLocalWorkspace(existing) }
    }

    const parent = join(WORKSPACES_DIR, profile.id)
    await mkdir(parent, { recursive: true })
    const folder = remoteFolderName(remotePath)
    let dir = join(parent, folder)
    if (remoteWorkspaces.has(normalizeLocalPath(dir))) dir = join(parent, `${folder}-${shortHash(remotePath)}`)
    await mkdir(dir, { recursive: true })
    const workspacePath = await realpath(dir)
    const record = {
      id: `rw_${randomUUID().replace(/-/g, '').slice(0, 16)}`,
      connectionId: profile.id,
      connectionName: profile.name,
      target: sshTarget(profile),
      remotePath,
      workspacePath,
      title: folder,
      createdAt: new Date().toISOString(),
    }
    remoteWorkspaces.set(normalizeLocalPath(workspacePath), record)
    await persistRemoteWorkspace(record)
    // A workspace the user just created is the directory the sidebar terminal
    // should start in, so make it the active remote directory as well.
    connected.add(profile.id)
    activeId = profile.id
    activePath = remotePath
    await persistGlobal()
    await refreshTerminalTarget()
    return { record, workspace: await ensureLocalWorkspace(record) }
  }

  /**
   * Create (or reuse) the real Workspace over the placeholder directory, with a
   * title that names the remote folder. Returns undefined when this host has no
   * workspace registry, leaving the caller's own creation path in charge.
   */
  async function ensureLocalWorkspace(record) {
    const registry = ctx.get('workspaceRegistry')
    if (registry === undefined || typeof registry.create !== 'function') return undefined
    try {
      const workspace = await registry.create(record.workspacePath, `${record.title} · ${record.connectionName}`)
      return { id: workspace.id, path: workspace.path, title: workspace.title }
    } catch (error) {
      ctx.logger.warn(`ssh-workspace: could not create the workspace for ${record.workspacePath}: ${String(error)}`)
      return undefined
    }
  }

  async function removeRemoteWorkspace(localPath) {
    const key = normalizeLocalPath(localPath)
    const record = remoteWorkspaces.get(key)
    if (record === undefined) return false
    remoteWorkspaces.delete(key)
    await deleteStoredRemoteWorkspace(record)
    return true
  }

  function rpcFailure(code, message, details = {}) {
    return { ok: false, error: { code, message, details } }
  }

  async function dispatch(endpoint, payload, signal) {
    const body = isRecord(payload) ? payload : {}
    await ensureStore()
    switch (endpoint) {
      case 'state':
        return { ok: true, value: await state() }
      case 'save': {
        const profile = await saveConnection(body.connection)
        return { ok: true, value: { state: await state(), id: profile.id } }
      }
      case 'delete': {
        const id = text(body.id)
        await deleteConnection(id)
        return { ok: true, value: await state() }
      }
      case 'connect': {
        const id = text(body.id)
        const path = await connect(id, signal)
        return { ok: true, value: { state: await state(), path } }
      }
      case 'disconnect': {
        const id = text(body.id)
        requireProfile(id)
        connected.delete(id)
        if (activeId === id) {
          activeId = null
          activePath = null
          await persistGlobal()
          await refreshTerminalTarget()
        }
        return { ok: true, value: await state() }
      }
      case 'select': {
        const id = text(body.id)
        const path = await selectRemotePath(id, text(body.path), signal)
        return { ok: true, value: { state: await state(), path } }
      }
      case 'addWorkspace': {
        const result = await addRemoteWorkspace(text(body.id), text(body.path), signal)
        return {
          ok: true,
          value: {
            record: publicRemoteWorkspace(result.record),
            workspace: result.workspace,
            state: await state(),
          },
        }
      }
      case 'removeWorkspace': {
        const removed = await removeRemoteWorkspace(text(body.path))
        return { ok: true, value: { removed, state: await state() } }
      }
      case 'browse': {
        const profile = requireProfile(text(body.id))
        const listing = await browse(profile, text(body.path), signal)
        connected.add(profile.id)
        return { ok: true, value: listing }
      }
      case 'openTerminal': {
        const result = await openTerminal(text(body.id), text(body.path))
        return { ok: true, value: result }
      }
      case 'test': {
        const input = readConnectionInput(body.connection)
        const profile = { ...input, id: 'c_probe', name: input.name || sshTarget(input) }
        const path = await verifyConnection(profile, signal)
        return { ok: true, value: { path, target: sshTarget(profile) } }
      }
      default:
        return rpcFailure('ssh-workspace/unknown-endpoint', `Unknown endpoint ${JSON.stringify(endpoint)}.`)
    }
  }

  ctx.effect(() => {
    const dispose = ctx.connection.fetch.register({
      path: ROUTE_PATH,
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: async (request) => {
        let message
        try {
          message = await request.json()
        } catch {
          return new Response('request body must be JSON', { status: 400 })
        }
        if (!isRecord(message) || message.type !== 'client-request'
          || typeof message.rpcId !== 'string' || typeof message.method !== 'string') {
          return new Response('invalid client-request envelope', { status: 400 })
        }
        if (message.method !== ENDPOINT) {
          return Response.json({
            type: 'server-response',
            rpcId: message.rpcId,
            result: rpcFailure('ssh-workspace/unknown-endpoint', `Unknown endpoint ${JSON.stringify(message.method)}.`),
          })
        }
        const body = isRecord(message.payload) ? message.payload : {}
        const operation = typeof body.operation === 'string' ? body.operation : ''
        let result
        try {
          result = await dispatch(operation, body.payload, request.signal)
        } catch (error) {
          result = rpcFailure('ssh-workspace/failure', error instanceof Error ? error.message : String(error))
        }
        return Response.json({ type: 'server-response', rpcId: message.rpcId, result })
      },
    })
    return () => { void dispose() }
  }, 'ssh-workspace: client bridge')

  ctx.systemPrompt.section({
    name: 'tool:ssh-remote',
    order: ctx.systemPrompt.getSectionOrder('TOOL_PWSH') + 5,
    text: () => {
      const profile = activeId === null ? undefined : profiles.get(activeId)
      const bound = remoteWorkspaces.size > 0
        ? ' A workspace created from an SSH remote directory runs `ssh_run` in that remote directory by default.'
        : ''
      if (profile === undefined) {
        return 'The `ssh_run` tool runs commands on an SSH remote host. No remote workspace is connected right now; the human can connect one through the "SSH 远程目录" panel in the left sidebar or add one as a workspace. Do not claim remote access before it is connected.' + bound
      }
      const path = activePath ?? profile.defaultDir
      return `The \`ssh_run\` tool runs POSIX shell commands on the SSH host ${sshTarget(profile)}, in the remote workspace directory ${path}. Local file tools (read, write, edit, glob, grep) do not see that host; use \`ssh_run\` for remote files and commands.` + bound
    },
  })

  function renderToolResult(value) {
    const lines = [
      `connection: ${value.connection} (${value.host})`,
      `cwd: ${value.cwd}`,
      `exit code: ${value.exitCode === null ? 'none' : String(value.exitCode)}${value.timedOut ? ' (timed out)' : ''}`,
    ]
    if (value.stdout.length > 0) lines.push('', 'stdout:', value.stdout.replace(/\s+$/, ''))
    if (value.stderr.length > 0) lines.push('', 'stderr:', value.stderr.replace(/\s+$/, ''))
    if (value.stdout.length === 0 && value.stderr.length === 0) lines.push('', '(no output)')
    if (value.truncated) lines.push('', '[output truncated]')
    return lines.join('\n')
  }

  /** The calling session's working directory, when the execution carries an agent. */
  async function sessionCwd(exec) {
    if (exec.agent === undefined) return undefined
    const workingDirectory = ctx.get('workingDirectory')
    if (workingDirectory !== undefined) {
      try {
        const cwd = await workingDirectory.ensure(exec.agent, exec.signal)
        if (typeof cwd === 'string' && cwd.length > 0) return cwd
      } catch {
        // Fall through to the session header's recorded cwd.
      }
    }
    const header = exec.agent.session?.header
    return typeof header?.cwd === 'string' && header.cwd.length > 0 ? header.cwd : undefined
  }

  /** Resolve a possibly relative remote path against a bound remote directory. */
  function resolveUnder(base, value) {
    const given = text(value)
    if (given.length === 0) return base
    if (given === '~' || given.startsWith('/') || given.startsWith('~')) return given
    if (base.startsWith('/')) return posix.join(base, given)
    throw new SshWorkspaceError('Use an absolute remote directory.')
  }

  ctx.tools.register({
    name: 'ssh_run',
    description: 'Run a POSIX shell command on the SSH remote workspace and return its exit code, stdout, and stderr. '
      + 'This tool operates on the remote host only: local read/write/edit/glob/grep tools do not see the remote filesystem. '
      + 'It runs in the remote directory bound to this session\'s workspace when one is bound, otherwise in the connection and remote directory selected in the "SSH 远程目录" panel; pass `connection` or `cwd` to override them. '
      + 'Pass `description` before `command`. Prefer absolute remote paths; avoid interactive commands.',
    // `ctx.tools.register` takes the already-compiled JSON Schema: unlike
    // `defineTool`, it does not compile the author-facing per-property
    // `required: true` shorthand, so the object root and its `required` array
    // must be written out here.
    parameters: {
      type: 'object',
      properties: {
        description: {
          type: 'string',
          description: 'Clear, concise description of what this command does in active voice, 5-10 words (shown in the UI).',
        },
        command: {
          type: 'string',
          description: 'POSIX shell command to run on the remote host.',
        },
        cwd: {
          type: 'string',
          description: 'Remote working directory. Defaults to the remote directory bound to this session\'s workspace, then the active remote directory; a relative path resolves against it.',
        },
        connection: {
          type: 'string',
          description: 'Saved connection id or name. Defaults to the active SSH connection.',
        },
        timeoutMs: {
          type: 'number',
          description: 'Timeout in milliseconds. Defaults to 120000; values are clamped to 1000-600000.',
        },
      },
      required: ['description', 'command'],
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        required: ['connection', 'host', 'cwd', 'exitCode', 'timedOut', 'stdout', 'stderr', 'truncated'],
        properties: {
          connection: { type: 'string' },
          host: { type: 'string' },
          cwd: { type: 'string' },
          exitCode: { oneOf: [{ type: 'integer' }, { type: 'null' }] },
          timedOut: { type: 'boolean' },
          stdout: { type: 'string' },
          stderr: { type: 'string' },
          truncated: { type: 'boolean' },
        },
      },
      render: (_args, value) => [{ type: 'text', text: renderToolResult(value) }],
    },
    async execute(args, exec) {
      const input = isRecord(args) ? args : {}
      const command = typeof input.command === 'string' ? input.command : ''
      if (command.trim().length === 0) throw new SshWorkspaceError('command must be a non-empty string')
      if (typeof input.description !== 'string' || input.description.trim().length === 0) {
        throw new SshWorkspaceError('description must be a non-empty string')
      }
      await ensureStore()
      const explicitConnection = text(input.connection)
      // A session whose local workspace is bound to a remote directory runs
      // there by default; an explicit connection or cwd still overrides it.
      const binding = explicitConnection.length === 0
        ? (await sessionCwd(exec).then(cwd => cwd === undefined ? undefined : remoteWorkspaceForPath(cwd)))
        : undefined
      const profile = binding === undefined ? resolveProfile(explicitConnection) : requireProfile(binding.connectionId)
      const cwd = binding === undefined
        ? resolveRemotePath(input.cwd, profile)
        : resolveUnder(binding.remotePath, input.cwd)
      const timeoutMs = normalizeTimeout(input.timeoutMs)
      const script = [
        `cd -- ${cdExpression(cwd)} 2>/dev/null || { printf '%s\\n' '__DSH_SSH_CD_FAILED__' >&2; exit 97; }`,
        command,
        '',
      ].join('\n')
      const result = await runRemote(profile, script, exec.signal, timeoutMs)
      if (exec.signal.aborted) {
        const error = new Error('SSH command aborted')
        error.name = 'AbortError'
        throw error
      }
      if (result.exitCode === 97 && result.stderr.text.includes('__DSH_SSH_CD_FAILED__')) {
        throw new SshWorkspaceError(`Remote directory not found or not readable: ${cwd}`)
      }
      return {
        connection: profile.name,
        host: sshTarget(profile),
        cwd,
        exitCode: result.exitCode,
        timedOut: result.timedOut,
        stdout: result.stdout.text,
        stderr: result.stderr.text,
        truncated: result.stdout.lossy || result.stderr.lossy,
      }
    },
  })

  // The right-sidebar terminal's configured shell is this dispatcher, so it
  // must exist even before any connection is saved.
  ensureTerminalDispatcher()

  // Opening the unit early moves storage diagnostics into activation logs while
  // keeping the panel usable when persistence is unavailable.
  void ensureStore()
}
