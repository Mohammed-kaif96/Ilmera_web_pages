/* Navbar behavior:
   - mobile toggle
   - active state for nav buttons (desktop + mobile)
   - persist active key to localStorage
   - close mobile menu on outside click or Escape
*/

(() => {
  const toggleBtn = document.querySelector('.mobile-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const navButtons = Array.from(document.querySelectorAll('button.nav-item'));
  const desktopNav = document.getElementById('primary-navigation');

  // helpers
  const setActiveByKey = (key) => {
    navButtons.forEach(btn => {
      if (btn.dataset.key === key) btn.classList.add('active');
      else btn.classList.remove('active');
    });
    try { localStorage.setItem('ilmera_active_nav', key); } catch(e){/* ignore */ }
  };

  // restore active from storage (or keep default .active in markup)
  const savedKey = (() => {
    try { return localStorage.getItem('ilmera_active_nav'); } catch(e) { return null; }
  })();
  if (savedKey) setActiveByKey(savedKey);

  // click handler (works for both desktop and mobile nav because buttons are shared)
  navButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const key = btn.dataset.key;
      if (!key) return;
      setActiveByKey(key);

      // === navigation behavior: replace this with routing or link logic if needed ===
      // Example: if you want to navigate to particular page when clicked, you can:
      // window.location.href = key + '.html';
      // For now we only mark active. If you want navigation, uncomment above and ensure pages exist.

      // close mobile menu on selection (mobile)
      if (window.getComputedStyle(toggleBtn).display !== 'none') {
        closeMobileMenu();
      }
    });

    // keyboard support: Enter/Space should activate like click (buttons already do)
  });

  // mobile menu toggle
  const openMobileMenu = () => {
    toggleBtn.setAttribute('aria-expanded', 'true');
    mobileMenu.hidden = false;
    mobileMenu.style.display = 'block';
    // focus on first link for accessibility
    const first = mobileMenu.querySelector('.nav-item');
    if (first) first.focus();
  };
  const closeMobileMenu = () => {
    toggleBtn.setAttribute('aria-expanded', 'false');
    mobileMenu.hidden = true;
    mobileMenu.style.display = '';
    toggleBtn.focus();
  };

  // initial state: ensure mobile menu hidden
  mobileMenu.hidden = true;
  toggleBtn.setAttribute('aria-expanded', 'false');

  toggleBtn.addEventListener('click', (e) => {
    const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (expanded) closeMobileMenu(); else openMobileMenu();
  });

  // close on outside click
  document.addEventListener('click', (e) => {
    const isInside = mobileMenu.contains(e.target) || toggleBtn.contains(e.target);
    if (!isInside && window.getComputedStyle(toggleBtn).display !== 'none') {
      closeMobileMenu();
    }
  });

  // close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      if (expanded) closeMobileMenu();
    }
  });

  // Accessibility: keep desktop nav keyboard-friendly (no extra code required for basic usage)
})();


// Ilmera hero reveal (place in your script.js)
(function(){
  const textEl = document.getElementById('ilm-hero-text');
  const imgEl = document.querySelector('#ilm-hero-image img');

  if (!textEl) return;

  // If IntersectionObserver not available, reveal immediately
  if (!('IntersectionObserver' in window)) {
    textEl.classList.add('ilm-in-view');
    if (imgEl) imgEl.classList.add('ilm-in-view');
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (entry.target === textEl) textEl.classList.add('ilm-in-view');
        if (entry.target === imgEl) imgEl.classList.add('ilm-in-view');

        // stop when both are visible
        if (textEl.classList.contains('ilm-in-view') && (!imgEl || imgEl.classList.contains('ilm-in-view'))) {
          obs.disconnect();
        }
      }
    });
  }, { root: null, rootMargin: '0px', threshold: 0.2 });

  observer.observe(textEl);
  if (imgEl) observer.observe(imgEl);
})();


/* Ilmera: Popular Courses filter buttons
   - toggles active class
   - persists selection in localStorage
   - emits a custom event "ilm:filter" with detail { key }
   - accessible: supports keyboard navigation
*/
(function(){
  const wrap = document.querySelector('.ilm-filter-wrap');
  if (!wrap) return;

  const buttons = Array.from(wrap.querySelectorAll('.ilm-filter-btn'));
  const STORAGE_KEY = 'ilm_popular_selected';

  // Utility: set active by key
  function setActiveKey(key, shouldEmit = true){
    buttons.forEach(btn => {
      const is = btn.dataset.key === key;
      btn.classList.toggle('ilm-active', is);
      btn.setAttribute('aria-selected', String(is));
    });
    try { localStorage.setItem(STORAGE_KEY, key); } catch(e){ /* ignore */ }

    if (shouldEmit) {
      const evt = new CustomEvent('ilm:filter', { detail: { key }, bubbles: true });
      wrap.dispatchEvent(evt);
    }
  }

  // Restore from storage or keep default (first marked ilm-active in HTML)
  const saved = (() => { try { return localStorage.getItem(STORAGE_KEY); } catch(e){ return null; } })();
  if (saved) {
    // Ensure key exists among buttons; otherwise fall back
    const found = buttons.some(b => b.dataset.key === saved);
    if (found) setActiveKey(saved, false);
  } else {
    // If no saved, ensure exactly one active (take first active in DOM or first button)
    const domActive = buttons.find(b => b.classList.contains('ilm-active'));
    if (!domActive && buttons[0]) setActiveKey(buttons[0].dataset.key, false);
  }

  // Click & keyboard handling
  buttons.forEach(btn => {
    btn.addEventListener('click', () => setActiveKey(btn.dataset.key));

    // allow space/enter to activate (buttons do by default, but keep for robustness)
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        btn.click();
      }
      // Left/Right arrow navigation inside the group
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const idx = buttons.indexOf(btn);
        const next = buttons[(idx+1) % buttons.length];
        next.focus();
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const idx = buttons.indexOf(btn);
        const prev = buttons[(idx-1 + buttons.length) % buttons.length];
        prev.focus();
      }
    });
  });

})();


/* Cards behaviour:
   - Filters when ilm:filter event fires (detail.key)
   - Enroll button click handler (customize to your navigation or modal)
*/

(function(){
  const cardsWrap = document.querySelector('.ilm-cards-inner');
  if (!cardsWrap) return;

  const cards = Array.from(cardsWrap.querySelectorAll('.ilm-card'));
  const FILTER_ALL = 'all';

  // Show/hide cards by key
  function showByKey(key){
    cards.forEach(card => {
      const cat = card.dataset.category;
      const match = (key === FILTER_ALL) || (cat === key);
      card.style.display = match ? '' : 'none';
    });
  }

  // Listen to the custom event emitted by filter buttons (ilm:filter)
  document.addEventListener('ilm:filter', (e) => {
    const key = e?.detail?.key || FILTER_ALL;
    showByKey(key);
  });

  // If you want to support the filter with localStorage initial value:
  try {
    const saved = localStorage.getItem('ilm_popular_selected');
    if (saved) showByKey(saved);
  } catch(e){ /* ignore */ }

  // Enroll button handling (replace with real navigation/modal)
  cardsWrap.addEventListener('click', function(evt){
    const btn = evt.target.closest('.ilm-enroll-btn');
    if (!btn) return;
    const course = btn.dataset.course || '';
    // Example behaviour: navigate to enroll page or open modal
    // window.location.href = `/enroll?course=${encodeURIComponent(course)}`;
    // For now we emit an event and log
    console.log('Enroll clicked for', course);
    const enrollEvt = new CustomEvent('ilm:enroll', { detail: { course }, bubbles: true });
    btn.dispatchEvent(enrollEvt);
    // simple UX feedback
    btn.textContent = 'Enrolling...';
    setTimeout(() => btn.textContent = 'Enroll Now', 900);
  });
})();


/* Cards behaviour:
   - Filters when ilm:filter event fires (detail.key)
   - Enroll button click handler (customize to your navigation or modal)
*/

(function(){
  const cardsWrap = document.querySelector('.ilm-cards-inner');
  if (!cardsWrap) return;

  const cards = Array.from(cardsWrap.querySelectorAll('.ilm-card'));
  const FILTER_ALL = 'all';

  // Show/hide cards by key
  function showByKey(key){
    cards.forEach(card => {
      const cat = card.dataset.category;
      const match = (key === FILTER_ALL) || (cat === key);
      card.style.display = match ? '' : 'none';
    });
  }

  // Listen to the custom event emitted by filter buttons (ilm:filter)
  document.addEventListener('ilm:filter', (e) => {
    const key = e?.detail?.key || FILTER_ALL;
    showByKey(key);
  });

  // If you want to support the filter with localStorage initial value:
  try {
    const saved = localStorage.getItem('ilm_popular_selected');
    if (saved) showByKey(saved);
  } catch(e){ /* ignore */ }

  // Enroll button handling (replace with real navigation/modal)
  cardsWrap.addEventListener('click', function(evt){
    const btn = evt.target.closest('.ilm-enroll-btn');
    if (!btn) return;
    const course = btn.dataset.course || '';
    // Example behaviour: navigate to enroll page or open modal
    // window.location.href = `/enroll?course=${encodeURIComponent(course)}`;
    // For now we emit an event and log
    console.log('Enroll clicked for', course);
    const enrollEvt = new CustomEvent('ilm:enroll', { detail: { course }, bubbles: true });
    btn.dispatchEvent(enrollEvt);
    // simple UX feedback
    btn.textContent = 'Enrolling...';
    setTimeout(() => btn.textContent = 'Enroll Now', 900);
  });
})();


/* Ilmera: Features Courses filter behavior
   - toggles active class, persists to localStorage
   - emits custom event 'ilm:feature-filter' with detail { key }
   - supports keyboard arrows and Enter/Space activation
*/
(function(){
  const wrap = document.querySelector('.ilm-features-filters');
  if (!wrap) return;

  const buttons = Array.from(wrap.querySelectorAll('.ilm-filter-btn'));
  const STORAGE_KEY = 'ilm_feature_selected';

  function setActive(key, emit = true){
    buttons.forEach(btn => {
      const is = btn.dataset.key === key;
      btn.classList.toggle('ilm-active', is);
      btn.setAttribute('aria-selected', String(is));
    });
    try { localStorage.setItem(STORAGE_KEY, key); } catch(e){}

    if (emit) {
      const ev = new CustomEvent('ilm:feature-filter', { detail: { key }, bubbles: true });
      wrap.dispatchEvent(ev);
    }
  }

  // Restore selection from storage
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && buttons.some(b=>b.dataset.key===saved)) setActive(saved, false);
    else {
      // ensure one active button exists (first .ilm-active or first button)
      if (!buttons.some(b => b.classList.contains('ilm-active')) && buttons[0]) setActive(buttons[0].dataset.key, false);
    }
  } catch(e){ /* ignore */ }

  // Click and keyboard handlers
  buttons.forEach((btn, idx) => {
    btn.addEventListener('click', () => setActive(btn.dataset.key));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); return; }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = buttons[(idx+1)%buttons.length];
        next.focus();
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = buttons[(idx-1+buttons.length)%buttons.length];
        prev.focus();
      }
    });
  });

  // Make the selected button visible in the scroll area (smooth)
  document.addEventListener('ilm:feature-filter', (e) => {
    const key = e.detail?.key;
    const el = buttons.find(b => b.dataset.key === key);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });

  // Expose a small API on window if needed
  window.ilmFeatures = {
    select: (key) => setActive(key)
  };
})();

/* Cards behaviour:
   - Filters when ilm:filter event fires (detail.key)
   - Enroll button click handler (customize to your navigation or modal)
*/

(function(){
  const cardsWrap = document.querySelector('.ilm-cards-inner');
  if (!cardsWrap) return;

  const cards = Array.from(cardsWrap.querySelectorAll('.ilm-card'));
  const FILTER_ALL = 'all';

  // Show/hide cards by key
  function showByKey(key){
    cards.forEach(card => {
      const cat = card.dataset.category;
      const match = (key === FILTER_ALL) || (cat === key);
      card.style.display = match ? '' : 'none';
    });
  }

  // Listen to the custom event emitted by filter buttons (ilm:filter)
  document.addEventListener('ilm:filter', (e) => {
    const key = e?.detail?.key || FILTER_ALL;
    showByKey(key);
  });

  // If you want to support the filter with localStorage initial value:
  try {
    const saved = localStorage.getItem('ilm_popular_selected');
    if (saved) showByKey(saved);
  } catch(e){ /* ignore */ }

  // Enroll button handling (replace with real navigation/modal)
  cardsWrap.addEventListener('click', function(evt){
    const btn = evt.target.closest('.ilm-enroll-btn');
    if (!btn) return;
    const course = btn.dataset.course || '';
    // Example behaviour: navigate to enroll page or open modal
    // window.location.href = `/enroll?course=${encodeURIComponent(course)}`;
    // For now we emit an event and log
    console.log('Enroll clicked for', course);
    const enrollEvt = new CustomEvent('ilm:enroll', { detail: { course }, bubbles: true });
    btn.dispatchEvent(enrollEvt);
    // simple UX feedback
    btn.textContent = 'Enrolling...';
    setTimeout(() => btn.textContent = 'Enroll Now', 900);
  });
})();


/* Cards behaviour:
   - Filters when ilm:filter event fires (detail.key)
   - Enroll button click handler (customize to your navigation or modal)
*/

(function(){
  const cardsWrap = document.querySelector('.ilm-cards-inner');
  if (!cardsWrap) return;

  const cards = Array.from(cardsWrap.querySelectorAll('.ilm-card'));
  const FILTER_ALL = 'all';

  // Show/hide cards by key
  function showByKey(key){
    cards.forEach(card => {
      const cat = card.dataset.category;
      const match = (key === FILTER_ALL) || (cat === key);
      card.style.display = match ? '' : 'none';
    });
  }

  // Listen to the custom event emitted by filter buttons (ilm:filter)
  document.addEventListener('ilm:filter', (e) => {
    const key = e?.detail?.key || FILTER_ALL;
    showByKey(key);
  });

  // If you want to support the filter with localStorage initial value:
  try {
    const saved = localStorage.getItem('ilm_popular_selected');
    if (saved) showByKey(saved);
  } catch(e){ /* ignore */ }

  // Enroll button handling (replace with real navigation/modal)
  cardsWrap.addEventListener('click', function(evt){
    const btn = evt.target.closest('.ilm-enroll-btn');
    if (!btn) return;
    const course = btn.dataset.course || '';
    // Example behaviour: navigate to enroll page or open modal
    // window.location.href = `/enroll?course=${encodeURIComponent(course)}`;
    // For now we emit an event and log
    console.log('Enroll clicked for', course);
    const enrollEvt = new CustomEvent('ilm:enroll', { detail: { course }, bubbles: true });
    btn.dispatchEvent(enrollEvt);
    // simple UX feedback
    btn.textContent = 'Enrolling...';
    setTimeout(() => btn.textContent = 'Enroll Now', 900);
  });
})();


