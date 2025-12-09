// script.js — cleaned, defensive, and fixed
// Nav active, reveal animations, course filters, cards interactions, and community hero parallax.
// All sections are protected so missing DOM elements won't throw errors.

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    // --- NAV ACTIVE STATE ---
    try {
      const navItems = Array.from(document.querySelectorAll('.nav-item') || []);
      if (navItems.length) {
        navItems.forEach(btn => {
          btn.addEventListener('click', () => {
            navItems.forEach(i => i.classList.remove('active'));
            btn.classList.add('active');
          });
        });
      }
    } catch (err) {
      console.error('Nav active error:', err);
    }

    // --- REVEAL ANIMATION FOR FEATURE CARDS (generic) ---
    try {
      const featureCards = document.querySelectorAll('.feature-card');
      if (featureCards && featureCards.length) {
        const observer = new IntersectionObserver(
          entries => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                entry.target.classList.add('show');
              }
            });
          },
          { threshold: 0.2 }
        );

        featureCards.forEach(card => observer.observe(card));
      }
    } catch (err) {
      console.error('Feature cards reveal error:', err);
    }

    // --- Reveal animation for section-features .sf-card (separate block) ---
    try {
      const sfCards = Array.from(document.querySelectorAll('.section-features .sf-card') || []);
      if (sfCards.length) {
        const reveal = el => el.classList.add('visible');

        if ('IntersectionObserver' in window) {
          const io = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                reveal(entry.target);
                observer.unobserve(entry.target);
              }
            });
          }, { threshold: 0.18 });

          sfCards.forEach(c => io.observe(c));
        } else {
          sfCards.forEach(c => reveal(c));
        }
      }
    } catch (err) {
      console.error('Section-features reveal error:', err);
    }

    // --- Popular Courses filters behavior ---
    try {
      const container = document.querySelector('.popular-courses');
      if (container) {
        const buttons = Array.from(container.querySelectorAll('.pc-filter') || []);

        buttons.forEach(btn => {
          btn.addEventListener('click', () => {
            buttons.forEach(b => {
              b.classList.remove('pc-filter--active');
              b.setAttribute('aria-selected', 'false');
            });

            btn.classList.add('pc-filter--active');
            btn.setAttribute('aria-selected', 'true');

            const filter = btn.getAttribute('data-filter') || 'all';
            container.dispatchEvent(new CustomEvent('popular:filter', { detail: { filter } }));
          });

          // keyboard support
          btn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              btn.click();
            }
          });
        });

        container.addEventListener('popular:filter', (e) => {
          console.log('Selected filter:', e.detail.filter);
          // TODO: implement course filtering logic here
        });
      }
    } catch (err) {
      console.error('Popular courses filter error:', err);
    }

    // --- Courses card interactions ---
    try {
      document.querySelectorAll('.btn-enroll').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const course = btn.getAttribute('data-course') || 'this course';
          // Replace this alert with your modal or action if needed
          alert(`You clicked Enroll for: ${course}`);
        });
      });

      const seeAll = document.querySelector('.btn-seeall');
      if (seeAll) {
        seeAll.addEventListener('click', () => {
          // modify behavior as required
          window.location.href = '#'; // placeholder
        });
      }
    } catch (err) {
      console.error('Courses interactions error:', err);
    }

    // --- How it works: reveal steps when section comes into view ---
    try {
      const section = document.querySelector('.how-it-works');
      if (section) {
        const steps = Array.from(section.querySelectorAll('.hiw-step') || []);
        steps.forEach(s => {
          // set initial inline styles in a safe way
          try {
            s.style.opacity = '0';
            s.style.transform = 'translateY(8px)';
          } catch (e) { /* ignore per-step error */ }
        });

        if ('IntersectionObserver' in window) {
          const io = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                steps.forEach((s, i) => {
                  setTimeout(() => {
                    s.style.transition = 'opacity .45s ease, transform .45s cubic-bezier(.22,.9,.31,1)';
                    s.style.opacity = '1';
                    s.style.transform = 'none';
                  }, i * 120);
                });
                obs.unobserve(entry.target);
              }
            });
          }, { threshold: 0.18 });

          io.observe(section);
        } else {
          steps.forEach(s => { s.style.opacity = '1'; s.style.transform = 'none'; });
        }
      }
    } catch (err) {
      console.error('How-it-works reveal error:', err);
    }

    // --- Community hero parallax (defensive) ---
    try {
      const rightCol = document.getElementById('communityRight');
      if (!rightCol) {
        // no community hero on this page — skip
      } else {
        const mainImg = document.getElementById('communityMain');
        const avatars = Array.from(rightCol.querySelectorAll('.community-avatar') || []);
        // guard: ensure mainImg exists before using it
        if (!mainImg) {
          console.warn('communityMain element missing; skipping parallax');
        } else {
          // mousemove handler
          const onMove = (e) => {
            const rect = rightCol.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 .. 0.5
            const relY = (e.clientY - rect.top) / rect.height - 0.5;

            const tx = relX * 10; // px
            const ty = relY * 10;
            const rot = relX * 2; // deg

            // wrap in try/catch to avoid runtime stops
            try {
              mainImg.style.transform = `translate(${tx}px, ${ty}px) rotate(${rot}deg)`;
            } catch (e) { /* ignore */ }

            avatars.forEach(av => {
              try {
                const speed = parseFloat(av.getAttribute('data-speed')) || 1;
                const ax = relX * 12 * (1 / speed);
                const ay = relY * 12 * (1 / speed);
                av.style.transform = `translate(${ax}px, ${ay}px)`;
              } catch (e) { /* ignore per-avatar */ }
            });
          };

          rightCol.addEventListener('mousemove', onMove);
          rightCol.addEventListener('mouseleave', () => {
            try { mainImg.style.transform = ''; } catch (e) { /* ignore */ }
            avatars.forEach(av => { try { av.style.transform = ''; } catch (e) { /* ignore */ } });
          });
        }
      }
    } catch (err) {
      console.error('Community parallax error:', err);
    }

  }); // end DOMContentLoaded
})();


document.addEventListener("DOMContentLoaded", () => {
  const sec = document.querySelector(".about-section");
  if (!sec) return;

  sec.style.opacity = "0";
  sec.style.transform = "translateY(30px)";
  sec.style.transition = "0.8s ease";

  setTimeout(() => {
    sec.style.opacity = "1";
    sec.style.transform = "translateY(0)";
  }, 300);
});


// header nav active behavior — does not navigate, only toggles active text color
document.addEventListener('DOMContentLoaded', function () {
  try {
    const navItems = Array.from(document.querySelectorAll('.ilm-nav-item'));
    if (!navItems.length) return;

    navItems.forEach(item => {
      const btn = item.querySelector('.ilm-nav-btn');
      if (!btn) return;
      btn.addEventListener('click', function (e) {
        // remove active from others
        navItems.forEach(i => i.classList.remove('active'));
        // add active to clicked
        item.classList.add('active');
      });
      // keyboard support
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          item.classList.add('active');
          navItems.forEach(i => { if (i !== item) i.classList.remove('active'); });
        }
      });
    });
  } catch (err) {
    console.error('nav init error', err);
  }
});


