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
})();
