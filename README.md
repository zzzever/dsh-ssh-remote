# @zzzever/deepseek-harness-ssh-remote

SSH remote directories for the [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) Web GUI.

Source: https://github.com/zzzever/dsh-ssh-remote · Package: `@zzzever/deepseek-harness-ssh-remote` on GitHub Packages.

## Summary

Adds **SSH 远程目录 / SSH remote directories** to the left sidebar. From that panel a user saves SSH hosts, connects through the local OpenSSH client, browses remote POSIX directories, pins one remote directory as the remote working directory, and lets the agent run commands there through the `ssh_run` tool.

The plugin also adds:

- **Remote workspaces** — 「添加工作区…」offers a local folder or an SSH remote folder. A remote folder becomes a local placeholder workspace bound to the remote directory, and sessions in that workspace run `ssh_run` there by default.
- **Remote terminals** — the right-summary terminal's shell profile is a dispatcher that opens a terminal in the active remote directory (and falls back to a local PowerShell when no remote directory is selected). **Windows only.**
- **Open in terminal** — a button in the SSH panel that launches the system terminal (Windows Terminal, the macOS Terminal, or a Linux emulator) attached to the remote directory.

The remote filesystem is not mounted into the local workspace. Local `read`, `write`, `edit`, `glob`, and `grep` tools never see remote files; `ssh_run` is the only model-facing path to the remote host.

## Requirements

- DeepSeek Harness Desktop or Web with a profile that mounts the standard bundles (storage, terminal controller, workspace registry).
- An OpenSSH client (`ssh`) on the host machine.
- Windows for the right-sidebar remote terminal and the Windows-terminal launcher; the panel, `ssh_run`, remote workspaces, and the macOS/Linux terminal launcher work on other platforms.

## Install

1. Open **Plugins** in the DeepSeek Harness Web GUI.
2. Choose **Add plugin** and enter `deepseek-harness-ssh-remote`.
3. Enable the bundle row and refresh the page.

Or install from the CLI/profile tooling with the same package name. The bundle inserts one Host row (`ssh-remote`) and overrides the `terminal-controller` row's shell profile on Windows; disabling the bundle restores the original terminal behavior.

## Use this package

1. Open the **SSH 远程目录** entry in the left sidebar.
2. Choose **添加连接** and fill in a host (an address or a `~/.ssh/config` alias), optional port, user, and private-key path. Leave the key empty to use `ssh-agent` or the default keys.
3. Choose **保存并连接**. The plugin verifies the connection by asking the remote shell for its working directory.
4. Browse the remote folders in the panel, then choose **设为远程工作目录**, **添加为工作区**, or **在终端打开**.
5. Ask the agent to work in that directory; it calls `ssh_run` with the bound remote directory or the active connection.

Authentication uses the host machine's OpenSSH client in batch mode: keys, `ssh-agent`, and `~/.ssh/config` work, interactive password prompts do not. The plugin never stores a password. Host-key checking uses `StrictHostKeyChecking=accept-new`, so a new host is trusted on first use and a changed host key is refused.

Connections are stored in the profile's JSON storage backend when one is mounted; otherwise they last only for the current process. The panel reports which mode is active.

## Known limitations

- Remote commands run as POSIX shell input (`sh -s`); the remote host must provide `sh`, `ls`, and a POSIX environment.
- Output is capped at 1 MiB for stdout and 256 KiB for stderr per call; longer output is marked as truncated.
- The connection list is shared by every session in the process; the agent tool uses the workspace binding, then the active connection and directory, unless the call names another connection.
- SSH runs locally as the signed-in user. The remote host's own permissions and the SSH server policy decide what the commands may do.
- Remote workspaces are local placeholder directories bound to a remote path; deleting the placeholder is repaired by the plugin on the next start, and local file tools still see only that empty placeholder.

## Model experience

The Host registers one tool, `ssh_run`, and a prompt section describing the active remote workspace or the session's bound remote directory. Without a bound or active connection the section states that no remote workspace is connected and the tool returns a clear error instead of running anything.
