(() => {
  'use strict';

  const nav = document.getElementById('nav');
  const menu = document.getElementById('menu');
  const theme = document.getElementById('theme');
  const root = document.documentElement;

  theme.setAttribute('aria-pressed', String(root.classList.contains('dark')));
  theme.addEventListener('click', () => {
    const dark = root.classList.toggle('dark');
    theme.setAttribute('aria-pressed', String(dark));
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light');
    } catch {
      // The switch also works when storage is disabled.
    }
  });

  function showMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }

  menu.addEventListener('click', () => {
    showMenu(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) nav.querySelector('a').focus();
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) showMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      showMenu(false);
      menu.focus();
    }
  });

  // Posters are available without JavaScript, autoplay permission or motion.
  const videos = Array.from(document.querySelectorAll('.clip video'));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();

  function refresh(video) {
    if (!visible.has(video) || document.hidden || reduced.matches) {
      video.pause();
      return;
    }
    if (!video.hasAttribute('src')) {
      video.muted = true;
      video.src = video.dataset.src;
    }
    video.play().catch(() => {
      // Autoplay may be unavailable, for example in low power mode.
    });
  }

  function sync() {
    videos.forEach(refresh);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (isIntersecting && intersectionRatio >= 0.1) visible.add(target);
        else visible.delete(target);
        refresh(target);
      }
    }, { threshold: [0, 0.1] });
    videos.forEach(video => observer.observe(video));
  } else {
    videos.forEach(video => visible.add(video));
    sync();
  }

  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
})();
