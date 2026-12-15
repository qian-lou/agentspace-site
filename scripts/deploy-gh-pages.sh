#!/usr/bin/env zsh
# 一键安全校验并推送独立官网仓库到 GitHub（支持 GitHub Pages 自动构建）
# Security leak-guard check and push isolated website repo to GitHub Pages
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SITE_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$SITE_ROOT"

# 1. 校验当前目录是独立 Git 仓库，且绝不是上级私有 AgentSpace 仓库
# Verify this directory has its own Git root and is NOT the private parent repo
GIT_TOP="$(git rev-parse --show-toplevel 2>/dev/null || true)"
if [[ "$GIT_TOP" != "$SITE_ROOT" ]]; then
  echo "错误：当前目录不是独立 Git 仓库根路径（got: '$GIT_TOP'）。请先执行 git init。" >&2
  exit 1
fi

# 2. 泄漏防护扫描：确保不包含任何客户端源码、配置文件、镜像或密钥
# Leak-guard scan: block any private source, config, image, or secret files
FORBIDDEN_FILES="$(find . -maxdepth 4 -not -path './.git/*' \( \
  -name '*.swift' -o -name '*.plist' -o -name '*.pem' -o -name '*.key' -o \
  -name '*.img' -o -name '*.qcow2' -o -name '*.deb' -o -name '*.c' -o \
  -name '*.h' -o -name '.firebaserc' -o -name 'wrangler.toml' \
\))"
if [[ -n "$FORBIDDEN_FILES" ]]; then
  echo "拦截：检测到不应存在于公开官网仓库的文件：" >&2
  echo "$FORBIDDEN_FILES" >&2
  exit 1
fi

REMOTE_URL="${1:-}"
if [[ -z "$REMOTE_URL" ]]; then
  if git remote get-url origin >/dev/null 2>&1; then
    REMOTE_URL="$(git remote get-url origin)"
  else
    echo "用法: ./scripts/deploy-gh-pages.sh <公开仓库地址>"
    echo "示例: ./scripts/deploy-gh-pages.sh https://github.com/qian-lou/agentspace-site.git"
    exit 1
  fi
fi

# 防止误推回私有主仓库 / Guard against pushing into the private main repository
if [[ "$REMOTE_URL" == *"/AgentSpace.git"* || "$REMOTE_URL" == *"/AgentSpace" ]]; then
  echo "错误：禁止推送到私有主仓库 ($REMOTE_URL)！请使用独立的公开官网仓库（如 agentspace-site）。" >&2
  exit 1
fi

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REMOTE_URL"
else
  git remote add origin "$REMOTE_URL"
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "提示：检测到未提交修改，正在自动提交到独立官网仓库..."
  git add -A
  git commit -m "chore(site): update static website assets"
fi

echo "正在推送到 $REMOTE_URL (main)..."
git push -u origin main
echo "推送完成！请在 GitHub 仓库 Settings -> Pages 中将 Source 设置为 GitHub Actions。"
