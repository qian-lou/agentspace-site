/**
 * AgentSpace 官网双语本地化引擎（简体中文 zh-Hans / English en）。
 * Bilingual localization engine for AgentSpace website (zh-Hans / en).
 *
 * Time: O(N) where N is the number of [data-i18n] nodes per switch. Space: O(1) extra.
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
      'nav.cta': '获取 AgentSpace',
      'nav.menu': '菜单',
      'nav.home': '返回官网首页',
      'theme.to_dark': '切换到深色模式',
      'theme.to_light': '切换到浅色模式',
      'lang.switch_label': 'EN',
      'lang.switch_aria': 'Switch language to English',

      'hero.eyebrow': 'Apple Silicon 原生 · macOS 15+ · Debian 13 ARM64',
      'hero.title': '为 Mac 上的 AI Agent 打造的轻量独立电脑',
      'hero.subtitle': 'Agent 在硬件隔离的轻量 Debian 13 ARM64 虚拟机中运行官方 Claude Code 与 Chrome；你在真实 Mac 上安全查看结果、审查代码，零额外宿主污染。',
      'hero.cta_primary': '获取 macOS 版 · 首版免费',
      'hero.cta_secondary': '查看 12 项安全边界',
      'hero.trust_1': 'Apple Virtualization Framework 原生驱动',
      'hero.trust_2': '零 Docker / 零 Parallels 依赖',
      'hero.trust_3': '默认零共享（无目录 / 无剪贴板 / 无钥匙串）',
      'hero.trust_4': '首版全功能免费 · 7 天免登录体验',

      'features.title': '为 AI Coding 时代重新设计的执行环境',
      'features.subtitle': '不自研简陋客户端，也不让 Agent 直接裸奔在你存满 SSH 密钥与个人文件的 Mac 上。',
      'feat.1.title': 'Apple Silicon 硬件级轻量虚拟化',
      'feat.1.desc': '基于 Swift 6 与 Apple Virtualization Framework 构建，运行极简定制的 Debian 13 ARM64。支持 Virtio-GPU 3D 硬件加速，提供 Lite（8GB Mac 可用）/ Standard / Performance 资源档位。',
      'feat.2.title': '官方 Claude Code + Chrome + 原生终端',
      'feat.2.desc': '在同一 Guest 内同时承载官方 Claude Desktop (Code)、Google Chrome ARM64 与 macOS 原生 SwiftTerm 终端，内置 fcitx5 中文输入法与 gnome-keyring 安全会话。',
      'feat.3.title': 'Fail-Closed 用户态网络网关',
      'feat.3.desc': '自研 PacketGateway 接管虚拟网卡，支持离线、直连、HTTP CONNECT 与 SOCKS5。默认拦截私网与宿主回环；代理失效立即阻断流量，绝不静默降级直连。',
      'feat.4.title': '默认零共享与 PathGuard 路径守卫',
      'feat.4.desc': '新建空间默认为 Isolated 零挂载模式。仅显式授权的工作目录可通过 VirtioFS 只读或读写挂载；PathGuard 硬拦截 ~/.ssh、~/.aws、~/.gnupg、~/.kube 与钥匙串。',
      'feat.5.title': '按空间独立授权的摄像头与下载同步',
      'feat.5.desc': 'Mac 摄像头、麦克风、音频输出与剪贴板默认关闭，支持按空间独立按需开启与随时切断；Guest 内下载文件可自动安全同步到你为该空间指定的 Mac 目录。',
      'feat.6.title': '独立工具链与多空间并行隔离',
      'feat.6.desc': '每个空间拥有独立的虚拟磁盘、语言时区、主机名与网络策略。Git、JDK/Maven/Gradle、Python、Node.js、Playwright 与 MCP Server 全部在 Guest 内按需安装运行。',

      'arch.title': '双层信任边界：受信任宿主 × 不可信 Guest',
      'arch.subtitle': '即使 Guest 内的脚本或模型被提示词注入诱导，也无法越过 Apple 虚拟化边界与 Host 侧白名单校验器。点击下方任意通道查看协议细则。',
      'arch.host_title': '受信任计算基 (TCB) · macOS Host (Swift 6)',
      'arch.host_badge': '持有密钥 / 图形显示 / 网关裁决',
      'arch.guest_title': '不可信执行域 · Debian 13 Minimal ARM64',
      'arch.guest_badge': '非 root 用户 · 沙箱开启 · 独立磁盘',
      'arch.hint': '选择左侧通道以查看底层防御矩阵',

      'compare.title': '为什么需要 AgentSpace？',
      'compare.subtitle': '在隔离强度、真实浏览器联动与 M1 8GB 资源占用之间取得工程平衡。',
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

      'lic.title': '首版全功能免费，隐私优先的云端架构',
      'lic.subtitle': '不设商业配额，不上传源码或密码。使用 Secure Enclave 与白名单快照守护你的开发资产。',
      'lic.c1_title': '首版全功能免费',
      'lic.c1_desc': '不接入支付，不设人为功能阉割。首次下载即享默认 7 天免登录体验；体验期满后使用 Google 登录即可继续免费使用全部本地功能。',
      'lic.c2_title': 'Secure Enclave 硬件绑定',
      'lic.c2_desc': '由 Apple Secure Enclave 生成 P-256 设备密钥并配合服务端 Ed25519 签发本地授权证书；支持最长 24 小时离线窗口，到期保护全部本地空间数据不丢失。',
      'lic.c3_title': '可选空间配置云备份',
      'lic.c3_desc': '默认关闭。主动开启后，仅同步空间图标、资源规格、语言时区与工具链清单等结构化元数据，换一台 Mac 登录即可一键重建环境框架。',
      'lic.allow_title': '允许进入云备份的白名单字段',
      'lic.allow_1': '随机云端空间 ID、自动编号、预设图标与颜色顺序',
      'lic.allow_2': '资源档位、vCPU / 内存 / 磁盘容量、缩放与固定分辨率',
      'lic.allow_3': '语言、区域格式、时区、键盘布局与公开镜像构建指纹',
      'lic.allow_4': '网络模式枚举（离线 / 直连 / 代理类型，不含地址与口令）',
      'lic.allow_5': '受管工具链 ID 列表（如 JDK / Python / Node.js 版本）',
      'lic.deny_title': '严禁上传至云端的敏感内容',
      'lic.deny_1': '任何源代码、授权文件夹内容、文件书签或虚拟机磁盘镜像',
      'lic.deny_2': '代理服务器地址、端口、用户名、密码与 macOS 钥匙串条目',
      'lic.deny_3': 'API Key、Bearer Token、Cookie、终端历史与剪贴板内容',
      'lic.deny_4': '自由文本名称/描述、主机名、硬件序列号或实时监控日志',
      'lic.deny_5': '摄像头、麦克风授权状态及任何业务侧原始请求正文',
      'lic.privacy_link': '阅读完整隐私与安全边界说明 →',

      'faq.title': '常见问题',
      'faq.q1': 'M1 8GB 的 Mac 能否运行 AgentSpace？',
      'faq.a1': '可以。AgentSpace 在 PRD 与架构设计阶段就将 M1 8GB 设为最低兼容性目标：宿主采用纯 Swift 6 原生界面，Guest 抛弃完整 GNOME/KDE 桌面改用极简 Debian 13 + Openbox + C11 单二进制守护进程 agentspace-guestd，并提供 Lite 资源档位与按需启动 Chrome 策略。16GB 及以上 Apple Silicon Mac 可获得标准及高性能多空间体验。',
      'faq.q2': '为什么不直接使用 Docker 或完整的 macOS 虚拟机？',
      'faq.a2': 'Docker 难以开箱即用地承载需要真实图形界面与本地浏览器联动的官方 Claude Desktop + Chrome 工作流；而完整 macOS Guest 虚拟机占用极高内存与数十 GB 磁盘。AgentSpace 选用硬件虚拟化下的轻量 Linux ARM64，同时兼顾强隔离、完整 GUI 与低资源开销。',
      'faq.q3': 'AgentSpace 会上传我的代码、提示词或代理密码吗？',
      'faq.a3': '绝对不会。代码与磁盘始终保存在你的本地 Mac；代理密码仅保存在本地 macOS Keychain；云备份功能默认关闭，即使开启也严格执行独立 SpaceConfigurationSnapshot 白名单校验，绝不包含源码、磁盘、口令、Cookie 或日志正文。',
      'faq.q4': '为什么目前只发布官网，项目源码暂未公开？',
      'faq.a4': 'AgentSpace 客户端核心代码与云端管理后台仍在封闭打磨与发布前实机安全验收阶段。本官网放置在独立的公共静态仓库中，与私有主仓库完全物理隔离，确保任何源码、构建脚本或密钥都不会随官网部署流出。',
      'faq.q5': '支持 Intel Mac、Windows 或 Linux 宿主吗？',
      'faq.a5': '不支持。AgentSpace 专注 Apple Silicon（M1 及更新芯片）上的 macOS 15.0+ 原生体验，以充分利用 Apple Virtualization Framework 与 Secure Enclave 硬件安全能力。',
      'faq.q6': '首版真的全部功能免费吗？以后会如何演进？',
      'faq.a6': '是的，当前 v4.0 首版不接入支付模块，不展示升级付费墙，也不设置商业运行配额。默认支持免登录体验（7 天，可由服务端策略配置），期满后通过 Google 账号免费登录即可继续使用全部本地功能。',

      'cta.title': '让 AI Agent 拥有自己的独立电脑，把安全留在你的 Mac 上',
      'cta.subtitle': '专为 Apple Silicon 打造的原生轻量计算空间 · macOS 15.0+',
      'cta.btn': '查看下载与系统要求',

      'footer.desc': '为 Mac 上的 AI Agent 打造的轻量级硬件隔离计算空间。',
      'footer.privacy': '隐私与安全边界',
      'footer.sec': '安全验收矩阵',
      'footer.note': '仅支持 Apple Silicon Mac (macOS 15+) · 核心客户端源码暂未公开',

      'dlg.dl_title': '获取 AgentSpace for macOS',
      'dlg.dl_badge': 'v4.0 · Apple Silicon 专用版本',
      'dlg.dl_intro': 'AgentSpace 当前处于发布前验收与内测分发阶段。独立公共官网与私有研发仓库严格隔离，正式签名版 DMG 将在完成 SEC-01 ~ SEC-12 全项实机安全验证后开放公开下载。',
      'dlg.dl_req_title': '系统与硬件要求',
      'dlg.dl_req_1': '处理器：Apple Silicon（M1 / M2 / M3 / M4 及更新芯片）',
      'dlg.dl_req_2': '系统：macOS 15.0 Sequoia 或更高版本',
      'dlg.dl_req_3': '内存：最低 8 GB（Lite 模式），推荐 16 GB 及以上',
      'dlg.dl_req_4': '安全：使用 Developer ID 签名与公证，内置 Ed25519 镜像校验公钥',
      'dlg.dl_verify_title': 'DMG 安装包本地校验命令示例',
      'dlg.dl_close': '知道了',

      'dlg.sec_title': '发布前 12 项核心安全验证矩阵 (SEC-01 ~ SEC-12)',
      'dlg.sec_intro': '以下每一项边界均对应 Host 侧 Swift 代码与 Guest 侧 C11 守护进程的强制约束：',
      'dlg.sec_close': '关闭',
      'sim.tab.terminal': '原生终端',
      'sim.tab.privacy': '健康与隐私',
      'sim.space.java': 'Java 后端服务',
      'sim.space.web': 'Web 前端与测试',
      'sim.space.audit': '私密代码审计',
      'sim.ws_label': '工作区:',
      'sim.net_label': '网络与外设:',

      /* 隐私专题页专有文案 / Privacy page specific keys */
      'priv.eyebrow': 'Trust Boundary & Data Policy',
      'priv.title': 'AgentSpace 隐私与安全边界声明',
      'priv.subtitle': '明确划分 macOS 受信任宿主、Debian 不可信 Guest 与可选云备份之间的数据边界。',
      'priv.s1_title': '1. 双层隔离与默认零共享铁律',
      'priv.s1_body': 'AgentSpace 视整个 Debian Guest（包括 Guest 内的 root 与任意下载工具）为不可信计算域。默认情况下，系统不挂载宿主 Home 目录、不开放 ~/.ssh / ~/.aws / ~/.gnupg / ~/.kube 等凭证路径、不共享宿主剪贴板、不桥接物理局域网，且绝不提供 host.exec 任意宿主命令执行接口。',
      'priv.s2_title': '2. 账户身份与 Secure Enclave 设备授权',
      'priv.s2_body': 'Google 登录仅发生在 macOS 宿主浏览器内（基于 PKCE 与 Firebase Authentication）。Guest 内的 Claude 与 Chrome 使用各自独立的登录状态与钥匙串，宿主不会向虚拟机传递 Google 令牌。本机设备授权依托 Secure Enclave 生成的 P-256 私钥与服务端 Ed25519 签名证书校验，支持离线保护窗口且到期绝不删除用户本地磁盘数据。',
      'priv.s3_title': '3. 空间云备份的白名单机制',
      'priv.s3_body': '云端配置备份默认关闭。只有当你主动为指定空间开启云备份时，客户端才会构造独立的 SpaceConfigurationSnapshot 白名单快照（仅含空间序号、图标、颜色、资源规格、语言时区与工具链 ID）。任何源代码、项目文件路径、代理口令、API 密钥、Cookie 与终端日志均在本地与服务端双重拦截，绝不上传。',
      'priv.s4_title': '4. 摄像头、麦克风与诚实安全边界',
      'priv.s4_body': 'Mac 摄像头与麦克风共享默认关闭，需用户在宿主 macOS 权限与对应空间工具栏双重授权后才开启；开启期间，该空间内的应用可读取对应媒体流，关闭仅阻断后续帧传入。请知悉：虚拟机边界旨在防止非预期的宿主数据外泄，但无法阻止 Agent 在你主动授权读写的工作目录与已授权网络上处理其可读内容；在宿主 IDE 打开 Guest 生成的项目时，请始终优先使用“不信任项目模式”完成代码审查。'
    },

    en: {
      'page.title': 'AgentSpace — A lightweight, isolated computer for AI agents on Mac',
      'page.privacy_title': 'AgentSpace — Privacy & Trust Boundary',
      'skip.main': 'Skip to main content',
      'nav.features': 'Features',
      'nav.architecture': 'Isolation',
      'nav.comparison': 'Compare',
      'nav.licensing': 'Privacy & Licensing',
      'nav.faq': 'FAQ',
      'nav.cta': 'Get AgentSpace',
      'nav.menu': 'Menu',
      'nav.home': 'Back to Home',
      'theme.to_dark': 'Switch to dark mode',
      'theme.to_light': 'Switch to light mode',
      'lang.switch_label': '中文',
      'lang.switch_aria': '切换界面语言为简体中文',

      'hero.eyebrow': 'Apple Silicon Native · macOS 15+ · Debian 13 ARM64',
      'hero.title': 'A lightweight, isolated computer for AI agents on Mac.',
      'hero.subtitle': 'Agents execute inside a hardware-isolated Debian 13 ARM64 VM running official Claude Code & Chrome; you inspect outputs and review code safely on your real Mac with zero host pollution.',
      'hero.cta_primary': 'Get for macOS · Free v4.0',
      'hero.cta_secondary': 'Inspect 12 Security Gates',
      'hero.trust_1': 'Powered by Apple Virtualization Framework',
      'hero.trust_2': 'Zero Docker or Parallels Dependency',
      'hero.trust_3': 'Zero-Share Default (No Home / Clipboard / Keychain)',
      'hero.trust_4': 'All Local Features Free · 7-Day No-Login Trial',

      'features.title': 'Re-engineered Execution for AI Coding Workflows',
      'features.subtitle': 'No makeshift client clones, and no letting autonomous agents run unguarded on the Mac holding your SSH keys and personal data.',
      'feat.1.title': 'Apple Silicon Hardware Virtualization',
      'feat.1.desc': 'Built with Swift 6 and Apple Virtualization Framework, booting a minimal signed Debian 13 ARM64 rootfs with Virtio-GPU 3D acceleration and Lite (8GB Mac ready), Standard, and Performance tiers.',
      'feat.2.title': 'Official Claude Code + Chrome + SwiftTerm',
      'feat.2.desc': 'Runs official Claude Desktop (Code), Google Chrome ARM64, and a native SwiftTerm CJK terminal inside one cohesive environment, complete with fcitx5 IME and gnome-keyring.',
      'feat.3.title': 'Fail-Closed User-Space Network Gateway',
      'feat.3.desc': 'Host-side PacketGateway enforces Offline, Direct, HTTP CONNECT, or SOCKS5 policies. Private LAN & loopback ranges are blocked by default; proxy failures halt traffic instead of silently degrading.',
      'feat.4.title': 'Tiered Workspace Grants & PathGuard',
      'feat.4.desc': 'Spaces start Isolated with zero host mounts. Only explicitly granted folders mount via VirtioFS (Read-Only or Live). PathGuard hard-blocks ~/.ssh, ~/.aws, ~/.gnupg, ~/.kube, and Keychains.',
      'feat.5.title': 'Per-Space Camera, Mic & Download Sync',
      'feat.5.desc': 'Host camera, microphone, audio, and clipboard stay off by default and toggle independently per space. Guest downloads can sync safely to a dedicated Mac folder per space.',
      'feat.6.title': 'Isolated Toolchains & Multi-Space Control',
      'feat.6.desc': 'Each space maintains its own virtual disk, locale, timezone, hostname, and network policy. Git, JDK/Maven/Gradle, Python, Node.js, Playwright, and MCP servers run strictly inside the Guest.',

      'arch.title': 'Dual-Layer Trust Boundary: Trusted Host × Untrusted Guest',
      'arch.subtitle': 'Even if a prompt injection compromises scripts inside the Guest, it cannot cross Apple hardware virtualization or Host allowlist validators. Select any channel below to inspect its guarantees.',
      'arch.host_title': 'Trusted Computing Base (TCB) · macOS Host (Swift 6)',
      'arch.host_badge': 'Holds Keys / Display / Gateway Policy',
      'arch.guest_title': 'Untrusted Domain · Debian 13 Minimal ARM64',
      'arch.guest_badge': 'Non-root User · Sandbox On · Private Disk',
      'arch.hint': 'Select a boundary channel to inspect protocol guards',

      'compare.title': 'Why AgentSpace?',
      'compare.subtitle': 'Engineered to balance hardware isolation, real GUI browser workflows, and low overhead on 8GB Macs.',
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

      'lic.title': 'Free v4.0 Release & Privacy-First Cloud Backup',
      'lic.subtitle': 'Zero paywalls or artificial quotas. Hardware-bound licensing with Secure Enclave and strict whitelist-only config sync.',
      'lic.c1_title': 'All Local Features Free',
      'lic.c1_desc': 'No payment gates or tier lockouts in v4.0. Start with a 7-day no-login trial out of the box, then sign in with Google to keep using every local capability for free.',
      'lic.c2_title': 'Secure Enclave Device Binding',
      'lic.c2_desc': 'P-256 hardware keys in Apple Secure Enclave paired with server Ed25519 certificates and a 24h offline grace window. Expiration never deletes local disks or project files.',
      'lic.c3_title': 'Opt-In Whitelist Cloud Sync',
      'lic.c3_desc': 'Off by default. When enabled for selected spaces, only structured metadata (icon, color, resource tier, locale, toolchain IDs) syncs so you can rebuild on a new Mac.',
      'lic.allow_title': 'Allowed Whitelist Fields',
      'lic.allow_1': 'Random cloud space ID, index, preset icon, color & sort order',
      'lic.allow_2': 'Resource tier, vCPU / RAM / disk cap, display scaling & PPI',
      'lic.allow_3': 'Locale, timezone, keyboard layout & public base-image fingerprint',
      'lic.allow_4': 'Network mode enum (Offline / Direct / Proxy type — no credentials)',
      'lic.allow_5': 'Managed toolchain IDs (e.g., JDK / Python / Node.js versions)',
      'lic.deny_title': 'Strictly Never Uploaded',
      'lic.deny_1': 'Source code, granted folders, file bookmarks, or VM disk images',
      'lic.deny_2': 'Proxy hosts, ports, usernames, passwords, or Keychain items',
      'lic.deny_3': 'API keys, Bearer tokens, cookies, terminal logs, or clipboard',
      'lic.deny_4': 'Free-text names, descriptions, hostnames, or hardware serials',
      'lic.deny_5': 'Camera/microphone grants or raw client/server request bodies',
      'lic.privacy_link': 'Read Full Privacy & Trust Boundary Spec →',

      'faq.title': 'Frequently Asked Questions',
      'faq.q1': 'Can an 8GB M1 Mac run AgentSpace smoothly?',
      'faq.a1': 'Yes. M1 8GB is the explicit baseline compatibility target in AgentSpace v4.0. The host app is pure Swift 6 without Electron, while the Guest strips out full GNOME/KDE desktops in favor of minimal Debian 13 + Openbox + a zero-dependency C11 daemon (agentspace-guestd), offering a Lite resource profile and on-demand Chrome launch.',
      'faq.q2': 'Why not just use Docker or a full macOS virtual machine?',
      'faq.a2': 'Docker does not provide an ergonomic, sandboxed GUI experience for pairing official Claude Desktop with Chrome ARM64, while a full macOS Guest consumes massive RAM and storage. Hardware-virtualized minimal Linux ARM64 delivers strong isolation, real GUI apps, and low overhead.',
      'faq.q3': 'Does AgentSpace upload my code, prompts, or proxy passwords?',
      'faq.a3': 'Never. Code and VM disks remain strictly on your Mac; proxy passwords stay in macOS Keychain. Cloud backup is opt-in and enforces a strict SpaceConfigurationSnapshot whitelist that rejects source code, secrets, cookies, or logs on both client and server.',
      'faq.q4': 'Why is the source code private while the website is public?',
      'faq.a4': 'The AgentSpace native client, custom image builder, and cloud admin backend are still undergoing pre-release hardening and physical-device SEC verification. This website lives in an isolated public static repository so zero proprietary source files or keys are exposed.',
      'faq.q5': 'Are Intel Macs, Windows, or Linux hosts supported?',
      'faq.a5': 'No. AgentSpace is engineered exclusively for Apple Silicon Macs (M1 or newer) running macOS 15.0+ to leverage Apple Virtualization Framework and Secure Enclave hardware security.',
      'faq.q6': 'Is the first release truly free?',
      'faq.a6': 'Yes. Release v4.0 includes zero payment flows, upgrade nags, or usage quotas. Enjoy a default 7-day no-login trial immediately, and continue free with Google Sign-In.',

      'cta.title': 'Give AI agents their own isolated computer. Keep your Mac yours.',
      'cta.subtitle': 'Purpose-built native workspace for Apple Silicon · macOS 15.0+',
      'cta.btn': 'View Download & Requirements',

      'footer.desc': 'A lightweight, hardware-isolated computer for AI agents on Mac.',
      'footer.privacy': 'Privacy & Boundaries',
      'footer.sec': 'Security Matrix',
      'footer.note': 'Apple Silicon Mac (macOS 15+) only · Core source code currently private',

      'dlg.dl_title': 'Get AgentSpace for macOS',
      'dlg.dl_badge': 'v4.0 · Apple Silicon Exclusive',
      'dlg.dl_intro': 'AgentSpace is completing pre-release hardware verification (SEC-01 through SEC-12). This public site is strictly decoupled from the private source repository; signed notarized DMG builds will be linked here upon release.',
      'dlg.dl_req_title': 'System Requirements',
      'dlg.dl_req_1': 'Chip: Apple Silicon (M1 / M2 / M3 / M4 or newer)',
      'dlg.dl_req_2': 'OS: macOS 15.0 Sequoia or later',
      'dlg.dl_req_3': 'Memory: 8 GB minimum (Lite tier), 16 GB+ recommended',
      'dlg.dl_req_4': 'Integrity: Developer ID signed & notarized with embedded Ed25519 image key',
      'dlg.dl_verify_title': 'DMG Checksum Verification Command',
      'dlg.dl_close': 'Got it',

      'dlg.sec_title': 'Pre-Release Security Verification Matrix (SEC-01 ~ SEC-12)',
      'dlg.sec_intro': 'Every control below is enforced across the Swift host boundary and the C11 Guest service:',
      'dlg.sec_close': 'Close',
      'sim.tab.terminal': 'SwiftTerm',
      'sim.tab.privacy': 'Health & Privacy',
      'sim.space.java': 'Java Backend Space',
      'sim.space.web': 'Web & Playwright',
      'sim.space.audit': 'Private Code Audit',
      'sim.ws_label': 'Workspace:',
      'sim.net_label': 'Network & I/O:',

      'priv.eyebrow': 'Trust Boundary & Data Policy',
      'priv.title': 'AgentSpace Privacy & Security Boundaries',
      'priv.subtitle': 'Explicit separation between the trusted macOS Host, untrusted Debian Guest, and opt-in metadata sync.',
      'priv.s1_title': '1. Dual-Layer Isolation & Zero-Sharing Defaults',
      'priv.s1_body': 'AgentSpace treats the entire Debian Guest—including root and any downloaded agent tools—as an untrusted domain. By default, no Home directories are mounted, PathGuard blocks ~/.ssh, ~/.aws, ~/.gnupg, ~/.kube, and Keychains, host clipboard/USB/drag-and-drop remain disabled, and no host.exec command proxy exists.',
      'priv.s2_title': '2. Identity & Secure Enclave Device Licensing',
      'priv.s2_body': 'Google Sign-In runs solely in your macOS system browser via PKCE and Firebase Authentication. Apps inside the Debian Guest maintain isolated sessions and keyrings; host tokens are never injected into the VM. Device licensing relies on Secure Enclave P-256 keys and Ed25519 certificates, with local disk data always preserved on expiration.',
      'priv.s3_title': '3. Whitelist-Only Space Configuration Backup',
      'priv.s3_body': 'Cloud configuration backup is disabled by default. When explicitly enabled for a space, only a strict SpaceConfigurationSnapshot whitelist (numeric index, preset icon/color, resource tier, locale/timezone, network mode enum, and toolchain IDs) is synced. Source code, directory paths, proxy passwords, API keys, cookies, and logs are rejected on both client and server.',
      'priv.s4_title': '4. Media Peripherals & Honest Security Scope',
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
