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

function navHtml(page, lang, project) {
  const pl = lang === 'pl';
  const home = pl ? '/' : '/index-en.html';
  const about = pl ? '/o-firmie.html' : '/about.html';
  const other = pl ? 'en' : 'pl';
  const legacyCase = page === 'case-study' && !project;
  const caseTranslation = page === 'case-study'
    ? ` :href="'/' + web4bizSeo.path('case-study', lang === 'pl' ? 'en' : 'pl', projectId)"` : '';
  const translated = page === '404' ? '/index-en.html'
    : page === 'index' ? (pl ? '/index-en.html' : '/')
    : legacyCase ? '/projects-en.html' : '/' + seo.path(page, other, project);
  const current = name => page === name ? ' aria-current="page"'
    : name === 'projects' && page === 'case-study' ? ' aria-current="true"' : '';

  return `  <header class="w4-nav">
    <div class="w4-nav-inner">
      <a class="w4-nav-brand" href="${home}">web<span>4</span>biz.pl</a>
      <nav class="w4-nav-links" aria-label="${pl ? 'Główna nawigacja' : 'Main navigation'}">
        <a href="/${pl ? 'projects.html' : 'projects-en.html'}"${current('projects')}>${pl ? 'Realizacje' : 'Projects'}</a>
        <a href="${about}"${current('about')}>${pl ? 'O firmie' : 'About'}</a>
        <a href="${home}#contact">${pl ? 'Kontakt' : 'Contact'}</a>
      </nav>
      <div class="w4-nav-controls">
        <a class="w4-nav-language" data-w4-language href="${translated}"${caseTranslation} hreflang="${other}" lang="${other}" aria-label="${pl ? 'English' : 'Polski'}">${pl ? 'EN' : 'PL'}</a>
        <select class="w4-nav-theme" aria-label="${pl ? 'Motyw strony' : 'Page theme'}" hidden>
          <option value="editorial">${pl ? 'Jasny' : 'Light'}</option>
          <option value="forest">${pl ? 'Leśny' : 'Forest'}</option>
          <option value="bento">${pl ? 'Ciemny' : 'Dark'}</option>
        </select>
      </div>
    </div>
  </header>`;
}

module.exports = function withSiteNavigation(html, page, lang, project) {
  return html
    .replace(/href="\/?assets\/(about|utility-pages)\.css(?:\?v=[a-f0-9]+)?"/,
      (_, name) => 'href="' + versionedAsset(name + '.css') + '"')
    .replace(/<!-- w4 nav:start -->[\s\S]*?<!-- w4 nav:end -->/,
      '<!-- w4 nav:start -->\n' + navHtml(page, lang, project) + '\n  <!-- w4 nav:end -->')
    .replace(/<!-- w4 nav assets:start -->[\s\S]*?<!-- w4 nav assets:end -->/,
      `<!-- w4 nav assets:start -->\n  <link rel="stylesheet" href="${style}">\n  <script defer src="${script}"></script>\n  <!-- w4 nav assets:end -->`);
};
