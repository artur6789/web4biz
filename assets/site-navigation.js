const web4bizNavBase = new URL('../', document.currentScript.src);

window.web4bizNavHref = (page, lang, hash = '') => {
  const paths = {
    index: { pl: web4bizNavBase.protocol === 'file:' ? 'index.html' : './', en: 'index-en.html', it: 'index-it.html' },
    projects: { pl: 'projects.html', en: 'projects-en.html', it: 'projects-it.html' },
    about: { pl: 'o-firmie.html', en: 'about.html', it: 'chi-sono.html' }
  };
  return new URL(paths[page][lang] + hash, web4bizNavBase).href;
};

window.web4bizUtilityNav = (lang) => ({
  lang,
  direction: document.documentElement.dataset.theme || 'editorial',
  mobileMenuOpen: false,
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
    document.querySelectorAll('.locale-options a').forEach(link => {
      link.addEventListener('click', () => {
        const destination = new URL(link.href);
        const source = new URL(location.href);
        source.searchParams.delete('lang');
        source.searchParams.delete('project');
        destination.search = source.search;
        destination.hash = source.hash;
        link.href = destination.href;
      });
    });
    document.querySelectorAll('.fluid-tabs').forEach(tabs => {
      const links = [...tabs.querySelectorAll('a')];
      const sectionLinks = links.filter(link => link.hash);
      const pagePath = path => path.replace(/\/index\.html$/, '/');
      let hovered = null;
      let focused = null;
      let previous = null;

      function update() {
        for (const link of sectionLinks) {
          const currentSection = pagePath(link.pathname) === pagePath(location.pathname) && link.hash === location.hash;
          if (currentSection) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        }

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
