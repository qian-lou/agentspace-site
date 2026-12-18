/**
 * AgentSpace 官网交互式 macOS 桌面模拟器与隔离架构探针。
 * Interactive macOS desktop simulator and dual-layer isolation inspector.
 *
 * Time: O(1) per interaction (constant spaces, tabs, and channels). Space: O(1).
 */
(() => {
  'use strict';

  /**
   * 获取当前激活语言，兼容未加载 i18n 模块时的回退。
   * Returns active language with safe fallback.
   *
   * Time: O(1) Space: O(1)
   * @returns {'zh-Hans' | 'en'}
   */
  function getLang() {
    return window.AgentSpaceI18n ? window.AgentSpaceI18n.getLang() : 'zh-Hans';
  }

  const SPACES = {
    java: {
      badge: 'JV',
      color: '#EA6A3E',
      name: { 'zh-Hans': 'Java 后端服务', en: 'Java Backend Space' },
      sub: { 'zh-Hans': 'Standard · 2 vCPU · 4 GiB', en: 'Standard · 2 vCPU · 4 GiB' },
      cpu: '18%',
      ram: '2.1 / 4.0 GiB',
      workspace: 'readonly',
      network: 'proxy',
      camera: false,
      mic: false
    },
    web: {
      badge: 'WB',
      color: '#2F6F4E',
      name: { 'zh-Hans': 'Web 前端与测试', en: 'Web & Playwright' },
      sub: { 'zh-Hans': 'Performance · 4 vCPU · 6 GiB', en: 'Performance · 4 vCPU · 6 GiB' },
      cpu: '31%',
      ram: '3.4 / 6.0 GiB',
      workspace: 'live',
      network: 'direct',
      camera: false,
      mic: false
    },
    audit: {
      badge: 'AU',
      color: '#6B5B95',
      name: { 'zh-Hans': '私密代码审计', en: 'Private Code Audit' },
      sub: { 'zh-Hans': 'Lite · 2 vCPU · 3 GiB', en: 'Lite · 2 vCPU · 3 GiB' },
      cpu: '9%',
      ram: '1.3 / 3.0 GiB',
      workspace: 'isolated',
      network: 'offline',
      camera: false,
      mic: false
    }
  };

  const CHANNELS = {
    view: {
      title: { 'zh-Hans': 'VZVirtualMachineView 图形合成通道', en: 'VZVirtualMachineView Display Channel' },
      badge: 'Virtio-GPU 3D · 5K/6K 1:1 · Seatbelt',
      desc: {
        'zh-Hans': 'SwiftUI 通过 AppKit 原生承载 Guest X11 图形会话，支持最高 6144×3456（5K/6K 1:1）sRGB 扫描输出、Virtio-GPU 3D、空间本地时间胶囊、fcitx5 中文输入与 Seatbelt 沙箱策略，不暴露宿主机屏幕控制。',
        en: 'AppKit hosts the Guest X11 session inside SwiftUI with up to 6144×3456 (5K/6K 1:1) sRGB scanout, Virtio-GPU 3D, space-local clock badge, fcitx5 IME, and Seatbelt worker policy—without exposing host screen control.'
      },
      rules: {
        'zh-Hans': [
          '支持 Virtio-GPU 3D (virglrenderer)、5K/6K 1:1 渲染与非 root 用户 claude 会话',
          '独立 Seatbelt 沙箱策略（AgentSpaceWorker.sb）约束工作进程权限边界',
          '默认禁用自动剪贴板同步，支持空间独立窗口与 Mac/Linux 快捷键映射'
        ],
        en: [
          'Virtio-GPU 3D acceleration, 5K/6K 1:1 scanout, and non-root user session',
          'Seatbelt sandbox policy (AgentSpaceWorker.sb) constrains worker privileges',
          'Clipboard disabled by default with pop-out windows and ergonomic shortcuts'
        ]
      }
    },
    vsock: {
      title: { 'zh-Hans': 'AF_VSOCK 51234 / 51235 白名单控制平面', en: 'AF_VSOCK 51234 / 51235 Allowlisted Control Plane' },
      badge: 'C11 guestd & ptyd · Max 256 KiB',
      desc: {
        'zh-Hans': '宿主 Swift 客户端与 Guest 内零外部依赖的 C11 守护进程通过 4 字节大端长度头帧通信：51234 端口承载白名单 RPC（含唤醒后 clock.sync 校时），51235 端口承载原生 PTY 与直启 Python 探针通道。',
        en: 'Host Swift communicates with zero-dependency C11 Guest daemons over 4-byte length-prefixed frames: port 51234 for allowlisted RPC (including wake clock.sync) and port 51235 for native PTY & direct Python execution.'
      },
      rules: {
        'zh-Hans': [
          '禁止 system()/popen()，仅通过 fork() + execve() 执行硬编码受管脚本',
          '明确拒绝 host.exec 及任何未列入白名单的 RPC 方法或超限帧（> 256 KiB）',
          'GuestRPCValidator 校验协议版本、环境 ID 绑定与字符串长度边界'
        ],
        en: [
          'Forbids system()/popen(); uses fork()+execve() with hardcoded paths',
          'Explicitly rejects host.exec, non-allowlisted RPC methods, and frames > 256 KiB',
          'GuestRPCValidator checks version, environmentId binding, and length limits'
        ]
      }
    },
    virtiofs: {
      title: { 'zh-Hans': 'VirtioFS 显式工作区授权通道', en: 'VirtioFS Explicit Workspace Grants' },
      badge: 'PathGuard · Encrypted Backup',
      desc: {
        'zh-Hans': '所有新建环境默认采用 Isolated 零挂载。仅用户通过 macOS 原生面板选定的目录可按只读或读写方式挂载至 /mnt/agentspace/<name>，关机态本地备份支持 PBKDF2 + AES-256-GCM 口令加密。',
        en: 'New spaces boot Isolated with zero mounts. Only directories selected via native macOS panels mount under /mnt/agentspace/<name>; local backups support PBKDF2 + AES-256-GCM passphrase encryption.'
      },
      rules: {
        'zh-Hans': [
          'PathGuard 硬拦截 ~/.ssh、~/.aws、~/.claude、~/.docker、~/.1password 与 ~/Library',
          '拦截恶意符号链接路径穿越，支持随时撤销授权与安全重启生效',
          '本地 IDEA / VS Code 打开成果时强制弹出“不信任项目模式”提醒'
        ],
        en: [
          'PathGuard hard-blocks ~/.ssh, ~/.aws, ~/.claude, ~/.docker, ~/.1password & ~/Library',
          'Blocks symlink traversal outside granted roots; revocable anytime',
          'Prompts Untrusted Project Mode before opening results in host IDEs'
        ]
      }
    },
    gateway: {
      title: { 'zh-Hans': 'PacketGateway Fail-Closed 用户态网关', en: 'PacketGateway Fail-Closed User-Space Gateway' },
      badge: 'Fake-IP Remote DNS · 6-Dim Risk Guard',
      desc: {
        'zh-Hans': '通过 VZFileHandleNetworkDeviceAttachment 在 Host 侧统一实施网络策略，支持 Fake-IP 远端 DNS 解析防本地泄漏，并结合 6 维 Claude 风险评分与 7 天跨空间出口守卫保护账号安全。',
        en: 'Enforces network policy inside trusted Host user space via VZFileHandleNetworkDeviceAttachment, featuring Fake-IP remote DNS to stop local DNS leaks plus 6-dim Claude risk scoring and 7-day cross-space egress guards.'
      },
      rules: {
        'zh-Hans': [
          '支持 Offline / Direct / HTTP CONNECT / SOCKS5（ATYP=0x03 域名远端解析），口令存 Keychain',
          '默认阻断 10.0.0.0/8、172.16.0.0/12、192.168.0.0/16 与宿主回环',
          '代理故障或不可达时立即进入 PolicyBlocked 状态，绝不静默回退直连'
        ],
        en: [
          'Supports Offline, Direct, HTTP CONNECT & SOCKS5 (ATYP=0x03 remote DNS; Keychain creds)',
          'Blocks RFC1918 private subnets & host loopback by default',
          'Transitions to PolicyBlocked on proxy failure — never falls back to direct'
        ]
      }
    }
  };

  let activeSpaceId = 'java';
  let activeTabId = 'claude';
  let activeChannelId = 'view';

  /**
   * 渲染模拟器当前视图内容与安全状态胶囊。
   * Renders the active macOS simulator screen, telemetry pills, and boundary controls.
   *
   * Time: O(1) Space: O(1)
   * @returns {void}
   */
  function renderSimulator() {
    const screenEl = document.getElementById('sim-screen');
    const telemetryEl = document.getElementById('sim-telemetry');
    if (!screenEl || !telemetryEl) {
      return;
    }

    const lang = getLang();
    const space = SPACES[activeSpaceId];
    const isEn = lang === 'en';

    // 更新侧栏空间行状态 / Update sidebar space rows
    document.querySelectorAll('[data-space-id]').forEach((btn) => {
      const id = btn.getAttribute('data-space-id');
      btn.setAttribute('aria-pressed', id === activeSpaceId ? 'true' : 'false');
    });

    // 更新顶部应用 Tab 状态 / Update toolbar app tabs
    document.querySelectorAll('[data-sim-tab]').forEach((tab) => {
      const id = tab.getAttribute('data-sim-tab');
      tab.setAttribute('aria-selected', id === activeTabId ? 'true' : 'false');
    });

    // 更新底部边界拨杆状态 / Update boundary toggles
    document.querySelectorAll('[data-ws-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-ws-mode') === space.workspace ? 'true' : 'false');
    });
    document.querySelectorAll('[data-net-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-net-mode') === space.network ? 'true' : 'false');
    });

    const camBtn = document.getElementById('sim-cam-toggle');
    const micBtn = document.getElementById('sim-mic-toggle');
    if (camBtn) {
      camBtn.setAttribute('aria-pressed', String(space.camera));
      camBtn.textContent = isEn
        ? `Camera: ${space.camera ? 'Shared' : 'Off'}`
        : `摄像头: ${space.camera ? '已共享' : '关闭'}`;
    }
    if (micBtn) {
      micBtn.setAttribute('aria-pressed', String(space.mic));
      micBtn.textContent = isEn
        ? `Mic: ${space.mic ? 'Shared' : 'Off'}`
        : `麦克风: ${space.mic ? '已共享' : '关闭'}`;
    }

    // 构建遥测胶囊（使用安全 DOM API，避免字符串拼接 XSS 风险）
    // Build telemetry pills using safe DOM APIs
    telemetryEl.replaceChildren();
    const pills = [
      { text: `CPU ${space.cpu}`, cls: 'telemetry-pill' },
      { text: `RAM ${space.ram}`, cls: 'telemetry-pill' },
      {
        text: space.network === 'offline'
          ? (isEn ? 'Net: Offline (No NIC)' : '网络: 离线（无网卡）')
          : space.network === 'proxy'
            ? (isEn ? 'Net: Proxy · Fake-IP · Fail-Closed' : '网络: 代理 · Fake-IP · Fail-Closed')
            : (isEn ? 'Net: Direct · LAN Blocked' : '网络: 直连 · 私网已拦截'),
        cls: space.network === 'offline' ? 'telemetry-pill telemetry-pill--red' : 'telemetry-pill telemetry-pill--green'
      },
      {
        text: space.workspace === 'isolated'
          ? (isEn ? 'FS: Isolated (Zero Mount)' : '目录: 零挂载隔离')
          : space.workspace === 'readonly'
            ? (isEn ? 'FS: VirtioFS Read-Only' : '目录: VirtioFS 只读')
            : (isEn ? 'FS: VirtioFS Live (PathGuard)' : '目录: 读写挂载 (PathGuard)'),
        cls: 'telemetry-pill telemetry-pill--blue'
      }
    ];

    pills.forEach((p) => {
      const span = document.createElement('span');
      span.className = p.cls;
      span.textContent = p.text;
      telemetryEl.appendChild(span);
    });

    // 渲染 Guest 视口内容 / Render simulated Guest viewport
    screenEl.replaceChildren();

    const header = document.createElement('div');
    header.className = 'guest-screen-header';
    const headerLeft = document.createElement('span');
    headerLeft.textContent = `Debian 13 ARM64 · user: claude · ${space.name[lang]}`;
    const headerRight = document.createElement('span');
    headerRight.textContent = `Ed25519 Manifest Verified`;
    header.append(headerLeft, headerRight);
    screenEl.appendChild(header);

    if (activeTabId === 'claude') {
      const lines = isEn
        ? [
            { p: 'claude@agentspace', t: ' Claude Desktop (Code · stable channel) — Active inside Debian Guest', cls: 'guest-info' },
            { p: '❯', t: ' Running project tests inside isolated Guest JDK/Node toolchain…', cls: 'guest-cmd' },
            { p: '[OK]', t: ' 42/42 unit tests passed (0 host paths touched)', cls: 'guest-ok' },
            { p: '[FS]', t: ` Mount policy: ${space.workspace.toUpperCase()} (/mnt/agentspace/workspace)`, cls: 'guest-muted' },
            { p: '[SEC]', t: ' PathGuard blocked ~/.ssh & ~/.claude · 6-Dim Risk Guard: Low (8/100)', cls: 'guest-warn' },
            { p: '❯', t: ' Ready for host IDE inspection (Open in IntelliJ IDEA · Untrusted Mode)', cls: 'guest-ok' }
          ]
        : [
            { p: 'claude@agentspace', t: ' 官方 Claude Desktop (Code · stable 通道) — 运行于 Debian 13 独立会话', cls: 'guest-info' },
            { p: '❯', t: ' 正在 Guest 隔离工具链中执行项目构建与单元测试…', cls: 'guest-cmd' },
            { p: '[OK]', t: ' 42/42 项测试全部通过（零宿主机文件受影响）', cls: 'guest-ok' },
            { p: '[FS]', t: ` 当前目录授权: ${space.workspace.toUpperCase()} (/mnt/agentspace/workspace)`, cls: 'guest-muted' },
            { p: '[SEC]', t: ' PathGuard 已硬拦截 ~/.ssh 与 ~/.claude · 6 维风险评估: 低风险 (8/100)', cls: 'guest-warn' },
            { p: '❯', t: ' 成果就绪：可在真实 Mac 上通过 IDEA / VS Code 安全审查 Diff', cls: 'guest-ok' }
          ];
      appendTerminalLines(screenEl, lines);
    } else if (activeTabId === 'chrome') {
      const lines = isEn
        ? [
            { p: 'Chrome ARM64', t: ' Google Chrome (Sandbox On · WebRTC/DoH Hardened · Fontconfig Isolated)', cls: 'guest-info' },
            { p: 'URL', t: space.network === 'offline' ? ' http://127.0.0.1:3000 (Guest Localhost Only — Offline Mode)' : ' http://127.0.0.1:3000 (Connected via Host PacketGateway)', cls: 'guest-cmd' },
            { p: '[AUTH]', t: ' Browser profiles, cookies & OAuth callbacks stay inside Guest virtual disk', cls: 'guest-ok' },
            { p: '[DEV]', t: ' Playwright channel verified · Zero personal Mac cookies imported', cls: 'guest-ok' },
            { p: '[DL]', t: ' Downloads auto-synced to user-selected Mac folder for this space', cls: 'guest-muted' }
          ]
        : [
            { p: 'Chrome ARM64', t: ' 官方 Google Chrome（沙箱开启 · WebRTC/DoH 加固 · 空间字体隔离）', cls: 'guest-info' },
            { p: 'URL', t: space.network === 'offline' ? ' http://127.0.0.1:3000（仅访问 Guest 本地开发服务 · 离线模式）' : ' http://127.0.0.1:3000（经由 Host PacketGateway 策略转发）', cls: 'guest-cmd' },
            { p: '[AUTH]', t: ' 浏览器 Cookie、缓存与 OAuth 回调全部保存在 Guest 私有磁盘', cls: 'guest-ok' },
            { p: '[DEV]', t: ' Playwright 自动化联调就绪 · 零导入宿主个人 Chrome 登录态', cls: 'guest-ok' },
            { p: '[DL]', t: ' 空间下载目录已按独立策略安全同步至本机指定文件夹', cls: 'guest-muted' }
          ];
      appendTerminalLines(screenEl, lines);
    } else if (activeTabId === 'terminal') {
      const lines = isEn
        ? [
            { p: 'SwiftTerm', t: ' Native macOS Terminal attached to Guest shell (CJK double-width fixed)', cls: 'guest-info' },
            { p: '$', t: ' id && ls -la /mnt/agentspace', cls: 'guest-cmd' },
            { p: 'out', t: ' uid=1000(claude) gid=1000(claude) groups=1000(claude)', cls: 'guest-muted' },
            { p: '$', t: ' ls ~/.ssh ~/.aws 2>&1', cls: 'guest-cmd' },
            { p: 'out', t: ' ls: cannot access: No such file or directory (Host credentials isolated)', cls: 'guest-ok' },
            { p: '$', t: ' curl -I --connect-timeout 2 http://192.168.1.1', cls: 'guest-cmd' },
            { p: 'out', t: ' PacketGateway: RFC1918 private subnet blocked by Host policy', cls: 'guest-warn' }
          ]
        : [
            { p: 'SwiftTerm', t: ' macOS 原生终端已接入 Guest Shell（双宽中文对齐与快捷键优化）', cls: 'guest-info' },
            { p: '$', t: ' id && ls -la /mnt/agentspace', cls: 'guest-cmd' },
            { p: 'out', t: ' uid=1000(claude) gid=1000(claude) groups=1000(claude)', cls: 'guest-muted' },
            { p: '$', t: ' ls ~/.ssh ~/.aws 2>&1', cls: 'guest-cmd' },
            { p: 'out', t: ' 无法访问：宿主目录与私钥未注入虚拟机', cls: 'guest-ok' },
            { p: '$', t: ' curl -I --connect-timeout 2 http://192.168.1.1', cls: 'guest-cmd' },
            { p: 'out', t: ' PacketGateway: 宿主机局域网私网段已被用户态网关拦截', cls: 'guest-warn' }
          ];
      appendTerminalLines(screenEl, lines);
    } else {
      const grid = document.createElement('div');
      grid.className = 'guest-privacy-grid';
      const checks = isEn
        ? [
            ['PathGuard', '~/.ssh, ~/.claude, ~/.docker & ~/Library blocked'],
            ['PacketGateway', space.network === 'offline' ? 'Offline · Zero NIC' : (space.network === 'proxy' ? 'Fake-IP Remote DNS · Fail-Closed' : 'Fail-Closed · LAN Blocked')],
            ['6-Dim Risk Score', 'Low · 8/100 · 7d egress guard'],
            ['AF_VSOCK 51234/51235', '256 KiB cap · host.exec rejected'],
            ['Image Integrity', 'Ed25519 manifest + SHA-256 OK'],
            ['Media & Clipboard', `Cam ${space.camera ? 'ON' : 'OFF'} · Mic ${space.mic ? 'ON' : 'OFF'} · Clip Isolated`]
          ]
        : [
            ['PathGuard 守卫', '硬拦截 ~/.ssh、~/.claude、~/.docker 与 ~/Library'],
            ['PacketGateway', space.network === 'offline' ? '离线无网卡模式' : (space.network === 'proxy' ? 'Fake-IP 远端 DNS · Fail-Closed' : 'Fail-Closed · 拦截私网')],
            ['6 维风险评估', '低风险 (8/100) · 7 天跨空间出口守卫'],
            ['AF_VSOCK 51234/51235', '帧上限 256 KiB · 拒绝 host.exec'],
            ['镜像签名校验', 'Ed25519 清单与 SHA-256 核验通过'],
            ['外设与剪贴板', `摄像头 ${space.camera ? '已共享' : '关闭'} · 麦克风 ${space.mic ? '已共享' : '关闭'} · 剪贴板隔离`]
          ];
      checks.forEach(([title, detail]) => {
        const item = document.createElement('div');
        item.className = 'guest-check-item';
        const tEl = document.createElement('span');
        tEl.className = 'guest-check-title';
        tEl.textContent = title;
        const dEl = document.createElement('span');
        dEl.className = 'guest-check-detail';
        dEl.textContent = detail;
        item.append(tEl, dEl);
        grid.appendChild(item);
      });
      screenEl.appendChild(grid);
    }
  }

  /**
   * 批量向 Guest 视口追加安全终端输出行。
   * Appends sanitized terminal lines into the simulated Guest viewport.
   *
   * Time: O(K) where K is line count. Space: O(K).
   * @param {HTMLElement} container 目标容器
   * @param {Array<{p: string, t: string, cls: string}>} lines 行数据
   * @returns {void}
   */
  function appendTerminalLines(container, lines) {
    lines.forEach((line) => {
      const row = document.createElement('div');
      row.className = 'guest-line';
      const prompt = document.createElement('span');
      prompt.className = 'guest-prompt';
      prompt.textContent = line.p;
      const body = document.createElement('span');
      body.className = line.cls;
      body.textContent = line.t;
      row.append(prompt, body);
      container.appendChild(row);
    });
  }

  /**
   * 渲染隔离架构通道的详情检查器面板。
   * Renders the detail inspector for the selected Host-Guest boundary channel.
   *
   * Time: O(R) where R is rule count (3). Space: O(1).
   * @returns {void}
   */
  function renderArchInspector() {
    const titleEl = document.getElementById('arch-ins-title');
    const badgeEl = document.getElementById('arch-ins-badge');
    const descEl = document.getElementById('arch-ins-desc');
    const listEl = document.getElementById('arch-ins-list');

    if (!titleEl || !badgeEl || !descEl || !listEl) {
      return;
    }

    const lang = getLang();
    const data = CHANNELS[activeChannelId] || CHANNELS.view;

    document.querySelectorAll('[data-arch-channel]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-arch-channel') === activeChannelId ? 'true' : 'false');
    });

    titleEl.textContent = data.title[lang];
    badgeEl.textContent = data.badge;
    descEl.textContent = data.desc[lang];

    listEl.replaceChildren();
    data.rules[lang].forEach((rule) => {
      const li = document.createElement('li');
      li.textContent = rule;
      listEl.appendChild(li);
    });
  }

  // 绑定交互事件 / Bind event listeners
  document.querySelectorAll('[data-space-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-space-id');
      if (id && SPACES[id]) {
        activeSpaceId = id;
        renderSimulator();
      }
    });
  });

  document.querySelectorAll('[data-sim-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const id = tab.getAttribute('data-sim-tab');
      if (id) {
        activeTabId = id;
        renderSimulator();
      }
    });
  });

  document.querySelectorAll('[data-ws-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-ws-mode');
      if (mode) {
        SPACES[activeSpaceId].workspace = mode;
        renderSimulator();
      }
    });
  });

  document.querySelectorAll('[data-net-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-net-mode');
      if (mode) {
        SPACES[activeSpaceId].network = mode;
        renderSimulator();
      }
    });
  });

  const camToggle = document.getElementById('sim-cam-toggle');
  if (camToggle) {
    camToggle.addEventListener('click', () => {
      SPACES[activeSpaceId].camera = !SPACES[activeSpaceId].camera;
      renderSimulator();
    });
  }

  const micToggle = document.getElementById('sim-mic-toggle');
  if (micToggle) {
    micToggle.addEventListener('click', () => {
      SPACES[activeSpaceId].mic = !SPACES[activeSpaceId].mic;
      renderSimulator();
    });
  }

  document.querySelectorAll('[data-arch-channel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-arch-channel');
      if (id && CHANNELS[id]) {
        activeChannelId = id;
        renderArchInspector();
      }
    });
  });

  window.addEventListener('agentspace:langchange', () => {
    renderSimulator();
    renderArchInspector();
  });

  renderSimulator();
  renderArchInspector();
})();
