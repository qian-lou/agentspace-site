/**
 * 顶部阅读进度条与 Scrollspy 导航增强（遵循 modern-web-guidance 规范）。
 * Top scroll progress indicator fallback and Scrollspy active-link synchronization.
 *
 * Time: O(L) per scrollend/intersection update where L is number of anchor links.
 * Space: O(L).
 */
(() => {
  'use strict';

  /**
   * 为不支持 CSS animation-timeline: scroll() 的浏览器提供 rAF 节流阅读进度条降级。
   * Provides an rAF-throttled fallback for the top scroll progress bar when scroll timelines are unavailable.
   *
   * Time: O(1) per frame. Space: O(1).
   * @returns {void}
   */
  function initScrollProgressFallback() {
    const progressEl = document.getElementById('scroll-progress');
    if (!progressEl) {
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const supportsTimeline = typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'scroll()');
    if (prefersReduced || supportsTimeline) {
      return;
    }

    let pending = false;

    const update = () => {
      pending = false;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressEl.style.transform = `scaleX(${ratio})`;
    };

    const scheduleUpdate = () => {
      if (!pending) {
        pending = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    update();
  }

  /**
   * 初始化指定导航容器的 Scrollspy（原生 scroll-target-group 同步 aria-current，或 IntersectionObserver 降级）。
   * Initializes Scrollspy for a navigation container using native scroll-target-group or IntersectionObserver fallback.
   *
   * Time: O(L) per update where L is link count. Space: O(L).
   * @param {HTMLElement} container 带有锚点链接的导航容器
   * @returns {void}
   */
  function initScrollspy(container) {
    const anchorLinks = Array.from(container.querySelectorAll('a[href^="#"]'));
    if (anchorLinks.length === 0) {
      return;
    }

    const targetMap = new Map();
    anchorLinks.forEach((link) => {
      const id = link.getAttribute('href').slice(1);
      const target = id ? document.getElementById(id) : null;
      if (target) {
        targetMap.set(target, link);
      }
    });

    if (targetMap.size === 0) {
      return;
    }

    const setActiveLink = (activeLink) => {
      anchorLinks.forEach((link) => {
        const isCurrent = link === activeLink;
        if (isCurrent) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
        link.classList.toggle('target-current', isCurrent);
      });
    };

    const supportsNativeScrollspy = typeof CSS !== 'undefined' && CSS.supports('scroll-target-group', 'auto');
    if (supportsNativeScrollspy) {
      const syncFromNative = () => {
        const matched = container.querySelectorAll('a:target-current');
        const currentLink = matched.length > 0 ? matched[matched.length - 1] : null;
        anchorLinks.forEach((link) => {
          if (link === currentLink) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      };

      syncFromNative();
      document.addEventListener('scrollend', syncFromNative, { passive: true });
      return;
    }

    // Fallback: IntersectionObserver 追踪中线附近区块 / Track section crossing middle band
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const matched = targetMap.get(entry.target);
          if (matched) {
            setActiveLink(matched);
          }
        }
      });
    }, {
      rootMargin: '-38% 0px -54% 0px',
      threshold: 0
    });

    targetMap.forEach((_, target) => {
      observer.observe(target);
    });
  }

  initScrollProgressFallback();
  document.querySelectorAll('.primary-nav, .doc-toc').forEach(initScrollspy);
})();
