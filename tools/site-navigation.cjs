const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const seo = require('../seo.js');

function versionedAsset(file) {
  const asset = 'assets/' + file;
  const hash = createHash('sha256').update(readFileSync(join(__dirname, '..', asset))).digest('hex').slice(0, 12);
  return '/' + asset + '?v=' + hash;
}

const [style, script] = ['site-navigation.css', 'site-navigation.js'].map(versionedAsset);

function navHtml(page, lang, count) {
  const pl = lang === 'pl';
  const home = pl ? '/' : '/index-en.html';
  const other = pl ? 'en' : 'pl';
  const utility = ['about', 'polityka-prywatnosci', '404'].includes(page);
  const utilityScope = utility
    ? ` x-data="web4bizUtilityNav('${lang}', '${page === '404' ? '/index-en.html' : '/' + seo.path(page, other)}')"`
    : '';
  const links = [
    { page: 'projects', url: pl ? '/projects.html' : '/projects-en.html',
      copy: `${pl ? 'Projekty' : 'Projects'} (${count})`, expression: `(lang === 'pl' ? 'Projekty' : 'Projects') + ' (${count})'` },
    { page: 'about', url: pl ? '/o-firmie.html' : '/about.html',
      copy: pl ? 'O firmie' : 'About', expression: "lang === 'pl' ? 'O firmie' : 'About'" },
    { page: 'index', hash: '#contact', url: home + '#contact',
      copy: pl ? 'Kontakt' : 'Contact', expression: "lang === 'pl' ? 'Kontakt' : 'Contact'" }
  ];
  const arrow = '<svg class="ico-ext" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 9.5L9.5 2.5M4 2.5h5.5V8"/></svg>';
  function navLink(link, mobile) {
    const current = !link.hash && page === link.page ? ' aria-current="page"'
      : link.page === 'projects' && page === 'case-study' ? ' aria-current="true"' : '';
    const onClick = mobile ? ' @click="mobileMenuOpen = false"' : '';
    const label = mobile ? `<span x-text="${link.expression}">${link.copy}</span>${link.page === 'projects' ? arrow : '<span aria-hidden="true">→</span>'}` : link.copy;
    return `<a href="${link.url}" :href="web4bizNavHref('${link.page}', lang, '${link.hash || ''}')"${current}${onClick}${mobile ? '' : ` x-text="${link.expression}"`}>${label}</a>`;
  }
  return `  <div class="portfolio-nav w4-nav"${utilityScope} @keydown.escape.window="mobileMenuOpen = false">
    <div class="page-wrap">
      <header class="nav-wrap">
        <a href="${home}" :href="web4bizNavHref('index', lang)" class="wordmark">
          web<span class="wordmark-accent">4</span>biz<span>.pl</span>
          <span class="wordmark-sub">by archie.</span>
        </a>
        <nav class="nav-links" aria-label="${pl ? 'Główna nawigacja' : 'Main navigation'}" :aria-label="lang === 'pl' ? 'Główna nawigacja' : 'Main navigation'">
          ${links.map(link => navLink(link, false)).join('\n          ')}
        </nav>
        <div class="nav-actions">
          <button type="button" class="lang-btn tactile" @click="toggleLang()"
            :aria-label="lang === 'pl' ? 'Switch to English' : 'Zmień język na polski'"
            x-text="lang === 'pl' ? 'EN' : 'PL'">${pl ? 'EN' : 'PL'}</button>

          <div class="theme-dock" role="group" :aria-label="lang === 'pl' ? 'Wybierz motyw kolorystyczny' : 'Choose color theme'">
            <button type="button" class="theme-icon-btn tactile"
              :class="direction === 'editorial' ? 'is-active' : ''"
              :aria-pressed="direction === 'editorial'"
              @click="setDirection('editorial')"
              :title="lang === 'pl' ? 'Widok 01: Jasny (Lime & Paper)' : 'View 01: Light (Lime & Paper)'"
              :aria-label="lang === 'pl' ? 'Widok 01' : 'View 01'">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
                <circle cx="10" cy="10" r="3.6"/>
                <path d="M10 2v2.2M10 15.8V18M18 10h-2.2M4.2 10H2M15.66 4.34l-1.56 1.56M5.9 14.1l-1.56 1.56M15.66 15.66l-1.56-1.56M5.9 5.9 4.34 4.34"/>
              </svg>
            </button>

            <button type="button" class="theme-icon-btn tactile"
              :class="direction === 'forest' ? 'is-active' : ''"
              :aria-pressed="direction === 'forest'"
              @click="setDirection('forest')"
              :title="lang === 'pl' ? 'Widok 03: Półmrok (Forest & Brass)' : 'View 03: Dusk (Forest & Brass)'"
              :aria-label="lang === 'pl' ? 'Widok 03' : 'View 03'">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="10" cy="10" r="6.5"/>
                <path d="M10 3.5a6.5 6.5 0 0 1 0 13V3.5Z" fill="currentColor"/>
              </svg>
            </button>

            <button type="button" class="theme-icon-btn tactile"
              :class="direction === 'bento' ? 'is-active' : ''"
              :aria-pressed="direction === 'bento'"
              @click="setDirection('bento')"
              :title="lang === 'pl' ? 'Widok 02: Nocny (Obsidian & Cyan)' : 'View 02: Night (Obsidian & Cyan)'"
              :aria-label="lang === 'pl' ? 'Widok 02' : 'View 02'">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16.8 12.4A6.8 6.8 0 0 1 7.6 3.2a6.9 6.9 0 1 0 9.2 9.2Z"/>
              </svg>
            </button>
          </div>

          <a href="${home}#estimator" :href="web4bizNavHref('index', lang, '#estimator')" class="nav-cta tactile">
            <span x-text="lang === 'pl' ? 'Wyceń projekt' : 'Start a project'">${pl ? 'Wyceń projekt' : 'Start a project'}</span>
            <svg class="ico-ext" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 9.5L9.5 2.5M4 2.5h5.5V8"/></svg>
          </a>

          <button type="button" class="mobile-menu-btn tactile" aria-controls="portfolio-mobile-menu"
            @click="mobileMenuOpen = !mobileMenuOpen"
            :aria-expanded="mobileMenuOpen"
            :aria-label="lang === 'pl' ? 'Otwórz menu nawigacji' : 'Toggle navigation menu'">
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
        :aria-label="lang === 'pl' ? 'Menu mobilne' : 'Mobile navigation'">
        ${links.map(link => navLink(link, true)).join('\n        ')}
        <a href="${home}#estimator" :href="web4bizNavHref('index', lang, '#estimator')" class="mobile-drawer-cta tactile" @click="mobileMenuOpen = false">
          <span x-text="lang === 'pl' ? 'Wyceń projekt' : 'Start a project'">${pl ? 'Wyceń projekt' : 'Start a project'}</span>
          ${arrow}
        </a>
      </nav>
    </div>
  </div>`;
}

module.exports = function withSiteNavigation(html, page, lang, { count }) {
  const alpine = ['about', 'polityka-prywatnosci', '404'].includes(page)
    ? '\n  <script defer src="/vendor/alpine-3.17.5.min.js"></script>' : '';
  return html
    .replace(/href="\/?assets\/(about|utility-pages)\.css(?:\?v=[a-f0-9]+)?"/,
      (_, name) => 'href="' + versionedAsset(name + '.css') + '"')
    .replace(/<!-- w4 nav:start -->[\s\S]*?<!-- w4 nav:end -->/,
      '<!-- w4 nav:start -->\n' + navHtml(page, lang, count) + '\n  <!-- w4 nav:end -->')
    .replace(/<!-- w4 nav assets:start -->[\s\S]*?<!-- w4 nav assets:end -->/,
      `<!-- w4 nav assets:start -->\n  <link rel="stylesheet" href="${style}">\n  <script src="${script}"></script>${alpine}\n  <!-- w4 nav assets:end -->`);
};
