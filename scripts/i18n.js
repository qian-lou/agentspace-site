/**
 * AgentSpace 官网双语本地化引擎（简体中文 zh-Hans / English en）。
 * Bilingual localization engine for AgentSpace website (zh-Hans / en).
 *
 * Time: O(N) where N is the number of [data-i18n] / [data-i18n-aria] nodes per switch.
 * Space: O(1) extra.
 */
(() => {
  'use strict';

  const LANG_STORAGE_KEY = 'agentspace-site-lang';

  /** @type {Record<'zh-Hans' | 'en', Record<string, string>>} */
  const DICT = {
    'zh-Hans': {
      'page.title': 'AgentSpace — 为 Mac 上的 AI Agent 打造的轻量独立电脑',
      'page.privacy_title': 'AgentSpace — 隐私与安全边界声明',
      'skip.main': '跳至正文内容',
      'nav.features': '核心特性',
      'nav.architecture': '隔离架构',
      'nav.comparison': '方案对比',
      'nav.licensing': '隐私与授权',
      'nav.faq': '常见问题',
      'nav.cta': '下载',
      'nav.menu': '菜单',
      'nav.home': '返回首页',
      'theme.to_dark': '切换到深色模式',
      'theme.to_light': '切换到浅色模式',
      'lang.switch_label': 'EN',
      'lang.switch_aria': 'Switch language to English',

      'hero.announce': '当前阶段免费使用 · 7 天免登录体验',
      'hero.title_l1': '给 AI Agent 一台独立电脑。',
      'hero.title_l2': '你的 Mac，依然只属于你。',
      'hero.subtitle': 'AgentSpace 在硬件隔离的 Debian 13 虚拟机中运行官方 Claude Code 与 Chrome。Agent 尽情执行，你的 SSH 密钥、钥匙串与个人文件始终不在它的视野里。',
      'hero.cta_primary': '下载 macOS 版',
      'hero.cta_secondary': '查看安全边界',
      'hero.meta': '需要 Apple Silicon（M1 或更新）· macOS 15 或更高版本',

      'sim.sidebar': '空间',
      'sim.tab.terminal': '终端',
      'sim.tab.privacy': '健康与隐私',
      'sim.space.java': 'Java 后端服务',
      'sim.space.web': 'Web 前端与测试',
      'sim.space.audit': '私密代码审计',
      'sim.ws_label': '工作区',
      'sim.net_label': '网络',
      'sim.io_label': '外设',

      'stats.1': 'M1 起步即可运行 Lite 档位',
      'stats.2': '默认共享的宿主目录、剪贴板与钥匙串',
      'stats.3': 'Host ↔ Guest RPC 单帧上限，拒绝 host.exec',
      'stats.4': '发布前强制完成的实机安全验收项',

      'principle.eyebrow': '执行与审查分离',
      'principle.title_a': 'Agent 在隔离的 Linux 中执行。',
      'principle.title_b': '你在真实的 Mac 上审查。跨越边界的每一步，都由你授权。',
      'principle.1_t': '在 Guest 中执行',
      'principle.1_d': '构建、测试、安装依赖、驱动浏览器，全部发生在拥有独立内核与独立磁盘的 Debian 13 ARM64 里，并以非 root 用户运行。',
      'principle.2_t': '在 Host 上审查',
      'principle.2_d': '成果经显式授权的目录回到 Mac。用你熟悉的 IntelliJ IDEA、VS Code 或 Finder 查看 Diff，并以不信任项目模式打开。',
      'principle.3_t': '默认零共享',
      'principle.3_d': '目录、剪贴板、摄像头、麦克风与局域网默认全部关闭。只有你在宿主界面上亲手开启的通道才会存在。',

      'features.eyebrow': '能力',
      'features.title': '为 AI Coding 重新设计的执行环境。',
      'features.subtitle': '不自研简陋客户端，也不让 Agent 裸奔在存满密钥与个人文件的 Mac 上。',
      'feat.1.title': '官方 Claude Code 与 Chrome，同处一台独立电脑。',
      'feat.1.desc': '不移植、不魔改。官方 Claude Desktop（Code）、Chrome ARM64 与原生 SwiftTerm 终端运行在同一个 Guest，支持 5K/6K 1:1 显示、Claude stable/latest 双通道升级、空间独立本地时间、fcitx5 中文输入与 gnome-keyring。',
      'feat.2.title': 'M1 8GB 即可起步。',
      'feat.2.desc': '原生 Swift 宿主、极简 Debian rootfs 与 C11 守护进程，配合 Virtio 内存气球按需回收。按 Mac 硬件选择资源档位。',
      'feat.3.title': '敏感路径，永远拒绝。',
      'feat.3.desc': '新空间默认零挂载。显式授权的目录经 VirtioFS 只读或读写挂载，PathGuard 硬拦截 ~/.ssh、~/.aws、~/.claude、~/.docker 与 ~/Library 等敏感目录；本地关机态备份支持 PBKDF2 + AES-256-GCM 口令加密。',
      'feat.4.title': '网络失败时，选择关闭，而不是放行。',
      'feat.4.desc': 'Host 侧 PacketGateway 统一裁决离线、直连、HTTP CONNECT 与 SOCKS5，支持 Fake-IP 远端 DNS 防本地泄漏与 Chrome WebRTC/字体隔离，并内置 6 维 Claude 环境风险评估。默认拦截私网与宿主回环；代理一旦失效立即阻断，绝不静默回退直连。',
      'feat.5.title': '外设按空间独立授权。',
      'feat.5.desc': '摄像头、麦克风与剪贴板默认关闭，每个空间单独开启、随时切断。Guest 下载可同步到你指定的 Mac 文件夹。',
      'feat.6.title': '工具链留在 Guest。',
      'feat.6.desc': '每个空间拥有独立磁盘、语言时区、主机名与网络策略。开发工具按需安装在空间内，不污染宿主环境。',

      'viz.blocked': '已拦截',
      'viz.readonly': '只读',
      'viz.flow_status': '代理不可达 → PolicyBlocked，不回退直连',
      'viz.cam': 'Mac 摄像头',
      'viz.mic': 'Mac 麦克风',
      'viz.clip': '剪贴板自动同步',
      'viz.dl': '下载同步到 ~/Downloads/Web',

      'arch.eyebrow': '架构',
      'arch.title': '两层信任边界，四条受控通道。',
      'arch.subtitle': '即使 Guest 内的脚本被提示词注入诱导，也无法越过 Apple 虚拟化边界与 Host 侧的白名单校验。选择一条通道查看它的约束。',
      'arch.host_title': 'macOS 宿主 · 受信任计算基',
      'arch.host_badge': '持有密钥 · 图形显示 · 网关裁决',
      'arch.guest_title': 'Debian 13 ARM64 · 不可信执行域',
      'arch.guest_badge': '非 root · 沙箱开启 · 独立磁盘',
      'arch.cta': '查看 12 项安全验收',

      'compare.eyebrow': '对比',
      'compare.title': '为什么需要 AgentSpace？',
      'compare.subtitle': '在隔离强度、真实浏览器联动与 8GB Mac 资源占用之间，取得工程上的平衡。',
      'cmp.dim': '对比维度',
      'cmp.as': 'AgentSpace',
      'cmp.host': '直接运行在宿主 Mac',
      'cmp.docker': 'Docker / DevContainer',
      'cmp.heavy': '完整 macOS / 通用桌面 VM',
      'cmp.r1': '隔离边界',
      'cmp.r1_as': 'Apple 硬件虚拟化独立内核 + 独立磁盘',
      'cmp.r1_host': '无隔离，共享全部宿主权限与 ~/.ssh',
      'cmp.r1_doc': '共享 Linux VM 内核，无原生 macOS 融合体验',
      'cmp.r1_hvy': '硬件虚拟化隔离，但体系极其庞大',
      'cmp.r2': '官方 Claude + Chrome GUI',
      'cmp.r2_as': '原生集成官方桌面端与 Chrome ARM64 联动',
      'cmp.r2_host': '可用，但自动化会接管你正在用的浏览器',
      'cmp.r2_doc': '通常仅 CLI，配置 GUI 浏览器联动繁琐',
      'cmp.r2_hvy': '需自行配置桌面环境、输入法与浏览器',
      'cmp.r3': '8GB Mac 轻量表现',
      'cmp.r3_as': 'Lite 档位极简 Debian rootfs + C11 守护进程',
      'cmp.r3_host': '占用低，但污染宿主环境依赖',
      'cmp.r3_doc': '常驻 Docker Desktop 内存占用较高',
      'cmp.r3_hvy': '完整桌面/macOS Guest 内存与磁盘开销极大',
      'cmp.r4': 'Fail-Closed 网络网关',
      'cmp.r4_as': 'Host 侧 PacketGateway，代理断连即阻断，拦截私网',
      'cmp.r4_host': '依赖各工具是否遵守代理环境变量',
      'cmp.r4_doc': '默认桥接网络常可直接访问宿主机内网',
      'cmp.r4_hvy': '常规 NAT/桥接，缺乏 Agent 专用防泄密规则',
      'cmp.r5': '宿主 IDE 审查成果',
      'cmp.r5_as': '本地 IDEA / VS Code 直接审查，带风险提示',
      'cmp.r5_host': '直接修改本地文件，误删/覆盖难回滚',
      'cmp.r5_doc': '跨容器文件 I/O 性能损耗明显',
      'cmp.r5_hvy': '文件需手动拷贝或复杂共享目录配置',

      'lic.eyebrow': '隐私与授权',
      'lic.title': '当前阶段免费使用。隐私，不是一个选项。',
      'lic.subtitle': '不上传源码、密钥或代理密码。Secure Enclave 与白名单快照守护你的开发资产。',
      'lic.c1_title': '当前阶段免费使用',
      'lic.c1_desc': '当前版本免费开放全部本地隔离与运行功能。首次下载即享默认 7 天免登录体验；期满后使用 Google 登录即可继续免费使用。',
      'lic.c2_title': 'Secure Enclave 硬件绑定',
      'lic.c2_desc': 'Secure Enclave 生成 P-256 设备密钥，服务端以 Ed25519 签发授权证书；支持 24 小时离线窗口，到期绝不删除本地数据。',
      'lic.c3_title': '可选的配置云备份',
      'lic.c3_desc': '默认关闭。开启后只同步结构化元数据，换一台 Mac 登录即可重建空间框架。',
      'lic.allow_title': '允许进入云备份的白名单字段',
      'lic.allow_1': '随机云端空间 ID、自动编号、预设图标与颜色顺序',
      'lic.allow_2': '资源档位、vCPU / 内存 / 磁盘容量、GPU 加速模式与显示分辨率',
      'lic.allow_3': '语言、区域格式、时区、键盘布局与公开镜像构建指纹',
      'lic.allow_4': '网络与 DNS 策略枚举（含离线 / 代理类型 / Fake-IP，不含地址与口令）',
      'lic.allow_5': '受管应用与工具链 ID 及受限版本号（如 Claude / Chrome / JDK / Node.js）',
      'lic.deny_title': '永远不会离开你的 Mac',
      'lic.deny_1': '任何源代码、授权文件夹内容、文件书签或虚拟机磁盘镜像',
      'lic.deny_2': '代理服务器地址、端口、用户名、密码与 macOS 钥匙串条目',
      'lic.deny_3': 'API Key、Bearer Token、Cookie、终端历史与剪贴板内容',
      'lic.deny_4': '自由文本名称/描述、主机名、硬件序列号或实时监控日志',
      'lic.deny_5': '摄像头、麦克风授权状态及任何业务侧原始请求正文',
      'lic.privacy_link': '阅读完整隐私与安全边界说明',

      'faq.eyebrow': 'FAQ',
      'faq.title': '常见问题',
      'faq.subtitle': '关于硬件要求、隐私与源码状态，这里是最常被问到的几个。',
      'faq.q1': 'M1 8GB 的 Mac 能否运行 AgentSpace？',
      'faq.a1': '可以。AgentSpace 在架构设计之初就将 M1 8GB 设为最低兼容性目标：宿主采用原生 Swift（SwiftUI + AppKit）界面，Guest 摒弃完整 GNOME/KDE 桌面改用极简 Debian 13 + Openbox + C11 单二进制守护进程 agentspace-guestd，并提供 Lite（3 GiB）档位、Virtio 内存气球回收与按需启动 Chrome 策略。',
      'faq.q2': '为什么不直接使用 Docker 或完整的 macOS 虚拟机？',
      'faq.a2': 'Docker 难以开箱即用地承载需要真实图形界面与本地浏览器联动的官方 Claude Desktop + Chrome 工作流；而完整 macOS Guest 虚拟机占用极高内存与数十 GB 磁盘。硬件虚拟化下的轻量 Linux ARM64 同时兼顾强隔离、完整 GUI 与低开销。',
      'faq.q3': 'AgentSpace 会上传我的代码、提示词或代理密码吗？',
      'faq.a3': '绝对不会。代码与磁盘始终保存在你的本地 Mac；代理密码仅保存在本地 macOS Keychain；云备份功能默认关闭，即使开启也严格执行独立 SpaceConfigurationSnapshot 白名单校验，绝不包含源码、磁盘、口令、Cookie 或日志正文。',
      'faq.q4': '为什么目前只发布官网，项目源码暂未公开？',
      'faq.a4': 'AgentSpace 客户端核心代码与云端管理后台仍在封闭打磨与发布前实机安全验收阶段。本官网放置在独立的公共静态仓库中，与私有主仓库物理隔离，确保任何源码、构建脚本或密钥都不会随官网部署流出。',
      'faq.q5': '支持 Intel Mac、Windows 或 Linux 宿主吗？',
      'faq.a5': '不支持。AgentSpace 专注 Apple Silicon（M1 及更新芯片）上的 macOS 15.0+ 原生体验，以充分利用 Apple Virtualization Framework 与 Secure Enclave 硬件安全能力。',
      'faq.q6': '当前版本可以免费使用吗？',
      'faq.a6': '可以。AgentSpace 当前阶段免费使用，默认提供 7 天免登录体验，期满后使用 Google 账号登录即可继续免费使用全部本地功能；授权到期绝不删除本地空间数据。',

      'cta.title': '让 Agent 放手去做。',
      'cta.title2': '把边界交给 AgentSpace。',
      'cta.subtitle': '专为 Apple Silicon 打造 · macOS 15 或更高版本',
      'cta.btn': '下载 macOS 版',

      'footer.desc': '为 Mac 上的 AI Agent 打造的轻量级硬件隔离计算空间。',
      'footer.product': '产品',
      'footer.trust': '信任',
      'footer.privacy': '隐私与安全边界',
      'footer.sec': '安全验收矩阵',
      'footer.req': '系统要求',
      'footer.note': '仅支持 Apple Silicon Mac（macOS 15+）· 客户端源码暂未公开',

      'dlg.close_aria': '关闭',
      'dlg.dl_badge': 'v4.0.1 · Apple Silicon',
      'dlg.dl_title': '获取 AgentSpace for macOS',
      'dlg.dl_intro': 'AgentSpace 当前处于发布前验收与内测分发阶段。独立公共官网与私有研发仓库严格隔离，正式签名版 DMG 将在完成 SEC-01 ~ SEC-12 全项实机安全验证后开放公开下载。',
      'dlg.dl_req_title': '系统与硬件要求',
      'dlg.dl_req_1': '处理器：Apple Silicon（M1 / M2 / M3 / M4 及更新芯片）',
      'dlg.dl_req_2': '系统：macOS 15.0 Sequoia 或更高版本',
      'dlg.dl_req_3': '内存：最低 8 GB（Lite 模式），推荐 16 GB 及以上',
      'dlg.dl_req_4': '安全：Developer ID 签名与公证，内置 Ed25519 镜像校验公钥',
      'dlg.dl_verify_title': 'DMG 安装包本地校验',
      'dlg.dl_close': '知道了',

      'dlg.sec_title': '发布前 12 项安全验收',
      'dlg.sec_intro': '以下每一项边界均对应 Host 侧 Swift 代码与 Guest 侧 C11 守护进程的强制约束：',
      'dlg.sec_close': '关闭',
      'sec.01': 'Isolated 模式下 Guest 内 /mnt/agentspace 为空，无法访问宿主 ~/.ssh 与 ~/.aws 等凭证。',
      'sec.02': 'Read-only 模式下 VirtioFS 拒绝 Guest 写入，返回 EROFS 只读文件系统错误。',
      'sec.03': '撤销目录授权并重启空间后，Guest 内确认目标目录不再可见。',
      'sec.04': '指向宿主 /etc/passwd 或私钥的恶意符号链接无法越界读取宿主目标。',
      'sec.05': 'Offline 模式下完全移除虚拟网卡，Guest 无法访问任何外网或宿主地址。',
      'sec.06': 'Direct 与 Proxy 模式默认拦截 RFC1918 私网网段与宿主回环地址。',
      'sec.07': '代理故障或不可达时 Fail-Closed 阻断，绝不静默回退至直连。',
      'sec.08': '宿主剪贴板与拖放默认保持隔离，Guest 内无法直接读取宿主剪贴板。',
      'sec.09': 'vsock 拒绝 host.exec 及超过 256 KiB 的畸形/超长控制帧。',
      'sec.10': 'Ed25519 清单签名与 SHA-256 校验拦截任何被篡改的内核或磁盘镜像。',
      'sec.11': 'Claude Desktop 与 Chrome 均以非 root 用户 claude 运行并保持沙箱开启。',
      'sec.12': '诊断导出日志自动脱敏 Token、API 密钥与代理密码。',

      'priv.eyebrow': '信任边界与数据政策',
      'priv.title': '隐私与安全边界声明',
      'priv.subtitle': '明确划分 macOS 受信任宿主、Debian 不可信 Guest 与可选云备份之间的数据边界。',
      'priv.s1_title': '双层隔离与默认零共享',
      'priv.s1_body': 'AgentSpace 视整个 Debian Guest（包括 Guest 内的 root 与任意下载工具）为不可信计算域。默认情况下，系统不挂载宿主 Home 目录，PathGuard 硬拦截 ~/.ssh、~/.aws、~/.gnupg、~/.kube、~/.claude、~/.anthropic、~/.docker、~/.config/gh、~/.1password 及 ~/Library 等敏感路径，不共享宿主剪贴板、不桥接物理局域网，且绝不提供 host.exec 任意宿主命令执行接口；本地关机态整盘备份支持 PBKDF2-HMAC-SHA256 与分块 AES-256-GCM 口令加密。',
      'priv.s2_title': '账户身份与设备授权',
      'priv.s2_body': 'Google 登录仅发生在 macOS 宿主浏览器内（基于 PKCE 与 Firebase Authentication）。Guest 内的 Claude 与 Chrome 使用各自独立的登录状态与钥匙串，宿主不会向虚拟机传递 Google 令牌。本机设备授权依托 Secure Enclave 生成的 P-256 私钥与服务端 Ed25519 签名证书校验，支持离线保护窗口且到期绝不删除用户本地磁盘数据。云端存储的用户邮箱在应用层采用独立密钥 AES-256-GCM 加密，后台默认脱敏展示，安全日志零邮箱且注销时物理删除；宿主侧栏可选公告卡片仅发送分页游标与可选认证令牌（并严格校验公网 https:// 链接），不采集工作区数据或行为画像。',
      'priv.s3_title': '空间云备份的白名单机制',
      'priv.s3_body': '云端配置备份默认关闭。只有当你主动为指定空间开启云备份时，客户端才会构造独立的 SpaceConfigurationSnapshot 白名单快照（仅含空间序号、图标、颜色、资源规格、GPU 加速模式、语言时区、网络/DNS 策略枚举及受管应用/工具链 ID）。任何源代码、项目文件路径、代理口令、API 密钥、Cookie 与终端日志均在本地与服务端双重拦截，绝不上传。',
      'priv.s4_title': '外设与诚实的安全边界',
      'priv.s4_body': 'Mac 摄像头与麦克风共享默认关闭，需用户在宿主 macOS 权限与对应空间工具栏双重授权后才开启；开启期间，该空间内的应用可读取对应媒体流，关闭仅阻断后续帧传入。请知悉：虚拟机边界旨在防止非预期的宿主数据外泄，但无法阻止 Agent 在你主动授权读写的工作目录与已授权网络上处理其可读内容；在宿主 IDE 打开 Guest 生成的项目时，请始终优先使用「不信任项目模式」完成代码审查。'
    },

    en: {
      'page.title': 'AgentSpace — A separate computer for your AI agents',
      'page.privacy_title': 'AgentSpace — Privacy & Trust Boundary',
      'skip.main': 'Skip to main content',
      'nav.features': 'Features',
      'nav.architecture': 'Isolation',
      'nav.comparison': 'Compare',
      'nav.licensing': 'Privacy & Licensing',
      'nav.faq': 'FAQ',
      'nav.cta': 'Download',
      'nav.menu': 'Menu',
      'nav.home': 'Back to Home',
      'theme.to_dark': 'Switch to dark mode',
      'theme.to_light': 'Switch to light mode',
      'lang.switch_label': '中文',
      'lang.switch_aria': '切换界面语言为简体中文',

      'hero.announce': 'Free for now · 7-day no-login trial',
      'hero.title_l1': 'A separate computer for your AI agents.',
      'hero.title_l2': 'Your Mac stays yours.',
      'hero.subtitle': 'AgentSpace runs official Claude Code and Chrome inside a hardware-isolated Debian 13 VM. Agents execute freely—your SSH keys, Keychains, and personal files never enter their view.',
      'hero.cta_primary': 'Download for macOS',
      'hero.cta_secondary': 'Inspect Security Gates',
      'hero.meta': 'Requires Apple Silicon (M1 or later) · macOS 15 or newer',

      'sim.sidebar': 'Spaces',
      'sim.tab.terminal': 'SwiftTerm',
      'sim.tab.privacy': 'Health & Privacy',
      'sim.space.java': 'Java Backend Space',
      'sim.space.web': 'Web & Playwright',
      'sim.space.audit': 'Private Code Audit',
      'sim.ws_label': 'Workspace',
      'sim.net_label': 'Network',
      'sim.io_label': 'I/O',

      'stats.1': 'Minimum M1 memory to run the Lite profile',
      'stats.2': 'Host folders, clipboards, or Keychains shared by default',
      'stats.3': 'Host ↔ Guest RPC frame ceiling; host.exec rejected',
      'stats.4': 'Physical-device security gates verified before release',

      'principle.eyebrow': 'Execution / Review Separation',
      'principle.title_a': 'Agents execute inside isolated Linux.',
      'principle.title_b': 'You review on your real Mac. Every boundary crossing requires your grant.',
      'principle.1_t': 'Execute in Guest',
      'principle.1_d': 'Builds, test suites, package installs, and browser automation run inside a dedicated Debian 13 ARM64 kernel and virtual disk under a non-root user.',
      'principle.2_t': 'Review on Host',
      'principle.2_d': 'Authorized folders bring outputs back to macOS. Inspect diffs in IntelliJ IDEA, VS Code, or Finder—prompted to open in Untrusted Project Mode.',
      'principle.3_t': 'Zero-Share Default',
      'principle.3_d': 'Host folders, clipboard, camera, microphone, and local subnets start off. Only the channels you toggle on in the host UI exist.',

      'features.eyebrow': 'Capabilities',
      'features.title': 'Re-engineered execution for AI coding.',
      'features.subtitle': 'No makeshift client clones, and no running autonomous agents unguarded on the Mac holding your secrets.',
      'feat.1.title': 'Official Claude Code and Chrome, sharing one isolated computer.',
      'feat.1.desc': 'No unofficial ports. Official Claude Desktop (Code), Chrome ARM64, and native SwiftTerm share one Guest—with 5K/6K 1:1 scaling, per-space Claude stable/latest channels, space-local clock, fcitx5 IME, and gnome-keyring.',
      'feat.2.title': 'Starts on an 8GB M1 Mac.',
      'feat.2.desc': 'Native Swift host, minimal Debian rootfs, a zero-dependency C11 daemon, and Virtio memory ballooning. Pick the profile that fits your Mac.',
      'feat.3.title': 'Sensitive paths, always denied.',
      'feat.3.desc': 'New spaces boot with zero mounts. Explicit grants mount via VirtioFS as Read-Only or Live while PathGuard blocks ~/.ssh, ~/.aws, ~/.claude, ~/.docker, and ~/Library; local backups support PBKDF2 + AES-256-GCM encryption.',
      'feat.4.title': 'When the network fails, fail closed—never open.',
      'feat.4.desc': 'Host PacketGateway enforces Offline, Direct, HTTP CONNECT, and SOCKS5 with Fake-IP remote DNS, Chrome WebRTC/font isolation, and 6-dim Claude risk scoring. RFC1918 subnets stay blocked; if a proxy drops, traffic halts rather than falling back to direct.',
      'feat.5.title': 'Per-space hardware grants.',
      'feat.5.desc': 'Camera, microphone, and clipboard stay off by default and toggle independently per space. Guest downloads sync safely to a chosen Mac folder.',
      'feat.6.title': 'Toolchains stay in the Guest.',
      'feat.6.desc': 'Each space keeps its own virtual disk, locale, timezone, hostname, and network policy. Compilers and toolchains install per space without polluting macOS.',

      'viz.blocked': 'Blocked',
      'viz.readonly': 'Read-only',
      'viz.flow_status': 'Proxy unreachable → PolicyBlocked, no direct fallback',
      'viz.cam': 'Mac Camera',
      'viz.mic': 'Mac Microphone',
      'viz.clip': 'Auto Clipboard Sync',
      'viz.dl': 'Sync Downloads to ~/Downloads/Web',

      'arch.eyebrow': 'Architecture',
      'arch.title': 'Two trust zones, four controlled channels.',
      'arch.subtitle': 'Even if prompt injection compromises scripts inside the Guest, it cannot cross Apple virtualization or Host allowlists. Select a channel to inspect its constraints.',
      'arch.host_title': 'macOS Host · Trusted Computing Base',
      'arch.host_badge': 'Holds Keys · Display · Gateway Policy',
      'arch.guest_title': 'Debian 13 ARM64 · Untrusted Domain',
      'arch.guest_badge': 'Non-root · Sandbox On · Private Disk',
      'arch.cta': 'Inspect 12 Security Gates',

      'compare.eyebrow': 'Comparison',
      'compare.title': 'Why AgentSpace?',
      'compare.subtitle': 'Balanced engineering across hardware isolation, real GUI browser pairing, and 8GB Mac efficiency.',
      'cmp.dim': 'Dimension',
      'cmp.as': 'AgentSpace',
      'cmp.host': 'Direct on Host Mac',
      'cmp.docker': 'Docker / DevContainer',
      'cmp.heavy': 'Full macOS / Desktop VM',
      'cmp.r1': 'Isolation Boundary',
      'cmp.r1_as': 'Apple hardware VM + dedicated kernel & virtual disk',
      'cmp.r1_host': 'None — full access to user files & ~/.ssh',
      'cmp.r1_doc': 'Shared Linux VM kernel; lacks native macOS UI integration',
      'cmp.r1_hvy': 'Hardware VM isolation, but massive footprint',
      'cmp.r2': 'Official Claude + Chrome GUI',
      'cmp.r2_as': 'Native GUI pairing inside one isolated Debian space',
      'cmp.r2_host': 'Works, but agent automation hijacks your personal Chrome',
      'cmp.r2_doc': 'Primarily CLI; GUI browser & IME pairing is fragile',
      'cmp.r2_hvy': 'Requires manual OS setup, DE, IME, and browser plumbing',
      'cmp.r3': '8GB Mac Footprint',
      'cmp.r3_as': 'Lite tier minimal rootfs + zero-dependency C11 guestd',
      'cmp.r3_host': 'Low overhead, high risk of toolchain pollution',
      'cmp.r3_doc': 'Always-on Docker Desktop daemon consumes heavy RAM',
      'cmp.r3_hvy': 'Full desktop or macOS Guest strains RAM & tens of GB disk',
      'cmp.r4': 'Fail-Closed Network',
      'cmp.r4_as': 'Host PacketGateway blocks LAN & drops traffic if proxy fails',
      'cmp.r4_host': 'Relies on individual apps honoring proxy env vars',
      'cmp.r4_doc': 'Default bridge networking often reaches host LAN services',
      'cmp.r4_hvy': 'Generic NAT/bridge without agent leak prevention',
      'cmp.r5': 'Host IDE Code Review',
      'cmp.r5_as': 'Open in local IDEA / VS Code with untrusted-project prompts',
      'cmp.r5_host': 'Direct mutations; accidental deletion hard to undo',
      'cmp.r5_doc': 'Heavy small-file I/O penalty across container bind mounts',
      'cmp.r5_hvy': 'Manual file copying or coarse shared-folder setup',

      'lic.eyebrow': 'Privacy & Licensing',
      'lic.title': 'Free to use for now. Privacy is not an add-on.',
      'lic.subtitle': 'Zero source, credential, or proxy-password uploads. Secure Enclave and whitelist snapshots protect your work.',
      'lic.c1_title': 'Free to Use for Now',
      'lic.c1_desc': 'All local isolation and runtime capabilities are currently free to use. Start with a 7-day no-login trial out of the box, then sign in with Google to keep going for free.',
      'lic.c2_title': 'Secure Enclave Device Binding',
      'lic.c2_desc': 'Apple Secure Enclave generates P-256 device keys paired with Ed25519 server certificates and a 24h offline grace window. Expiration never deletes local disks.',
      'lic.c3_title': 'Opt-In Whitelist Cloud Sync',
      'lic.c3_desc': 'Off by default. When enabled, only structured space metadata syncs so you can rebuild your setup on another Mac.',
      'lic.allow_title': 'Allowed Whitelist Fields',
      'lic.allow_1': 'Random cloud space ID, index, preset icon, color & sort order',
      'lic.allow_2': 'Resource tier, vCPU / RAM / disk cap, GPU mode & display resolution',
      'lic.allow_3': 'Locale, timezone, keyboard layout & public base-image fingerprint',
      'lic.allow_4': 'Network & DNS policy enums (Offline / Proxy type / Fake-IP — no credentials)',
      'lic.allow_5': 'Managed app & toolchain IDs with constrained versions (Claude / Chrome / JDK / Node)',
      'lic.deny_title': 'Never Leaves Your Mac',
      'lic.deny_1': 'Source code, granted folders, file bookmarks, or VM disk images',
      'lic.deny_2': 'Proxy hosts, ports, usernames, passwords, or Keychain items',
      'lic.deny_3': 'API keys, Bearer tokens, cookies, terminal logs, or clipboard',
      'lic.deny_4': 'Free-text names, descriptions, hostnames, or hardware serials',
      'lic.deny_5': 'Camera/microphone grants or raw client/server request bodies',
      'lic.privacy_link': 'Read Full Privacy & Trust Boundary Spec',

      'faq.eyebrow': 'FAQ',
      'faq.title': 'Frequently Asked Questions',
      'faq.subtitle': 'Common questions around hardware requirements, privacy, and source availability.',
      'faq.q1': 'Can an 8GB M1 Mac run AgentSpace smoothly?',
      'faq.a1': 'Yes. M1 8GB is the explicit baseline target. The host app is native Swift (SwiftUI + AppKit) without Electron, while the Guest replaces heavy desktop environments with minimal Debian 13 + Openbox + a zero-dependency C11 daemon (agentspace-guestd), offering a Lite (3 GiB) profile, Virtio memory ballooning, and on-demand Chrome launch.',
      'faq.q2': 'Why not just use Docker or a full macOS virtual machine?',
      'faq.a2': 'Docker lacks an ergonomic, sandboxed GUI experience for pairing official Claude Desktop with Chrome ARM64, while a full macOS Guest consumes massive RAM and storage. Hardware-virtualized minimal Linux ARM64 delivers strong isolation, real GUI apps, and low overhead.',
      'faq.q3': 'Does AgentSpace upload my code, prompts, or proxy passwords?',
      'faq.a3': 'Never. Code and VM disks stay strictly on your Mac; proxy passwords remain in macOS Keychain. Cloud backup is opt-in and enforces a strict SpaceConfigurationSnapshot whitelist rejecting source code, secrets, cookies, or logs on both client and server.',
      'faq.q4': 'Why is the source code private while the website is public?',
      'faq.a4': 'The native client, image builder, and cloud admin backend are completing pre-release hardening and physical-device SEC verification. This website lives in an isolated public static repository so zero proprietary source files or keys are exposed.',
      'faq.q5': 'Are Intel Macs, Windows, or Linux hosts supported?',
      'faq.a5': 'No. AgentSpace is engineered exclusively for Apple Silicon Macs (M1 or newer) running macOS 15.0+ to leverage Apple Virtualization Framework and Secure Enclave hardware security.',
      'faq.q6': 'Is AgentSpace free to use right now?',
      'faq.a6': 'Yes. AgentSpace is currently free to use. Start immediately with a 7-day no-login trial, and sign in with Google afterward to keep using all local features for free; expiration never deletes local spaces.',

      'cta.title': 'Let your agents build.',
      'cta.title2': 'Keep the boundary in AgentSpace.',
      'cta.subtitle': 'Built for Apple Silicon · macOS 15 or newer',
      'cta.btn': 'Download for macOS',

      'footer.desc': 'A lightweight, hardware-isolated computer for AI agents on Mac.',
      'footer.product': 'Product',
      'footer.trust': 'Trust',
      'footer.privacy': 'Privacy & Boundaries',
      'footer.sec': 'Security Matrix',
      'footer.req': 'System Requirements',
      'footer.note': 'Apple Silicon Mac (macOS 15+) only · Core source code currently private',

      'dlg.close_aria': 'Close',
      'dlg.dl_badge': 'v4.0.1 · Apple Silicon',
      'dlg.dl_title': 'Get AgentSpace for macOS',
      'dlg.dl_intro': 'AgentSpace is completing pre-release hardware verification (SEC-01 through SEC-12). This public site is strictly decoupled from the private source repository; signed notarized DMG builds will be linked here upon release.',
      'dlg.dl_req_title': 'System Requirements',
      'dlg.dl_req_1': 'Chip: Apple Silicon (M1 / M2 / M3 / M4 or newer)',
      'dlg.dl_req_2': 'OS: macOS 15.0 Sequoia or later',
      'dlg.dl_req_3': 'Memory: 8 GB minimum (Lite tier), 16 GB+ recommended',
      'dlg.dl_req_4': 'Integrity: Developer ID signed & notarized with embedded Ed25519 image key',
      'dlg.dl_verify_title': 'Local DMG Verification',
      'dlg.dl_close': 'Got it',

      'dlg.sec_title': 'Pre-Release Security Gates',
      'dlg.sec_intro': 'Every boundary below is enforced across the Swift host and C11 Guest service:',
      'dlg.sec_close': 'Close',
      'sec.01': 'Isolated mode keeps /mnt/agentspace empty; host ~/.ssh & ~/.aws remain unreachable.',
      'sec.02': 'Read-only VirtioFS rejects Guest writes with EROFS.',
      'sec.03': 'Revoking a directory grant removes access after space restart.',
      'sec.04': 'Symlinks targeting host /etc/passwd or private keys cannot escape.',
      'sec.05': 'Offline mode removes the virtual NIC entirely.',
      'sec.06': 'Direct & Proxy modes block RFC1918 ranges and host loopback by default.',
      'sec.07': 'Proxy failure fails closed—no silent fallback to direct.',
      'sec.08': 'Host clipboard and drag-and-drop stay isolated by default.',
      'sec.09': 'vsock rejects host.exec and frames over 256 KiB.',
      'sec.10': 'Ed25519 manifest + SHA-256 checks block tampered images.',
      'sec.11': 'Claude Desktop and Chrome run as non-root claude with sandbox on.',
      'sec.12': 'Diagnostic exports redact tokens, keys, and proxy passwords.',

      'priv.eyebrow': 'Trust Boundary & Data Policy',
      'priv.title': 'Privacy & Security Boundaries',
      'priv.subtitle': 'Explicit separation between the trusted macOS Host, untrusted Debian Guest, and opt-in metadata sync.',
      'priv.s1_title': 'Dual-Layer Isolation & Zero-Sharing Defaults',
      'priv.s1_body': 'AgentSpace treats the entire Debian Guest—including root and any downloaded agent tools—as an untrusted domain. By default, no Home directories are mounted, PathGuard blocks ~/.ssh, ~/.aws, ~/.gnupg, ~/.kube, ~/.claude, ~/.anthropic, ~/.docker, ~/.config/gh, ~/.1password, and ~/Library, host clipboard/USB/drag-and-drop remain disabled, and no host.exec command proxy exists; local stopped-state backups support PBKDF2-HMAC-SHA256 + chunked AES-256-GCM passphrase encryption.',
      'priv.s2_title': 'Identity & Secure Enclave Device Licensing',
      'priv.s2_body': 'Google Sign-In runs solely in your macOS system browser via PKCE and Firebase Authentication. Apps inside the Debian Guest maintain isolated sessions and keyrings; host tokens are never injected into the VM. Device licensing relies on Secure Enclave P-256 keys and Ed25519 certificates, with local disk data always preserved on expiration. Stored account emails in the cloud backend are encrypted at the application layer with an independent AES-256-GCM key, masked in admin views, excluded from logs, and deleted on account removal; optional host sidebar announcement feeds send only a pagination cursor and optional auth token over validated https:// links without collecting workspace data or behavioral profiles.',
      'priv.s3_title': 'Whitelist-Only Space Configuration Backup',
      'priv.s3_body': 'Cloud configuration backup is disabled by default. When explicitly enabled for a space, only a strict SpaceConfigurationSnapshot whitelist (numeric index, preset icon/color, resource tier, GPU mode, locale/timezone, network/DNS policy enums, and managed app/toolchain IDs) is synced. Source code, directory paths, proxy passwords, API keys, cookies, and logs are rejected on both client and server.',
      'priv.s4_title': 'Peripherals & Honest Security Boundaries',
      'priv.s4_body': 'Mac camera and microphone access are opt-in per space and never recorded by the host. Virtualization stops unintended host data leaks, yet cannot prevent an agent from processing files inside a folder you explicitly grant read-write access to. Always review Guest-modified repositories in your host IDE using Untrusted Project Mode.'
    }
  };

  /**
   * 推断初始语言（优先读取本地存储，否则匹配浏览器语言）。
   * Resolves initial locale from localStorage or navigator.language.
   *
   * Time: O(1) Space: O(1)
   * @returns {'zh-Hans' | 'en'}
   */
  function resolveInitialLang() {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'zh-Hans' || saved === 'en') {
        return saved;
      }
    } catch (_) {}
    const navLang = (navigator.language || '').toLowerCase();
    return navLang.startsWith('zh') ? 'zh-Hans' : 'en';
  }

  let currentLang = resolveInitialLang();

  /**
   * 将指定语言应用到 DOM 中所有带 data-i18n 属性的节点。
   * Applies translations to all [data-i18n] and [data-i18n-aria] elements.
   *
   * Time: O(N) Space: O(1)
   * @param {'zh-Hans' | 'en'} lang 目标语言代码
   * @returns {void}
   */
  function applyLanguage(lang) {
    currentLang = lang;
    const bundle = DICT[lang] || DICT['zh-Hans'];
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hans';

    const titleKey = document.body && document.body.getAttribute('data-page-title-key');
    if (titleKey && bundle[titleKey]) {
      document.title = bundle[titleKey];
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && bundle[key]) {
        el.textContent = bundle[key];
      }
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (key && bundle[key]) {
        el.setAttribute('aria-label', bundle[key]);
      }
    });

    window.dispatchEvent(new CustomEvent('agentspace:langchange', { detail: { lang } }));
  }

  /**
   * 切换当前界面语言并持久化选择。
   * Toggles between Simplified Chinese and English and persists selection.
   *
   * Time: O(N) Space: O(1)
   * @returns {void}
   */
  function toggleLanguage() {
    const next = currentLang === 'zh-Hans' ? 'en' : 'zh-Hans';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch (_) {}
    applyLanguage(next);
  }

  window.AgentSpaceI18n = {
    getLang: () => currentLang,
    applyLanguage
  };

  const langBtn = document.getElementById('lang-toggle-btn');
  if (langBtn) {
    langBtn.addEventListener('click', toggleLanguage);
  }

  applyLanguage(currentLang);
})();
