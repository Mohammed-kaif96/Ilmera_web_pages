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
// OPTIONAL: Fade-in animation for hero section
document.addEventListener("DOMContentLoaded", () => {
  const hero = document.querySelector(".news-hero");
  if (hero) {
    hero.style.opacity = "1";
    hero.style.transform = "translateY(0)";
  }
});
// Fade-in animation for hero + blog list
document.addEventListener("DOMContentLoaded", () => {

  const items = document.querySelectorAll(".blog-item, .news-hero");

  items.forEach((item, i) => {
    setTimeout(() => {
      item.style.opacity = "1";
      item.style.transform = "translateY(0)";
    }, i * 120); // stagger effect
  });

});
// small helper for mobile drawer + accessibility
document.addEventListener('DOMContentLoaded', function () {
  const btn = document.querySelector('.hamburger');
  const drawer = document.querySelector('.mobile-drawer');

  if (!btn || !drawer) return;

  function setOpen(open) {
    btn.setAttribute('aria-expanded', String(Boolean(open)));
    if (open) {
      drawer.removeAttribute('hidden');
      document.body.style.overflow = 'hidden';
    } else {
      drawer.setAttribute('hidden', '');
      document.body.style.overflow = '';
    }
  }

  btn.addEventListener('click', function (e) {
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  // close when clicking outside drawer
  document.addEventListener('click', function (e) {
    if (!drawer.hasAttribute('hidden')) {
      if (!drawer.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    }
  });

  // close on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });
});
