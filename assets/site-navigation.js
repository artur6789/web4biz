window.web4bizNavHref = (page, lang, hash = '') => {
  const paths = {
    index: ['/', '/index-en.html'],
    projects: ['/projects.html', '/projects-en.html'],
    about: ['/o-firmie.html', '/about.html']
  };
  return paths[page][lang === 'en' ? 1 : 0] + hash;
};

window.web4bizUtilityNav = (lang, alternatePage) => ({
  lang,
  direction: document.documentElement.dataset.theme || 'editorial',
  mobileMenuOpen: false,
  toggleLang() {
    location.assign(alternatePage + location.hash);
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
    if (location.pathname === '/case-study.html' && typeof web4bizSeo !== 'undefined') {
      const { project } = web4bizSeo.route();
      if (window.WEB4BIZ_DATA?.projects?.some(entry => entry.id === project)) {
        const lang = web4bizSeo.language();
        const destination = new URL('/' + web4bizSeo.path('case-study', lang, project), location.href);
        destination.search = location.search;
        destination.searchParams.delete('project');
        destination.searchParams.delete('lang');
        location.replace(destination.href + location.hash);
      }
    }

    if (location.pathname === '/' || /^\/index(?:-en)?\.html$/.test(location.pathname)) {
      const moveOldLink = () => {
        if (location.hash === '#what-i-do' || location.hash === '#how-i-work') {
          const lang = typeof web4bizSeo === 'undefined' ? root.lang : web4bizSeo.language();
          const path = lang === 'en' ? '/about.html' : '/o-firmie.html';
          location.replace(path + location.hash);
        }
      };
      moveOldLink();
      window.addEventListener('hashchange', moveOldLink);
    }
  });
})();
