/* A direct link still works when scripting is off, including from a local file. */
(() => {
  const language = document.querySelector('[data-language]');
  const menu = document.querySelector('.mobile-nav');
  const mast = document.querySelector('.mast');
  const positions = Array.from(document.querySelectorAll('[data-position]'));
  const destination = new URL(language.href);
  if (location.protocol !== 'file:') {
    destination.pathname = destination.pathname.replace(/index\.html$/, '');
  }

  function readingPosition() {
    const scrollTop = window.scrollY;
    if (scrollTop < 4) return '';
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const target = document.getElementById(location.hash.slice(1));
    if (target && positions.includes(target)) {
      const desired = target.getBoundingClientRect().top + scrollTop - inset;
      if (Math.abs(scrollTop - Math.min(desired, maxScroll)) < 5) return target.id;
    }
    if (maxScroll > 0 && scrollTop >= maxScroll - 2) return 'contact';
    const edge = mast.getBoundingClientRect().bottom + 45;
    let active = '';
    for (const section of positions) {
      if (section.getBoundingClientRect().top > edge) break;
      active = section.id;
    }
    return active;
  }

  function syncLink() {
    destination.hash = readingPosition();
    language.href = destination.href;
  }

  let scheduled = false;
  function scheduleSync() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { syncLink(); scheduled = false; });
  }
  window.addEventListener('scroll', scheduleSync, {passive: true});
  window.addEventListener('resize', scheduleSync);
  window.addEventListener('hashchange', scheduleSync);
  window.addEventListener('pageshow', scheduleSync);
  language.addEventListener('focus', syncLink);
  language.addEventListener('pointerdown', syncLink);
  language.addEventListener('click', syncLink);

  document.addEventListener('click', (event) => {
    if (menu.open && (!menu.contains(event.target) || event.target.closest('a'))) {
      menu.open = false;
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  syncLink();
})();
