const web4bizNavBase = new URL('../', document.currentScript.src);

window.web4bizNavHref = (page, lang, hash = '') => {
  const paths = {
    index: [web4bizNavBase.protocol === 'file:' ? 'index.html' : './', 'index-en.html'],
    projects: ['projects.html', 'projects-en.html'],
    about: ['o-firmie.html', 'about.html']
  };
  return new URL(paths[page][lang === 'en' ? 1 : 0] + hash, web4bizNavBase).href;
};

window.web4bizUtilityNav = (lang, alternatePage) => ({
  lang,
  direction: document.documentElement.dataset.theme || 'editorial',
  mobileMenuOpen: false,
  toggleLang() {
    location.assign(new URL(alternatePage + location.hash, web4bizNavBase));
  },
  setDirection(direction) {
    document.documentElement.dataset.theme = direction;
    this.direction = direction;
    try { localStorage.setItem('w4b_theme', direction); } catch { /* Keep the current theme. */ }
  }
});

(() => {
  const root = document.documentElement;
  if (!root.hasAttribute('x-data')) {
    try {
      const saved = localStorage.getItem('w4b_theme');
      if (['editorial', 'forest', 'bento'].includes(saved)) root.dataset.theme = saved;
    } catch { /* Use the default theme. */ }
  }
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.fluid-tabs').forEach(tabs => {
      const links = [...tabs.querySelectorAll('a')];
      const contact = links[2];
      let hovered = null;
      let focused = null;
      let previous = null;

      function update() {
        const destination = new URL(contact.href);
        const isContact = destination.pathname === location.pathname && location.hash === '#contact';
        if (isContact) contact.setAttribute('aria-current', 'location');
        else contact.removeAttribute('aria-current');

        const active = focused || hovered || links.find(link => link.hasAttribute('aria-current'));
        tabs.toggleAttribute('data-fluid-active', Boolean(active));
        if (active && active.offsetWidth) {
          tabs.style.setProperty('--fluid-offset', active.offsetLeft + 'px');
          tabs.style.setProperty('--fluid-scale', active.offsetWidth / 100);
        }
        if (active !== previous) {
          previous?.removeAttribute('data-fluid-target');
          active?.setAttribute('data-fluid-target', '');
          previous = active;
        }
      }

      links.forEach(link => {
        link.addEventListener('pointerenter', event => {
          if (event.pointerType === 'mouse') { hovered = link; update(); }
        });
        link.addEventListener('focus', () => { focused = link; update(); });
        link.addEventListener('blur', () => { focused = null; update(); });
      });
      tabs.addEventListener('pointerleave', () => { hovered = null; update(); });
      window.addEventListener('hashchange', update);
      const resize = new ResizeObserver(update);
      resize.observe(tabs);
      links.forEach(link => resize.observe(link));
      update();
      requestAnimationFrame(() => { tabs.dataset.fluidReady = ''; });
    });

    const pagePath = location.pathname.slice(web4bizNavBase.pathname.length);
    if (pagePath === 'case-study.html' && typeof web4bizSeo !== 'undefined') {
      const { project } = web4bizSeo.route();
      if (window.WEB4BIZ_DATA?.projects?.some(entry => entry.id === project)) {
        const lang = web4bizSeo.language();
        const destination = new URL(web4bizSeo.path('case-study', lang, project), web4bizNavBase);
        destination.search = location.search;
        destination.searchParams.delete('project');
        destination.searchParams.delete('lang');
        location.replace(destination.href + location.hash);
      }
    }

    if (!pagePath || /^index(?:-en)?\.html$/.test(pagePath)) {
      const moveOldLink = () => {
        if (location.hash === '#what-i-do' || location.hash === '#how-i-work') {
          const lang = typeof web4bizSeo === 'undefined' ? root.lang : web4bizSeo.language();
          location.replace(window.web4bizNavHref('about', lang, location.hash));
        }
      };
      moveOldLink();
      window.addEventListener('hashchange', moveOldLink);
    }
  });
})();
