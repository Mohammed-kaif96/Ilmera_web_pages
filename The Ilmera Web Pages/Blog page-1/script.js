// header.js - hamburger + drawer toggle
(function(){
  const btn = document.querySelector('.hamburger');
  const drawer = document.querySelector('.mobile-drawer');
  if(!btn || !drawer) return;

  btn.addEventListener('click', ()=> {
    const isOpen = !drawer.hasAttribute('hidden');
    if(isOpen){
      drawer.setAttribute('hidden','');
      btn.setAttribute('aria-expanded','false');
    } else {
      drawer.removeAttribute('hidden');
      btn.setAttribute('aria-expanded','true');
    }
  });

  // close drawer if user clicks outside (optional)
  document.addEventListener('click', (e)=>{
    if(!drawer.hasAttribute('hidden')){
      const inside = drawer.contains(e.target) || btn.contains(e.target);
      if(!inside){
        drawer.setAttribute('hidden','');
        btn.setAttribute('aria-expanded','false');
      }
    }
  });
})();
// Smooth scroll for all TOC links inside hero and article aside
document.querySelectorAll('.aside-toc a, .ilm-article-aside a').forEach(link=>{
  link.addEventListener('click', function(e){
    e.preventDefault();
    const id = this.getAttribute('href');
    if(!id) return;
    const el = document.querySelector(id);
    if(el){
      el.scrollIntoView({behavior:'smooth', block:'start'});
      // update URL without page jump
      history.replaceState(null, '', id);
    }
  });
});
/* ============================================================
   SMOOTH SCROLL FOR TOC LINKS (Hero + Article Sidebar)
   ============================================================ */

document.querySelectorAll('.aside-toc a, .ilm-article-aside a').forEach(link => {
  link.addEventListener('click', function (e) {
    e.preventDefault();

    const targetId = this.getAttribute('href');
    if (!targetId) return;

    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});


/* ============================================================
   OPTIONAL: Smooth scroll if URL contains #section on reload
   ============================================================ */
window.addEventListener("load", () => {
  const hash = window.location.hash;
  if (hash && document.querySelector(hash)) {
    setTimeout(() => {
      document.querySelector(hash).scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 300);
  }
});

/* script.js
   Handles:
   - Smooth scrolling for TOC links
   - Mobile hamburger drawer toggle + outside click close
   - Scroll-spy (active TOC highlight)
   - Sticky aside behavior on desktop
*/

/* ------------------ Utility helpers ------------------ */
function qs(selector, ctx = document) { return ctx.querySelector(selector); }
function qsa(selector, ctx = document) { return Array.from(ctx.querySelectorAll(selector)); }
function throttle(fn, wait = 100) {
  let last = 0, timer = null;
  return function(...args) {
    const now = Date.now();
    const remaining = wait - (now - last);
    if (remaining <= 0) {
      if (timer) { clearTimeout(timer); timer = null; }
      last = now;
      fn.apply(this, args);
    } else if (!timer) {
      timer = setTimeout(() => {
        last = Date.now();
        timer = null;
        fn.apply(this, args);
      }, remaining);
    }
  };
}

/* ------------------ SMOOTH SCROLL (TOC LINKS) ------------------ */
function initSmoothScroll() {
  const tocSelectors = ['.aside-toc a', '.ilm-article-aside a'];
  qsa(tocSelectors.join(',')).forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const href = this.getAttribute('href');
      if (!href || href.charAt(0) !== '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      // Smooth scroll and update URL without jumping
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });

      try {
        history.replaceState(null, '', href);
      } catch (err) {
        // ignore history errors on some older browsers
      }
    });
  });
}

/* ------------------ HAMBURGER / MOBILE DRAWER ------------------ */
function initMobileDrawer() {
  const hamburger = qs('.hamburger');
  const drawer = qs('.mobile-drawer');

  if (!hamburger || !drawer) return;

  hamburger.addEventListener('click', () => {
    const open = !drawer.hasAttribute('hidden');
    if (open) {
      drawer.setAttribute('hidden', '');
      hamburger.setAttribute('aria-expanded', 'false');
    } else {
      drawer.removeAttribute('hidden');
      hamburger.setAttribute('aria-expanded', 'true');
    }
  });

  // close drawer on outside click
  document.addEventListener('click', (e) => {
    if (!drawer.hasAttribute('hidden')) {
      const inside = drawer.contains(e.target) || hamburger.contains(e.target);
      if (!inside) {
        drawer.setAttribute('hidden', '');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    }
  });

  // optionally close on ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hasAttribute('hidden')) {
      drawer.setAttribute('hidden', '');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ------------------ SCROLL-SPY (active link highlight) ------------------ */
function initScrollSpy(options = {}) {
  // collect section ids from in-page anchors used in TOC
  const tocLinks = qsa('.aside-toc a, .ilm-article-aside a');
  const ids = tocLinks
    .map(a => a.getAttribute('href') || '')
    .filter(h => h.startsWith('#'))
    .map(h => h.slice(1));

  if (ids.length === 0) return;

  // map ids -> elements
  const sections = ids
    .map(id => ({ id, el: document.getElementById(id) }))
    .filter(item => item.el);

  const activate = () => {
    const offset = (options.offset || 120); // tweak based on header height
    const scrollPos = window.scrollY + offset;
    let current = sections[0] ? sections[0].id : null;

    for (let i = 0; i < sections.length; i++) {
      const rectTop = sections[i].el.offsetTop;
      if (scrollPos >= rectTop) current = sections[i].id;
    }

    // remove active classes and add to matching links
    qsa('.aside-toc a, .ilm-article-aside a').forEach(a => a.classList.remove('active'));
    if (current) {
      qsa(`.aside-toc a[href="#${current}"], .ilm-article-aside a[href="#${current}"]`)
        .forEach(a => a.classList.add('active'));
    }
  };

  // run on load and on scroll (throttled)
  activate();
  window.addEventListener('scroll', throttle(activate, 100), { passive: true });
  window.addEventListener('resize', throttle(activate, 200));
}

/* ------------------ STICKY ASIDE (desktop) ------------------ */
function initStickyAside() {
  const aside = qs('.ilm-article-aside') || qs('.hero-aside'); // prefer article aside, fallback to hero aside
  if (!aside) return;

  const wrapper = aside.parentElement; // parent grid column container
  const minDesktopWidth = 920;

  const updateSticky = () => {
    const viewportW = window.innerWidth;
    if (viewportW < minDesktopWidth) {
      aside.classList.remove('is-sticky');
      aside.style.position = '';
      aside.style.top = '';
      return;
    }

    // attempt to make it sticky within viewport
    // we add a class for CSS (.is-sticky) — provide CSS: .is-sticky { position: sticky; top: 100px; }
    aside.classList.add('is-sticky');
  };

  updateSticky();
  window.addEventListener('resize', throttle(updateSticky, 200));
}

/* ------------------ INIT ALL ------------------ */
document.addEventListener('DOMContentLoaded', () => {
  try {
    initSmoothScroll();
    initMobileDrawer();
    initScrollSpy({ offset: 140 }); // offset conservatively for header height
    initStickyAside();
  } catch (err) {
    // if anything fails, show error in console but let page continue
    console.error('script.js init error:', err);
  }
});

/* ------------------ OPTIONAL: handle deep-link on load ------------------ */
window.addEventListener('load', () => {
  const hash = window.location.hash;
  if (hash && document.querySelector(hash)) {
    // small delay to allow layout and sticky offsets
    setTimeout(() => {
      document.querySelector(hash).scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 350);
  }
});
// small scroll-spy for the accurate aside
(function(){
  const links = Array.from(document.querySelectorAll('.aside-toc-accurate .toc-link'));
  const ids = links.map(l => l.getAttribute('href')).filter(Boolean).map(h => h.slice(1));
  const sections = ids.map(id => document.getElementById(id)).filter(Boolean);

  function onScroll(){
    const offset = 140;
    const pos = window.scrollY + offset;
    let current = null;
    for (let s of sections) {
      if (pos >= s.offsetTop) current = s.id;
    }
    links.forEach(l => l.classList.remove('active'));
    if (current) {
      links.filter(l => l.getAttribute('href') === '#'+current).forEach(l => l.classList.add('active'));
    }
  }

  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('load', onScroll);
  // run once now
  onScroll();
})();
/* ====== 1. Dynamic Year in Footer ====== */
const yearEl = document.getElementById("yearJS");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}


/* ====== 2. Smooth Scroll for Footer Navigation ====== */
document.querySelectorAll(".ilm-footer-nav a[href^='#']").forEach(link => {
  link.addEventListener("click", function (e) {
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      e.preventDefault();
      window.scrollTo({
        top: target.offsetTop - 80,  // adjust if header height is different
        behavior: "smooth",
      });
    }
  });
});


/* ====== 3. Soft Hover Effect for Social Icons (Optional) ====== */
const socials = document.querySelectorAll(".ilm-footer-socials .social");
socials.forEach(icon => {
  icon.addEventListener("mouseenter", () => {
    icon.style.transform = "translateY(-3px)";
  });
  icon.addEventListener("mouseleave", () => {
    icon.style.transform = "translateY(0)";
  });
});
