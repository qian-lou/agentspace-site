/**
 * 原生 <dialog> 弹窗与渐进增强回退处理器（遵循 modern-web-guidance dialog 规范）。
 * Native <dialog> handler with progressive enhancement fallbacks for commandfor & closedby.
 *
 * Time: O(D) where D is the number of dialogs on page. Space: O(1).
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

  // 2. 若浏览器暂不支持 <dialog closedby="any">（例如 Safari），使用精确坐标检测补充点击背景关闭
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

  // 3. 每次关闭后读取并重置 returnValue，避免旧状态残留；同时处理移动端抽屉内锚点跳转关闭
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
})();
