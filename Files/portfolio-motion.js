/**
 * Medhavi Agrawal Portfolio — Editorial Motion & Micro-Interactions
 * Zero-shadow, zero-gradient flat geometric motion system.
 */
(function () {
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Top Scroll Progress Bar
  const progressTrack = document.createElement('div');
  progressTrack.className = 'scroll-progress-track';
  progressTrack.setAttribute('aria-hidden', 'true');
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress-bar';
  progressTrack.appendChild(progressBar);
  document.body.prepend(progressTrack);

  let scrollTicking = false;
  function updateScrollProgress() {
    scrollTicking = false;
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollProgress);
      }
    },
    { passive: true }
  );
  updateScrollProgress();

  if (prefersReduced) return;

  document.documentElement.classList.add('motion-ready');

  // 2. Scroll-Triggered Stagger Reveals
  const revealSelectors = [
    '.section-index-heading',
    '.toolkit-editorial-note',
    '.system-card',
    '.toolkit-card',
    '.archive-preview-card',
    '.roles-timeline-card',
    '.flat-card',
    '.honors-ledger-box',
    '.credential-thumb-card',
    '.faq-card',
    '.contact-social-tile',
    '.cert-header-block',
    '.designs-header-block',
    '.category-header',
    '.certificate-card',
    '.design-card'
  ];

  const revealTargets = Array.from(document.querySelectorAll(revealSelectors.join(',')));

  revealTargets.forEach(el => {
    el.classList.add('reveal-el');
    const parent = el.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter(child => child.matches(revealSelectors.join(',')));
      const siblingIndex = siblings.indexOf(el);
      const step = siblingIndex >= 0 ? (siblingIndex % 6) * 55 : 0;
      el.style.setProperty('--reveal-delay', `${step}ms`);
    }
  });

  function revealElement(el) {
    el.classList.add('is-revealed');
  }

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            revealElement(entry.target);
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );

    revealTargets.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        revealElement(el);
      } else {
        revealObserver.observe(el);
      }
    });
  } else {
    revealTargets.forEach(revealElement);
  }

  // 3. Editorial Marker Highlight Sweep
  const marks = Array.from(document.querySelectorAll('.editorial-mark'));
  if (marks.length && 'IntersectionObserver' in window) {
    const markObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const idx = marks.indexOf(entry.target);
            setTimeout(() => entry.target.classList.add('is-lit'), Math.max(0, idx) * 90);
            markObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    marks.forEach(m => markObserver.observe(m));
  } else {
    marks.forEach(m => m.classList.add('is-lit'));
  }

  // 4. Hero Metric Count-Up
  function animateCounter(el, targetVal, decimals, prefix, suffix, duration) {
    if (!el) return;
    const start = performance.now();
    function frame(now) {
      const elapsed = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const current = targetVal * eased;
      const formatted = decimals > 0 ? current.toFixed(decimals) : Math.round(current).toString();
      el.textContent = `${prefix}${formatted}${suffix}`;
      if (elapsed < 1) {
        window.requestAnimationFrame(frame);
      } else {
        el.textContent = `${prefix}${targetVal.toFixed(decimals)}${suffix}`;
      }
    }
    window.requestAnimationFrame(frame);
  }

  const cgpaEl = document.getElementById('metricCgpa');
  const rankEl = document.getElementById('metricRank');
  if (cgpaEl) animateCounter(cgpaEl, 9.84, 2, '', ' CGPA', 950);
  if (rankEl) animateCounter(rankEl, 29, 0, 'Rank ', '', 850);

  // 5. Hero Portrait Interactive Mouse Parallax (Fine Pointer Desktop)
  const stage = document.querySelector('.hero-portrait-stage');
  const composition = document.querySelector('.portrait-composition');
  if (stage && composition && window.matchMedia('(pointer: fine)').matches) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    function tickParallax() {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      composition.style.setProperty('--px', currentX.toFixed(3));
      composition.style.setProperty('--py', currentY.toFixed(3));
      if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
        rafId = window.requestAnimationFrame(tickParallax);
      } else {
        rafId = null;
      }
    }

    stage.addEventListener('mousemove', e => {
      const rect = stage.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!rafId) rafId = window.requestAnimationFrame(tickParallax);
    });

    stage.addEventListener('mouseleave', () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = window.requestAnimationFrame(tickParallax);
    });
  }
})();
