(() => {
  const root = document.documentElement;
  const theme = document.querySelector('.w4-nav-theme');

  if (theme) {
    try {
      const saved = localStorage.getItem('w4b_theme');
      if (Array.from(theme.options).some(option => option.value === saved)) root.dataset.theme = saved;
    } catch { /* Theme selection works for this visit. */ }

    theme.value = root.dataset.theme || 'editorial';
    theme.hidden = false;
    theme.addEventListener('change', () => {
      if (root.hasAttribute('x-data') && window.Alpine) {
        const app = window.Alpine.$data(root);
        if (typeof app.setDirection === 'function') {
          app.setDirection(theme.value);
          return;
        }
      }
      root.dataset.theme = theme.value;
      try { localStorage.setItem('w4b_theme', theme.value); } catch { /* Keep the current theme. */ }
    });
  }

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
})();
