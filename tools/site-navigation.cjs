const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const seo = require('../seo.js');

function versionedAsset(file) {
  const asset = 'assets/' + file;
  const hash = createHash('sha256').update(readFileSync(join(__dirname, '..', asset))).digest('hex').slice(0, 12);
  return asset + '?v=' + hash;
}

const [style, script, contactStyle, contactScript, analyticsStyle, analyticsScript] = [
  'site-navigation.css', 'site-navigation.js', 'contact-email.css', 'contact-email.js', 'analytics-consent.css', 'analytics-consent.js'
].map(versionedAsset);

function navHtml(page, lang, count, prefix, project) {
  const localize = (pl, en, it) => ({ pl, en, it })[lang];
  const home = prefix + (lang === 'pl' ? 'index.html' : seo.path('index', lang));
  const utility = ['about', 'polityka-prywatnosci', '404'].includes(page);
  const utilityScope = utility ? ` x-data="web4bizUtilityNav('${lang}')"` : '';
  const localePage = page === 'case-study' && !project ? 'index' : page;
  // Keep the static link for crawlers and update it when a case changes in place.
  const languageBinding = code => {
    if (localePage === 'case-study') return ` :href="web4bizSeo.link('case-study.html?project=' + projectId, '${code}')"`;
    if (localePage === 'index') return ` :href="inquiryLanguageLink('${code}')"`;
    return '';
  };
  const localeLinks = [['pl', 'Polski'], ['en', 'English'], ['it', 'Italiano']].map(([code, name]) =>
    `<a href="${prefix + (localePage === 'index' && code === 'pl' ? 'index.html' : seo.path(localePage, code, project))}"${languageBinding(code)} hreflang="${code}" lang="${code}"${lang === code ? ' aria-current="page"' : ''}>${name}</a>`
  ).join('');
  const links = [
    { page: 'projects', url: prefix + seo.path('projects', lang), copy: `${localize('Projekty', 'Projects', 'Progetti')} (${count})` },
    { page: 'index', hash: '#jak-pracuje', url: home + '#jak-pracuje', icon: 'process', copy: localize('Jak pracuję', 'How I work', 'Come lavoro') },
    { page: 'about', url: prefix + seo.path('about', lang), copy: localize('O firmie', 'About', 'Chi sono') },
    { page: 'index', hash: '#contact', url: home + '#contact', copy: localize('Kontakt', 'Contact', 'Contatti') }
  ];
  const arrow = '<svg class="ico-ext" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2v8m-3-3 3 3 3-3"/></svg>';
  const icons = {
    projects: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="13" y="3" width="6" height="6" rx="1"/><rect x="3" y="13" width="6" height="6" rx="1"/><rect x="13" y="13" width="6" height="6" rx="1"/>',
    process: '<path d="M6 4v13m5-12h8m-8 6h8m-8 6h8"/><circle cx="6" cy="5" r="1.5"/><circle cx="6" cy="11" r="1.5"/><circle cx="6" cy="17" r="1.5"/>',
    about: '<path d="M3 19h16M5 19V5l12-2v16M9 8h1m3 0h1m-5 4h1m3 0h1m-4 7v-3h4v3"/>',
    index: '<rect x="2.5" y="4.5" width="17" height="13" rx="2"/><path d="m3 6 8 6 8-6"/>'
  };
  function tabs(mobile) {
    const items = links.map(link => {
      const current = !link.hash && page === link.page ? ' aria-current="page"'
        : link.page === 'projects' && page === 'case-study' ? ' aria-current="true"' : '';
      const onClick = mobile ? ' @click="mobileMenuOpen = false"' : '';
      return `<a href="${link.url}" :href="web4bizNavHref('${link.page}', lang, '${link.hash || ''}')"${current}${onClick}><svg viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[link.icon || link.page]}</svg><span>${link.copy}</span></a>`;
    });
    return `<div class="fluid-tabs"><span class="fluid-pill" aria-hidden="true"></span>${items.join('')}</div>`;
  }
  return `  <div class="portfolio-nav w4-nav"${utilityScope} @keydown.escape.window="mobileMenuOpen = false">
    <div class="page-wrap">
      <header class="nav-wrap">
        <a href="${home}" :href="web4bizNavHref('index', lang)" class="wordmark">
          web<span class="wordmark-accent">4</span>biz<span>.pl</span>
          <span class="wordmark-sub">by archie.</span>
        </a>
        <nav class="nav-links" aria-label="${localize('Główna nawigacja', 'Main navigation', 'Navigazione principale')}">
          ${tabs(false)}
        </nav>
        <div class="nav-actions">
          <details class="locale-picker" @keydown.escape="$el.open = false" @click.outside="$el.open = false">
            <summary class="lang-btn tactile" aria-label="${localize('Zmień język', 'Change language', 'Cambia lingua')}">${lang.toUpperCase()}</summary>
            <div class="locale-options">${localeLinks}</div>
          </details>

          <div class="theme-dock" role="group" aria-label="${localize('Wybierz motyw kolorystyczny', 'Choose color theme', 'Scegli il tema')}">
            <button type="button" class="theme-icon-btn tactile"
              :class="direction === 'editorial' ? 'is-active' : ''"
              :aria-pressed="direction === 'editorial'"
              @click="setDirection('editorial')"
              title="${localize('Widok 01: Jasny (Lime & Paper)', 'View 01: Light (Lime & Paper)', 'Tema 01: Chiaro (Lime & Paper)')}"
              aria-label="${localize('Widok 01', 'View 01', 'Tema 01')}">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
                <circle cx="10" cy="10" r="3.6"/>
                <path d="M10 2v2.2M10 15.8V18M18 10h-2.2M4.2 10H2M15.66 4.34l-1.56 1.56M5.9 14.1l-1.56 1.56M15.66 15.66l-1.56-1.56M5.9 5.9 4.34 4.34"/>
              </svg>
            </button>

            <button type="button" class="theme-icon-btn tactile"
              :class="direction === 'forest' ? 'is-active' : ''"
              :aria-pressed="direction === 'forest'"
              @click="setDirection('forest')"
              title="${localize('Widok 03: Półmrok (Forest & Brass)', 'View 03: Dusk (Forest & Brass)', 'Tema 03: Verde scuro (Forest & Brass)')}"
              aria-label="${localize('Widok 03', 'View 03', 'Tema 03')}">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="10" cy="10" r="6.5"/>
                <path d="M10 3.5a6.5 6.5 0 0 1 0 13V3.5Z" fill="currentColor"/>
              </svg>
            </button>

            <button type="button" class="theme-icon-btn tactile"
              :class="direction === 'bento' ? 'is-active' : ''"
              :aria-pressed="direction === 'bento'"
              @click="setDirection('bento')"
              title="${localize('Widok 02: Nocny (Obsidian & Cyan)', 'View 02: Night (Obsidian & Cyan)', 'Tema 02: Notte (Obsidian & Cyan)')}"
              aria-label="${localize('Widok 02', 'View 02', 'Tema 02')}">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16.8 12.4A6.8 6.8 0 0 1 7.6 3.2a6.9 6.9 0 1 0 9.2 9.2Z"/>
              </svg>
            </button>
          </div>

          <a href="${home}#contact-form" :href="web4bizNavHref('index', lang, '#contact-form')" class="nav-cta tactile">
            <span>${localize('Wyceń projekt', 'Get a quote', 'Chiedi un preventivo')}</span>
            <svg class="ico-ext" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2v8m-3-3 3 3 3-3"/></svg>
          </a>

          <button type="button" class="mobile-menu-btn tactile" aria-controls="portfolio-mobile-menu"
            @click="mobileMenuOpen = !mobileMenuOpen"
            :aria-expanded="mobileMenuOpen"
            :aria-label="mobileMenuOpen ? '${localize('Zamknij menu', 'Close menu', 'Chiudi menu')}' : '${localize('Otwórz menu', 'Open menu', 'Apri menu')}'"
            aria-label="${localize('Otwórz menu nawigacji', 'Toggle navigation menu', 'Apri o chiudi il menu')}">
            <svg x-show="!mobileMenuOpen" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <path d="M3 5.5h14M3 10h14M3 14.5h14"/>
            </svg>
            <svg x-show="mobileMenuOpen" x-cloak viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <path d="M4.5 4.5l11 11M15.5 4.5l-11 11"/>
            </svg>
          </button>
        </div>
      </header>
      <nav id="portfolio-mobile-menu" class="mobile-drawer" x-show="mobileMenuOpen" x-cloak
        @click.outside="if (!$event.target.closest('.mobile-menu-btn')) mobileMenuOpen = false"
        aria-label="${localize('Menu mobilne', 'Mobile navigation', 'Menu mobile')}">
        ${tabs(true)}
        <a href="${home}#contact-form" :href="web4bizNavHref('index', lang, '#contact-form')" class="mobile-drawer-cta tactile" @click="mobileMenuOpen = false">
          <span>${localize('Wyceń projekt', 'Get a quote', 'Chiedi un preventivo')}</span>
          ${arrow}
        </a>
      </nav>
    </div>
  </div>`;
}

module.exports = function withSiteNavigation(html, page, lang, { count, project }) {
  // 404 can be served for a missing nested URL, so its links use the deployment root.
  const prefix = page === '404' ? (process.env.WEB4BIZ_BASE_PATH || '/web4biz/') : '';
  const alpine = ['about', 'polityka-prywatnosci', '404'].includes(page)
    ? `\n  <script defer src="${prefix}vendor/alpine-3.17.5.min.js"></script>` : '';
  if (page === '404') {
    html = html.replace(/(href|src)="(?:\/web4biz)?\//g, '$1="');
  }
  const contact = page === 'index'
    ? `\n  <link rel="stylesheet" href="${contactStyle}">\n  <script defer src="${contactScript}"></script>`
    : '';
  return html
    .replace(/href="\/?assets\/(about|utility-pages|fonts\/fonts)\.css(?:\?v=[a-f0-9]+)?"/,
      (_, name) => 'href="' + versionedAsset(name + '.css') + '"')
    .replace(/src="assets\/about-effects\.js(?:\?v=[a-f0-9]+)?"/,
      () => 'src="' + versionedAsset('about-effects.js') + '"')
    .replace(/<!-- w4 nav:start -->[\s\S]*?<!-- w4 nav:end -->/,
      '<!-- w4 nav:start -->\n' + navHtml(page, lang, count, prefix, project) + '\n  <!-- w4 nav:end -->')
    .replace(/<!-- w4 nav assets:start -->[\s\S]*?<!-- w4 nav assets:end -->/,
      `<!-- w4 nav assets:start -->\n  <link rel="stylesheet" href="${style}">\n  <script src="${script}"></script>${alpine}${contact}\n  <link rel="stylesheet" href="${analyticsStyle}">\n  <script defer src="${analyticsScript}"></script>\n  <!-- w4 nav assets:end -->`)
    .replace(/href="(?=projects\.html"|#contact"|")/g, match => page === '404' ? match + prefix : match)
    .replace(/(href|src)="\/?((?:assets\/[^"]+)|favicon\.ico|apple-touch-icon\.png|(?:polityka-prywatnosci|privacy-policy)\.html)"/g,
      (_, attr, url) => `${attr}="${prefix}${url}"`);
};
