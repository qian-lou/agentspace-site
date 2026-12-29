/**
 * 原生 <dialog> 弹窗、渐进增强回退与校验命令一键复制处理器。
 * Native <dialog> handler with commandfor/closedby fallbacks and clipboard copy action.
 *
 * Time: O(D) where D is the number of dialogs/copy triggers on page. Space: O(1).
 */
(() => {
  'use strict';

  // 1. 若浏览器暂不支持 Invoker Commands (command/commandfor)，补充点击监听打开或关闭模态框
  // Fallback for browsers without Invoker Commands (command/commandfor)
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.querySelectorAll('button[command][commandfor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('commandfor');
        const cmd = btn.getAttribute('command');
        const target = targetId ? document.getElementById(targetId) : null;
        if (!(target instanceof HTMLDialogElement)) {
          return;
        }
        if (cmd === 'show-modal' && !target.open) {
          target.showModal();
        } else if (cmd === 'close' && target.open) {
          target.close();
        }
      });
    });
  }

  // 2. 若浏览器暂不支持 <dialog closedby="any">（例如部分旧版本浏览器），使用精确坐标检测补充点击背景关闭
  // Fallback light-dismiss for browsers lacking HTMLDialogElement.prototype.closedBy
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    /**
     * 判断指针事件是否落在弹窗边框之外。
     * Checks whether pointer coordinates fall outside the dialog bounding box.
     *
     * Time: O(1) Space: O(1)
     * @param {PointerEvent} event 指针事件
     * @param {HTMLDialogElement} dialog 目标弹窗
     * @returns {boolean}
     */
    const isOutside = (event, dialog) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (event) => {
        pressedOutside = isOutside(event, dialog);
      });
      // 要求按下与抬起均在背景区域，防止框选文本拖出弹窗时误关闭
      // Require both press and release outside so text-selection drags do not dismiss
      dialog.addEventListener('pointerup', (event) => {
        if (pressedOutside && isOutside(event, dialog)) {
          dialog.close();
        }
        pressedOutside = false;
      });
    });
  }

  // 3. 每次关闭后重置 returnValue，避免旧状态残留；同时处理移动端抽屉内锚点跳转关闭
  // Reset dialog.returnValue on close and close mobile drawer on link navigation
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
    });

    if (dialog.classList.contains('nav-drawer')) {
      dialog.querySelectorAll('a[href^="#"], button[command="show-modal"]').forEach((el) => {
        el.addEventListener('click', () => {
          if (dialog.open) {
            dialog.close();
          }
        });
      });
    }
  });

  /**
   * 写入剪贴板（优先使用 Clipboard API，失败时降级为 textarea + execCommand）。
   * Writes text to clipboard via Clipboard API with safe fallback.
   *
   * Time: O(N) where N is copied text length. Space: O(N).
   * @param {string} text 待复制文本
   * @returns {Promise<boolean>} 是否复制成功
   */
  async function writeClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // 回退至降级复制逻辑 / Fall through to legacy fallback
      }
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch (_) {
      return false;
    }
  }

  // 4. 下载弹窗校验命令一键复制按钮 / One-click copy handler for verification command
  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    let resetTimer = 0;

    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-copy-target');
      const codeEl = targetId ? document.getElementById(targetId) : null;
      const statusEl = document.getElementById('copy-status');
      const labelEl = btn.querySelector('span');
      if (!codeEl || !labelEl) {
        return;
      }

      const ok = await writeClipboard(codeEl.textContent || '');
      const isEn = window.AgentSpaceI18n && window.AgentSpaceI18n.getLang() === 'en';
      const copiedText = isEn ? 'Copied' : '已复制';
      const failText = isEn ? 'Copy failed' : '复制失败';
      const idleText = isEn ? 'Copy command' : '复制命令';

      window.clearTimeout(resetTimer);
      btn.setAttribute('data-copied', String(ok));
      labelEl.textContent = ok ? copiedText : failText;
      if (statusEl) {
        statusEl.textContent = ok
          ? (isEn ? 'Verification command copied to clipboard.' : '校验命令已复制到剪贴板。')
          : failText;
      }

      resetTimer = window.setTimeout(() => {
        btn.setAttribute('data-copied', 'false');
        labelEl.textContent = idleText;
      }, 2200);
    });
  });

  // 5. 动态同步最新官方发布信息（releases/latest.json），严格限制下载链接归属官网仓 Releases
  // Hydrate latest release metadata and verified download links from releases/latest.json
  const ALLOWED_RELEASE_PREFIX = 'https://github.com/qian-lou/agentspace-site/releases/';
  let cachedManifest = null;

  /**
   * 校验发布链接是否严格归属于官方 agentspace-site Releases 路径。
   * Validates that a download URL strictly targets the official agentspace-site Releases prefix.
   *
   * Time: O(L) Space: O(1)
   * @param {unknown} rawUrl 待校验地址
   * @returns {string | null}
   */
  function safeReleaseUrl(rawUrl) {
    if (typeof rawUrl !== 'string') {
      return null;
    }
    const trimmed = rawUrl.trim();
    return trimmed.startsWith(ALLOWED_RELEASE_PREFIX) ? trimmed : null;
  }

  /**
   * 将字节数格式化为紧凑 MB 显示（占位小值 <= 1024 字节时返回空字符串避免误导）。
   * Formats archive byte size into human-readable MB text.
   *
   * Time: O(1) Space: O(1)
   * @param {unknown} bytes 字节数
   * @returns {string}
   */
  function formatMegabytes(bytes) {
    if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 1024) {
      return '';
    }
    const mb = bytes / (1024 * 1024);
    return mb >= 10 ? `${mb.toFixed(1)} MB` : `${mb.toFixed(2)} MB`;
  }

  /**
   * 根据当前语言与清单对象刷新下载弹窗中的版本、链接、元信息与更新说明。
   * Renders hydrated release metadata into the download dialog for the active language.
   *
   * Time: O(K) where K is number of version badges. Space: O(1).
   * @param {Record<string, unknown>} manifest 发布清单对象
   */
  function applyReleaseManifest(manifest) {
    if (!manifest || typeof manifest.version !== 'string' || !manifest.version.trim()) {
      return;
    }
    const version = manifest.version.trim().replace(/^v/i, '');
    const displayTag = `v${version}`;
    const build = typeof manifest.build === 'number' && Number.isFinite(manifest.build) ? manifest.build : null;
    const minOs = typeof manifest.minimumMacOS === 'string' && manifest.minimumMacOS.trim() ? manifest.minimumMacOS.trim() : '15.0';
    const arch = typeof manifest.architecture === 'string' && manifest.architecture.trim() ? manifest.architecture.trim() : 'arm64';

    document.querySelectorAll('[data-release-version]').forEach((el) => {
      el.textContent = version;
    });
    document.querySelectorAll('[data-release-tag]').forEach((el) => {
      el.textContent = displayTag;
    });

    const badgeEl = document.getElementById('dl-version-badge');
    if (badgeEl) {
      badgeEl.textContent = `${displayTag} · Apple Silicon`;
    }

    const dmgLink = document.getElementById('dl-dmg-link');
    const safeDmgUrl = safeReleaseUrl(manifest.dmgDownloadURL);
    if (dmgLink && safeDmgUrl) {
      dmgLink.setAttribute('href', safeDmgUrl);
    }

    const zipLink = document.getElementById('dl-zip-link');
    const safeZipUrl = safeReleaseUrl(manifest.downloadURL);
    if (zipLink && safeZipUrl) {
      zipLink.setAttribute('href', safeZipUrl);
    }

    const verifyCodeEl = document.getElementById('verify-cmd-code');
    if (verifyCodeEl) {
      const dmgFile = `AgentSpace-${version}-arm64.dmg`;
      verifyCodeEl.textContent = `spctl -a -t open --context context:primary-signature -v ${dmgFile}\nshasum -a 256 ${dmgFile}`;
    }

    const metaEl = document.getElementById('dl-release-meta');
    if (metaEl) {
      const parts = [displayTag];
      if (build !== null) {
        parts.push(`Build ${build}`);
      }
      const sizeText = formatMegabytes(manifest.dmgSizeBytes) || formatMegabytes(manifest.sizeBytes);
      if (sizeText) {
        parts.push(sizeText);
      }
      parts.push(`macOS ${minOs}+`);
      parts.push(arch);
      if (typeof manifest.publishedAt === 'string' && /^\d{4}-\d{2}-\d{2}/.test(manifest.publishedAt)) {
        parts.push(manifest.publishedAt.slice(0, 10));
      }
      metaEl.textContent = parts.join(' · ');
    }

    const notesWrap = document.getElementById('dl-release-notes-wrap');
    const notesEl = document.getElementById('dl-release-notes');
    if (notesWrap && notesEl && manifest.releaseNotes && typeof manifest.releaseNotes === 'object') {
      const isEn = window.AgentSpaceI18n && window.AgentSpaceI18n.getLang() === 'en';
      const preferred = isEn ? ['en', 'zh-Hans', 'zh'] : ['zh-Hans', 'zh', 'en'];
      let noteText = '';
      for (const key of preferred) {
        const candidate = manifest.releaseNotes[key];
        if (typeof candidate === 'string' && candidate.trim()) {
          noteText = candidate.trim();
          break;
        }
      }
      if (noteText) {
        notesEl.textContent = noteText;
        notesWrap.hidden = false;
      } else {
        notesWrap.hidden = true;
      }
    }
  }

  /**
   * 异步拉取官网 releases/latest.json，失败时静默保持静态 HTML 默认值。
   * Fetches releases/latest.json asynchronously with silent fallback to static HTML defaults.
   */
  async function hydrateLatestRelease() {
    if (typeof window.fetch !== 'function' || window.location.protocol === 'file:') {
      return;
    }
    try {
      const res = await window.fetch('./releases/latest.json', { cache: 'no-store' });
      if (!res.ok) {
        return;
      }
      const data = await res.json();
      if (data && typeof data === 'object') {
        cachedManifest = data;
        applyReleaseManifest(data);
      }
    } catch (_) {
      // 网络异常时保留页面内置 v1.0.0 静态降级信息 / Keep static fallback silently
    }
  }

  hydrateLatestRelease();

  const langBtn = document.getElementById('lang-toggle-btn');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      window.setTimeout(() => {
        if (cachedManifest) {
          applyReleaseManifest(cachedManifest);
        }
      }, 0);
    });
  }
})();
