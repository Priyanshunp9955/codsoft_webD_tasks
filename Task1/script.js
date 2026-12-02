(() => {
  'use strict';
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const updateTheme = (theme) => {
    root.dataset.theme = theme;
    const isLight = theme === 'light';
    themeButton.setAttribute('aria-label', `Switch to ${isLight ? 'dark' : 'light'} mode`);
    themeButton.setAttribute('aria-pressed', String(isLight));
    themeColor.setAttribute('content', isLight ? '#f9fbff' : '#0a1222');
  };
  updateTheme(root.dataset.theme);
  themeButton.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    updateTheme(theme);
    try { localStorage.setItem('pk-theme', theme); } catch { /* Works without storage. */ }
  });
  window.addEventListener('storage', (event) => {
    if (event.key === 'pk-theme' && ['light', 'dark'].includes(event.newValue)) updateTheme(event.newValue);
  });
  const menuButton = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  const setMenu = (open) => {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', `${open ? 'Close' : 'Open'} navigation`);
    navLinks.classList.toggle('is-open', open);
  };
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  navLinks.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuButton.focus();
    }
  });
  document.addEventListener('click', (event) => { if (!event.target.closest('.nav')) setMenu(false); });
  const mobileQuery = window.matchMedia('(max-width: 600px)');
  mobileQuery.addEventListener('change', () => {
    const focusWasInMenu = navLinks.contains(document.activeElement);
    setMenu(false);
    if (mobileQuery.matches && focusWasInMenu) menuButton.focus();
  });
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const typedRole = document.querySelector('#typed-role');
  const roles = ['an aspiring MERN developer.', 'a Computer Science student.', 'a curious problem solver.'];
  let roleIndex = 0;
  let characterIndex = roles[0].length;
  let deleting = true;
  let typingTimer;
  const typeNext = () => {
    const role = roles[roleIndex];
    characterIndex += deleting ? -1 : 1;
    typedRole.textContent = role.slice(0, characterIndex);
    let delay = deleting ? 32 : 65;
    if (characterIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 350;
    } else if (!deleting && characterIndex === role.length) {
      deleting = true;
      delay = 2300;
    }
    typingTimer = window.setTimeout(typeNext, delay);
  };
  const configureTyping = () => {
    window.clearTimeout(typingTimer);
    typedRole.textContent = roles[0];
    roleIndex = 0;
    characterIndex = roles[0].length;
    deleting = true;
    if (!motionQuery.matches) typingTimer = window.setTimeout(typeNext, 2600);
  };
  configureTyping();
  motionQuery.addEventListener('change', configureTyping);
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !motionQuery.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealElements.forEach((element) => { element.classList.add('will-reveal'); revealObserver.observe(element); });
  }
  const navigationItems = [...navLinks.querySelectorAll('a')];
  const sections = [...document.querySelectorAll('main > section[id]')];
  let scrollScheduled = false;
  const updateActiveSection = () => {
    const marker = window.scrollY + 160;
    let current = 'home';
    sections.forEach((section) => { if (section.offsetTop <= marker) current = section.id; });
    // Certifications sit between Projects and Contact in the main navigation.
    if (current === 'certifications') current = 'projects';
    navigationItems.forEach((link) => {
      if (link.hash === `#${current}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    scrollScheduled = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollScheduled) { scrollScheduled = true; window.requestAnimationFrame(updateActiveSection); }
  }, { passive: true });
  window.addEventListener('resize', updateActiveSection);
  window.addEventListener('load', updateActiveSection);
  updateActiveSection();
  const toast = document.querySelector('.toast');
  let toastTimer;
  const showToast = (message) => {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('visible');
    toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 3200);
  };
  document.querySelector('.copy-email').addEventListener('click', async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText('Kpriyanshusv@gmail.com');
      showToast('Email address copied. Let’s connect!');
    } catch {
      // Allow manual copying when the browser blocks clipboard access.
      const emailLink = document.querySelector('.contact-item a[href^="mailto:"]');
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(emailLink);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      showToast('Email selected. Use your device’s Copy command.');
    }
  });
  document.querySelector('#year').textContent = new Date().getFullYear();
})();
