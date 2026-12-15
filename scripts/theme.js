/**
 * 两态深色/浅色主题控制器（遵循 modern-web-guidance dark-mode-toggle 规范）。
 * Two-state dark/light color-scheme controller aligned with modern-web-guidance.
 *
 * Time: O(1) Space: O(1)
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'color-scheme';
  const DARK_MEDIA = '(prefers-color-scheme: dark)';
  const metaTag = document.querySelector('meta[name="color-scheme"]');

  if (!metaTag) {
    return;
  }

  /**
   * 获取当前浏览器/系统的配色偏好。
   * Returns the current OS/browser color scheme preference.
   *
   * Time: O(1) Space: O(1)
   * @returns {'light' | 'dark'}
   */
  function getSystemScheme() {
    return window.matchMedia(DARK_MEDIA).matches ? 'dark' : 'light';
  }

  /**
   * 读取当前已持久化的合法主题覆盖值。
   * Reads the persisted scheme override if valid.
   *
   * Time: O(1) Space: O(1)
   * @returns {'light' | 'dark' | null}
   */
  function getStoredScheme() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (_) {
      return null;
    }
  }

  /**
   * 安全写入或清除主题覆盖值。
   * Safely persists or removes the explicit scheme override.
   *
   * Time: O(1) Space: O(1)
   * @param {'light' | 'dark' | null} scheme 目标覆盖值；为 null 时恢复跟随系统
   * @returns {void}
   */
  function setStoredScheme(scheme) {
    try {
      if (scheme === 'light' || scheme === 'dark') {
        localStorage.setItem(STORAGE_KEY, scheme);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (_) {
      // 隐私模式或禁用站点存储时仍保留内存态切换 / Keep in-memory meta update if storage is blocked
    }
  }

  /**
   * 同步 <meta name="color-scheme"> 与按钮可访问状态。
   * Syncs <meta name="color-scheme"> and button pressed state.
   *
   * Time: O(1) Space: O(1)
   * @param {'light' | 'dark' | null} storedScheme 已存储的主题覆盖值
   * @returns {void}
   */
  function applyScheme(storedScheme) {
    const content = storedScheme ?? 'light dark';
    if (metaTag.content !== content) {
      metaTag.content = content;
    }
  }

  /**
   * 执行两态切换：目标为当前渲染主题的反色；若与系统一致则移除覆盖。
   * Toggles between rendered opposite and system default without clearing stored overrides on OS changes.
   *
   * Time: O(1) Space: O(1)
   * @returns {void}
   */
  function handleToggle() {
    const rendered = getStoredScheme() ?? (metaTag.content === 'dark' || metaTag.content === 'light'
      ? metaTag.content
      : getSystemScheme());
    const target = rendered === 'dark' ? 'light' : 'dark';
    const nextStored = target === getSystemScheme() ? null : target;

    setStoredScheme(nextStored);
    applyScheme(nextStored);
  }

  const toggleBtn = document.getElementById('theme-toggle-btn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', handleToggle);
  }

  // 跨标签页同步主题变更；严禁在 matchMedia change 中清除 localStorage
  // Sync theme override across tabs; never clear localStorage on matchMedia changes
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      applyScheme(getStoredScheme());
    }
  });
})();
