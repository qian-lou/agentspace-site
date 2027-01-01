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
      'page.privacy_title': 'AgentSpace — 隐私、安全边界与法律声明',
      'skip.main': '跳至正文内容',
      'nav.features': '核心能力',
      'nav.architecture': '隔离架构',
      'nav.comparison': '方案对比',
      'nav.licensing': '隐私与授权',
      'nav.faq': '常见问题',
      'nav.privacy_doc': '安全声明',
      'nav.cta': '下载',
      'nav.menu': '菜单',
      'nav.home': '返回首页',
      'theme.to_dark': '切换到深色模式',
      'theme.to_light': '切换到浅色模式',
      'lang.switch_label': 'EN',
      'lang.switch_aria': 'Switch language to English',

      'hero.announce': 'Sandbox 本地隔离 + VPS Tunnel 远程调度 · 当前免费使用',
      'hero.title_l1': '给 AI Agent 一台独立电脑。',
      'hero.title_l2': '你的 Mac，依然只属于你。',
      'hero.subtitle': 'Apple Silicon 原生硬件虚拟化隔离 Debian 13 虚拟机，同时支持自有 VPS Tunnel 远程调度本地项目——代码、密钥与个人文件始终尽在掌控。',
      'hero.cta_primary': '下载 macOS 版',
      'hero.cta_secondary': '查看 12 项安全验收',
      'hero.meta': '需要 Apple Silicon（M1 或更新）· macOS 15 或更高版本 · 7 天免登录体验',

      'stage.hint_badge': '交互式预览',
      'stage.hint_text': '点击左侧切换 Sandbox 隔离空间与 VPS Tunnel 工作台，体验 Claude、Chrome、终端、Diff 审批与硬件开关',
      'stage.aria': 'AgentSpace 交互式预览',

      'sim.space.web': 'Web 前端与测试',
      'sim.space.tunnel': 'membership-service',
      'sim.space.java': 'Java 后端服务',
      'sim.space.audit': '私密代码审计',
      'sim.cloud_off': '云备份未开启',
      'sim.settings_aria': '空间设置',

      'stats.1': 'M1 起步即可流畅运行 Lite 隔离档位（3 GiB 分配）',
      'stats.2': '默认共享的宿主目录、剪贴板、摄像头与钥匙串',
      'stats.3': 'AF_VSOCK 控制帧上限，硬拒绝 host.exec',
      'stats.4_unit': '项',
      'stats.4': '发布前强制完成的 SEC-01 ~ SEC-12 实机安全验收',

      'features.eyebrow': '核心能力',
      'features.title': '为 AI Coding 重新设计的双擎执行环境。',
      'features.subtitle': '既能在本地硬件隔离虚拟机里原汁原味运行官方 GUI，也能通过自有 VPS Tunnel 零整仓上传地协同本机项目。',
      'feat.dual.title': '双擎工作台：本地隔离 Sandbox × 自有 VPS Tunnel。',
      'feat.dual.desc': 'Sandbox 内置官方 Claude Desktop、Chrome ARM64 与 5K/6K 清晰显示；Tunnel 直接连接你的自有 VPS，代码留在 Mac 本地目录，配左侧对话轮次刻度导航与逐项 Diff 审批。',
      'feat.2.title': 'M1 8GB 即可起步。',
      'feat.2.desc': '原生 Swift 宿主与极简 Debian rootfs，三档资源按需调节，轻快不卡顿。',
      'feat.3.title': 'PathGuard 敏感路径，永远拒绝。',
      'feat.3.desc': '默认零目录挂载，仅放行显式授权项目，硬拦截 ~/.ssh、~/.aws、~/.claude、钥匙串与个人目录，阻断恶意符号链接穿越，并支持按路径忽略规则（隔离副本挂载与 FUSE 实时过滤）。',
      'feat.4.title': '网络失败时，选择关闭，而不是放行。',
      'feat.4.desc': 'Host 网关统一裁决离线、直连与多格式代理订阅，支持 Fake-IP 远端 DNS 防泄漏与 6 维风险评分；代理失效即阻断。',
      'feat.5.title': '外设与剪贴板按空间独立授权。',
      'feat.5.desc': '摄像头、麦克风与剪贴板默认关闭，每个空间独立开关、随时切断；图片粘贴经过沙箱净化，Guest 下载可安全同步到指定 Mac 文件夹。',
      'feat.6.title': '工具链留在空间内，零宿主污染。',
      'feat.6.desc': '每个空间拥有独立磁盘、语言时区、主机名与网络策略。编译工具与浏览器按需安装在空间内，保持真实 Mac 干净整洁。',

      'viz.tunnel_local': '仅本地',
      'viz.tunnel_minimap': '轮次刻度导航 + 书签',
      'viz.ready': '就绪',
      'viz.tunnel_diff': 'Diff 补丁写入前校验',
      'viz.gated': '需审批',
      'viz.tunnel_quota': '远端 Session/Weekly 额度',
      'viz.live': '实时',
      'viz.blocked': '已拦截',
      'viz.readonly': '只读',
      'viz.flow_status': '代理不可达 → PolicyBlocked，不回退直连',
      'viz.cam': 'Mac 摄像头',
      'viz.mic': 'Mac 麦克风',
      'viz.clip': '剪贴板图片沙箱同步',
      'viz.dl': '下载同步到 ~/Downloads/Web',
      'viz.toolchains_cap': 'Debian 13 ARM64 · 独立磁盘 · user: claude（非 root）',

      'arch.eyebrow': '隔离架构',
      'arch.title': '两层信任边界，五条受控通道。',
      'arch.subtitle': '无论是本地虚拟机还是远端 VPS Tunnel，所有跨边界交互均经过 Host 白名单校验。点击通道即可查看硬约束。',
      'arch.channels_aria': '边界通信通道',
      'arch.host_title': 'macOS 宿主 · 受信任计算基',
      'arch.host_badge': '持有密钥 · 图形显示 · 网关裁决',
      'arch.guest_title': 'Debian 13 Guest / 远端 VPS · 执行域',
      'arch.guest_badge': '非 root · 沙箱开启 · 独立磁盘或受控目录',
      'arch.cta': '查看 12 项安全验收',

      'compare.eyebrow': '方案对比',
      'compare.title': '为什么需要 AgentSpace？',
      'compare.subtitle': '在硬件隔离强度、官方图形界面联动、远程调度体验与 8GB Mac 轻量表现之间，取得工程上的平衡。',
      'compare.aria': '执行方案对比表',
      'compare.caption': 'AgentSpace 与宿主直跑、Docker/DevContainer 及完整桌面虚拟机的工程维度对比',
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
      'cmp.r6': '远程 VPS 调度能力',
      'cmp.r6_as': '内置 Tunnel 工作台，零整仓上传 + Diff 审批',
      'cmp.r6_host': '需手动 SSH / 脚本同步代码',
      'cmp.r6_doc': '需额外搭建 Remote Context 与隧道',
      'cmp.r6_hvy': '无原生远程调度，依赖 VNC/RDP',
      'cmp.r3': '8GB Mac 轻量表现',
      'cmp.r3_as': 'Lite 档位极简 Debian rootfs + C11 守护进程',
      'cmp.r3_host': '占用低，但污染宿主环境依赖',
      'cmp.r3_doc': '常驻 Docker Desktop 内存占用较高',
      'cmp.r3_hvy': '完整桌面/macOS Guest 内存与磁盘开销极大',
      'cmp.r4': 'Fail-Closed 网络网关',
      'cmp.r4_as': 'Host PacketGateway，代理断连即阻断，拦截私网',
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
      'lic.subtitle': '不上传源码、密钥或代理密码。Secure Enclave 硬件绑定与严格白名单快照守护你的开发资产。',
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
      'lic.cta_note': '想了解 Sandbox 与 VPS Tunnel 的完整信任边界、加密细节与免责/合规条款？',
      'lic.privacy_link': '阅读完整隐私与安全边界说明',
      'legal.card_aria': '免责声明与合法合规提示',
      'legal.ban_title': '免责声明：不保证不封号',
      'legal.ban_desc': 'AgentSpace 为独立本地开发工具，与 Anthropic、Google 或任何第三方平台无隶属关系。内置检测与隔离能力仅用于安全诊断，不构成且绝不保证可避免第三方账号风控、限流、降权或封禁，相关风险由用户自行承担。',
      'legal.aup_title': '合法合规：严禁非法用途',
      'legal.aup_desc': '仅限合法开发、学习研究及明确授权的安全测试。严禁用于网络攻击、恶意软件、欺诈钓鱼、批量滥用、侵犯隐私或任何违反适用法律法规与第三方服务条款的活动。',

      'faq.eyebrow': 'FAQ',
      'faq.title': '常见问题',
      'faq.subtitle': '关于硬件、VPS Tunnel、隐私与免费体验的常见解答。',
      'faq.q1': 'M1 8GB 的 Mac 能否流畅运行 AgentSpace？',
      'faq.a1': '可以。原生 Swift 宿主搭配极简 Debian rootfs 与 Lite（3 GiB）档位，8GB 内存的 Apple Silicon Mac 也能流畅运行。如果你只需要使用自有 VPS Tunnel 远程调度模式，则甚至无需下载虚拟机镜像。',
      'faq.q_tunnel': 'VPS Tunnel 模式会上传我的整个代码仓库吗？',
      'faq.a_tunnel': '不会。选择 Tunnel 模式时，项目权威副本始终保留在你的 Mac 授权目录中。日常检索只回传命中摘要与必要代码段，任何文件修改均需经过版本校验与你亲手批准 Diff 后才会落盘。',
      'faq.q2': '为什么不直接使用 Docker 或完整的 macOS 虚拟机？',
      'faq.a2': 'Docker 难以开箱即用地承载需要真实图形界面与本地浏览器联动的官方 Claude Desktop + Chrome 工作流；而完整 macOS Guest 虚拟机占用极高内存与数十 GB 磁盘。硬件虚拟化下的轻量 Linux ARM64 同时兼顾强隔离、完整 GUI 与低开销。',
      'faq.q3': 'AgentSpace 会上传我的代码、提示词或代理密码吗？',
      'faq.a3': '绝对不会。代码、磁盘与代理密码全部保留在本地 Mac；可选配置云备份默认关闭且严格执行白名单校验，不含任何源码与密钥。',
      'faq.q6': '当前版本可以免费使用吗？',
      'faq.a6': '可以。当前版本免费使用，支持 7 天免登录体验；登录后可继续免费使用全部本地功能，到期绝不删除本地空间数据。',
      'faq.q_ban': '使用 AgentSpace 能保证 Claude 或其他第三方账号不被封号吗？',
      'faq.a_ban': '不能保证。AgentSpace 是一款独立的本地隔离与远程调度工具，与 Anthropic、Google 或任何第三方平台无隶属或背书关系。内置的环境检测、DNS 防泄漏与风险评分仅用于安全诊断，无法也绝不承诺规避任何第三方平台的风控审核、限流、降权或封号；同时严禁将本软件用于任何违法违规或未授权活动。',
      'faq.q5': '支持 Intel Mac、Windows 或 Linux 宿主吗？',
      'faq.a5': '不支持。AgentSpace 专注 Apple Silicon（M1 及更新芯片）与 macOS 15.0+，以依托原生硬件虚拟化与 Secure Enclave。',

      'cta.title': '让 Agent 放手去做。',
      'cta.title2': '把边界交给 AgentSpace。',
      'cta.subtitle': '专为 Apple Silicon 打造 · macOS 15 或更高版本',
      'cta.btn': '下载 macOS 版',

      'footer.desc': '为 Apple Silicon Mac 上的 AI Agent 打造的轻量双擎隔离与远程调度工作台。',
      'footer.product': '产品',
      'footer.trust': '信任与安全',
      'footer.get_started': '开始使用',
      'footer.privacy': '隐私与安全边界',
      'footer.disclaimer': '免责声明',
      'footer.aup': '合规与禁止用途',
      'footer.sec': '安全验收矩阵',
      'footer.whitelist': '云备份白名单',
      'footer.req': '系统要求',
      'footer.tunnel_boundary': 'Tunnel 数据边界',
      'footer.note': '仅支持 Apple Silicon Mac（macOS 15+）· 独立静态官网，客户端源码暂未公开',

      'dlg.close_aria': '关闭',
      'dlg.dl_badge': 'v1.0.0 · Apple Silicon',
      'dlg.dl_title': '获取 AgentSpace for macOS',
      'dlg.dl_intro': 'AgentSpace 最新正式版现已开放下载。本官网与私有研发仓库严格隔离，仅分发编译后的 macOS 二进制安装包，客户端源码不公开。',
      'dlg.dl_dmg_btn': '下载 DMG 安装包 (Apple Silicon)',
      'dlg.dl_zip_btn': '下载 ZIP 归档',
      'dlg.dl_all_releases': '全部版本与校验和',
      'dlg.dl_meta_default': 'v1.0.0 · Build 100 · macOS 15.0+ · arm64',
      'dlg.dl_notes_title': '本版更新说明',
      'dlg.dl_legal_prefix': '下载、安装或更新即表示您已阅读并同意',
      'dlg.dl_legal_disclaimer': '《免责声明（不保证不封号）》',
      'dlg.dl_legal_and': '与',
      'dlg.dl_legal_aup': '《合法合规使用政策（严禁非法用途）》',
      'dlg.dl_legal_suffix': '。',
      'dlg.dl_req_title': '系统与硬件要求',
      'dlg.dl_req_1': '处理器：Apple Silicon（M1 / M2 / M3 / M4 及更新芯片）',
      'dlg.dl_req_2': '系统：macOS 15.0 Sequoia 或更高版本',
      'dlg.dl_req_3': '内存：最低 8 GB（Lite 模式），推荐 16 GB 及以上',
      'dlg.dl_req_4': '安全：Developer ID 签名与公证，内置 Ed25519 镜像校验公钥',
      'dlg.dl_verify_title': 'DMG 安装包本地校验',
      'dlg.copy_cmd': '复制命令',
      'dlg.dl_close': '知道了',

      'dlg.sec_title': '发布前 12 项安全验收',
      'dlg.sec_intro': '以下每一项边界均对应 Host 侧 Swift 代码与 Guest 侧 C11 守护进程的强制约束：',
      'dlg.sec_close': '关闭',
      'sec.cat_fs': '文件系统',
      'sec.cat_net': '网络',
      'sec.cat_proc': '进程隔离',
      'sec.cat_supply': '供应链',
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
      'priv.subtitle': '明确划分 macOS 受信任宿主、Debian 不可信 Guest、自有 VPS Tunnel 执行端与可选云备份之间的数据边界。',
      'priv.badge_1': '默认零共享',
      'priv.badge_2': '不上传源码与密钥',
      'priv.badge_3': 'Secure Enclave 硬件校验',
      'priv.badge_4': '免责与合规边界',
      'priv.toc_aria': '文档目录',
      'priv.toc_title': '本页目录',
      'priv.s1_title': '双层隔离与默认零共享',
      'priv.s1_body': 'AgentSpace 视整个 Debian Guest（包括 Guest 内的 root 与任意下载工具）为不可信计算域。默认情况下，系统不挂载宿主 Home 目录，PathGuard 硬拦截 ~/.ssh、~/.aws、~/.gnupg、~/.kube、~/.claude、~/.anthropic、~/.docker、~/.config/gh、~/.1password 及 ~/Library 等敏感路径，不共享宿主剪贴板、不桥接物理局域网，且绝不提供 host.exec 任意宿主命令执行接口；本地关机态整盘备份支持 PBKDF2-HMAC-SHA256 与分块 AES-256-GCM 口令加密。',
      'priv.s_tunnel_title': 'VPS Tunnel 远程调度数据边界',
      'priv.s_tunnel_body': '选择 VPS Tunnel 模式时，项目权威副本始终保留在你的 Mac 授权目录中，默认不上传整个代码仓库，也不执行自动 stash 或 reset。日常检索仅向你自备的 VPS 服务端回传命中摘要与必要代码段；任何文件写入均在落盘前执行路径校验、内容摘要比对与用户 Diff 审批。调用外部模型服务时，仅发送你授权读取且由任务触发的上下文片段。',
      'priv.s2_title': '账户身份与设备授权',
      'priv.s2_body': 'Google 登录仅发生在 macOS 宿主浏览器内（基于 PKCE 与 Firebase Authentication）。Guest 内的 Claude 与 Chrome 使用各自独立的登录状态与钥匙串，宿主不会向虚拟机传递 Google 令牌。本机设备授权依托 Secure Enclave 生成的 P-256 私钥与服务端 Ed25519 签名证书校验，支持离线保护窗口且到期绝不删除用户本地磁盘数据。云端存储的用户邮箱在应用层采用独立密钥 AES-256-GCM 加密，后台默认脱敏展示，安全日志零邮箱且注销时物理删除；宿主侧栏可选公告卡片仅发送分页游标与可选认证令牌（并严格校验公网 https:// 链接），不采集工作区数据或行为画像。',
      'priv.s3_title': '空间云备份的白名单机制',
      'priv.s3_body': '云端配置备份默认关闭。只有当你主动为指定空间开启云备份时，客户端才会构造独立的 SpaceConfigurationSnapshot 白名单快照（仅含空间序号、图标、颜色、资源规格、GPU 加速模式、语言时区、网络/DNS 策略枚举及受管应用/工具链 ID）。任何源代码、项目文件路径、代理口令、API 密钥、Cookie 与终端日志均在本地与服务端双重拦截，绝不上传。',
      'priv.s4_title': '外设与诚实的安全边界',
      'priv.s4_body': 'Mac 摄像头与麦克风共享默认关闭，需用户在宿主 macOS 权限与对应空间工具栏双重授权后才开启；开启期间，该空间内的应用可读取对应媒体流，关闭仅阻断后续帧传入。请知悉：虚拟机边界旨在防止非预期的宿主数据外泄，但无法阻止 Agent 在你主动授权读写的工作目录与已授权网络上处理其可读内容；在宿主 IDE 打开 Guest 生成的项目时，请始终优先使用「不信任项目模式」完成代码审查。',
      'priv.s5_toc': '免责与账号风险声明',
      'priv.s5_title': '第三方服务与不保证不封号声明',
      'priv.s5_callout_title': '重要提示：不保证不封号、不限流或不被封禁',
      'priv.s5_callout_body': 'AgentSpace 内置的网络隔离、DNS 防泄漏、出口状态检测与 6 维风险评估功能仅用于本地安全隔离与环境健康诊断，不构成且绝不保证可规避 Anthropic / Claude、Google 或任何第三方平台的风控审核、限流、降权、功能受限、封号或服务终止。一切第三方账号安全与服务可用性风险由用户自行承担。',
      'priv.s5_body_1': '独立定位与无隶属声明：AgentSpace 为独立的本地开发工具，与 Anthropic、Claude、Google、Apple 及任何第三方代理节点或 VPS 云服务商不存在隶属、授权、合作或官方背书关系。页面中提及的相关商标与产品名称均归其各自权利人所有。',
      'priv.s5_body_2': '无担保与责任限制：在适用法律允许的最大范围内，AgentSpace 按「现状（AS IS）」及「可用状态（AS AVAILABLE）」提供，不提供任何明示或默示担保（包括但不限于适销性、特定用途适用性、不侵权、持续可用性或零缺陷担保）。因使用或无法使用本软件、第三方平台封禁/限流/政策变更、网络/代理中断、AI 生成内容或用户自行操作导致的任何直接或间接损失（包括账号、数据、业务或利润损失），AgentSpace 均不承担赔偿责任。请务必定期对重要代码与数据进行独立备份。',
      'priv.s6_toc': '合法合规与禁止用途',
      'priv.s6_title': '合法合规与禁止用途（AUP）',
      'priv.s6_intro': 'AgentSpace 仅限用于合法的软件研发、学习研究及获得明确授权的安全测试。使用本软件时，您承诺严格遵守所在地及业务所涉地区的法律法规、网络服务条款与第三方平台协议，严禁从事以下任何行为：',
      'priv.s6_item_1': '违法违规活动：严禁将本软件用于任何违反适用法律法规、公共秩序、监管要求或公序良俗的活动。',
      'priv.s6_item_2': '网络攻击与恶意软件：严禁用于未授权渗透测试、漏洞利用、恶意软件/勒索软件/木马的编写与传播、DDoS 攻击、钓鱼诈骗、撞库或任何破坏信息系统的行为。',
      'priv.s6_item_3': '滥用、欺诈与侵权：严禁用于批量注册/养号刷量、自动化恶意爬虫抓取受保护数据、绕过合法安全审计或第三方合法访问控制、发送垃圾信息、侵犯他人知识产权、商业秘密或个人隐私。',
      'priv.s6_item_4': '合规责任与处置权利：您对虚拟机空间及 VPS Tunnel 中执行的所有命令、自备代理/服务器配置、数据流转及第三方账号操作承担全部法律责任。如发现违法违规或严重滥用行为，AgentSpace 保留在不事先通知的情况下立即中止或吊销相关设备授权，并在法律要求时依法配合有权机关调查的权利。',
      'priv.s7_toc': '条款确认与更新',
      'priv.s7_title': '条款确认与更新说明',
      'priv.s7_body': '下载、安装、激活或继续使用 AgentSpace（包括通过应用内更新升级至新版本），即表示您已充分阅读、理解并同意本声明中的全部隐私边界、免责条款与合法合规使用政策。如条款发生重大变更，我们将在官网本页面更新并公示生效；在更新生效后继续使用本软件即视为接受修订后的条款。最后更新日期：2026-12-30。'
    },

    en: {
      'page.title': 'AgentSpace — A separate computer for your AI agents',
      'page.privacy_title': 'AgentSpace — Privacy, Disclaimer & Legal Terms',
      'skip.main': 'Skip to main content',
      'nav.features': 'Capabilities',
      'nav.architecture': 'Isolation',
      'nav.comparison': 'Compare',
      'nav.licensing': 'Privacy & Trust',
      'nav.faq': 'FAQ',
      'nav.privacy_doc': 'Security Spec',
      'nav.cta': 'Download',
      'nav.menu': 'Menu',
      'nav.home': 'Back to Home',
      'theme.to_dark': 'Switch to dark mode',
      'theme.to_light': 'Switch to light mode',
      'lang.switch_label': '中文',
      'lang.switch_aria': '切换界面语言为简体中文',

      'hero.announce': 'Local Sandbox + VPS Tunnel · Free to use for now',
      'hero.title_l1': 'A separate computer for your AI agents.',
      'hero.title_l2': 'Your Mac stays yours.',
      'hero.subtitle': 'Run official Claude Code and Chrome inside a hardware-isolated Debian 13 VM, or orchestrate local repositories through your self-hosted VPS Tunnel without uploading full repos.',
      'hero.cta_primary': 'Download for macOS',
      'hero.cta_secondary': 'Inspect 12 Security Gates',
      'hero.meta': 'Requires Apple Silicon (M1 or later) · macOS 15 or newer · 7-day no-login trial',

      'stage.hint_badge': 'Interactive Preview',
      'stage.hint_text': 'Select a Sandbox VM or VPS Tunnel space on the left to test Claude, Chrome, SwiftTerm, Diff approvals, and hardware toggles',
      'stage.aria': 'AgentSpace interactive preview',

      'sim.space.web': 'Web & Playwright',
      'sim.space.tunnel': 'membership-service',
      'sim.space.java': 'Java Backend Space',
      'sim.space.audit': 'Private Code Audit',
      'sim.cloud_off': 'Cloud backup off',
      'sim.settings_aria': 'Space settings',

      'stats.1': 'Minimum M1 memory to run the Lite profile (3 GiB allocated)',
      'stats.2': 'Host folders, clipboards, cameras, or Keychains shared by default',
      'stats.3': 'AF_VSOCK control frame ceiling; host.exec hard-rejected',
      'stats.4_unit': 'gates',
      'stats.4': 'Physical-device SEC-01 through SEC-12 gates verified before release',

      'features.eyebrow': 'Capabilities',
      'features.title': 'A dual-engine workspace re-engineered for AI coding.',
      'features.subtitle': 'Run official GUIs inside a hardware-isolated local VM, or coordinate local projects through your own VPS Tunnel with zero full-repo upload.',
      'feat.dual.title': 'Dual-engine workbench: Local Sandbox × Self-Hosted VPS Tunnel.',
      'feat.dual.desc': 'Sandbox pairs official Claude Desktop, Chrome ARM64, and 5K/6K scaling. Tunnel links your own VPS directly to authorized Mac folders with a turn minimap rail and explicit Diff approvals.',
      'feat.2.title': 'Starts on an 8GB M1 Mac.',
      'feat.2.desc': 'Native Swift host and minimal Debian rootfs with three selectable resource profiles.',
      'feat.3.title': 'PathGuard denies sensitive paths—always.',
      'feat.3.desc': 'Boots with zero mounts, allowing only explicit projects while hard-blocking ~/.ssh, ~/.aws, ~/.claude, Keychains, and symlink escapes, with workspace ignore rules via isolated copy mounts or live FUSE filtering.',
      'feat.4.title': 'When the network fails, fail closed—never open.',
      'feat.4.desc': 'Host gateway enforces offline, direct, and multi-format proxy subscriptions with Fake-IP remote DNS and 6-dim risk scoring.',
      'feat.5.title': 'Per-space hardware and clipboard grants.',
      'feat.5.desc': 'Camera, microphone, and clipboard start off and toggle per space. Pasted images pass sandbox sanitization; downloads sync safely to a chosen Mac folder.',
      'feat.6.title': 'Toolchains stay inside each space.',
      'feat.6.desc': 'Each space maintains its own virtual disk, locale, timezone, hostname, and network policy—keeping macOS clean.',

      'viz.tunnel_local': 'Local only',
      'viz.tunnel_minimap': 'Turn minimap + bookmarks',
      'viz.ready': 'Ready',
      'viz.tunnel_diff': 'Pre-write Diff hash check',
      'viz.gated': 'Gated',
      'viz.tunnel_quota': 'Remote Session/Weekly quota',
      'viz.live': 'Live',
      'viz.blocked': 'Blocked',
      'viz.readonly': 'Read-only',
      'viz.flow_status': 'Proxy unreachable → PolicyBlocked, no direct fallback',
      'viz.cam': 'Mac Camera',
      'viz.mic': 'Mac Microphone',
      'viz.clip': 'Sanitized Clipboard Sync',
      'viz.dl': 'Sync Downloads to ~/Downloads/Web',
      'viz.toolchains_cap': 'Debian 13 ARM64 · Private disk · user: claude (non-root)',

      'arch.eyebrow': 'Architecture',
      'arch.title': 'Two trust zones, five controlled channels.',
      'arch.subtitle': 'Across both local VMs and remote VPS Tunnels, every boundary crossing is allowlisted on the Host. Select any channel to inspect its constraints.',
      'arch.channels_aria': 'Boundary channels',
      'arch.host_title': 'macOS Host · Trusted Computing Base',
      'arch.host_badge': 'Holds Keys · Display · Gateway Policy',
      'arch.guest_title': 'Debian 13 Guest / Self-Hosted VPS · Execution Domain',
      'arch.guest_badge': 'Non-root · Sandbox On · Private Disk or Scoped Folder',
      'arch.cta': 'Inspect 12 Security Gates',

      'compare.eyebrow': 'Comparison',
      'compare.title': 'Why AgentSpace?',
      'compare.subtitle': 'Engineered balance across hardware isolation, real GUI browser pairing, remote orchestration, and 8GB Mac efficiency.',
      'compare.aria': 'Execution strategy comparison table',
      'compare.caption': 'Comparison between AgentSpace, direct host execution, Docker/DevContainer, and full desktop VMs',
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
      'cmp.r6': 'Remote VPS Orchestration',
      'cmp.r6_as': 'Built-in Tunnel workbench, zero-upload + Diff approval',
      'cmp.r6_host': 'Manual SSH and ad-hoc file sync scripts',
      'cmp.r6_doc': 'Requires custom Remote Context and tunnel setup',
      'cmp.r6_hvy': 'No native orchestration; relies on VNC/RDP',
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
      'lic.subtitle': 'Zero source, credential, or proxy-password uploads. Secure Enclave binding and strict whitelist snapshots protect your assets.',
      'lic.c1_title': 'Free to Use for Now',
      'lic.c1_desc': 'All local isolation and runtime capabilities are currently free. Start with a 7-day no-login trial out of the box, then sign in with Google to keep going for free.',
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
      'lic.cta_note': 'Want the full trust boundary specification covering Sandbox, VPS Tunnel, disclaimer, and acceptable use?',
      'lic.privacy_link': 'Read Full Privacy & Trust Boundary Spec',
      'legal.card_aria': 'Disclaimer and acceptable use notice',
      'legal.ban_title': 'Disclaimer: No Anti-Ban Guarantee',
      'legal.ban_desc': 'AgentSpace is an independent local developer tool unaffiliated with Anthropic, Google, or any third-party platform. Built-in isolation and risk diagnostics do not guarantee protection against account suspension, throttling, bans, or service termination.',
      'legal.aup_title': 'Acceptable Use: No Illegal Activity',
      'legal.aup_desc': 'Intended strictly for lawful development, research, and authorized testing. Cyberattacks, malware, fraud, abusive automation, privacy violations, or any unlawful use are strictly prohibited.',

      'faq.eyebrow': 'FAQ',
      'faq.title': 'Frequently Asked Questions',
      'faq.subtitle': 'Quick answers on hardware, VPS Tunnel, privacy, and trial access.',
      'faq.q1': 'Can an 8GB M1 Mac run AgentSpace smoothly?',
      'faq.a1': 'Yes. The native Swift host paired with minimal Debian rootfs and the Lite (3 GiB) profile runs comfortably on 8GB Apple Silicon Macs. If you only use self-hosted VPS Tunnel mode, no VM image download is required.',
      'faq.q_tunnel': 'Does VPS Tunnel upload my entire Git repository?',
      'faq.a_tunnel': 'No. In Tunnel mode, the authoritative project copy stays in your authorized Mac folder. Searches return concise excerpts only, and every write requires version verification plus your explicit Diff approval.',
      'faq.q2': 'Why not just use Docker or a full macOS virtual machine?',
      'faq.a2': 'Docker lacks an ergonomic, sandboxed GUI experience for pairing official Claude Desktop with Chrome ARM64, while a full macOS Guest consumes massive RAM and storage. Hardware-virtualized minimal Linux ARM64 delivers strong isolation, real GUI apps, and low overhead.',
      'faq.q3': 'Does AgentSpace upload my code, prompts, or proxy passwords?',
      'faq.a3': 'Never. Code, disks, and proxy passwords stay strictly local; opt-in config backup enforces a strict allowlist with zero source code or secrets.',
      'faq.q6': 'Is AgentSpace free to use right now?',
      'faq.a6': 'Yes. Start immediately with a 7-day no-login trial, then sign in with Google to keep using all local features for free; local spaces are never deleted.',
      'faq.q_ban': 'Does AgentSpace guarantee my Claude or third-party account will not be banned?',
      'faq.a_ban': 'No. AgentSpace is an independent local isolation and remote orchestration tool with no affiliation or endorsement from Anthropic, Google, or any third-party provider. Built-in diagnostics, DNS leak checks, and risk scores are purely informational and never guarantee immunity from third-party moderation, rate limits, throttling, or bans. Unlawful or unauthorized use is strictly prohibited.',
      'faq.q5': 'Are Intel Macs, Windows, or Linux hosts supported?',
      'faq.a5': 'No. AgentSpace is built exclusively for Apple Silicon Macs (M1 or newer) on macOS 15.0+ using Apple Virtualization Framework and Secure Enclave.',

      'cta.title': 'Let your agents build.',
      'cta.title2': 'Keep the boundary in AgentSpace.',
      'cta.subtitle': 'Built for Apple Silicon · macOS 15 or newer',
      'cta.btn': 'Download for macOS',

      'footer.desc': 'A lightweight dual-engine isolation and remote orchestration workspace for AI agents on Apple Silicon Mac.',
      'footer.product': 'Product',
      'footer.trust': 'Trust & Security',
      'footer.get_started': 'Get Started',
      'footer.privacy': 'Privacy & Boundaries',
      'footer.disclaimer': 'Disclaimer',
      'footer.aup': 'Acceptable Use',
      'footer.sec': 'Security Matrix',
      'footer.whitelist': 'Backup Allowlist',
      'footer.req': 'System Requirements',
      'footer.tunnel_boundary': 'Tunnel Data Boundary',
      'footer.note': 'Apple Silicon Mac (macOS 15+) only · Isolated static site; core source code private',

      'dlg.close_aria': 'Close',
      'dlg.dl_badge': 'v1.0.0 · Apple Silicon',
      'dlg.dl_title': 'Get AgentSpace for macOS',
      'dlg.dl_intro': 'The latest AgentSpace release is ready to download. This public website is strictly isolated from the private source repository and distributes compiled macOS binaries only.',
      'dlg.dl_dmg_btn': 'Download DMG (Apple Silicon)',
      'dlg.dl_zip_btn': 'Download ZIP Archive',
      'dlg.dl_all_releases': 'All Releases & Checksums',
      'dlg.dl_meta_default': 'v1.0.0 · Build 100 · macOS 15.0+ · arm64',
      'dlg.dl_notes_title': 'Release Notes',
      'dlg.dl_legal_prefix': 'By downloading, installing, or updating, you agree to the',
      'dlg.dl_legal_disclaimer': 'Disclaimer (No Anti-Ban Guarantee)',
      'dlg.dl_legal_and': 'and',
      'dlg.dl_legal_aup': 'Acceptable Use Policy (No Illegal Activity)',
      'dlg.dl_legal_suffix': '.',
      'dlg.dl_req_title': 'System Requirements',
      'dlg.dl_req_1': 'Chip: Apple Silicon (M1 / M2 / M3 / M4 or newer)',
      'dlg.dl_req_2': 'OS: macOS 15.0 Sequoia or later',
      'dlg.dl_req_3': 'Memory: 8 GB minimum (Lite tier), 16 GB+ recommended',
      'dlg.dl_req_4': 'Integrity: Developer ID signed & notarized with embedded Ed25519 image key',
      'dlg.dl_verify_title': 'Local DMG Verification',
      'dlg.copy_cmd': 'Copy command',
      'dlg.dl_close': 'Got it',

      'dlg.sec_title': 'Pre-Release Security Gates',
      'dlg.sec_intro': 'Every boundary below is enforced across the Swift host and C11 Guest service:',
      'dlg.sec_close': 'Close',
      'sec.cat_fs': 'Filesystem',
      'sec.cat_net': 'Network',
      'sec.cat_proc': 'Isolation',
      'sec.cat_supply': 'Supply Chain',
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
      'priv.subtitle': 'Explicit separation between the trusted macOS Host, untrusted Debian Guest, self-hosted VPS Tunnel runner, and opt-in metadata sync.',
      'priv.badge_1': 'Zero-Share Defaults',
      'priv.badge_2': 'No Source or Key Uploads',
      'priv.badge_3': 'Secure Enclave Verified',
      'priv.badge_4': 'Disclaimer & AUP',
      'priv.toc_aria': 'On this page',
      'priv.toc_title': 'On this page',
      'priv.s1_title': 'Dual-Layer Isolation & Zero-Sharing Defaults',
      'priv.s1_body': 'AgentSpace treats the entire Debian Guest—including root and any downloaded agent tools—as an untrusted domain. By default, no Home directories are mounted, PathGuard blocks ~/.ssh, ~/.aws, ~/.gnupg, ~/.kube, ~/.claude, ~/.anthropic, ~/.docker, ~/.config/gh, ~/.1password, and ~/Library, host clipboard/USB/drag-and-drop remain disabled, and no host.exec command proxy exists; local stopped-state backups support PBKDF2-HMAC-SHA256 + chunked AES-256-GCM passphrase encryption.',
      'priv.s_tunnel_title': 'VPS Tunnel Data Boundary',
      'priv.s_tunnel_body': 'In VPS Tunnel mode, your authorized Mac directory remains the authoritative copy—no full-repository upload, automatic stash, or reset occurs. Searches send concise snippets only to your self-hosted VPS. Every file mutation requires path validation, content-hash checks, and explicit user Diff approval before writing to disk.',
      'priv.s2_title': 'Identity & Secure Enclave Device Licensing',
      'priv.s2_body': 'Google Sign-In runs solely in your macOS system browser via PKCE and Firebase Authentication. Apps inside the Debian Guest maintain isolated sessions and keyrings; host tokens are never injected into the VM. Device licensing relies on Secure Enclave P-256 keys and Ed25519 certificates, with local disk data always preserved on expiration. Stored account emails in the cloud backend are encrypted at the application layer with an independent AES-256-GCM key, masked in admin views, excluded from logs, and deleted on account removal; optional host sidebar announcement feeds send only a pagination cursor and optional auth token over validated https:// links without collecting workspace data or behavioral profiles.',
      'priv.s3_title': 'Whitelist-Only Space Configuration Backup',
      'priv.s3_body': 'Cloud configuration backup is disabled by default. When explicitly enabled for a space, only a strict SpaceConfigurationSnapshot whitelist (numeric index, preset icon/color, resource tier, GPU mode, locale/timezone, network/DNS policy enums, and managed app/toolchain IDs) is synced. Source code, directory paths, proxy passwords, API keys, cookies, and logs are rejected on both client and server.',
      'priv.s4_title': 'Peripherals & Honest Security Boundaries',
      'priv.s4_body': 'Mac camera and microphone access are opt-in per space and never recorded by the host. Virtualization stops unintended host data leaks, yet cannot prevent an agent from processing files inside a folder you explicitly grant read-write access to. Always review Guest-modified repositories in your host IDE using Untrusted Project Mode.',
      'priv.s5_toc': 'Disclaimer & Account Risk',
      'priv.s5_title': 'Third-Party Services & No Anti-Ban Guarantee',
      'priv.s5_callout_title': 'Important Notice: No Guarantee Against Bans, Throttling, or Restrictions',
      'priv.s5_callout_body': 'Built-in network isolation, DNS leak checks, egress diagnostics, and 6-dimensional risk scoring exist solely for local workspace hygiene and diagnostic visibility. They do not constitute, and expressly disclaim, any guarantee that third-party platforms (including Anthropic / Claude or Google) will not flag, rate-limit, restrict, suspend, or terminate your account. You assume all risks arising from third-party accounts and services.',
      'priv.s5_body_1': 'No Affiliation: AgentSpace is an independent local software tool and is not affiliated with, sponsored by, authorized by, or endorsed by Anthropic, Claude, Google, Apple, or any third-party proxy or VPS provider. All third-party trademarks belong to their respective owners.',
      'priv.s5_body_2': 'No Warranty & Limitation of Liability: To the maximum extent permitted by applicable law, AgentSpace is provided "AS IS" and "AS AVAILABLE" without warranties of any kind, express or implied (including merchantability, fitness for a particular purpose, non-infringement, uptime, or error-free operation). AgentSpace shall not be liable for any direct, indirect, incidental, special, or consequential damages arising from software use, third-party account bans or policy changes, network or proxy failures, AI-generated output, or user actions. Always maintain independent backups of important code and data.',
      'priv.s6_toc': 'Acceptable Use Policy',
      'priv.s6_title': 'Acceptable Use Policy (AUP)',
      'priv.s6_intro': 'AgentSpace may only be used for lawful software development, research, and explicitly authorized security testing. By using the software, you agree to comply with all applicable laws, regulations, and third-party terms of service, and strictly refrain from:',
      'priv.s6_item_1': 'Illegal Activities: Any activity violating applicable laws, regulations, sanctions, or public order.',
      'priv.s6_item_2': 'Cyberattacks & Malware: Unauthorized penetration testing, exploitation, creation or distribution of malware/ransomware, DDoS attacks, phishing, credential stuffing, or disruption of computer systems.',
      'priv.s6_item_3': 'Abuse, Fraud & Infringement: Automated account farming, abusive scraping of protected data, bypassing lawful security audits or third-party access controls, spam, or infringement of intellectual property, trade secrets, or privacy rights.',
      'priv.s6_item_4': 'Responsibility & Enforcement: You are solely responsible for all commands executed inside VMs or via VPS Tunnel, all proxy/server configurations, and all third-party account activity. AgentSpace reserves the right to suspend or revoke device authorization immediately upon suspected abuse or unlawful activity and to cooperate with lawful requests from competent authorities.',
      'priv.s7_toc': 'Terms & Updates',
      'priv.s7_title': 'Acceptance & Updates',
      'priv.s7_body': 'Downloading, installing, activating, or continuing to use AgentSpace (including via in-app updates) constitutes acceptance of this Privacy Policy, Disclaimer, and Acceptable Use Policy. Material updates will be published on this page; continued use after updates take effect constitutes agreement to the revised terms. Last updated: 2026-12-30.'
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
