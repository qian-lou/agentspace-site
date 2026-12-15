# AgentSpace 官网独立仓库部署指南 / GitHub Pages Deployment Guide

> **安全隔离原则**：`agentspace-site/` 已加入私有主仓库的 `.gitignore`，并拥有独立的 `.git` 历史，仅包含纯静态官网文件（HTML / CSS / JS / SVG）与 GitHub Actions 工作流。你的 Swift 客户端、Debian 镜像构建脚本、Firebase 与 Cloudflare Worker 后端源码**不会**出现在本仓库中。

## 快速上线步骤（3 步完成）

### 第 1 步：在 GitHub 创建独立的公开仓库
在 GitHub（例如 `https://github.com/new`）新建一个 **Public** 仓库（GitHub 免费账号仅支持 Public 仓库开启免费的 GitHub Pages）：
- 建议仓库名：`agentspace-site`（或 `<你的用户名>.github.io` 直接绑定根域名）
- 保持为空仓库（不要勾选 Initialize with README）

### 第 2 步：运行防泄漏检查并推送
> 注：当前本机 `gh` 登录凭据已过期且未配置 GitHub SSH 公钥，因此请先用你的 GitHub 账号登录（`gh auth login` 或 HTTPS PAT / SSH）后执行下方命令：

```bash
cd /Users/liaozj/Desktop/codes/vscode-pro/AgentSpace/agentspace-site
./scripts/deploy-gh-pages.sh https://github.com/qian-lou/agentspace-site.git
```

脚本会自动校验：
1. 当前 Git 根目录是独立的 `agentspace-site`，绝非上级私有 `AgentSpace` 仓库；
2. 仓库内没有任何 `.swift`、`.plist`、`.pem`、`.img`、`wrangler.toml` 等私有文件；
3. 禁止推送至 `/AgentSpace.git` 私有主仓库。

### 第 3 步：启用 GitHub Pages
1. 打开新建的公开仓库页面 → **Settings** → **Pages**；
2. 在 **Build and deployment → Source** 选择 **GitHub Actions**；
3. 仓库内自带的 `.github/workflows/deploy-pages.yml` 会自动将 `index.html`、`privacy.html`、`assets/`、`scripts/`（不含部署脚本与说明文档）打包部署到 GitHub Pages；
4. 部署完成后即可通过 `https://<你的用户名>.github.io/agentspace-site/` 访问（若使用 `<用户名>.github.io` 仓库则直接访问根域名）。

### 可选：绑定自定义域名
将 `CNAME.example` 复制为 `CNAME`，填入你的域名（例如 `agentspace.dev`），在域名服务商配置对应 `CNAME` / `A` 记录后提交推送即可。
