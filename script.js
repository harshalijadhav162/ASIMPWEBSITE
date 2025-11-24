// Basic interactivity: interactive cube rotation on pointer move,
// smooth scroll behavior is handled by CSS, and simple contact form feedback.

document.addEventListener('DOMContentLoaded', () => {
  // Year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Active nav state on click (add aria-current for accessibility)
  const navLinks = document.querySelectorAll('.nav-links a');
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.forEach((l) => {
        l.classList.remove('active');
        l.removeAttribute('aria-current');
      });
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    });
  });

  // Interactive cube rotation
  const scene = document.querySelector('.scene');
  const cube = document.querySelector('.cube');

  if (scene && cube) {
    const handleMove = (x, y, rect) => {
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const deltaX = x - centerX;
      const deltaY = y - centerY;

      // Limit rotation angles
      const maxAngle = 28;
      const rotateY = (deltaX / centerX) * maxAngle;
      const rotateX = -(deltaY / centerY) * maxAngle;

      // Pause CSS animation and apply interactive transform
      cube.style.animationPlayState = 'paused';
      cube.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    };

    scene.addEventListener('mousemove', (e) => {
      const rect = scene.getBoundingClientRect();
      handleMove(e.clientX - rect.left, e.clientY - rect.top, rect);
    });

    // Touch support
    scene.addEventListener('touchmove', (e) => {
      const touch = e.touches[0];
      if (!touch) return;
      const rect = scene.getBoundingClientRect();
      handleMove(touch.clientX - rect.left, touch.clientY - rect.top, rect);
    }, { passive: true });

    // Resume CSS animation when leaving the scene
    ['mouseleave', 'touchend'].forEach((evt) => {
      scene.addEventListener(evt, () => {
        cube.style.animationPlayState = 'running';
        cube.style.transform = ''; // reset to CSS animation
      });
    });

    // Respect prefers-reduced-motion
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cube.style.animation = 'none';
      cube.style.transform = '';
    }
  }

  // Contact form (demo - no backend, just feedback)
  const form = document.getElementById('contactForm');
  const statusEl = document.getElementById('formStatus');

  if (form && statusEl) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = (document.getElementById('name') || {}).value?.trim();
      const email = (document.getElementById('email') || {}).value?.trim();
      const message = (document.getElementById('message') || {}).value?.trim();

      // Simple validation
      if (!name || !email || !message) {
        statusEl.textContent = 'Please fill out all fields.';
        statusEl.style.color = '#ffb3b3';
        return;
      }

      // Fake success
      statusEl.textContent = 'Thanks! Your message has been sent (demo).';
      statusEl.style.color = '#a3f7bf';

      // Reset form fields
      form.reset();

      // Optional: clear status after a few seconds
      setTimeout(() => {
        statusEl.textContent = '';
        statusEl.style.color = '';
      }, 4000);
    });
  }
  // Mobile hamburger menu toggle
  const toggleBtn = document.querySelector('.menu-toggle');
  const navList = document.getElementById('primary-navigation');

  if (toggleBtn && navList) {
    const setExpanded = (expanded) => {
      toggleBtn.setAttribute('aria-expanded', String(expanded));
      navList.classList.toggle('open', expanded);
    };

    toggleBtn.addEventListener('click', () => {
      const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setExpanded(!isOpen);
    });

    // Close menu when a nav link is clicked (on mobile)
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (navList.classList.contains('open')) setExpanded(false);
      });
    });

    // Close on Escape key
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setExpanded(false);
    });
  }

  // Theme toggle with localStorage persistence
  const themeBtn = document.querySelector('.theme-toggle');
  const applyTheme = (theme) => {
    if (theme === 'sunset') {
      document.documentElement.setAttribute('data-theme', 'sunset');
      themeBtn?.setAttribute('aria-pressed', 'true');
    } else {
      document.documentElement.removeAttribute('data-theme');
      themeBtn?.setAttribute('aria-pressed', 'false');
    }
    try { localStorage.setItem('asimp-theme', theme); } catch {}
  };

  // Load saved theme
  try {
    const saved = localStorage.getItem('asimp-theme');
    if (saved) applyTheme(saved);
  } catch {}

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const isPressed = themeBtn.getAttribute('aria-pressed') === 'true';
      applyTheme(isPressed ? 'default' : 'sunset');
    });
  }

  // Scroll-based active highlighting using IntersectionObserver
  const links = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const linkById = new Map(links.map((l) => [l.getAttribute('href')?.slice(1), l]));
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const id = entry.target.id;
        const link = linkById.get(id);
        if (!link) return;
        if (entry.isIntersecting) {
          links.forEach((l) => {
            l.classList.remove('active');
            l.removeAttribute('aria-current');
          });
          link.classList.add('active');
          link.setAttribute('aria-current', 'page');
        }
      });
    }, { root: null, threshold: 0.55 });

    sections.forEach((sec) => observer.observe(sec));
  }

  // Skip-link: focus the Home heading
  const skipLink = document.querySelector('.skip-link');
  const homeTitle = document.getElementById('home-title');
  if (skipLink && homeTitle) {
    homeTitle.setAttribute('tabindex', '-1'); // allow focus
    skipLink.addEventListener('click', () => {
      // Let browser handle jump, then focus
      setTimeout(() => homeTitle.focus(), 0);
    });
  }

  // Subtle parallax on hero text
  const heroSection = document.getElementById('home');
  const heroText = document.querySelector('.hero-text');
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroSection && heroText && !prefersReducedMotion) {
    let ticking = false;

    const applyParallax = () => {
      ticking = false;
      const rect = heroSection.getBoundingClientRect();
      const viewportH = window.innerHeight || document.documentElement.clientHeight;

      // only when near viewport
      if (rect.bottom < 0 || rect.top > viewportH) return;

      // progress from 0 to 1 while section is visible
      const visibleStart = Math.max(0, -rect.top);
      const progress = Math.min(1, visibleStart / (viewportH + rect.height));

      // translateY up to -20px, slight scale for depth
      const translateY = -20 * progress;
      const scale = 1 + 0.02 * progress;

      heroText.style.transform = `translateY(${translateY}px) scale(${scale})`;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(applyParallax);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    // initial
    applyParallax();
  }

  // Back to top button
  const backToTopBtn = document.querySelector('.back-to-top');
  if (backToTopBtn) {
    const showAt = 220;
    const toggleBtn = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      backToTopBtn.classList.toggle('visible', y > showAt);
    };

    window.addEventListener('scroll', toggleBtn, { passive: true });
    window.addEventListener('resize', toggleBtn, { passive: true });
    toggleBtn(); // initial state

    backToTopBtn.addEventListener('click', () => {
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        window.scrollTo(0, 0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // Bind cube labels to brand name and initials automatically
  const brandEl = document.querySelector('.brand');
  const brandFace = document.querySelector('.brand-face');
  const brandInitialsFace = document.querySelector('.brand-initials-face');

  if (brandEl && (brandFace || brandInitialsFace)) {
    const brandName = brandEl.textContent.trim();

    const getInitials = (str) => {
      const words = str.split(/\s+/).filter(Boolean);
      if (words.length >= 2) {
        return (words[0][0] + words[1][0]).toUpperCase();
      }
      const s = words[0] || '';
      return s.slice(0, Math.min(2, s.length)).toUpperCase();
    };

    if (brandFace) brandFace.textContent = brandName || 'ASIMP';
    if (brandInitialsFace) brandInitialsFace.textContent = getInitials(brandName || 'ASIMP');
  }
});