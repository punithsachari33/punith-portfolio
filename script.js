/* ==========================================================================
   Punith Portfolio — Interactive Behavior
   ========================================================================== */

(() => {
  'use strict';

  const header = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  const toastEl = document.getElementById('toast');

  const mobileToggle = document.getElementById('mobileToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileClose = document.getElementById('mobileClose');
  const mobileBackdrop = document.getElementById('mobileBackdrop');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');
  const typingTextEl = document.getElementById('typingText');

  let toastTimer = null;

  /* ---------- Hero Typing Animation ---------- */
  function initTypingEffect() {
    if (!typingTextEl) return;

    const roles = [
      'Engineering Student',
      'Python Developer',
      'Web Developer',
      'AI & ML Enthusiast',
      'Aspiring Software Engineer'
    ];

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      typingTextEl.textContent = roles[0];
      return;
    }

    let roleIndex = 0;
    let charIndex = roles[0].length;
    let isDeleting = false;

    function tick() {
      const currentRole = roles[roleIndex];

      if (isDeleting) {
        charIndex -= 1;
        typingTextEl.textContent = currentRole.slice(0, charIndex);

        if (charIndex <= 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(tick, 340);
          return;
        }
        setTimeout(tick, 42);
      } else {
        charIndex += 1;
        typingTextEl.textContent = currentRole.slice(0, charIndex);

        if (charIndex >= currentRole.length) {
          isDeleting = true;
          setTimeout(tick, 1700);
          return;
        }
        setTimeout(tick, 75);
      }
    }

    setTimeout(() => {
      isDeleting = true;
      tick();
    }, 1500);
  }

  initTypingEffect();

  /* ---------- Toast Helper ---------- */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    requestAnimationFrame(() => {
      toastEl.classList.add('show');
    });

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
      setTimeout(() => {
        toastEl.hidden = true;
      }, 260);
    }, 3200);
  }

  /* ---------- Scroll Progress, Header & Back-to-Top ---------- */
  function onScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${progress}%`;
    }

    if (header) {
      header.classList.toggle('scrolled', scrollY > 18);
    }

    if (backToTop) {
      backToTop.classList.toggle('visible', scrollY > 420);
    }

    updateActiveNavLink();
  }

  function updateActiveNavLink() {
    const offset = (header ? header.offsetHeight : 76) + 40;
    const currentPos = window.scrollY + offset;
    let activeId = 'home';

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (currentPos >= top && currentPos < top + height) {
        activeId = section.id;
      }
    });

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24 && sections.length) {
      activeId = sections[sections.length - 1].id;
    }

    navLinks.forEach((link) => {
      const hrefId = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('active', hrefId === activeId);
    });

    mobileNavLinks.forEach((link) => {
      const hrefId = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('active', hrefId === activeId);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Mobile Drawer Navigation ---------- */
  function openDrawer() {
    if (!mobileDrawer || !mobileToggle) return;
    mobileDrawer.classList.add('open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    mobileToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    if (!mobileDrawer || !mobileToggle) return;
    mobileDrawer.classList.remove('open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    mobileToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  mobileToggle?.addEventListener('click', openDrawer);
  mobileClose?.addEventListener('click', closeDrawer);
  mobileBackdrop?.addEventListener('click', closeDrawer);

  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileDrawer?.classList.contains('open')) {
      closeDrawer();
      mobileToggle?.focus();
    }
  });

  /* ---------- Scroll Reveal Animations ---------- */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.delay || 0);
          setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, delay);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Spotlight Hover Effect ---------- */
  const spotlightCards = document.querySelectorAll('.spotlight-card');

  spotlightCards.forEach((card) => {
    card.addEventListener('mousemove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });

  /* ---------- Resume Download & View Verification ---------- */
  async function handleResumeAction(event, link, mode) {
    const href = link.getAttribute('href');
    if (!href) return;

    // Over HTTP(S), verify availability first so missing assets show a clean message instead of a 404
    if (window.location.protocol.startsWith('http')) {
      event.preventDefault();
      try {
        const response = await fetch(href, { method: 'HEAD' });
        if (!response.ok) {
          showToast('Resume PDF not found at assets/resume.pdf yet.');
          return;
        }

        if (mode === 'view') {
          window.open(href, '_blank', 'noopener,noreferrer');
        } else {
          const tempLink = document.createElement('a');
          tempLink.href = href;
          tempLink.download = link.getAttribute('download') || 'Punith_Resume.pdf';
          document.body.appendChild(tempLink);
          tempLink.click();
          tempLink.remove();
        }
        closeDrawer();
      } catch {
        showToast('Unable to access assets/resume.pdf.');
      }
    }
  }

  document.querySelectorAll('[data-resume-link]').forEach((link) => {
    link.addEventListener('click', (event) => handleResumeAction(event, link, 'download'));
  });

  document.querySelectorAll('[data-resume-view]').forEach((link) => {
    link.addEventListener('click', (event) => handleResumeAction(event, link, 'view'));
  });

  /* ---------- Copy Contact Details ---------- */
  const copyButtons = document.querySelectorAll('.copy-btn');

  copyButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      const value = button.dataset.copy;
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        const original = button.textContent;
        button.textContent = 'Copied';
        button.classList.add('copied');
        showToast(`Copied "${value}" to clipboard.`);
        setTimeout(() => {
          button.textContent = original;
          button.classList.remove('copied');
        }, 1800);
      } catch {
        showToast(`Copy manually: ${value}`);
      }
    });
  });

  /* ---------- Quick Email Composer (mailto) ---------- */
  const contactForm = document.getElementById('contactForm');

  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const nameInput = document.getElementById('senderName');
    const subjectInput = document.getElementById('emailSubject');
    const messageInput = document.getElementById('emailMessage');

    const name = nameInput?.value.trim() || '';
    const subject = subjectInput?.value.trim() || '';
    const message = messageInput?.value.trim() || '';

    if (!name || !subject || !message) {
      showToast('Please fill in your name, subject, and message.');
      return;
    }

    const bodyText = `Hi Punith,\n\n${message}\n\nBest regards,\n${name}`;
    const mailtoUrl = `mailto:punithsachari33@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
    window.location.href = mailtoUrl;
    showToast('Opening your email client...');
  });

  /* ---------- Footer Year ---------- */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
