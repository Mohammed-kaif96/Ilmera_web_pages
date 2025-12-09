/* main.js — refined, self-contained JS for navigation drawer, responsive grid fallback,
   smooth scroll, image load handling, fade-in on scroll, and accessibility focus-trap.
   Drop this into your project (defer or place before </body>).
*/
(function () {
  'use strict';

  /* -------------------------
     Utility helpers
     ------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const isHidden = (el) => !el || el.hasAttribute('hidden');

  function debounce(fn, wait = 120) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  function focusableElements(container) {
    if (!container) return [];
    const selectors = [
      'a[href]:not([tabindex="-1"])',
      'button:not([disabled]):not([tabindex="-1"])',
      'input:not([disabled]):not([type="hidden"]):not([tabindex="-1"])',
      'select:not([disabled]):not([tabindex="-1"])',
      'textarea:not([disabled]):not([tabindex="-1"])',
      '[tabindex]:not([tabindex^="-"])'
    ].join(',');
    return $$(selectors, container).filter((el) => el.offsetParent !== null);
  }

  /* -------------------------
     Elements (safe queries)
     ------------------------- */
  const btn = $('.hamburger');
  const drawer = $('.mobile-drawer');
  const storyContainer = $('.story-container');
  const featuresGrid = $('.features-grid');
  const mq = window.matchMedia ? window.matchMedia('(max-width: 900px)') : null;

  /* -------------------------
     Drawer open/close + accessibility
     ------------------------- */
  function openDrawer() {
    if (!drawer) return;
    drawer.removeAttribute('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    addFocusTrap(drawer);
    const first = focusableElements(drawer)[0] || drawer;
    try { first.focus(); } catch (e) { /* ignore */ }
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.setAttribute('hidden', '');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    removeFocusTrap();
    if (btn) try { btn.focus(); } catch (e) { /* ignore */ }
  }

  function toggleDrawer() {
    if (!drawer) return;
    if (drawer.hasAttribute('hidden')) openDrawer();
    else closeDrawer();
  }

  /* Click / keyboard handlers for drawer */
  if (btn && drawer) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDrawer();
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!drawer.hasAttribute('hidden')) {
        const inside = drawer.contains(e.target) || btn.contains(e.target);
        if (!inside) closeDrawer();
      }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hasAttribute('hidden')) {
        e.preventDefault();
        closeDrawer();
      }
    });

    // Close on clicking nav links inside drawer
    $$('a', drawer).forEach((a) => {
      a.addEventListener('click', () => {
        // small delay to allow anchor navigation to start
        closeDrawer();
      });
    });

    // Close drawer on large-screen resize
    window.addEventListener('resize', debounce(() => {
      if (window.innerWidth > 900 && !drawer.hasAttribute('hidden')) {
        closeDrawer();
      }
    }));
  }

  /* -------------------------
     Focus trap for drawer (simple, robust)
     - when drawer opens, Tab cycles inside
     - when drawer closed, trap removed
     ------------------------- */
  let _trapEnabled = false;
  let _trapHandler = null;

  function addFocusTrap(container) {
    if (!container || _trapEnabled) return;
    _trapEnabled = true;

    _trapHandler = function (e) {
      if (e.key !== 'Tab') return;

      const focusables = focusableElements(container);
      if (focusables.length === 0) {
        // if no focusable, prevent tabbing out
        e.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (e.shiftKey) {
        // shift + tab
        if (active === first || !container.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        // tab
        if (active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', _trapHandler);
  }

  function removeFocusTrap() {
    if (!_trapEnabled) return;
    document.removeEventListener('keydown', _trapHandler);
    _trapEnabled = false;
    _trapHandler = null;
  }

  /* -------------------------
     Responsive layout adjuster: story-container -> .mobile-stack
     ------------------------- */
  if (storyContainer && mq) {
    function applyLayout() {
      if (mq.matches) storyContainer.classList.add('mobile-stack');
      else storyContainer.classList.remove('mobile-stack');
    }
    // initial
    applyLayout();
    // listen
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', applyLayout);
    else if (typeof mq.addListener === 'function') mq.addListener(applyLayout);
    // fallback on resize
    window.addEventListener('resize', debounce(applyLayout));
  }

  /* -------------------------
     Smooth scroll for in-page anchors (handles header offset and closes drawer)
     ------------------------- */
  (function setupSmoothScroll() {
    const anchors = $$('a[href^="#"]');
    if (!anchors.length) return;

    anchors.forEach((anchor) => {
      anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return; // ignore
        // ensure same-page anchor
        if (!href.startsWith('#')) return;

        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();

        const headerOffset = 80; // adjust if your header height differs
        const targetTop = Math.round(target.getBoundingClientRect().top + window.scrollY - headerOffset);

        window.scrollTo({
          top: Math.max(0, targetTop),
          behavior: 'smooth'
        });

        // close drawer if open
        if (drawer && !drawer.hasAttribute('hidden')) closeDrawer();
      });
    });
  })();

  /* -------------------------
     Fade-in on scroll using IntersectionObserver
     ------------------------- */
  (function setupFadeIn() {
    if (!('IntersectionObserver' in window)) return;
    const opts = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-in');
          obs.unobserve(entry.target);
        }
      });
    }, opts);

    const selectors = ['.about-section', '.story-container', '.story-image', '.story-content'];
    selectors.forEach((sel) => {
      $$(sel).forEach((el) => {
        el.classList.add('fade-in-ready');
        observer.observe(el);
      });
    });
  })();

  /* -------------------------
     Image handling: add .loaded when loaded (handles cached images)
     ------------------------- */
  (function handleImages() {
    const imgs = $$('.story-image img, .about-hero img');
    if (!imgs.length) return;
    imgs.forEach((img) => {
      if (img.complete && img.naturalWidth !== 0) {
        img.classList.add('loaded');
      } else {
        img.addEventListener('load', function () {
          this.classList.add('loaded');
        }, { once: true });
        // also mark error so it doesn't hang
        img.addEventListener('error', function () {
          this.classList.add('loaded');
        }, { once: true });
      }
    });
  })();

  /* -------------------------
     Features grid JS fallback — sets inline grid-template-columns responsive values.
     If you prefer pure CSS media queries (recommended), this can be removed.
     ------------------------- */
  (function featuresGridFallback() {
    if (!featuresGrid) return;

    function updateGrid() {
      const w = window.innerWidth;
      if (w >= 1100) featuresGrid.style.gridTemplateColumns = 'repeat(4, 1fr)';
      else if (w >= 768) featuresGrid.style.gridTemplateColumns = 'repeat(3, 1fr)';
      else if (w >= 480) featuresGrid.style.gridTemplateColumns = 'repeat(2, 1fr)';
      else featuresGrid.style.gridTemplateColumns = 'repeat(1, 1fr)';
    }

    // init
    updateGrid();

    // debounce on resize
    window.addEventListener('resize', debounce(updateGrid));
  })();

  /* -------------------------
     Final init log for debugging (safe)
     ------------------------- */
  try {
    // eslint-disable-next-line no-console
    console.info('✓ main.js initialized');
  } catch (e) { /* ignore */ }

})();
