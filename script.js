/* ======================================================
   INTERACTIVE NAVIGATION — script.js
   ====================================================== */
(() => {
  'use strict';
  // ── DOM References ──
  const navbar        = document.getElementById('navbar');
  const navLinks      = document.getElementById('nav-links');
  const navToggle     = document.getElementById('nav-toggle');
  const scrollProgress= document.getElementById('scroll-progress');
  const scrollHint    = document.getElementById('scroll-hint');
  const allNavLinks   = document.querySelectorAll('.nav-link');
  const sections      = document.querySelectorAll('.section');
  // ── State ──
  let lastScrollY = 0;
  let ticking     = false;
  /* ====================================================
     1. SCROLL — Navbar style change + progress bar
     ==================================================== */
  function onScroll() {
    const scrollY     = window.scrollY;
    const docHeight   = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPct   = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
    // Toggle scrolled class (transparent → frosted glass)
    if (scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    // Update scroll progress bar width
    scrollProgress.style.width = `${scrollPct}%`;
    // Fade out scroll hint after scrolling a bit
    if (scrollHint) {
      scrollHint.style.opacity = Math.max(0, 1 - scrollY / 300);
      scrollHint.style.pointerEvents = scrollY > 100 ? 'none' : 'auto';
    }
    lastScrollY = scrollY;
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  /* ====================================================
     2. ACTIVE SECTION TRACKING — Intersection Observer
     ==================================================== */
  const observerOptions = {
    root: null,
    rootMargin: `-${parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 72}px 0px -40% 0px`,
    threshold: 0
  };
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        setActiveLink(id);
      }
    });
  }, observerOptions);
  sections.forEach(section => sectionObserver.observe(section));
  function setActiveLink(sectionId) {
    allNavLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === sectionId);
    });
  }
  /* ====================================================
     3. SMOOTH SCROLL — on nav link click
     ==================================================== */
  allNavLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href');
      const target   = document.querySelector(targetId);
      if (target) {
        // Close mobile menu if open
        closeMobileMenu();
        const navHeight = navbar.offsetHeight;
        const targetPos = target.getBoundingClientRect().top + window.scrollY - navHeight;
        window.scrollTo({ top: targetPos, behavior: 'smooth' });
      }
    });
  });
  /* ====================================================
     4. HOVER EFFECTS — Enhanced ripple on nav links
     ==================================================== */
  allNavLinks.forEach(link => {
    link.addEventListener('mouseenter', () => {
      // Subtle scale pop on neighbouring links
      allNavLinks.forEach(other => {
        if (other !== link) {
          other.style.opacity = '0.55';
          other.style.transition = 'opacity 0.3s ease';
        }
      });
    });
    link.addEventListener('mouseleave', () => {
      allNavLinks.forEach(other => {
        other.style.opacity = '1';
      });
    });
  });
  /* ====================================================
     5. MOBILE MENU TOGGLE
     ==================================================== */
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
  function closeMobileMenu() {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
    document.body.style.overflow = '';
  }
  // Close on clicking outside
  document.addEventListener('click', (e) => {
    if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) {
      closeMobileMenu();
    }
  });
  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileMenu();
  });
  /* ====================================================
     6. SECTION REVEAL ON SCROLL
     ==================================================== */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // only animate once
      }
    });
  }, {
    root: null,
    rootMargin: '0px 0px -80px 0px',
    threshold: 0.15
  });
  document.querySelectorAll('.section-container, .hero-content').forEach(el => {
    revealObserver.observe(el);
  });
  /* ====================================================
     7. FEATURE CARDS — Staggered reveal
     ==================================================== */
  const featureCards = document.querySelectorAll('.feature-card');
  featureCards.forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = `opacity 0.6s ${i * 0.1}s ease, transform 0.6s ${i * 0.1}s ease`;
  });
  const cardObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Reveal all cards once the grid enters view
        featureCards.forEach(card => {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        });
        cardObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  const featuresGrid = document.querySelector('.features-grid');
  if (featuresGrid) cardObserver.observe(featuresGrid);
  /* ====================================================
     8. SERVICE CARDS — Staggered reveal
     ==================================================== */
  const serviceCards = document.querySelectorAll('.service-card');
  serviceCards.forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(25px)';
    card.style.transition = `opacity 0.5s ${i * 0.12}s ease, transform 0.5s ${i * 0.12}s ease`;
  });
  const serviceObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        serviceCards.forEach(card => {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        });
        serviceObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  const servicesGrid = document.querySelector('.services-grid');
  if (servicesGrid) serviceObserver.observe(servicesGrid);
  /* ====================================================
     9. ABOUT STATS — Animated counter
     ==================================================== */
  function animateCounter(el, target, duration = 1500) {
    let start = 0;
    const startTime = performance.now();
    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out quad
      const eased = 1 - (1 - progress) * (1 - progress);
      const current = Math.round(eased * target);
      el.textContent = current;
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }
  const statNumbers = document.querySelectorAll('.stat-number');
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        statNumbers.forEach(num => {
          const target = parseInt(num.textContent, 10);
          animateCounter(num, target);
        });
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  const aboutStats = document.querySelector('.about-stats');
  if (aboutStats) statsObserver.observe(aboutStats);
  /* ====================================================
     10. NAVBAR LINK MAGNETIC HOVER (Desktop only)
     ==================================================== */
  if (window.matchMedia('(pointer: fine)').matches) {
    allNavLinks.forEach(link => {
      link.addEventListener('mousemove', (e) => {
        const rect = link.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        link.style.transform = `translate(${x * 0.15}px, ${y * 0.25}px)`;
      });
      link.addEventListener('mouseleave', () => {
        link.style.transform = '';
      });
    });
  }
  /* ====================================================
     11. CTA BUTTON — Ripple on click
     ==================================================== */
  const ctaBtn = document.getElementById('nav-cta');
  if (ctaBtn) {
    ctaBtn.addEventListener('click', function (e) {
      const ripple = document.createElement('span');
      const rect   = this.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height);
      const x      = e.clientX - rect.left - size / 2;
      const y      = e.clientY - rect.top - size / 2;
      ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255,255,255,0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple-anim 0.6s ease-out forwards;
        pointer-events: none;
      `;
      this.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
    // Inject ripple keyframe once
    const style = document.createElement('style');
    style.textContent = `
      @keyframes ripple-anim {
        to { transform: scale(4); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
  /* ====================================================
     12. INIT — Trigger initial scroll state
     ==================================================== */
  onScroll();
})();