window.__ModuleLoader__.load({
  id: '@zzzever/deepseek-harness-ssh-remote',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'sshWorkspace'
    const PANEL_ID = 'ssh-workspace'
    const ENDPOINT = 'dsh-ssh-remote'

    const zh = {
      'panel': 'SSH 远程目录',
      'title': 'SSH 远程目录',
      'subtitle': '通过本机 ssh 连接远程主机，浏览远程目录，并让助手在该目录执行命令。',
      'add': '添加连接',
      'refresh': '刷新',
      'loading': '正在加载…',
      'connection': '连接',
      'connections': 'SSH 连接',
      'empty.title': '还没有 SSH 连接',
      'empty.body': '添加主机后即可浏览远程目录。主机可以填地址，也可以填 ~/.ssh/config 中的别名；认证使用本机密钥或 ssh-agent，插件不会保存密码。',
      'form.add': '新建 SSH 连接',
      'form.edit': '编辑 SSH 连接',
      'field.name': '名称',
      'field.name.hint': '可选，默认使用 user@host',
      'field.host': '主机',
      'field.host.hint': '地址或 ~/.ssh/config 别名',
      'field.port': '端口',
      'field.user': '用户名',
      'field.user.hint': '可选；留空使用 ssh 配置',
      'field.key': '私钥路径',
      'field.key.hint': '可选；本机绝对路径。留空使用 ssh-agent 或默认密钥',
      'field.dir': '初始远程目录',
      'field.dir.hint': '默认 ~；连接后从该目录开始浏览',
      'action.save': '保存',
      'action.saveConnect': '保存并连接',
      'action.cancel': '取消',
      'action.test': '测试连接',
      'action.testing': '正在测试…',
      'action.connect': '连接',
      'action.connecting': '正在连接…',
      'action.disconnect': '断开',
      'action.browse': '浏览',
      'action.edit': '编辑',
      'action.delete': '删除',
      'action.confirmDelete': '确认删除',
      'action.select': '设为远程工作目录',
      'action.selecting': '正在设置…',
      'action.addWorkspace': '添加为工作区',
      'action.terminal': '在终端打开',
      'notice.terminal': '已在终端中打开：',
      'action.up': '上级目录',
      'action.go': '前往',
      'status.connected': '已连接',
      'status.idle': '未连接',
      'active.badge': '远程工作目录',
      'active.hint': '助手可以通过 ssh_run 在此目录执行命令。',
      'active.none': '尚未选择远程工作目录。在下方浏览目录后点击“设为远程工作目录”。',
      'browse.title': '远程目录',
      'browse.path.placeholder': '/home/user/project 或 ~',
      'browse.loading': '正在读取目录…',
      'browse.empty': '此目录为空',
      'browse.selected': '这是当前的远程工作目录',
      'notice.saved': '连接已保存。',
      'notice.connected': 'SSH 连接成功。',
      'notice.testOk': '连接成功，远程目录：',
      'notice.selected': '已将远程目录设为工作目录。',
      'notice.workspaceAdded': '已添加工作区：',
      'notice.deleted': '连接已删除。',
      'error.title': '操作失败',
      'error.load': '无法读取 SSH 连接状态。',
      'error.noConnection': '当前页面没有连接服务，无法访问主机。',
      'error.hostRequired': '请填写主机。',
      'error.hostInvalid': '主机只能包含字母、数字、点、下划线和连字符。',
      'error.portInvalid': '端口必须是 1 到 65535 之间的整数。',
      'error.userInvalid': '用户名包含不支持的字符。',
      'error.keyAbsolute': '私钥路径必须是本机绝对路径。',
      'persistent.off': '连接配置只保存在当前进程，重启后需要重新添加。',
      'ssh.missing': '未找到 OpenSSH 客户端 (ssh)。',
      'browse.parent': '上级目录',
      'wsflow.title': '添加工作区',
      'wsflow.subtitle': '选择一个本地目录，或者一个 SSH 主机上的远程目录。',
      'wsflow.local': '本地目录',
      'wsflow.ssh': 'SSH 远程目录',
      'wsflow.local.body': '选择一个本机目录作为工作区。',
      'wsflow.chooseLocal': '选择本地目录…',
      'wsflow.ssh.body': '选择一个 SSH 连接和远程目录。插件会创建一个本地占位工作区，并把该工作区绑定到远程目录。',
      'wsflow.noConnections': '还没有 SSH 连接。请先在左侧“SSH 远程目录”面板中添加连接。',
      'wsflow.connection': 'SSH 连接',
      'wsflow.path': '远程目录',
      'wsflow.go': '前往',
      'wsflow.up': '上级目录',
      'wsflow.bind': '添加为工作区',
      'wsflow.binding': '正在创建…',
      'wsflow.note': '该工作区的会话会用 ssh_run 在远程目录中执行命令；本地的 read/write/edit 等工具看不到远程文件。',
      'wsflow.close': '取消',
      'wsflow.loading': '正在读取…',
      'wsflow.empty': '此目录为空',
      'wsflow.noPicker': '当前页面没有可用的目录选择器。',
      'wsflow.open': '打开',
    }

    const en = {
      'panel': 'SSH remote directories',
      'title': 'SSH remote directories',
      'subtitle': 'Connect to a host through the local ssh client, browse remote folders, and let the agent run commands in the selected remote directory.',
      'add': 'Add connection',
      'refresh': 'Refresh',
      'loading': 'Loading…',
      'connection': 'Connection',
      'connections': 'SSH connections',
      'empty.title': 'No SSH connections yet',
      'empty.body': 'Add a host to browse its folders. The host may be an address or an alias from ~/.ssh/config. Authentication uses a local key or ssh-agent; passwords are not stored.',
      'form.add': 'New SSH connection',
      'form.edit': 'Edit SSH connection',
      'field.name': 'Name',
      'field.name.hint': 'Optional; defaults to user@host',
      'field.host': 'Host',
      'field.host.hint': 'Address or ~/.ssh/config alias',
      'field.port': 'Port',
      'field.user': 'User',
      'field.user.hint': 'Optional; leave empty to use the ssh config',
      'field.key': 'Private key path',
      'field.key.hint': 'Optional local absolute path. Leave empty to use ssh-agent or default keys',
      'field.dir': 'Initial remote directory',
      'field.dir.hint': 'Defaults to ~; browsing starts here after connecting',
      'action.save': 'Save',
      'action.saveConnect': 'Save and connect',
      'action.cancel': 'Cancel',
      'action.test': 'Test connection',
      'action.testing': 'Testing…',
      'action.connect': 'Connect',
      'action.connecting': 'Connecting…',
      'action.disconnect': 'Disconnect',
      'action.browse': 'Browse',
      'action.edit': 'Edit',
      'action.delete': 'Delete',
      'action.confirmDelete': 'Confirm delete',
      'action.select': 'Set as remote directory',
      'action.selecting': 'Setting…',
      'action.addWorkspace': 'Add as workspace',
      'action.terminal': 'Open in terminal',
      'notice.terminal': 'Opened a terminal in ',
      'action.up': 'Parent folder',
      'action.go': 'Go',
      'status.connected': 'Connected',
      'status.idle': 'Not connected',
      'active.badge': 'Remote directory',
      'active.hint': 'The agent can run commands here with ssh_run.',
      'active.none': 'No remote directory selected yet. Browse a folder below and choose Set as remote directory.',
      'browse.title': 'Remote folder',
      'browse.path.placeholder': '/home/user/project or ~',
      'browse.loading': 'Reading the remote folder…',
      'browse.empty': 'This folder is empty',
      'browse.selected': 'This is the current remote directory',
      'notice.saved': 'Connection saved.',
      'notice.connected': 'SSH connection succeeded.',
      'notice.testOk': 'Connection succeeded; remote folder: ',
      'notice.selected': 'Remote directory set as the working directory.',
      'notice.workspaceAdded': 'Workspace added: ',
      'notice.deleted': 'Connection deleted.',
      'error.title': 'Action failed',
      'error.load': 'Could not read the SSH connection state.',
      'error.noConnection': 'The connection service is unavailable in this page, so hosts cannot be reached.',
      'error.hostRequired': 'Enter a host.',
      'error.hostInvalid': 'Host may contain only letters, digits, dots, underscores, and hyphens.',
      'error.portInvalid': 'Port must be an integer between 1 and 65535.',
      'error.userInvalid': 'User name contains unsupported characters.',
      'error.keyAbsolute': 'The private key must be an absolute local path.',
      'persistent.off': 'Connection profiles are kept in memory for this process only; they are lost after a restart.',
      'ssh.missing': 'OpenSSH client (ssh) was not found.',
      'browse.parent': 'Parent folder',
      'wsflow.title': 'Add workspace',
      'wsflow.subtitle': 'Choose a local folder, or a remote folder on an SSH host.',
      'wsflow.local': 'Local folder',
      'wsflow.ssh': 'SSH remote folder',
      'wsflow.local.body': 'Choose a folder on this machine as the workspace.',
      'wsflow.chooseLocal': 'Choose local folder…',
      'wsflow.ssh.body': 'Choose an SSH connection and a remote folder. The plugin creates a local placeholder workspace and binds it to the remote folder.',
      'wsflow.noConnections': 'No SSH connections yet. Add one in the "SSH remote directories" panel first.',
      'wsflow.connection': 'SSH connection',
      'wsflow.path': 'Remote folder',
      'wsflow.go': 'Go',
      'wsflow.up': 'Parent folder',
      'wsflow.bind': 'Add as workspace',
      'wsflow.binding': 'Creating…',
      'wsflow.note': 'Sessions in this workspace run commands through ssh_run in the remote folder; local read/write/edit tools do not see remote files.',
      'wsflow.close': 'Cancel',
      'wsflow.loading': 'Loading…',
      'wsflow.empty': 'This folder is empty',
      'wsflow.noPicker': 'This page has no directory picker available.',
      'wsflow.open': 'Open',
    }

    const CSS = [
      '.dsh-sshw-page{height:100%;min-height:100%;overflow-y:auto;box-sizing:border-box;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);padding:calc(var(--dsh-frame-top-clearance,0px) + 20px) 32px 48px;font-size:14px}',
      '.dsh-sshw-inner{max-width:920px;margin:0 auto;display:flex;flex-direction:column;gap:18px}',
      '.dsh-sshw-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}',
      '.dsh-sshw-header h1{margin:0 0 6px;font-size:20px;line-height:1.3;font-weight:600;letter-spacing:-.01em}',
      '.dsh-sshw-sub{margin:0;max-width:640px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.55}',
      '.dsh-sshw-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
      '.dsh-sshw-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:28px;padding:0 10px;border-radius:var(--dsw-radius-sm);border:.5px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:1;cursor:pointer;white-space:nowrap}',
      '.dsh-sshw-btn:hover{border-color:var(--dsw-alias-border-l2)}',
      '.dsh-sshw-btn:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}',
      '.dsh-sshw-btn:disabled{opacity:.4;cursor:default}',
      '.dsh-sshw-btn-primary{background:var(--dsw-alias-button-primary-fill);border-color:transparent;color:var(--dsw-alias-label-primary-foreground)}',
      '.dsh-sshw-btn-primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}',
      '.dsh-sshw-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-border-l1)}',
      '.dsh-sshw-btn-ghost{background:transparent;border-color:transparent}',
      '.dsh-sshw-btn-ghost:hover{background:var(--dsw-alias-interactive-bg-hover)}',
      '.dsh-sshw-form-actions .dsh-sshw-btn{height:32px;padding:0 14px;font-size:13px}',
      '.dsh-sshw-card{border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);padding:16px;display:flex;flex-direction:column;gap:14px}',
      '.dsh-sshw-section{display:flex;flex-direction:column;gap:10px}',
      '.dsh-sshw-section-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px}',
      '.dsh-sshw-section-head h2{margin:0;font-size:13px;font-weight:600;letter-spacing:.01em}',
      '.dsh-sshw-count{color:var(--dsw-alias-label-secondary);font-size:12px}',
      '.dsh-sshw-row{display:flex;align-items:center;gap:12px;padding:12px 14px;border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-1)}',
      '.dsh-sshw-row-active{border-color:var(--dsw-alias-brand-primary)}',
      '.dsh-sshw-dot{width:8px;height:8px;border-radius:50%;flex:none;background:var(--dsw-alias-state-idle-primary)}',
      '.dsh-sshw-dot-on{background:var(--dsw-alias-state-success-primary)}',
      '.dsh-sshw-dot-busy{background:var(--dsw-alias-state-warn-primary)}',
      '.dsh-sshw-ident{min-width:0;flex:1;display:flex;flex-direction:column;gap:3px}',
      '.dsh-sshw-name{font-size:14px;font-weight:500;overflow-wrap:anywhere}',
      '.dsh-sshw-meta{font-size:12px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}',
      '.dsh-sshw-status{font-size:11px;color:var(--dsw-alias-label-secondary)}',
      '.dsh-sshw-row-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end}',
      '.dsh-sshw-badge{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:1.5}',
      '.dsh-sshw-active{border-color:var(--dsw-alias-border-l2)}',
      '.dsh-sshw-active-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
      '.dsh-sshw-active-name{font-size:13px;font-weight:600}',
      '.dsh-sshw-code{display:block;padding:8px 10px;border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-family:var(--dsh-code-font-family,ui-monospace,SFMono-Regular,Consolas,monospace);font-size:12px;line-height:1.5;overflow-wrap:anywhere}',
      '.dsh-sshw-muted{margin:0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.55}',
      '.dsh-sshw-banner{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:10px 12px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-1);font-size:13px;line-height:1.5}',
      '.dsh-sshw-banner-error{border-color:var(--dsw-alias-state-error-primary)}',
      '.dsh-sshw-banner-error .dsh-sshw-banner-text{color:var(--dsw-alias-state-error-primary)}',
      '.dsh-sshw-banner-text{min-width:0;overflow-wrap:anywhere;white-space:pre-wrap}',
      '.dsh-sshw-close{border:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font:inherit;font-size:16px;line-height:1;padding:2px 4px}',
      '.dsh-sshw-form-title{margin:0;font-size:14px;font-weight:600}',
      '.dsh-sshw-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 14px}',
      '.dsh-sshw-span-2{grid-column:1 / -1}',
      '.dsh-sshw-field{display:flex;flex-direction:column;gap:5px;min-width:0}',
      '.dsh-sshw-label{font-size:12px;color:var(--dsw-alias-label-secondary)}',
      '.dsh-sshw-hint{font-size:11px;line-height:1.45;color:var(--dsw-alias-label-secondary);opacity:.85}',
      '.dsh-sshw-input{width:100%;box-sizing:border-box;height:32px;padding:0 10px;border-radius:var(--dsw-radius-sm);border:.5px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1.35}',
      '.dsh-sshw-input:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}',
      '.dsh-sshw-input::placeholder{color:var(--dsw-alias-label-secondary);opacity:.75}',
      '.dsh-sshw-form-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
      '.dsh-sshw-spacer{flex:1}',
      '.dsh-sshw-browse-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}',
      '.dsh-sshw-browse-title{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;min-width:0}',
      '.dsh-sshw-crumbs{display:flex;align-items:center;gap:8px}',
      '.dsh-sshw-crumbs .dsh-sshw-input{flex:1;min-width:0}',
      '.dsh-sshw-list{border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-sm);overflow:hidden}',
      '.dsh-sshw-entry{display:flex;align-items:center;gap:8px;width:100%;padding:8px 12px;border:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1.4;text-align:left;cursor:pointer}',
      '.dsh-sshw-entry:hover{background:var(--dsw-alias-bg-layer-2)}',
      '.dsh-sshw-entry:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}',
      '.dsh-sshw-entry-file{color:var(--dsw-alias-label-secondary);cursor:default}',
      '.dsh-sshw-entry-file:hover{background:transparent}',
      '.dsh-sshw-entry-name{overflow-wrap:anywhere;min-width:0}',
      '.dsh-sshw-empty-row{padding:14px 12px;color:var(--dsw-alias-label-secondary);font-size:13px}',
      '.dsh-sshw-row-note{color:var(--dsw-alias-state-error-primary);font-size:12px;overflow-wrap:anywhere}',
      '.dsh-sshw-browse-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}',
      '.dsh-sshw-modal-backdrop{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.38)}',
      '.dsh-sshw-modal{width:min(600px,100%);max-height:min(680px,90vh);overflow:auto;box-sizing:border-box;display:flex;flex-direction:column;gap:14px;padding:18px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);box-shadow:0 12px 40px rgba(0,0,0,.35)}',
      '.dsh-sshw-tabs{display:flex;gap:6px;padding-bottom:4px;border-bottom:.5px solid var(--dsw-alias-border-l1)}',
      '.dsh-sshw-tab{height:30px;padding:0 12px;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;cursor:pointer}',
      '.dsh-sshw-tab-on{color:var(--dsw-alias-label-primary);border-bottom-color:var(--dsw-alias-brand-primary)}',
      '.dsh-sshw-select{height:32px;padding:0 8px;border-radius:var(--dsw-radius-sm);border:.5px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;max-width:100%}',
      '.dsh-sshw-modal-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px}',
      '@media (max-width:720px){.dsh-sshw-page{padding:calc(var(--dsh-frame-top-clearance,0px) + 16px) 16px 32px}.dsh-sshw-grid{grid-template-columns:1fr}.dsh-sshw-row{align-items:flex-start;flex-wrap:wrap}.dsh-sshw-row-actions{width:100%;justify-content:flex-start}}',
    ].join('')

    function icon(paths, size, extra) {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: size,
        height: size,
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block', flex: 'none', ...(extra || {}) },
      }, paths.map((d, index) => h('path', {
        key: index,
        d,
        stroke: 'currentColor',
        strokeWidth: 1.3,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      })))
    }

    function SshIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 16
      return h('svg', {
        viewBox: '0 0 16 16',
        width: size,
        height: size,
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block' },
      },
      h('path', {
        d: 'M2.4 5.1c0-.6.5-1.1 1.1-1.1h2.2c.3 0 .6.1.8.4l.7.8h5c.6 0 1.1.5 1.1 1.1v5c0 .6-.5 1.1-1.1 1.1H3.5c-.6 0-1.1-.5-1.1-1.1z',
        stroke: 'currentColor',
        strokeWidth: 1.25,
        strokeLinejoin: 'round',
      }),
      h('path', {
        d: 'M5.4 7.7l1.6 1.3-1.6 1.3',
        stroke: 'currentColor',
        strokeWidth: 1.25,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
      h('path', { d: 'M8.3 10.3h2.1', stroke: 'currentColor', strokeWidth: 1.25, strokeLinecap: 'round' }))
    }

    function errorText(error) {
      return error instanceof Error ? error.message : String(error)
    }

    function Button(props) {
      const className = [
        'dsh-sshw-btn',
        props.variant ? `dsh-sshw-btn-${props.variant}` : '',
        props.className || '',
      ].filter(Boolean).join(' ')
      return h('button', {
        type: props.type || 'button',
        className,
        onClick: props.onClick,
        disabled: props.disabled === true,
        title: props.title,
        'aria-label': props.title,
      }, props.children)
    }

    function Field(props) {
      return h('label', { className: `dsh-sshw-field${props.wide ? ' dsh-sshw-span-2' : ''}` },
        h('span', { className: 'dsh-sshw-label' }, props.label),
        props.children,
        props.hint === undefined ? null : h('span', { className: 'dsh-sshw-hint' }, props.hint))
    }

    function Input(props) {
      return h('input', {
        className: 'dsh-sshw-input',
        type: props.type || 'text',
        value: props.value,
        placeholder: props.placeholder,
        inputMode: props.inputMode,
        autoFocus: props.autoFocus === true,
        spellCheck: false,
        onChange: (event) => props.onChange(event.target.value),
      })
    }

    function Banner(props) {
      return h('div', { className: `dsh-sshw-banner${props.error ? ' dsh-sshw-banner-error' : ''}`, role: props.error ? 'alert' : 'status' },
        h('span', { className: 'dsh-sshw-banner-text' }, props.text),
        props.onDismiss === undefined ? null : h('button', {
          type: 'button',
          className: 'dsh-sshw-close',
          'aria-label': props.dismissLabel,
          title: props.dismissLabel,
          onClick: props.onDismiss,
        }, '×'))
    }

    function findName(connections, id) {
      const found = connections.find(connection => connection.id === id)
      return found === undefined ? id : found.name
    }

    function targetOf(connection) {
      return `${connection.user ? `${connection.user}@` : ''}${connection.host}${connection.port === 22 ? '' : `:${connection.port}`}`
    }

    function parentPath(path) {
      const trimmed = path.replace(/\/+$/, '')
      if (trimmed === '' || trimmed === '/') return '/'
      const index = trimmed.lastIndexOf('/')
      if (index <= 0) return '/'
      return trimmed.slice(0, index)
    }

    function isAbsoluteLocalPath(value) {
      return value.startsWith('/') || /^[A-Za-z]:[\\/]/.test(value) || value.startsWith('\\\\')
    }

    function validateForm(form, t) {
      if (form.host.trim().length === 0) return t('error.hostRequired')
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(form.host.trim())) return t('error.hostInvalid')
      const port = Number(form.port.trim())
      if (!Number.isInteger(port) || port < 1 || port > 65535) return t('error.portInvalid')
      const user = form.user.trim()
      if (user.length > 0 && !/^[A-Za-z0-9_][A-Za-z0-9._-]*$/.test(user)) return t('error.userInvalid')
      const key = form.keyPath.trim()
      if (key.length > 0 && !isAbsoluteLocalPath(key)) return t('error.keyAbsolute')
      return ''
    }

    function Panel(props) {
      const call = props.call
      const t = props.t
      const [state, setState] = React.useState(null)
      const [loadError, setLoadError] = React.useState('')
      const [actionError, setActionError] = React.useState('')
      const [notice, setNotice] = React.useState('')
      const [busy, setBusy] = React.useState('')
      const [form, setForm] = React.useState(null)
      const [formError, setFormError] = React.useState('')
      const [testNote, setTestNote] = React.useState('')
      const [confirmDelete, setConfirmDelete] = React.useState('')
      const [browse, setBrowse] = React.useState(null)
      const [browseDraft, setBrowseDraft] = React.useState('')
      const stateRequest = React.useRef(0)
      const browseRequest = React.useRef(0)

      React.useEffect(() => {
        let alive = true
        call('state').then((value) => {
          if (!alive) return
          setState(value)
          setLoadError('')
        }, (error) => {
          if (!alive) return
          setLoadError(`${t('error.load')} ${errorText(error)}`)
        })
        return () => { alive = false }
      }, [])

      React.useEffect(() => {
        if (confirmDelete === '') return undefined
        const timer = setTimeout(() => setConfirmDelete(''), 5000)
        return () => clearTimeout(timer)
      }, [confirmDelete])

      const applyState = (next) => {
        if (next !== undefined && next !== null) setState(next)
      }

      const refresh = async () => {
        const seq = ++stateRequest.current
        setBusy('refresh')
        setActionError('')
        try {
          const value = await call('state')
          if (seq !== stateRequest.current) return
          applyState(value)
          setLoadError('')
        } catch (error) {
          if (seq !== stateRequest.current) return
          setActionError(errorText(error))
        } finally {
          if (seq === stateRequest.current) setBusy('')
        }
      }

      const openAdd = () => {
        setForm({ id: '', name: '', host: '', port: '22', user: '', keyPath: '', defaultDir: '~' })
        setFormError('')
        setTestNote('')
        setConfirmDelete('')
      }

      const openEdit = (connection) => {
        setForm({
          id: connection.id,
          name: connection.name,
          host: connection.host,
          port: String(connection.port),
          user: connection.user,
          keyPath: connection.keyPath,
          defaultDir: connection.defaultDir,
        })
        setFormError('')
        setTestNote('')
        setConfirmDelete('')
      }

      const setField = (key, value) => {
        setForm((current) => (current === null ? current : { ...current, [key]: value }))
        setTestNote('')
      }

      const loadDir = async (id, path) => {
        const seq = ++browseRequest.current
        setBrowse({ id, path, entries: [], loading: true, error: '' })
        setBrowseDraft(path)
        try {
          const listing = await call('browse', { id, path })
          if (seq !== browseRequest.current) return
          setBrowse({ id, path: listing.path, entries: listing.entries, loading: false, error: '' })
          setBrowseDraft(listing.path)
        } catch (error) {
          if (seq !== browseRequest.current) return
          setBrowse({ id, path, entries: [], loading: false, error: errorText(error) })
        }
      }

      const openBrowse = (id, path) => {
        setConfirmDelete('')
        setActionError('')
        const connection = state.connections.find(item => item.id === id)
        const start = path !== undefined && path !== ''
          ? path
          : connection === undefined
            ? '~'
            : state.active !== null && state.active.id === id
              ? state.active.path
              : connection.defaultDir
        void loadDir(id, start)
      }

      const connectConnection = async (id) => {
        setBusy(`connect:${id}`)
        setActionError('')
        setNotice('')
        try {
          const result = await call('connect', { id })
          applyState(result.state)
          setNotice(t('notice.connected'))
          void loadDir(id, result.path)
        } catch (error) {
          setActionError(errorText(error))
        } finally {
          setBusy('')
        }
      }

      const disconnectConnection = async (id) => {
        setBusy(`disconnect:${id}`)
        setActionError('')
        try {
          applyState(await call('disconnect', { id }))
          setNotice('')
        } catch (error) {
          setActionError(errorText(error))
        } finally {
          setBusy('')
        }
      }

      const deleteConnection = async (id) => {
        if (confirmDelete !== id) {
          setConfirmDelete(id)
          return
        }
        setBusy(`delete:${id}`)
        setActionError('')
        try {
          applyState(await call('delete', { id }))
          setConfirmDelete('')
          setNotice(t('notice.deleted'))
          if (browse !== null && browse.id === id) setBrowse(null)
        } catch (error) {
          setActionError(errorText(error))
        } finally {
          setBusy('')
        }
      }

      const selectDirectory = async (id, path) => {
        setBusy(`select:${id}`)
        setActionError('')
        try {
          const result = await call('select', { id, path })
          applyState(result.state)
          setNotice(t('notice.selected'))
        } catch (error) {
          setActionError(errorText(error))
        } finally {
          setBusy('')
        }
      }

      const addWorkspace = async (id, path) => {
        setBusy(`workspace:${id}`)
        setActionError('')
        setNotice('')
        try {
          const result = await call('addWorkspace', { id, path })
          applyState(result.state)
          const title = result.workspace === undefined || result.workspace === null
            ? result.record.title
            : result.workspace.title
          setNotice(`${t('notice.workspaceAdded')}${title}`)
        } catch (error) {
          setActionError(errorText(error))
        } finally {
          setBusy('')
        }
      }

      const openTerminal = async (id, path) => {
        setBusy(`terminal:${id}`)
        setActionError('')
        setNotice('')
        try {
          const result = await call('openTerminal', { id, path })
          setNotice(`${t('notice.terminal')}${result.path}`)
        } catch (error) {
          setActionError(errorText(error))
        } finally {
          setBusy('')
        }
      }

      const testConnection = async () => {
        if (form === null) return
        const problem = validateForm(form, t)
        if (problem !== '') {
          setFormError(problem)
          return
        }
        setBusy('test')
        setFormError('')
        setTestNote('')
        try {
          const result = await call('test', { connection: form })
          setTestNote(`${t('notice.testOk')}${result.path}`)
        } catch (error) {
          setFormError(errorText(error))
        } finally {
          setBusy('')
        }
      }

      const save = async (connectAfter) => {
        if (form === null) return
        const problem = validateForm(form, t)
        if (problem !== '') {
          setFormError(problem)
          return
        }
        setBusy('save')
        setFormError('')
        setNotice('')
        try {
          const result = await call('save', { connection: form })
          applyState(result.state)
          setForm(null)
          setNotice(t('notice.saved'))
          if (connectAfter) await connectConnection(result.id)
        } catch (error) {
          setFormError(errorText(error))
        } finally {
          setBusy('')
        }
      }

      const submitPath = (event) => {
        event.preventDefault()
        if (browse === null) return
        loadDir(browse.id, browseDraft.trim() === '' ? '~' : browseDraft.trim())
      }

      const dismiss = () => {
        setActionError('')
        setNotice('')
      }

      if (loadError !== '') {
        return h('div', { className: 'dsh-sshw-page' },
          h('style', null, CSS),
          h('div', { className: 'dsh-sshw-inner' },
            h('div', { className: 'dsh-sshw-card' },
              h('h1', null, t('title')),
              h(Banner, {
                error: true,
                text: loadError,
                dismissLabel: t('action.cancel'),
                onDismiss: () => setLoadError(''),
              }))))
      }

      const active = state === null ? null : state.active
      const connections = state === null ? [] : state.connections
      const connectedIds = state === null ? [] : state.connectedIds
      const ssh = state === null ? null : state.ssh
      const formBusy = busy === 'save' || busy === 'test'
      const browseEntry = browse === null ? undefined : connections.find(item => item.id === browse.id)
      const sortedEntries = browse === null || browse.loading || browse.error !== ''
        ? []
        : [...browse.entries].sort((left, right) => left.dir === right.dir ? left.name.localeCompare(right.name) : left.dir ? -1 : 1)
      const busyTarget = busy.startsWith('connect:')
        ? busy.slice('connect:'.length)
        : busy.startsWith('disconnect:')
          ? busy.slice('disconnect:'.length)
          : ''

      return h('div', { className: 'dsh-sshw-page' },
        h('style', null, CSS),
        h('div', { className: 'dsh-sshw-inner' },
          h('header', { className: 'dsh-sshw-header' },
            h('div', null,
              h('h1', null, t('title')),
              h('p', { className: 'dsh-sshw-sub' }, t('subtitle'))),
            h('div', { className: 'dsh-sshw-actions' },
              h(Button, {
                variant: 'ghost',
                title: t('refresh'),
                disabled: state === null || busy !== '',
                onClick: refresh,
              }, icon(['M13.2 8a5.2 5.2 0 1 1-1.5-3.6', 'M13.4 2.8v2.6h-2.6'], 14), t('refresh')),
              h(Button, {
                variant: 'primary',
                title: t('add'),
                disabled: state === null || (ssh !== null && ssh.available === false),
                onClick: openAdd,
              }, icon(['M8 3v10', 'M3 8h10'], 14), t('add')))),

          state === null
            ? h('div', { className: 'dsh-sshw-card' }, h('p', { className: 'dsh-sshw-muted' }, t('loading')))
            : null,

          state !== null && state.persistent === false
            ? h(Banner, { text: t('persistent.off'), dismissLabel: t('action.cancel'), onDismiss: dismiss })
            : null,

          ssh !== null && ssh.available === false
            ? h(Banner, {
                error: true,
                text: `${t('ssh.missing')} ${ssh.error || ''}`.trim(),
                dismissLabel: t('action.cancel'),
                onDismiss: dismiss,
              })
            : null,

          actionError !== ''
            ? h(Banner, { error: true, text: actionError, dismissLabel: t('action.cancel'), onDismiss: dismiss })
            : null,

          notice !== ''
            ? h(Banner, { text: notice, dismissLabel: t('action.cancel'), onDismiss: dismiss })
            : null,

          active === null
            ? h('div', { className: 'dsh-sshw-card' },
                h('div', { className: 'dsh-sshw-active-head' },
                  h('span', { className: 'dsh-sshw-badge' }, t('active.badge')),
                  h('span', { className: 'dsh-sshw-active-name' }, t('connection'))),
                h('p', { className: 'dsh-sshw-muted' }, t('active.none')))
            : h('div', { className: 'dsh-sshw-card dsh-sshw-active' },
                h('div', { className: 'dsh-sshw-active-head' },
                  h('span', { className: `dsh-sshw-dot${active.connected ? ' dsh-sshw-dot-on' : ''}`, 'aria-hidden': true }),
                  h('span', { className: 'dsh-sshw-badge' }, t('active.badge')),
                  h('span', { className: 'dsh-sshw-active-name' }, findName(connections, active.id)),
                  h('span', { className: 'dsh-sshw-meta' }, active.target),
                  h('span', { className: 'dsh-sshw-status' }, active.connected ? t('status.connected') : t('status.idle'))),
                h('code', { className: 'dsh-sshw-code' }, active.path),
                h('p', { className: 'dsh-sshw-muted' }, t('active.hint')),
                h('div', { className: 'dsh-sshw-form-actions' },
                  h(Button, {
                    title: t('action.terminal'),
                    disabled: busy !== '',
                    onClick: () => openTerminal(active.id, active.path),
                  }, busy === `terminal:${active.id}` ? t('action.testing') : t('action.terminal')))),

          form === null ? null : h('section', { className: 'dsh-sshw-card' },
            h('h2', { className: 'dsh-sshw-form-title' }, form.id === '' ? t('form.add') : t('form.edit')),
            h('div', { className: 'dsh-sshw-grid' },
              h(Field, { label: t('field.name'), hint: t('field.name.hint') },
                h(Input, { value: form.name, onChange: (value) => setField('name', value) })),
              h(Field, { label: t('field.host'), hint: t('field.host.hint') },
                h(Input, {
                  value: form.host,
                  autoFocus: form.id === '',
                  placeholder: 'example.com 或 myserver',
                  onChange: (value) => setField('host', value),
                })),
              h(Field, { label: t('field.port') },
                h(Input, {
                  value: form.port,
                  inputMode: 'numeric',
                  onChange: (value) => setField('port', value),
                })),
              h(Field, { label: t('field.user'), hint: t('field.user.hint') },
                h(Input, { value: form.user, onChange: (value) => setField('user', value) })),
              h(Field, { label: t('field.key'), hint: t('field.key.hint'), wide: true },
                h(Input, {
                  value: form.keyPath,
                  placeholder: 'C:\\Users\\me\\.ssh\\id_ed25519 或 /home/me/.ssh/id_ed25519',
                  onChange: (value) => setField('keyPath', value),
                })),
              h(Field, { label: t('field.dir'), hint: t('field.dir.hint'), wide: true },
                h(Input, {
                  value: form.defaultDir,
                  placeholder: '~',
                  onChange: (value) => setField('defaultDir', value),
                }))),
            formError !== ''
              ? h('div', { className: 'dsh-sshw-row-note', role: 'alert' }, formError)
              : null,
            testNote !== ''
              ? h('div', { className: 'dsh-sshw-muted', role: 'status' }, testNote)
              : null,
            h('div', { className: 'dsh-sshw-form-actions' },
              h(Button, {
                title: t('action.test'),
                disabled: formBusy,
                onClick: testConnection,
              }, busy === 'test' ? t('action.testing') : t('action.test')),
              h('span', { className: 'dsh-sshw-spacer' }),
              h(Button, {
                title: t('action.cancel'),
                disabled: formBusy,
                onClick: () => { setForm(null); setFormError(''); setTestNote('') },
              }, t('action.cancel')),
              h(Button, {
                title: t('action.save'),
                disabled: formBusy,
                onClick: () => save(false),
              }, t('action.save')),
              h(Button, {
                variant: 'primary',
                title: t('action.saveConnect'),
                disabled: formBusy,
                onClick: () => save(true),
              }, t('action.saveConnect')))),

          h('section', { className: 'dsh-sshw-section' },
            h('div', { className: 'dsh-sshw-section-head' },
              h('h2', null, t('connections')),
              h('span', { className: 'dsh-sshw-count' }, String(connections.length))),
            connections.length === 0
              ? h('div', { className: 'dsh-sshw-card' },
                  h('p', { className: 'dsh-sshw-muted' }, t('empty.title')),
                  h('p', { className: 'dsh-sshw-muted' }, t('empty.body')))
              : connections.map((connection) => {
                const connected = connectedIds.includes(connection.id)
                const isActive = active !== null && active.id === connection.id
                const isBusy = busyTarget === connection.id
                return h('div', {
                  key: connection.id,
                  className: `dsh-sshw-row${isActive ? ' dsh-sshw-row-active' : ''}`,
                },
                h('span', {
                  className: `dsh-sshw-dot${connected ? ' dsh-sshw-dot-on' : ''}${isBusy ? ' dsh-sshw-dot-busy' : ''}`,
                  'aria-hidden': true,
                }),
                h('div', { className: 'dsh-sshw-ident' },
                  h('div', { className: 'dsh-sshw-name' }, connection.name),
                  h('div', { className: 'dsh-sshw-meta' }, targetOf(connection)),
                  h('div', { className: 'dsh-sshw-status' }, connected ? t('status.connected') : t('status.idle'))),
                h('div', { className: 'dsh-sshw-row-actions' },
                  connected
                    ? h(Button, {
                        title: t('action.disconnect'),
                        disabled: busy !== '',
                        onClick: () => disconnectConnection(connection.id),
                      }, t('action.disconnect'))
                    : h(Button, {
                        variant: 'primary',
                        title: t('action.connect'),
                        disabled: busy !== '',
                        onClick: () => connectConnection(connection.id),
                      }, isBusy ? t('action.connecting') : t('action.connect')),
                  h(Button, {
                    title: t('action.browse'),
                    disabled: busy !== '' || (isBusy && !connected),
                    onClick: () => {
                      if (connected) openBrowse(connection.id)
                      else connectConnection(connection.id)
                    },
                  }, t('action.browse')),
                  h(Button, {
                    title: t('action.edit'),
                    disabled: busy !== '',
                    onClick: () => openEdit(connection),
                  }, t('action.edit')),
                  h(Button, {
                    variant: 'danger',
                    title: t('action.delete'),
                    disabled: busy !== '',
                    onClick: () => deleteConnection(connection.id),
                  }, confirmDelete === connection.id ? t('action.confirmDelete') : t('action.delete'))))
              })),

          browse === null ? null : h('section', { className: 'dsh-sshw-card' },
            h('div', { className: 'dsh-sshw-browse-head' },
              h('div', { className: 'dsh-sshw-browse-title' },
                icon(['M1.8 5.2c0-.5.4-.9.9-.9h2.4c.3 0 .5.1.7.3l.6.7h7.1c.5 0 .9.4.9.9v5.4c0 .5-.4.9-.9.9H2.7c-.5 0-.9-.4-.9-.9z'], 14),
                `${t('browse.title')} · ${browseEntry === undefined ? '' : browseEntry.name}`),
              h('div', { className: 'dsh-sshw-actions' },
                h(Button, {
                  title: t('action.up'),
                  disabled: browse.loading,
                  onClick: () => loadDir(browse.id, parentPath(browse.path)),
                }, icon(['M8 12.5V4', 'M4.5 7.5L8 4l3.5 3.5'], 14), t('action.up')),
                h(Button, {
                  title: t('refresh'),
                  disabled: browse.loading,
                  onClick: () => loadDir(browse.id, browse.path),
                }, icon(['M13.2 8a5.2 5.2 0 1 1-1.5-3.6', 'M13.4 2.8v2.6h-2.6'], 14), t('refresh')))),
            h('form', { className: 'dsh-sshw-crumbs', onSubmit: submitPath },
              h(Input, {
                value: browseDraft,
                placeholder: t('browse.path.placeholder'),
                onChange: setBrowseDraft,
              }),
              h(Button, { type: 'submit', title: t('action.go'), disabled: browse.loading }, t('action.go'))),
            h('div', { className: 'dsh-sshw-list' },
              browse.loading
                ? h('div', { className: 'dsh-sshw-empty-row' }, t('browse.loading'))
                : browse.error !== ''
                  ? h('div', { className: 'dsh-sshw-empty-row' }, h('span', { className: 'dsh-sshw-row-note' }, browse.error))
                  : sortedEntries.length === 0
                    ? h('div', { className: 'dsh-sshw-empty-row' }, t('browse.empty'))
                    : sortedEntries.map((entry) => h('button', {
                        key: `${entry.dir ? 'd' : 'f'}:${entry.name}`,
                        type: 'button',
                        className: `dsh-sshw-entry${entry.dir ? '' : ' dsh-sshw-entry-file'}`,
                        disabled: !entry.dir,
                        onClick: entry.dir ? () => loadDir(browse.id, entry.name.startsWith('/') ? entry.name : `${browse.path.replace(/\/+$/, '')}/${entry.name}`) : undefined,
                      },
                      entry.dir
                        ? icon(['M1.8 5.2c0-.5.4-.9.9-.9h2.4c.3 0 .5.1.7.3l.6.7h7.1c.5 0 .9.4.9.9v5.4c0 .5-.4.9-.9.9H2.7c-.5 0-.9-.4-.9-.9z'], 14)
                        : icon(['M4 1.8h5l3 3v9.4H4z', 'M9 1.8v3h3'], 14),
                      h('span', { className: 'dsh-sshw-entry-name' }, entry.name)))),
            h('div', { className: 'dsh-sshw-browse-foot' },
              h('span', { className: 'dsh-sshw-muted' },
                active !== null && active.id === browse.id && active.path === browse.path ? t('browse.selected') : ''),
              h('div', { className: 'dsh-sshw-actions' },
                h(Button, {
                  title: t('action.terminal'),
                  disabled: busy !== '' || browse.loading || browse.error !== '',
                  onClick: () => openTerminal(browse.id, browse.path),
                }, busy === `terminal:${browse.id}` ? t('action.testing') : t('action.terminal')),
                h(Button, {
                  title: t('action.addWorkspace'),
                  disabled: busy !== '' || browse.loading || browse.error !== '',
                  onClick: () => addWorkspace(browse.id, browse.path),
                }, busy === `workspace:${browse.id}` ? t('wsflow.binding') : t('action.addWorkspace')),
                h(Button, {
                  variant: 'primary',
                  title: t('action.select'),
                  disabled: busy !== '' || browse.loading || browse.error !== '',
                  onClick: () => selectDirectory(browse.id, browse.path),
                }, busy === `select:${browse.id}` ? t('action.selecting') : t('action.select')))))))
    }

    /**
     * Occupant of the workspace picker's directory-flow holes: offers a local
     * folder or an SSH remote folder, and for the remote branch binds a local
     * placeholder workspace to that remote directory.
     */
    function WorkspaceFlow(props) {
      const { open, onPicked, onCancel, call, t, pickLocal } = props
      const [tab, setTab] = React.useState('local')
      const [connections, setConnections] = React.useState(null)
      const [selectedId, setSelectedId] = React.useState('')
      const [listing, setListing] = React.useState(null)
      const [draft, setDraft] = React.useState('')
      const [pending, setPending] = React.useState('')
      const [error, setError] = React.useState('')
      const alive = React.useRef(true)

      React.useEffect(() => {
        alive.current = true
        return () => { alive.current = false }
      }, [])

      React.useEffect(() => {
        if (!open) return undefined
        let cancelled = false
        setError('')
        setPending('')
        setTab('local')
        setListing(null)
        call('state').then((value) => {
          if (cancelled) return
          setConnections(value.connections)
          setSelectedId((current) => {
            if (current !== '' && value.connections.some((connection) => connection.id === current)) return current
            return value.connections.length > 0 ? value.connections[0].id : ''
          })
        }, (reason) => {
          if (!cancelled) setError(errorText(reason))
        })
        return () => { cancelled = true }
      }, [open, call])

      React.useEffect(() => {
        if (!open) return undefined
        const onKey = (event) => {
          if (event.key === 'Escape') onCancel()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [open, onCancel])

      const loadDir = async (id, path) => {
        if (id === '') return
        setPending('browse')
        setError('')
        try {
          const result = await call('browse', { id, path })
          if (!alive.current) return
          setListing(result)
          setDraft(result.path)
        } catch (reason) {
          if (alive.current) setError(errorText(reason))
        } finally {
          if (alive.current) setPending('')
        }
      }

      React.useEffect(() => {
        if (!open || tab !== 'ssh') return
        if (selectedId === '' || listing !== null || pending !== '') return
        void loadDir(selectedId, '~')
      }, [open, tab, selectedId, listing, pending])

      const chooseLocal = async () => {
        setPending('local')
        setError('')
        try {
          const path = await pickLocal()
          if (path === null || path === undefined || path === '') {
            setPending('')
            onCancel()
            return
          }
          onPicked(path)
        } catch (reason) {
          if (!alive.current) return
          setError(errorText(reason))
          setPending('')
        }
      }

      const selectConnection = (id) => {
        setSelectedId(id)
        setListing(null)
        setDraft('')
        void loadDir(id, '~')
      }

      const bind = async () => {
        if (selectedId === '' || listing === null) return
        setPending('bind')
        setError('')
        try {
          const result = await call('addWorkspace', { id: selectedId, path: listing.path })
          if (!alive.current) return
          onPicked(result.record.workspacePath)
        } catch (reason) {
          if (!alive.current) return
          setError(errorText(reason))
          setPending('')
        }
      }

      const submitDraft = (event) => {
        event.preventDefault()
        if (selectedId === '') return
        void loadDir(selectedId, draft.trim() === '' ? '~' : draft.trim())
      }

      if (!open) return null

      const list = connections ?? []
      const sorted = listing === null
        ? []
        : [...listing.entries].sort((left, right) => left.dir === right.dir ? left.name.localeCompare(right.name) : left.dir ? -1 : 1)
      const working = pending !== ''

      if (tab === 'ssh' && connections === null) {
        return h('div', { className: 'dsh-sshw-modal-backdrop' },
          h('div', { className: 'dsh-sshw-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('wsflow.title') },
            h('style', null, CSS),
            h('p', { className: 'dsh-sshw-muted' }, t('wsflow.loading'))))
      }

      return h('div', {
        className: 'dsh-sshw-modal-backdrop',
        onMouseDown: (event) => { if (event.target === event.currentTarget) onCancel() },
      },
      h('div', {
        className: 'dsh-sshw-modal',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': t('wsflow.title'),
      },
      h('style', null, CSS),
      h('div', null,
        h('h2', { className: 'dsh-sshw-form-title' }, t('wsflow.title')),
        h('p', { className: 'dsh-sshw-sub' }, t('wsflow.subtitle'))),

      h('div', { className: 'dsh-sshw-tabs' },
        h('button', {
          type: 'button',
          className: `dsh-sshw-tab${tab === 'local' ? ' dsh-sshw-tab-on' : ''}`,
          onClick: () => setTab('local'),
        }, t('wsflow.local')),
        h('button', {
          type: 'button',
          className: `dsh-sshw-tab${tab === 'ssh' ? ' dsh-sshw-tab-on' : ''}`,
          onClick: () => setTab('ssh'),
        }, t('wsflow.ssh'))),

      error !== ''
        ? h(Banner, { error: true, text: error, dismissLabel: t('wsflow.close'), onDismiss: () => setError('') })
        : null,

      tab === 'local'
        ? h('div', { className: 'dsh-sshw-card' },
            h('p', { className: 'dsh-sshw-muted' }, t('wsflow.local.body')),
            h('div', { className: 'dsh-sshw-form-actions' },
              h(Button, {
                variant: 'primary',
                title: t('wsflow.chooseLocal'),
                disabled: working,
                onClick: chooseLocal,
              }, pending === 'local' ? t('wsflow.loading') : t('wsflow.chooseLocal'))))
        : list.length === 0
          ? h('div', { className: 'dsh-sshw-card' },
              h('p', { className: 'dsh-sshw-muted' }, t('wsflow.noConnections')))
          : h('div', { className: 'dsh-sshw-card' },
              h(Field, { label: t('wsflow.connection'), wide: true },
                h('select', {
                  className: 'dsh-sshw-select',
                  value: selectedId,
                  onChange: (event) => selectConnection(event.target.value),
                }, list.map((connection) => h('option', { key: connection.id, value: connection.id }, connection.name)))),
              h('form', { className: 'dsh-sshw-crumbs', onSubmit: submitDraft },
                h(Input, {
                  value: draft,
                  placeholder: t('browse.path.placeholder'),
                  onChange: setDraft,
                }),
                h(Button, { type: 'submit', title: t('wsflow.go'), disabled: pending !== '' }, t('wsflow.go')),
                h(Button, {
                  title: t('wsflow.up'),
                  disabled: listing === null || pending !== '',
                  onClick: () => { if (listing !== null) void loadDir(selectedId, parentPath(listing.path)) },
                }, t('wsflow.up'))),
              h('div', { className: 'dsh-sshw-list' },
                listing === null || pending === 'browse'
                  ? h('div', { className: 'dsh-sshw-empty-row' }, t('wsflow.loading'))
                  : sorted.length === 0
                    ? h('div', { className: 'dsh-sshw-empty-row' }, t('wsflow.empty'))
                    : sorted.map((entry) => h('button', {
                        key: `${entry.dir ? 'd' : 'f'}:${entry.name}`,
                        type: 'button',
                        className: `dsh-sshw-entry${entry.dir ? '' : ' dsh-sshw-entry-file'}`,
                        disabled: !entry.dir,
                        onClick: entry.dir
                          ? () => loadDir(selectedId, entry.name.startsWith('/') ? entry.name : `${listing.path.replace(/\/+$/, '')}/${entry.name}`)
                          : undefined,
                      },
                      entry.dir
                        ? icon(['M1.8 5.2c0-.5.4-.9.9-.9h2.4c.3 0 .5.1.7.3l.6.7h7.1c.5 0 .9.4.9.9v5.4c0 .5-.4.9-.9.9H2.7c-.5 0-.9-.4-.9-.9z'], 14)
                        : icon(['M4 1.8h5l3 3v9.4H4z', 'M9 1.8v3h3'], 14),
                      h('span', { className: 'dsh-sshw-entry-name' }, entry.name)))),
              h('p', { className: 'dsh-sshw-muted' }, t('wsflow.note')),
              h('div', { className: 'dsh-sshw-modal-foot' },
                h(Button, {
                  title: t('wsflow.close'),
                  disabled: pending === 'bind',
                  onClick: onCancel,
                }, t('wsflow.close')),
                h(Button, {
                  variant: 'primary',
                  title: t('wsflow.bind'),
                  disabled: listing === null || pending !== '',
                  onClick: bind,
                }, pending === 'bind' ? t('wsflow.binding') : t('wsflow.bind'))))))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ssh-workspace: dictionaries')
        const t = ctx.locale.bind(NS)
        const call = async (endpoint, payload) => {
          const connection = ctx.get('connection')
          if (connection === undefined) throw new Error(t('error.noConnection'))
          const result = await connection.rpc.call('/api', ENDPOINT, {
            operation: endpoint,
            payload: payload === undefined ? {} : payload,
          })
          if (result.ok !== true) throw new Error(result.error.message)
          return result.value
        }
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 20,
          locale: NS,
          label: () => t('panel'),
        }, SshIcon))
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({ call, t }),
        }, Panel))

        const pickLocal = async () => {
          const uiWorkspace = ctx.get('uiWorkspace')
          if (uiWorkspace === undefined || typeof uiWorkspace.pickDirectory !== 'function') {
            throw new Error(t('wsflow.noPicker'))
          }
          return uiWorkspace.pickDirectory()
        }
        // One occupant serves all three picker surfaces; each surface opens its
        // own dialog. A surface that rejects the registration (another occupant
        // already owns the hole) is skipped instead of failing the whole plugin.
        const flowSlots = [
          'conversation.hero.workspace.directoryFlow',
          'sidebar.workspaces.directoryFlow',
          'workspace.picker.directoryFlow',
        ]
        ctx.slots.inject('conversation.hero.workspace.directoryFlow', () =>
          ctx.slots.inject('sidebar.workspaces.directoryFlow', () =>
            ctx.slots.inject('workspace.picker.directoryFlow', function* () {
              const inject = () => ({ call, t, pickLocal })
              const warn = (message) => {
                const logger = ctx.logger
                if (logger !== undefined && typeof logger.warn === 'function') logger.warn(message)
              }
              // A single slot renders the lowest-priority registration, so ask
              // for the lowest priority first; if this slot kind rejects an
              // explicit priority, fall back to a plain registration.
              const register = (name) => {
                const options = { name, order: -1, inject }
                try {
                  return ctx.slots.register({ ...options, priority: -1000 }, WorkspaceFlow)
                } catch {
                  return ctx.slots.register(options, WorkspaceFlow)
                }
              }
              for (const name of flowSlots) {
                try {
                  yield register(name)
                } catch (error) {
                  warn(`ssh-workspace: could not occupy ${name}: ${errorText(error)}`)
                }
              }
            })))
      },
    }
  },
})
