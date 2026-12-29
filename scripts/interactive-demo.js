/**
 * AgentSpace 官网双擎交互式 macOS 模拟器（Sandbox + VPS Tunnel）与 5 通道隔离架构探针。
 * Interactive dual-engine AgentSpace macOS simulator (Sandbox + VPS Tunnel) and 5-channel inspector.
 *
 * Time: O(1) per interaction (constant spaces, toolbar tabs, turns, and channels). Space: O(1).
 */
(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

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

  /**
   * 使用安全 SVG DOM API 构建矢量图标节点，禁止拼接动态 HTML。
   * Builds an inline SVG element via createElementNS without raw HTML interpolation.
   *
   * Time: O(P) where P is path count. Space: O(P).
   * @param {string} viewBox viewBox 属性
   * @param {Array<{tag: string, attrs: Record<string, string>}>} shapes 图形元素描述
   * @returns {SVGSVGElement}
   */
  function createSvg(viewBox, shapes) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.45');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    shapes.forEach((shape) => {
      const node = document.createElementNS(SVG_NS, shape.tag);
      Object.entries(shape.attrs).forEach(([k, v]) => {
        node.setAttribute(k, v);
      });
      svg.appendChild(node);
    });
    return svg;
  }

  /**
   * 返回常用界面矢量图标节点。
   * Icon registry returning fresh SVG nodes by semantic name.
   *
   * Time: O(1) Space: O(1)
   * @param {string} kind 图标名称
   * @returns {SVGSVGElement}
   */
  function makeIcon(kind) {
    switch (kind) {
      case 'monitor':
        return createSvg('0 0 18 16', [
          { tag: 'rect', attrs: { x: '1.5', y: '1.5', width: '15', height: '10.5', rx: '2' } },
          { tag: 'path', attrs: { d: 'M6.5 14.5h5M9 12v2.5' } }
        ]);
      case 'tunnel':
        return createSvg('0 0 18 16', [
          { tag: 'rect', attrs: { x: '1.5', y: '2.5', width: '5.5', height: '11', rx: '1.5' } },
          { tag: 'rect', attrs: { x: '11', y: '2.5', width: '5.5', height: '11', rx: '1.5' } },
          { tag: 'path', attrs: { d: 'M7 6.5h4M7 9.5h4' } }
        ]);
      case 'play':
        return createSvg('0 0 12 12', [
          { tag: 'path', attrs: { d: 'M3.5 2.4L9.6 6L3.5 9.6Z', fill: 'currentColor', stroke: 'none' } }
        ]);
      case 'power':
        return createSvg('0 0 14 14', [
          { tag: 'path', attrs: { d: 'M7 1.8v4.2M4.1 3.4a4.8 4.8 0 1 0 5.8 0' } }
        ]);
      case 'pulse':
        return createSvg('0 0 14 14', [
          { tag: 'path', attrs: { d: 'M1.8 7.5h2.2l1.6-3.8L8 10.6l1.7-3.1h2.5' } }
        ]);
      case 'claude':
        return createSvg('0 0 16 16', [
          { tag: 'path', attrs: { d: 'M8 1.6v12.8M2.5 4.8l11 6.4M13.5 4.8l-11 6.4', 'stroke-width': '1.6' } }
        ]);
      case 'chrome':
        return createSvg('0 0 16 16', [
          { tag: 'circle', attrs: { cx: '8', cy: '8', r: '6' } },
          { tag: 'circle', attrs: { cx: '8', cy: '8', r: '2.3' } },
          { tag: 'path', attrs: { d: 'M8 5.7h5.6M6 9.1L3.2 4.3M10 9.1l-2.8 4.8' } }
        ]);
      case 'terminal':
        return createSvg('0 0 16 16', [
          { tag: 'rect', attrs: { x: '1.8', y: '2.4', width: '12.4', height: '11.2', rx: '2' } },
          { tag: 'path', attrs: { d: 'M4.5 6.3L6.8 8 4.5 9.7M8.3 9.8h2.8' } }
        ]);
      case 'diff':
        return createSvg('0 0 16 16', [
          { tag: 'rect', attrs: { x: '2', y: '2', width: '12', height: '12', rx: '2' } },
          { tag: 'path', attrs: { d: 'M5.5 6.2h5M8 4v4.4M5.5 11.2h5' } }
        ]);
      case 'gauge':
        return createSvg('0 0 16 16', [
          { tag: 'path', attrs: { d: 'M3 12a5.5 5.5 0 1 1 10 0' } },
          { tag: 'path', attrs: { d: 'M8 9l3-3.2' } }
        ]);
      case 'chat':
        return createSvg('0 0 16 16', [
          { tag: 'path', attrs: { d: 'M2.5 3.5h11v7.5H7l-3.5 2.5V11h-1Z' } }
        ]);
      case 'clock':
        return createSvg('0 0 14 14', [
          { tag: 'circle', attrs: { cx: '7', cy: '7', r: '5.5' } },
          { tag: 'path', attrs: { d: 'M7 3.8v3.4l2.3 1.4' } }
        ]);
      case 'lock':
        return createSvg('0 0 14 14', [
          { tag: 'rect', attrs: { x: '3', y: '6.2', width: '8', height: '5.8', rx: '1.3' } },
          { tag: 'path', attrs: { d: 'M4.8 6.2V4.6a2.2 2.2 0 0 1 4.4 0v1.6' } }
        ]);
      case 'mic':
        return createSvg('0 0 14 14', [
          { tag: 'rect', attrs: { x: '5.2', y: '1.6', width: '3.6', height: '6.2', rx: '1.8' } },
          { tag: 'path', attrs: { d: 'M3.2 6.8a3.8 3.8 0 0 0 7.6 0M7 10.6v2' } }
        ]);
      case 'cam':
        return createSvg('0 0 16 14', [
          { tag: 'rect', attrs: { x: '1.5', y: '3', width: '9.5', height: '8', rx: '1.8' } },
          { tag: 'path', attrs: { d: 'M11 5.6l3.5-2v6.8l-3.5-2Z' } }
        ]);
      case 'downloads':
        return createSvg('0 0 14 14', [
          { tag: 'circle', attrs: { cx: '7', cy: '7', r: '5.5' } },
          { tag: 'path', attrs: { d: 'M7 4.2v4.6M4.9 7.1L7 9.2l2.1-2.1' } }
        ]);
      case 'clipboard':
        return createSvg('0 0 14 14', [
          { tag: 'rect', attrs: { x: '3', y: '2.6', width: '8', height: '9.6', rx: '1.5' } },
          { tag: 'path', attrs: { d: 'M5.2 2.6h3.6v1.4H5.2Z' } }
        ]);
      case 'settings':
        return createSvg('0 0 16 16', [
          { tag: 'circle', attrs: { cx: '8', cy: '8', r: '2.2' } },
          { tag: 'path', attrs: { d: 'M8 1.6v1.3M8 13.1v1.3M3.2 3.5l1 1M11.8 11.5l1 1M1.6 8h1.3M13.1 8h1.3M3.2 12.5l1-1M11.8 4.5l1-1' } }
        ]);
      case 'shield':
        return createSvg('0 0 14 14', [
          { tag: 'path', attrs: { d: 'M7 1.4l4.8 1.8v3.6c0 3-2 4.8-4.8 5.8-2.8-1-4.8-2.8-4.8-5.8V3.2Z' } }
        ]);
      case 'wave':
        return createSvg('0 0 14 14', [
          { tag: 'path', attrs: { d: 'M2.5 5.2v3.6M5 3.4v7.2M7.5 2.2v9.6M10 4v6M12 5.4v3.2' } }
        ]);
      case 'chevron':
      default:
        return createSvg('0 0 12 12', [
          { tag: 'path', attrs: { d: 'M4.5 2.5L8 6L4.5 9.5' } }
        ]);
    }
  }

  /** @type {Record<string, any>} */
  const SPACES = {
    web: {
      kind: 'sandbox',
      iconClass: 'space-icon--web',
      running: true,
      tier: 'Standard',
      name: { 'zh-Hans': 'Web 前端与测试', en: 'Web & Playwright' },
      compute: 'Standard · 4C · 4.0 GB',
      ramLive: '1.8 GB/3.9 GB',
      disk: '40.0 GB',
      tz: 'Asia/Shanghai',
      clock: '2026-12-29 23:42',
      workspace: 'readonly',
      network: 'proxy',
      downloads: true,
      clipboard: true,
      ime: 'zh',
      camera: false,
      mic: false,
      shortcut: true
    },
    tunnel: {
      kind: 'tunnel',
      iconClass: 'space-icon--tunnel',
      running: true,
      tier: 'VPS',
      name: { 'zh-Hans': 'membership-service', en: 'membership-service' },
      compute: 'VPS Tunnel · TLS 1.3',
      ramLive: '42 ms · Local',
      disk: '0 MB uploaded',
      tz: 'Asia/Shanghai',
      clock: 'TLS · Zero-Upload',
      workspace: 'live',
      network: 'proxy',
      downloads: false,
      clipboard: false,
      ime: 'zh',
      camera: false,
      mic: false,
      shortcut: true
    },
    java: {
      kind: 'sandbox',
      iconClass: 'space-icon--java',
      running: false,
      tier: 'Performance',
      name: { 'zh-Hans': 'Java 后端服务', en: 'Java Backend Space' },
      compute: 'Performance · 6C · 8.0 GB',
      ramLive: '3.2 GB/8.0 GB',
      disk: '6.0 GB',
      tz: 'America/New_York',
      clock: '2026-12-29 10:42',
      workspace: 'isolated',
      network: 'proxy',
      downloads: false,
      clipboard: false,
      ime: 'en',
      camera: false,
      mic: false,
      shortcut: true
    },
    audit: {
      kind: 'sandbox',
      iconClass: 'space-icon--audit',
      running: false,
      tier: 'Lite',
      name: { 'zh-Hans': '私密代码审计', en: 'Private Code Audit' },
      compute: 'Lite · 2C · 3.0 GB',
      ramLive: '1.1 GB/3.0 GB',
      disk: '3.0 GB',
      tz: 'Asia/Shanghai',
      clock: '2026-12-29 23:42',
      workspace: 'isolated',
      network: 'offline',
      downloads: false,
      clipboard: false,
      ime: 'zh',
      camera: false,
      mic: false,
      shortcut: true
    }
  };

  const TUNNEL_TURNS = [
    {
      id: 't1',
      tag: 'Turn 01 · Read-only scan',
      prompt: {
        'zh-Hans': '给会员卡购买接口增加重复购买校验，并补充单元测试；先别改动本地未提交代码。',
        en: 'Add duplicate-purchase validation to the membership checkout API with unit tests; preserve uncommitted local edits.'
      },
      reply: {
        'zh-Hans': '已通过受控执行器检索本地 3 个文件（仅回传命中摘要，未上传仓库），确认 PurchaseService.java 缺少幂等键与活跃订单查重逻辑。',
        en: 'Scanned 3 local files via the scoped runner (concise excerpts only; zero repo upload). Confirmed PurchaseService.java lacks idempotency checks.'
      },
      tool: 'rg "purchaseMembership" src/main/java (3 hits · 1.2 KB)'
    },
    {
      id: 't2',
      tag: 'Turn 02 · Patch proposal',
      prompt: {
        'zh-Hans': '生成基于当前磁盘哈希的最小补丁，等待我批准后再写入。',
        en: 'Generate a minimal hash-guarded patch and wait for my approval before writing to disk.'
      },
      reply: {
        'zh-Hans': '已生成 PurchaseService.java 的增量 Diff 补丁（sha256 基线已锁定）。请切换至「Diff 审批」标签查看并批准写入。',
        en: 'Prepared an incremental Diff for PurchaseService.java locked to its current SHA-256 baseline. Open "Diff Gate" to review and approve.'
      },
      tool: 'patch.stage PurchaseService.java (+14 / -2 · awaiting approval)'
    },
    {
      id: 't3',
      tag: 'Turn 03 · Verification plan',
      prompt: {
        'zh-Hans': '批准后仅运行 PurchaseServiceTest，不要触发数据库迁移。',
        en: 'After approval, run PurchaseServiceTest only without touching database migrations.'
      },
      reply: {
        'zh-Hans': '已加入验证队列：mvn -Dtest=PurchaseServiceTest test。在未点击批准前不会修改文件或执行命令。',
        en: 'Queued: mvn -Dtest=PurchaseServiceTest test. No file write or test execution happens until you approve.'
      },
      tool: 'exec.plan maven-test (gated · awaiting Diff sign-off)'
    }
  ];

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
          '独立 Seatbelt 沙箱策略约束工作进程权限边界',
          '默认禁用自动剪贴板同步，支持空间独立窗口与 Mac/Linux 快捷键映射'
        ],
        en: [
          'Virtio-GPU 3D acceleration, 5K/6K 1:1 scanout, and non-root user session',
          'Seatbelt sandbox policy constrains worker process privileges',
          'Clipboard disabled by default with pop-out windows and ergonomic shortcuts'
        ]
      }
    },
    vsock: {
      title: { 'zh-Hans': 'AF_VSOCK 51234 / 51235 白名单控制平面', en: 'AF_VSOCK 51234 / 51235 Allowlisted Control Plane' },
      badge: 'C11 guestd & ptyd · Max 256 KiB',
      desc: {
        'zh-Hans': '宿主 Swift 客户端与 Guest 内零外部依赖的 C11 守护进程通过 4 字节大端长度头帧通信：51234 端口承载白名单 RPC（含唤醒后 clock.sync 校时），51235 端口承载原生 PTY 与受管探针通道。',
        en: 'Host Swift communicates with zero-dependency C11 Guest daemons over 4-byte length-prefixed frames: port 51234 for allowlisted RPC (including wake clock.sync) and port 51235 for native PTY.'
      },
      rules: {
        'zh-Hans': [
          '禁止 system()/popen()，仅通过 fork() + execve() 执行硬编码受管脚本',
          '明确拒绝 host.exec 及任何未列入白名单的 RPC 方法或超限帧（> 256 KiB）',
          '校验协议版本、环境 ID 绑定与字符串长度边界'
        ],
        en: [
          'Forbids system()/popen(); uses fork()+execve() with hardcoded paths',
          'Explicitly rejects host.exec, non-allowlisted RPC methods, and frames > 256 KiB',
          'Validates protocol version, environmentId binding, and field bounds'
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
          '本地 IDEA / VS Code 打开成果时提醒使用“不信任项目模式”审查'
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
        'zh-Hans': '通过 VZFileHandleNetworkDeviceAttachment 在 Host 侧统一实施网络策略，支持多格式代理订阅、Fake-IP 远端 DNS 解析防泄漏，并结合 6 维风险评分与 7 天跨空间出口守卫保护账号安全。',
        en: 'Enforces network policy inside trusted Host user space via VZFileHandleNetworkDeviceAttachment, with multi-format proxy subscriptions, Fake-IP remote DNS, and 6-dim risk scoring.'
      },
      rules: {
        'zh-Hans': [
          '支持 Offline / Direct / HTTP CONNECT / SOCKS5（远端域名解析），口令存 Keychain',
          '默认阻断 10.0.0.0/8、172.16.0.0/12、192.168.0.0/16 与宿主回环',
          '代理故障或不可达时立即进入 PolicyBlocked 状态，绝不静默回退直连'
        ],
        en: [
          'Supports Offline, Direct, HTTP CONNECT & SOCKS5 (remote DNS; Keychain creds)',
          'Blocks RFC1918 private subnets & host loopback by default',
          'Transitions to PolicyBlocked on proxy failure — never falls back to direct'
        ]
      }
    },
    tunnel: {
      title: { 'zh-Hans': 'VPS Tunnel 零整仓上传远程通道', en: 'VPS Tunnel Zero-Upload Remote Channel' },
      badge: 'TLS 1.3 · WebSocket · Diff Gate',
      desc: {
        'zh-Hans': '连接用户自备的 VPS 服务端，项目权威副本始终留在 Mac 授权目录内，默认不复制完整仓库。所有检索仅回传命中摘要，任何文件补丁与测试命令均须经过哈希校验与逐项审批。',
        en: 'Connects to your self-hosted VPS while keeping the authoritative project copy on your Mac. Searches return concise excerpts only; writes and test runs require hash checks and explicit approvals.'
      },
      rules: {
        'zh-Hans': [
          '按目录单独授权，绝不执行隐式 git stash / reset 或全仓打包上传',
          '写入前重新核对文件路径、内容 SHA-256 与用户 Diff 批准状态',
          '内置左侧轮次刻度导航、书签预览与远端 Session/Weekly 额度监控'
        ],
        en: [
          'Per-directory grants with zero implicit stash, reset, or full-repo upload',
          'Re-verifies paths, content SHA-256, and user Diff sign-off before writes',
          'Built-in turn minimap rail, bookmarks, and Session/Weekly quota view'
        ]
      }
    }
  };

  let activeSpaceId = 'web';
  let activeSandboxTab = 'claude'; // 'claude' | 'chrome' | 'terminal'
  let activeTunnelTab = 'stream'; // 'stream' | 'diff' | 'quota'
  let activeTurnId = 't1';
  let diffApprovalState = 'pending'; // 'pending' | 'approved' | 'rejected'
  let viewMode = 'desktop'; // 'desktop' | 'settings'
  let settingsTab = 'overview'; // 'overview' | 'workspace' | 'network' | 'privacy'
  let activeChannelId = 'view';

  /**
   * 创建一个附带 className 与纯文本内容的 DOM 元素。
   * Creates an element with optional className and textContent.
   *
   * Time: O(1) Space: O(1)
   * @param {string} tag HTML 标签名
   * @param {string} [className] CSS 类名
   * @param {string} [text] 纯文本内容
   * @returns {HTMLElement}
   */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  /**
   * 为水平方向 Tab 或按钮组添加 ArrowLeft/ArrowRight/Home/End 键盘导航。
   * Attaches ArrowLeft/ArrowRight/Home/End roving keyboard focus support.
   *
   * Time: O(K) per keydown where K is control count. Space: O(1).
   * @param {HTMLElement} group 按钮组容器
   * @param {string} selector 子按钮选择器
   * @returns {void}
   */
  function bindHorizontalArrowNav(group, selector) {
    group.addEventListener('keydown', (e) => {
      const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
      if (!keys.includes(e.key)) {
        return;
      }
      const items = Array.from(group.querySelectorAll(selector));
      const idx = items.indexOf(document.activeElement);
      if (idx === -1 || items.length === 0) {
        return;
      }
      e.preventDefault();
      let nextIdx = idx;
      if (e.key === 'ArrowRight') {
        nextIdx = (idx + 1) % items.length;
      } else if (e.key === 'ArrowLeft') {
        nextIdx = (idx - 1 + items.length) % items.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = items.length - 1;
      }
      items[nextIdx].focus();
      items[nextIdx].click();
    });
  }

  /**
   * 格式化工作区与网络标签。
   * Resolves localized labels for Workspace and Network policy.
   *
   * Time: O(1) Space: O(1)
   * @param {any} space 空间对象
   * @param {boolean} isEn 是否英文
   * @returns {{wsLabel: string, netLabel: string}}
   */
  function getSpaceLabels(space, isEn) {
    const wsMap = {
      isolated: isEn ? 'Zero-Mount Isolated' : '零挂载隔离',
      readonly: isEn ? 'Read-Only VirtioFS' : 'VirtioFS 只读',
      live: isEn ? 'Scoped Local Folder' : '受控本地目录'
    };
    const netMap = {
      proxy: space.kind === 'tunnel' ? 'TLS 1.3 · WebSocket' : 'HTTP CONNECT',
      direct: isEn ? 'Direct · LAN Blocked' : '直连 · 私网已拦截',
      offline: isEn ? 'Offline (No NIC)' : '完全离线（无网卡）'
    };
    return {
      wsLabel: wsMap[space.workspace] || wsMap.isolated,
      netLabel: netMap[space.network] || netMap.proxy
    };
  }

  /**
   * 渲染左侧边栏空间列表（无嵌套交互元素，符合 ARIA list/listitem 规范）。
   * Renders the left sidebar space list using non-nested listitem + button controls.
   *
   * Time: O(S) where S is number of spaces (4). Space: O(S).
   * @param {'zh-Hans' | 'en'} lang 当前语言
   * @returns {void}
   */
  function renderSidebar(lang) {
    const listEl = document.getElementById('sim-space-list');
    if (!listEl) {
      return;
    }
    listEl.replaceChildren();

    Object.entries(SPACES).forEach(([id, space]) => {
      const selected = id === activeSpaceId;
      const isTunnel = space.kind === 'tunnel';

      const row = el('div', 'space-row');
      row.setAttribute('role', 'listitem');
      row.setAttribute('data-space-id', id);
      row.setAttribute('data-selected', String(selected));

      const selectBtn = el('button', 'space-select-btn');
      selectBtn.type = 'button';
      if (selected) {
        selectBtn.setAttribute('aria-current', 'true');
      }

      const iconWrap = el('span', `space-icon ${space.iconClass}`);
      iconWrap.appendChild(makeIcon(isTunnel ? 'tunnel' : 'monitor'));

      const meta = el('span', 'space-meta');
      const nameLine = el('span', 'space-name-line');
      nameLine.appendChild(el('span', 'space-name', space.name[lang]));
      if (isTunnel) {
        nameLine.appendChild(el('span', 'space-kind-badge', 'VPS'));
      }

      const subEl = el('span', 'space-sub');
      const dotClass = isTunnel
        ? 'space-dot space-dot--tunnel'
        : (space.running ? 'space-dot space-dot--live' : 'space-dot');
      const dot = el('span', dotClass);
      const statusText = el(
        'span',
        '',
        space.running ? `${space.tier} · ${space.ramLive}` : space.tier
      );
      subEl.append(dot, statusText);
      meta.append(nameLine, subEl);
      selectBtn.append(iconWrap, meta);

      selectBtn.addEventListener('click', () => {
        activeSpaceId = id;
        viewMode = 'desktop';
        renderSimulator();
      });

      const actions = el('div', 'space-actions');
      if (!isTunnel) {
        const playBtn = el('button', 'space-act-btn');
        playBtn.type = 'button';
        playBtn.setAttribute('aria-label', lang === 'en' ? `Start ${space.name.en}` : `启动 ${space.name['zh-Hans']}`);
        playBtn.appendChild(makeIcon('play'));
        playBtn.addEventListener('click', () => {
          space.running = true;
          activeSpaceId = id;
          viewMode = 'desktop';
          renderSimulator();
        });

        const stopBtn = el('button', 'space-act-btn');
        stopBtn.type = 'button';
        stopBtn.setAttribute('aria-label', lang === 'en' ? `Stop ${space.name.en}` : `关闭 ${space.name['zh-Hans']}`);
        stopBtn.appendChild(makeIcon('power'));
        stopBtn.addEventListener('click', () => {
          space.running = false;
          activeSpaceId = id;
          viewMode = 'desktop';
          renderSimulator();
        });

        const pulseBtn = el('button', space.running ? 'space-act-btn space-act-btn--live' : 'space-act-btn');
        pulseBtn.type = 'button';
        pulseBtn.setAttribute('aria-label', lang === 'en' ? `Health status for ${space.name.en}` : `查看 ${space.name['zh-Hans']} 健康状态`);
        pulseBtn.appendChild(makeIcon('pulse'));
        pulseBtn.addEventListener('click', () => {
          activeSpaceId = id;
          viewMode = 'settings';
          settingsTab = 'privacy';
          renderSimulator();
        });

        actions.append(playBtn, stopBtn, pulseBtn);
      }

      row.append(selectBtn, actions);
      listEl.appendChild(row);
    });
  }

  /**
   * 渲染顶部工具栏（自动适配 Sandbox、VPS Tunnel 与 Space Settings 三种模式）。
   * Renders the detail toolbar for Sandbox, VPS Tunnel, or Space Settings view.
   *
   * Time: O(1) Space: O(1)
   * @param {any} space 当前空间
   * @param {'zh-Hans' | 'en'} lang 当前语言
   * @returns {void}
   */
  function renderToolbar(space, lang) {
    const bar = document.getElementById('sim-toolbar');
    if (!bar) {
      return;
    }
    const isEn = lang === 'en';
    bar.replaceChildren();

    if (viewMode === 'settings') {
      const leading = el('div', 'mac-toolbar-leading');
      leading.appendChild(el('span', 'mac-toolbar-title', isEn ? 'Space Settings' : '空间设置'));

      const center = el('div', 'mac-toolbar-center');
      const switcher = el('div', 'mac-app-switcher');
      switcher.setAttribute('role', 'tablist');
      switcher.setAttribute('aria-label', isEn ? 'Settings sections' : '设置分类');

      const settingTabs = [
        { id: 'overview', label: isEn ? 'Overview' : '概览' },
        { id: 'workspace', label: isEn ? 'Workspace' : '工作区' },
        { id: 'network', label: isEn ? 'Network' : '网络' },
        { id: 'privacy', label: isEn ? 'Health & Privacy' : '健康与隐私' }
      ];
      settingTabs.forEach((st) => {
        const btn = el('button', 'sim-tab', st.label);
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(st.id === settingsTab));
        btn.addEventListener('click', () => {
          settingsTab = st.id;
          renderSimulator();
        });
        switcher.appendChild(btn);
      });
      bindHorizontalArrowNav(switcher, '[role="tab"]');
      center.appendChild(switcher);

      const backBtn = el('button', 'mac-back-btn', isEn ? '‹ Back to Space' : '‹ 返回桌面');
      backBtn.type = 'button';
      backBtn.addEventListener('click', () => {
        viewMode = 'desktop';
        renderSimulator();
      });

      bar.append(leading, center, backBtn);
      return;
    }

    // VPS Tunnel 专用工具栏 / Dedicated VPS Tunnel toolbar
    if (space.kind === 'tunnel') {
      const leading = el('div', 'mac-toolbar-leading');
      leading.append(
        el('span', 'space-dot space-dot--tunnel'),
        el('span', 'mac-toolbar-title', space.name[lang])
      );

      const center = el('div', 'mac-toolbar-center');
      const switcher = el('div', 'mac-app-switcher');
      switcher.setAttribute('role', 'tablist');
      switcher.setAttribute('aria-label', isEn ? 'Tunnel views' : 'Tunnel 视图');

      const tunnelTabs = [
        { id: 'stream', icon: 'chat', label: isEn ? 'Session' : '会话流' },
        { id: 'diff', icon: 'diff', label: isEn ? 'Diff Gate' : 'Diff 审批' },
        { id: 'quota', icon: 'gauge', label: isEn ? 'Quota' : '远端额度' }
      ];
      tunnelTabs.forEach((t) => {
        const btn = el('button', 'sim-tab sim-tab--tunnel');
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(t.id === activeTunnelTab));
        btn.append(makeIcon(t.icon), el('span', '', t.label));
        btn.addEventListener('click', () => {
          activeTunnelTab = t.id;
          renderSimulator();
        });
        switcher.appendChild(btn);
      });
      bindHorizontalArrowNav(switcher, '[role="tab"]');

      const statusPill = el('span', 'mac-clock-pill mac-clock-pill--tunnel');
      statusPill.append(makeIcon('lock'), el('span', '', isEn ? 'TLS · Zero-Upload' : 'TLS · 零整仓上传'));
      center.append(switcher, statusPill);

      const actions = el('div', 'mac-toolbar-actions');
      const gearBtn = el('button', 'mac-tool-btn');
      gearBtn.type = 'button';
      gearBtn.setAttribute('aria-label', isEn ? 'Space settings' : '空间设置');
      gearBtn.appendChild(makeIcon('settings'));
      gearBtn.addEventListener('click', () => {
        viewMode = 'settings';
        settingsTab = 'privacy';
        renderSimulator();
      });
      actions.appendChild(gearBtn);
      bar.append(leading, center, actions);
      return;
    }

    // 本地 Sandbox 工具栏 / Local Sandbox toolbar
    const leading = el('div', 'mac-toolbar-leading');
    leading.append(
      el('span', space.running ? 'space-dot space-dot--live' : 'space-dot'),
      el('span', 'mac-toolbar-title', space.name[lang])
    );

    const center = el('div', 'mac-toolbar-center');
    const switcher = el('div', 'mac-app-switcher');
    switcher.setAttribute('role', 'tablist');
    switcher.setAttribute('aria-label', isEn ? 'Guest applications' : '空间应用');
    switcher.setAttribute('data-stopped', String(!space.running));

    const tabs = [
      { id: 'claude', icon: 'claude', label: 'Claude' },
      { id: 'chrome', icon: 'chrome', label: 'Chrome' },
      { id: 'terminal', icon: 'terminal', label: isEn ? 'Terminal' : '终端' }
    ];
    tabs.forEach((t) => {
      const btn = el('button', 'sim-tab');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(space.running && t.id === activeSandboxTab));
      btn.append(makeIcon(t.icon), el('span', '', t.label));
      btn.addEventListener('click', () => {
        activeSandboxTab = t.id;
        if (!space.running) {
          space.running = true;
        }
        renderSimulator();
      });
      switcher.appendChild(btn);
    });
    bindHorizontalArrowNav(switcher, '[role="tab"]');

    const clockPill = el('span', 'mac-clock-pill');
    clockPill.append(makeIcon('clock'), el('span', '', space.clock));
    center.append(switcher, clockPill);

    const actions = el('div', 'mac-toolbar-actions');
    const toggles = [
      { key: 'mic', icon: 'mic', label: isEn ? 'Microphone' : '麦克风' },
      { key: 'camera', icon: 'cam', label: isEn ? 'Camera' : '摄像头' },
      { key: 'downloads', icon: 'downloads', label: isEn ? 'Downloads sync' : '下载同步' },
      { key: 'clipboard', icon: 'clipboard', label: isEn ? 'Clipboard sync' : '剪贴板' }
    ];
    toggles.forEach((item) => {
      const btn = el('button', 'mac-tool-btn');
      btn.type = 'button';
      btn.setAttribute('aria-label', item.label);
      btn.setAttribute('aria-pressed', String(Boolean(space[item.key])));
      btn.appendChild(makeIcon(item.icon));
      btn.addEventListener('click', () => {
        space[item.key] = !space[item.key];
        renderSimulator();
      });
      actions.appendChild(btn);
    });

    const imeBtn = el('button', 'mac-tool-btn mac-tool-btn--ime', space.ime === 'zh' ? '中' : 'EN');
    imeBtn.type = 'button';
    imeBtn.setAttribute('aria-label', isEn ? 'Input Method (fcitx5)' : '输入法切换 (fcitx5)');
    imeBtn.setAttribute('aria-pressed', String(space.ime === 'zh'));
    imeBtn.addEventListener('click', () => {
      space.ime = space.ime === 'zh' ? 'en' : 'zh';
      renderSimulator();
    });

    const cmdBtn = el('button', 'mac-tool-btn', '⌘');
    cmdBtn.type = 'button';
    cmdBtn.setAttribute('aria-label', isEn ? 'macOS shortcut remap' : 'Mac 快捷键映射');
    cmdBtn.setAttribute('aria-pressed', String(space.shortcut));
    cmdBtn.addEventListener('click', () => {
      space.shortcut = !space.shortcut;
      renderSimulator();
    });

    const gearBtn = el('button', 'mac-tool-btn');
    gearBtn.type = 'button';
    gearBtn.setAttribute('aria-label', isEn ? 'Space settings' : '空间设置');
    gearBtn.appendChild(makeIcon('settings'));
    gearBtn.addEventListener('click', () => {
      viewMode = 'settings';
      settingsTab = 'overview';
      renderSimulator();
    });

    actions.append(imeBtn, cmdBtn, gearBtn);
    bar.append(leading, center, actions);
  }

  /**
   * 渲染「已停止」阶段卡。
   * Renders the Stopped Stage Card with 2x2 pre-flight tiles.
   *
   * Time: O(1) Space: O(1)
   * @param {HTMLElement} viewport 视口容器
   * @param {any} space 当前空间
   * @param {'zh-Hans' | 'en'} lang 语言
   * @returns {void}
   */
  function renderStoppedStage(viewport, space, lang) {
    const isEn = lang === 'en';
    const labels = getSpaceLabels(space, isEn);

    const stage = el('div', 'stage-stopped');
    const card = el('div', 'stage-card');

    const emblem = el('div', `stage-emblem ${space.iconClass}`);
    emblem.appendChild(makeIcon('monitor'));

    const pill = el('span', 'stage-pill', isEn ? 'Stopped' : '已停止');
    const title = el('h3', 'stage-title', space.name[lang]);
    const sub = el(
      'p',
      'stage-sub',
      isEn ? 'Start this environment to inspect the isolated Debian desktop session.' : '启动环境后，在这里查看 Debian 的图形会话。'
    );

    const grid = el('div', 'stage-spec-grid');
    const specs = [
      { k: isEn ? 'Compute Profile' : '计算规格', v: space.compute, tab: 'overview' },
      { k: isEn ? 'Network Policy' : '网络策略', v: labels.netLabel, tab: 'network' },
      { k: isEn ? 'Workspace' : '工作区', v: labels.wsLabel, tab: 'workspace' },
      { k: isEn ? 'Region & Disk' : '区域与磁盘', v: `${space.tz} · ${space.disk}`, tab: 'overview' }
    ];
    specs.forEach((sp) => {
      const tile = el('button', 'stage-spec-tile');
      tile.type = 'button';
      const head = el('span', 'stage-spec-head');
      head.append(el('span', '', sp.k), makeIcon('chevron'));
      tile.append(head, el('strong', 'stage-spec-val', sp.v));
      tile.addEventListener('click', () => {
        viewMode = 'settings';
        settingsTab = sp.tab;
        renderSimulator();
      });
      grid.appendChild(tile);
    });

    const startBtn = el('button', 'stage-start-btn');
    startBtn.type = 'button';
    const playBadge = el('span', 'stage-play-badge');
    playBadge.appendChild(makeIcon('play'));
    startBtn.append(
      el('span', '', isEn ? 'Start Environment' : '启动环境'),
      playBadge
    );
    startBtn.addEventListener('click', () => {
      space.running = true;
      renderSimulator();
    });

    const secRow = el('div', 'stage-secondary-row');
    const settingsBtn = el('button', 'stage-sec-btn');
    settingsBtn.type = 'button';
    settingsBtn.append(makeIcon('settings'), el('span', '', isEn ? 'Space Settings' : '空间设置'));
    settingsBtn.addEventListener('click', () => {
      viewMode = 'settings';
      settingsTab = 'overview';
      renderSimulator();
    });

    const privacyBtn = el('button', 'stage-sec-btn');
    privacyBtn.type = 'button';
    privacyBtn.append(makeIcon('shield'), el('span', '', isEn ? 'Health & Privacy' : '健康与隐私'));
    privacyBtn.addEventListener('click', () => {
      viewMode = 'settings';
      settingsTab = 'privacy';
      renderSimulator();
    });

    secRow.append(settingsBtn, privacyBtn);
    card.append(emblem, pill, title, sub, grid, startBtn, secRow);
    stage.appendChild(card);
    viewport.appendChild(stage);
  }

  /**
   * 渲染 Debian 虚拟机内 Claude Desktop (Code) 界面。
   * Renders the Claude Desktop GUI inside the isolated Debian VM.
   *
   * Time: O(1) Space: O(1)
   * @param {HTMLElement} viewport 视口容器
   * @param {any} space 当前空间
   * @param {'zh-Hans' | 'en'} lang 语言
   * @returns {void}
   */
  function renderClaudeDesktop(viewport, space, lang) {
    const isEn = lang === 'en';
    const wrap = el('div', 'guest-claude');

    const nav = el('div', 'claude-nav');
    const navTop = el('div', 'claude-nav-top');
    navTop.appendChild(el('span', '', 'Claude'));
    const modePills = el('div', 'claude-mode-pills');
    modePills.append(el('span', '', 'Chat'), el('span', 'is-active', 'Code'));
    navTop.appendChild(modePills);

    const newBtn = el('div', 'claude-new-btn', isEn ? '+  New session' : '+  新建会话');
    const navItems = ['Search', 'Projects', 'Your library', 'Plugins'].map((label) =>
      el('div', 'claude-nav-item', label)
    );
    const recentsHead = el('div', 'claude-recents-head', 'Recents ›');
    const recents = (isEn
      ? ['Refactor OAuth callback isolation', 'Verify 12 SEC boundary tests']
      : ['隔离测试 OAuth 回调链路', '运行 12 项实机安全边界验收']
    ).map((t) => el('div', 'claude-recent-item', t));

    const navFooter = el('div', 'claude-nav-footer');
    navFooter.append(el('i', '', 'C'), el('span', '', 'claude · Debian ARM64'));

    nav.append(navTop, newBtn, ...navItems, recentsHead, ...recents, navFooter);

    const main = el('div', 'claude-main');
    const x11Bar = el('div', 'guest-x11-bar');
    x11Bar.append(el('span', '', '—'), el('span', '', '□'), el('span', '', '×'));

    const center = el('div', 'claude-center');
    const greeting = el('div', 'claude-greeting');
    greeting.append(makeIcon('claude'), el('span', '', 'Welcome'));

    const composer = el('div', 'claude-composer');
    composer.appendChild(
      el('div', 'claude-composer-placeholder', isEn ? 'How can I help you today?' : '今天想让 Claude 在隔离环境中做什么？')
    );
    const compRow = el('div', 'claude-composer-row');
    const compTools = el('span', space.mic ? 'claude-composer-tools claude-composer-tools--active' : 'claude-composer-tools');
    if (space.mic) {
      compTools.append(makeIcon('mic'), el('span', '', isEn ? 'Mic Shared' : '麦克风已开启'), makeIcon('wave'));
    } else {
      compTools.append(makeIcon('mic'), makeIcon('wave'));
    }
    compRow.append(el('span', '', '+'), compTools);
    composer.appendChild(compRow);

    const subRow = el('div', 'claude-sub-row');
    const labels = getSpaceLabels(space, isEn);
    subRow.append(
      el('span', '', `/mnt/agentspace · ${labels.wsLabel} ⌄`),
      el('span', '', 'Opus 4.6 · Isolated')
    );

    const artifacts = el('div', 'claude-artifacts');
    const artHead = el('div', 'claude-artifacts-head');
    artHead.append(
      el('span', '', isEn ? 'Recent artifacts' : '最近产物'),
      el('span', '', isEn ? 'View all' : '查看全部')
    );
    const cards = el('div', 'claude-cards');
    const cardData = isEn
      ? [
          ['PathGuard Test Report', '~/.ssh & ~/.aws blocked'],
          ['PacketGateway Egress Log', labels.netLabel],
          ['Unit Suite · 42 passed', '0 host paths touched']
        ]
      : [
          ['PathGuard 隔离测试', '已硬拦截 ~/.ssh 与钥匙串'],
          ['PacketGateway 出口守卫', labels.netLabel],
          ['单元测试 42/42 通过', '宿主机文件零变更']
        ];
    cardData.forEach(([titleText, metaText]) => {
      const c = el('div', 'claude-card');
      const preview = el('div', 'claude-card-preview');
      preview.append(el('i'), el('i'), el('i'));
      c.append(preview, el('strong', '', titleText), el('span', '', metaText));
      cards.appendChild(c);
    });
    artifacts.append(artHead, cards);

    center.append(greeting, composer, subRow, artifacts);
    main.append(x11Bar, center);
    wrap.append(nav, main);
    viewport.appendChild(wrap);
  }

  /**
   * 渲染 Chrome ARM64 视图。
   * Renders the Chrome ARM64 window inside Guest.
   *
   * Time: O(1) Space: O(1)
   * @param {HTMLElement} viewport 视口容器
   * @param {any} space 当前空间
   * @param {'zh-Hans' | 'en'} lang 语言
   * @returns {void}
   */
  function renderChromeView(viewport, space, lang) {
    const isEn = lang === 'en';
    const labels = getSpaceLabels(space, isEn);
    const wrap = el('div', 'guest-chrome');

    const tabstrip = el('div', 'chrome-tabstrip');
    const x11Bar = el('div', 'guest-x11-bar');
    x11Bar.append(el('span', '', '—'), el('span', '', '□'), el('span', '', '×'));
    tabstrip.append(el('div', 'chrome-tab', 'AgentSpace Dev App · localhost:3000'), x11Bar);

    const omnibox = el('div', 'chrome-omnibox-bar');
    omnibox.append(
      el('div', 'chrome-url', 'http://127.0.0.1:3000/dashboard'),
      el('span', 'chrome-policy-badge', `Sandbox On · ${labels.netLabel}`)
    );

    const page = el('div', 'chrome-page');
    const c1 = el('div', 'chrome-app-card');
    const r1 = el('div', 'chrome-app-row');
    r1.append(
      el('strong', '', isEn ? 'Google Chrome ARM64 (Non-root user: claude)' : 'Google Chrome ARM64（非 root 用户 claude 运行）'),
      el('span', 'chrome-status-ok', isEn ? 'Playwright CDP · 42/42 Passed' : 'Playwright 联调就绪 · 42/42 通过')
    );
    c1.append(
      r1,
      el('p', 'stage-sub', isEn
        ? 'Isolated profile, WebRTC local-IP masked, DoH hardened. Zero cookies shared with your macOS Chrome.'
        : '独立浏览器配置、WebRTC 局域网屏蔽、DoH 加固。完全隔离宿主机个人 Chrome Cookie 与登录态。')
    );

    const c2 = el('div', 'chrome-app-card');
    c2.append(
      el('strong', '', isEn ? 'Cross-Boundary Isolation Telemetry' : '跨边界外设与下载状态'),
      el('p', 'stage-sub', isEn
        ? `Downloads: ${space.downloads ? 'Synced to ~/Downloads/AgentSpace' : 'Guest-only'} · Clipboard: ${space.clipboard ? 'Sanitized sync ON' : 'Isolated'}`
        : `下载目录：${space.downloads ? '安全同步至授权文件夹' : '仅保留在 Guest 磁盘'} · 剪贴板：${space.clipboard ? '图片净化同步已开启' : '默认隔离'}`)
    );

    page.append(c1, c2);
    wrap.append(tabstrip, omnibox, page);
    viewport.appendChild(wrap);
  }

  /**
   * 渲染 SwiftTerm 原生终端视图。
   * Renders the native SwiftTerm shell view.
   *
   * Time: O(1) Space: O(1)
   * @param {HTMLElement} viewport 视口容器
   * @param {any} space 当前空间
   * @param {'zh-Hans' | 'en'} lang 语言
   * @returns {void}
   */
  function renderTerminalView(viewport, space, lang) {
    const isEn = lang === 'en';
    const labels = getSpaceLabels(space, isEn);
    const term = el('div', 'guest-term');

    const header = el('div', 'guest-term-header');
    header.append(
      el('span', '', `SwiftTerm · Debian 13 ARM64 · user: claude (${space.name[lang]})`),
      el('span', '', 'AF_VSOCK 51235 · CJK IME Ready')
    );
    term.appendChild(header);

    const lines = isEn
      ? [
          ['claude@vm:~$', 'id && df -h /', 'guest-cmd'],
          ['out', 'uid=1000(claude) gid=1000(claude) · Ed25519 Manifest Verified', 'guest-muted'],
          ['claude@vm:~$', 'ls -la ~/.ssh ~/.aws ~/.1password 2>&1', 'guest-cmd'],
          ['out', 'ls: cannot access: No such file or directory (Host Keychain & SSH isolated)', 'guest-ok'],
          ['claude@vm:~$', 'curl -I --connect-timeout 2 http://192.168.1.1', 'guest-cmd'],
          ['out', `PacketGateway: RFC1918 blocked (${labels.netLabel})`, 'guest-warn'],
          ['claude@vm:~$', 'ls /mnt/agentspace', 'guest-cmd'],
          ['out', `Policy: ${labels.wsLabel}`, 'guest-info']
        ]
      : [
          ['claude@vm:~$', 'id && df -h /', 'guest-cmd'],
          ['out', 'uid=1000(claude) gid=1000(claude) · Ed25519 镜像校验通过', 'guest-muted'],
          ['claude@vm:~$', 'ls -la ~/.ssh ~/.aws ~/.1password 2>&1', 'guest-cmd'],
          ['out', '无法访问：宿主 ~/.ssh、钥匙串与个人目录未注入虚拟机', 'guest-ok'],
          ['claude@vm:~$', 'curl -I --connect-timeout 2 http://192.168.1.1', 'guest-cmd'],
          ['out', `PacketGateway: 私网网段已被宿主网关拦截（${labels.netLabel}）`, 'guest-warn'],
          ['claude@vm:~$', 'ls /mnt/agentspace', 'guest-cmd'],
          ['out', `当前挂载策略：${labels.wsLabel}`, 'guest-info']
        ];

    lines.forEach(([promptText, bodyText, cls]) => {
      const row = el('div', 'guest-line');
      row.append(el('span', 'guest-prompt', promptText), el('span', cls, bodyText));
      term.appendChild(row);
    });
    viewport.appendChild(term);
  }

  /**
   * 渲染 VPS Tunnel 远程工作台视图（含左侧轮次刻度导航、Diff 审批与远端额度统计）。
   * Renders the VPS Tunnel workbench with turn minimap rail, interactive Diff gate, and quota view.
   *
   * Time: O(T) where T is number of mock turns (3). Space: O(1).
   * @param {HTMLElement} viewport 视口容器
   * @param {any} _space 当前空间
   * @param {'zh-Hans' | 'en'} lang 语言
   * @returns {void}
   */
  function renderTunnelView(viewport, _space, lang) {
    const isEn = lang === 'en';
    const wrap = el('div', 'guest-tunnel');

    // 左侧对话轮次刻度导航条 / Left turn minimap rail
    const rail = el('div', 'tunnel-minimap');
    rail.setAttribute('role', 'group');
    rail.setAttribute('aria-label', isEn ? 'Conversation turn navigator' : '对话轮次刻度导航');
    TUNNEL_TURNS.forEach((turn, idx) => {
      const tick = el('button', 'minimap-tick');
      tick.type = 'button';
      tick.setAttribute('aria-label', isEn ? `Jump to turn ${idx + 1}` : `跳转至第 ${idx + 1} 轮对话`);
      tick.setAttribute('aria-pressed', String(activeTunnelTab === 'stream' && activeTurnId === turn.id));
      tick.appendChild(el('i'));
      tick.addEventListener('click', () => {
        activeTunnelTab = 'stream';
        activeTurnId = turn.id;
        renderSimulator();
      });
      rail.appendChild(tick);
    });

    const main = el('div', 'tunnel-main');

    const banner = el('div', 'tunnel-banner');
    banner.append(
      el('span', 'tunnel-banner-path', '~/code/membership-service'),
      el('span', '', isEn ? 'Authoritative copy stays on Mac · 0 MB full-repo upload' : '项目权威副本留在 Mac · 未上传完整仓库')
    );
    main.appendChild(banner);

    if (activeTunnelTab === 'diff') {
      const diffCard = el('div', 'tunnel-diff-card');
      const diffHead = el('div', 'tunnel-diff-head');
      const statusMap = {
        pending: { cls: 'tunnel-diff-status', text: isEn ? 'Pending Approval' : '等待审批' },
        approved: { cls: 'tunnel-diff-status tunnel-diff-status--approved', text: isEn ? 'Approved · Ready to write' : '已批准 · 可安全落盘' },
        rejected: { cls: 'tunnel-diff-status tunnel-diff-status--rejected', text: isEn ? 'Rejected · Disk unchanged' : '已拒绝 · 磁盘未修改' }
      };
      const st = statusMap[diffApprovalState] || statusMap.pending;
      diffHead.append(
        el('span', '', 'src/main/java/service/PurchaseService.java'),
        el('span', st.cls, st.text)
      );

      const body = el('div', 'tunnel-diff-body');
      [
        ['', '  public Order purchaseMembership(String userId, String planId) {'],
        ['diff-line--del', '-     return orderRepository.save(Order.create(userId, planId));'],
        ['diff-line--add', '+     if (orderRepository.existsActiveByUserIdAndPlanId(userId, planId)) {'],
        ['diff-line--add', '+         throw new DuplicateMembershipException(userId, planId);'],
        ['diff-line--add', '+     }'],
        ['diff-line--add', '+     return orderRepository.save(Order.create(userId, planId));'],
        ['', '  }']
      ].forEach(([cls, text]) => {
        body.appendChild(el('div', cls ? `diff-line ${cls}` : 'diff-line', text));
      });

      const foot = el('div', 'tunnel-diff-actions');
      foot.appendChild(el('span', 'tunnel-diff-note', isEn ? 'SHA-256 baseline verified · local IDE edits preserved' : 'SHA-256 基线一致 · 保留你已有的本地改动'));

      const btns = el('div', 'tunnel-btn-group');
      const rejectBtn = el('button', 'tunnel-action-btn', isEn ? 'Reject' : '拒绝');
      rejectBtn.type = 'button';
      rejectBtn.addEventListener('click', () => {
        diffApprovalState = 'rejected';
        renderSimulator();
      });

      const approveBtn = el('button', 'tunnel-action-btn tunnel-action-btn--approve', isEn ? 'Approve Write' : '批准写入');
      approveBtn.type = 'button';
      approveBtn.addEventListener('click', () => {
        diffApprovalState = 'approved';
        renderSimulator();
      });

      btns.append(rejectBtn, approveBtn);
      foot.appendChild(btns);
      diffCard.append(diffHead, body, foot);
      main.appendChild(diffCard);
    } else if (activeTunnelTab === 'quota') {
      const qGrid = el('div', 'tunnel-quota-grid');
      const items = isEn
        ? [
            { label: '5-Hour Session Window', val: '28%', w: '28%', coral: false, sub: 'Resets in 2h 14m' },
            { label: 'Weekly Allowance', val: '61%', w: '61%', coral: true, sub: 'Self-hosted VPS · Opus 4.6' },
            { label: 'Tunnel Round-Trip Latency', val: '42 ms', w: '24%', coral: false, sub: 'TLS 1.3 · Direct persistent stream' },
            { label: 'Repo Bytes Uploaded', val: '0 MB', w: '2%', coral: false, sub: 'Excerpt-only scoped searches' }
          ]
        : [
            { label: '5 小时会话窗口额度', val: '28%', w: '28%', coral: false, sub: '2 小时 14 分后重置' },
            { label: '本周远端累计额度', val: '61%', w: '61%', coral: true, sub: '自有 VPS · Opus 4.6' },
            { label: 'Tunnel 往返延迟', val: '42 ms', w: '24%', coral: false, sub: 'TLS 1.3 长连接流式传输' },
            { label: '整仓上传体积', val: '0 MB', w: '2%', coral: false, sub: '仅回传命中摘要与必要代码段' }
          ];
      items.forEach((item) => {
        const card = el('div', 'tunnel-quota-card');
        card.append(
          el('span', 'tunnel-quota-label', item.label),
          el('strong', 'tunnel-quota-val', item.val)
        );
        const bar = el('div', item.coral ? 'tunnel-bar tunnel-bar--coral' : 'tunnel-bar');
        const fill = document.createElement('i');
        fill.style.setProperty('--w', item.w);
        bar.appendChild(fill);
        card.append(bar, el('span', 'tunnel-quota-label', item.sub));
        qGrid.appendChild(card);
      });
      main.appendChild(qGrid);
    } else {
      const stream = el('div', 'tunnel-stream');
      const selectedTurn = TUNNEL_TURNS.find((t) => t.id === activeTurnId) || TUNNEL_TURNS[0];
      const card = el('div', 'tunnel-turn-card');
      const head = el('div', 'tunnel-turn-head');
      head.append(
        el('span', 'tunnel-turn-tag', selectedTurn.tag),
        el('span', '', isEn ? 'Use left rail ticks to switch turns' : '点击左侧刻度条切换对话轮次')
      );
      card.append(
        head,
        el('p', '', selectedTurn.prompt[lang]),
        el('span', 'tunnel-tool-chip', selectedTurn.tool),
        el('p', 'stage-sub', selectedTurn.reply[lang])
      );
      stream.appendChild(card);

      const quickBtn = el('button', 'tunnel-action-btn tunnel-action-btn--approve', isEn ? 'Review Staged Diff →' : '查看待审批 Diff →');
      quickBtn.type = 'button';
      quickBtn.addEventListener('click', () => {
        activeTunnelTab = 'diff';
        renderSimulator();
      });
      stream.appendChild(quickBtn);
      main.appendChild(stream);
    }

    const footer = el('div', 'tunnel-footer-strip');
    footer.append(
      el('span', '', isEn ? 'Engine: Self-Hosted VPS · Zero implicit stash/reset' : '执行端：自有 VPS · 禁用隐式 stash/reset'),
      el('span', '', isEn ? 'Diff Gate: Enforced' : 'Diff 审批闸门：已启用')
    );
    main.appendChild(footer);

    wrap.append(rail, main);
    viewport.appendChild(wrap);
  }

  /**
   * 渲染「空间设置 / 健康与隐私」配置面板。
   * Renders the interactive Space Settings & Health/Privacy panel.
   *
   * Time: O(1) Space: O(1)
   * @param {HTMLElement} viewport 视口容器
   * @param {any} space 当前空间
   * @param {'zh-Hans' | 'en'} lang 语言
   * @returns {void}
   */
  function renderSettingsView(viewport, space, lang) {
    const isEn = lang === 'en';
    const labels = getSpaceLabels(space, isEn);
    const panel = el('div', 'guest-settings');

    if (settingsTab === 'overview' || settingsTab === 'workspace') {
      const wsCard = el('div', 'settings-card');
      const wsHead = el('div', 'settings-card-head');
      wsHead.append(
        el('strong', '', isEn ? 'Workspace Mount Policy (VirtioFS + PathGuard)' : '工作区挂载策略（VirtioFS + PathGuard）'),
        el('span', '', labels.wsLabel)
      );
      const wsRow = el('div', 'settings-chip-row');
      [
        { id: 'isolated', label: isEn ? 'Isolated (Zero Mount)' : '零挂载隔离' },
        { id: 'readonly', label: isEn ? 'Read-Only VirtioFS' : 'VirtioFS 只读挂载' },
        { id: 'live', label: isEn ? 'Read-Write (PathGuard)' : '读写挂载 (PathGuard)' }
      ].forEach((m) => {
        const chip = el('button', 'settings-chip', m.label);
        chip.type = 'button';
        chip.setAttribute('aria-pressed', String(space.workspace === m.id));
        chip.addEventListener('click', () => {
          space.workspace = m.id;
          renderSimulator();
        });
        wsRow.appendChild(chip);
      });
      wsCard.append(wsHead, wsRow);
      panel.appendChild(wsCard);
    }

    if (settingsTab === 'overview' || settingsTab === 'network') {
      const netCard = el('div', 'settings-card');
      const netHead = el('div', 'settings-card-head');
      netHead.append(
        el('strong', '', isEn ? 'Network Policy (Host PacketGateway)' : '网络与出口网关策略（Host PacketGateway）'),
        el('span', '', labels.netLabel)
      );
      const netRow = el('div', 'settings-chip-row');
      [
        { id: 'proxy', label: isEn ? 'HTTP CONNECT · Fail-Closed' : 'HTTP CONNECT 代理 · 断连阻断' },
        { id: 'direct', label: isEn ? 'Direct · RFC1918 Blocked' : '直连 · 私网拦截' },
        { id: 'offline', label: isEn ? 'Offline · Zero NIC' : '完全离线 · 无虚拟网卡' }
      ].forEach((m) => {
        const chip = el('button', 'settings-chip', m.label);
        chip.type = 'button';
        chip.setAttribute('aria-pressed', String(space.network === m.id));
        chip.addEventListener('click', () => {
          space.network = m.id;
          renderSimulator();
        });
        netRow.appendChild(chip);
      });
      netCard.append(netHead, netRow);
      panel.appendChild(netCard);
    }

    if (settingsTab === 'overview' || settingsTab === 'privacy') {
      const grid = el('div', 'guest-privacy-grid');
      const checks = isEn
        ? [
            ['PathGuard', '~/.ssh, ~/.claude, ~/.docker & ~/Library blocked'],
            ['PacketGateway', `${labels.netLabel} · Fail-Closed`],
            ['6-Dim Risk Score', 'Low · 8/100 · 7d cross-space egress guard'],
            ['AF_VSOCK 51234/51235', '256 KiB frame cap · host.exec rejected'],
            ['Image Integrity', 'Ed25519 manifest + SHA-256 verified'],
            ['Media & Clipboard', `Mic ${space.mic ? 'ON' : 'OFF'} · Cam ${space.camera ? 'ON' : 'OFF'} · Clip ${space.clipboard ? 'ON' : 'OFF'}`]
          ]
        : [
            ['PathGuard 路径守卫', '硬拦截 ~/.ssh、~/.claude、~/.docker 与 ~/Library'],
            ['PacketGateway 网关', `${labels.netLabel} · 断连阻断`],
            ['6 维风险评估', '低风险 (8/100) · 7 天跨空间出口守卫'],
            ['AF_VSOCK 51234/51235', '帧上限 256 KiB · 严格拒绝 host.exec'],
            ['镜像签名校验', 'Ed25519 清单与 SHA-256 核验通过'],
            ['外设与剪贴板', `麦克风 ${space.mic ? '开' : '关'} · 摄像头 ${space.camera ? '开' : '关'} · 剪贴板 ${space.clipboard ? '净化同步' : '隔离'}`]
          ];
      checks.forEach(([titleText, detailText]) => {
        const item = el('div', 'guest-check-item');
        item.append(
          el('span', 'guest-check-title', titleText),
          el('span', 'guest-check-detail', detailText)
        );
        grid.appendChild(item);
      });
      panel.appendChild(grid);
    }

    viewport.appendChild(panel);
  }

  /**
   * 协调渲染整个模拟器的侧边栏、顶部工具栏与主画布视图。
   * Coordinates rendering of the sidebar, top toolbar, and main viewport.
   *
   * Time: O(1) Space: O(1)
   * @returns {void}
   */
  function renderSimulator() {
    const viewport = document.getElementById('sim-viewport');
    if (!viewport) {
      return;
    }

    const lang = getLang();
    const space = SPACES[activeSpaceId] || SPACES.web;

    renderSidebar(lang);
    renderToolbar(space, lang);

    viewport.replaceChildren();
    if (viewMode === 'settings') {
      renderSettingsView(viewport, space, lang);
      return;
    }

    if (space.kind === 'tunnel') {
      renderTunnelView(viewport, space, lang);
      return;
    }

    if (!space.running) {
      renderStoppedStage(viewport, space, lang);
      return;
    }

    if (activeSandboxTab === 'chrome') {
      renderChromeView(viewport, space, lang);
    } else if (activeSandboxTab === 'terminal') {
      renderTerminalView(viewport, space, lang);
    } else {
      renderClaudeDesktop(viewport, space, lang);
    }
  }

  /**
   * 渲染 5 通道隔离架构详情检查器面板。
   * Renders the detail inspector for the selected Host-Guest/VPS boundary channel.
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

  const footerGearBtn = document.getElementById('sim-open-settings-footer');
  if (footerGearBtn) {
    footerGearBtn.addEventListener('click', () => {
      viewMode = 'settings';
      settingsTab = 'overview';
      renderSimulator();
    });
  }

  const archGroup = document.querySelector('.arch-channels');
  if (archGroup) {
    bindHorizontalArrowNav(archGroup, '[data-arch-channel]');
    archGroup.querySelectorAll('[data-arch-channel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-arch-channel');
        if (id && CHANNELS[id]) {
          activeChannelId = id;
          renderArchInspector();
        }
      });
    });
  }

  window.addEventListener('agentspace:langchange', () => {
    renderSimulator();
    renderArchInspector();
  });

  renderSimulator();
  renderArchInspector();
})();
