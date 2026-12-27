/*
 * Run "node tools/build-pages.cjs" after editing a base page or project data.
 * The locale and case pages are ordinary HTML, including their search metadata.
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const write = (file, content) => fs.writeFileSync(path.join(root, file), content);
const seo = require('../seo.js');
const withSiteNavigation = require('./site-navigation.cjs');
const italianStatic = require('./italian-static.json');
const locales = ['pl', 'en', 'it'];
const shareImageBase = (process.env.WEB4BIZ_BASE_PATH || '/web4biz/') === '/web4biz/'
  ? 'https://artur6789.github.io/web4biz/'
  : seo.metadata('index', 'pl').url;
function versionedShareImage(file) {
  const version = createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0, 12);
  return new URL(file + '?v=' + version, shareImageBase).href;
}
const shareImage = versionedShareImage('assets/share-web4biz.png');
const italianShareImage = versionedShareImage('assets/share-web4biz-it.png');
const dataContext = { window: {} };
const projectData = read('projects-data.js');
const projectDataVersion = createHash('sha256').update(projectData).digest('hex').slice(0, 12);
const sharedAssetVersions = assetVersions(['project-previews.js', 'project-previews.css', 'portfolio-layout.css', 'seo.js']);
const pageAssetVersions = assetVersions(['index', 'projects', 'case-study']
  .flatMap(page => ['css', 'js'].map(extension => 'assets/' + page + '.' + extension)));
function assetVersions(files) {
  return Object.fromEntries(files.map(file => [file, createHash('sha256').update(read(file)).digest('hex').slice(0, 12)]));
}
vm.runInNewContext(projectData, dataContext);
vm.runInNewContext(read('project-previews.js'), dataContext);
const projects = dataContext.window.WEB4BIZ_DATA.projects;
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const decode = value => value.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&gt;', '>').replaceAll('&lt;', '<');
const fileName = (id, lang) => seo.path('case-study', lang, id);

function legacyCaseRedirect(project, lang) {
  const file = 'case-' + project.id + '-' + lang + '.html';
  fs.rmSync(path.join(root, file), { force: true });
}

function caseRelativePaths(html) {
  return html.replace(/srcset="([^"]+)"/g, (_, list) =>
    'srcset="' + list.replace(/(^|,\s*)(?=assets\/|demos\/)/g, '$1../../') + '"')
    .replace(/(\s(?:href|src)=")(?![a-z]+:|\/|#)([^"]+)"/gi, '$1../../$2"');
}

// A case can be opened from its URL or selected in the in-page switcher.
const caseImages = Object.fromEntries(locales.map(lang => {
  const images = { default: {
    url: lang === 'it' ? italianShareImage : shareImage,
    alt: { pl: 'web4biz.pl - strony i narzędzia dla firm B2B', en: 'web4biz.pl - websites and tools for B2B companies', it: 'web4biz.pl - siti e strumenti per aziende B2B' }[lang]
  } };
  for (const project of projects) {
    const file = typeof project.shareImage === 'string' ? project.shareImage : project.shareImage?.[lang];
    if (file) images[project.id] = { url: versionedShareImage(file), alt: project.shortName[lang] };
  }
  return [lang, images];
}));

function head(html, page, lang, project) {
  const data = seo.metadata(page, lang, project);
  const images = caseImages[lang];
  const { url: image, alt } = images[project?.id] || images.default;
  const tags = [
    ['property', 'og:site_name', 'web4biz.pl'], ['property', 'og:type', project ? 'article' : 'website'],
    ['name', 'description', data.description], ['property', 'og:title', data.title],
    ['property', 'og:description', data.description], ['property', 'og:url', data.url],
    ['property', 'og:locale', data.locale], ['property', 'og:image', image],
    ['property', 'og:image:width', '1200'], ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', alt],
    ['name', 'twitter:card', 'summary_large_image'], ['name', 'twitter:image', image],
    ['name', 'twitter:title', data.title], ['name', 'twitter:description', data.description]
  ];
  const alternates = { ...data.alternates, 'x-default': data.alternates.pl };
  const replacement = [
    '<title>' + esc(data.title) + '</title>', '<link rel="canonical" href="' + esc(data.url) + '">',
    ...Object.entries(alternates).map(([code, url]) => '<link rel="alternate" hreflang="' + code + '" href="' + esc(url) + '">'),
    ...tags.map(([attr, key, value]) => '<meta ' + attr + '="' + key + '" content="' + esc(value) + '">')
  ].join('\n  ');
  html = html.replace(/<html lang="[^"]+"/, '<html lang="' + lang + '"')
    .replace(/^\s*<meta (?:property="og:[^"]+"|name="(?:description|twitter:[^"]+)")[^>]*>/gm, '')
    .replace(/^\s*<link rel="(?:canonical|alternate)"[^>]*>/gm, '')
    .replace(/<title[^>]*>[\s\S]*?<\/title>/, () => replacement);
  if (project) {
    html = html.replace('<html ', '<html data-case-images="' + esc(JSON.stringify(images)) + '" ');
  }
  if (project || page === 'projects') {
    const graph = project ? seo.caseSchema(project, lang) : {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: data.title,
      description: data.description, inLanguage: lang, url: data.url,
      mainEntity: { '@type': 'ItemList', itemListElement: projects.map((p, i) => ({
        '@type': 'ListItem', position: i + 1, name: p.cardTitle[lang], url: seo.metadata('case-study', lang, p).url
      })) }
    };
    html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      () => '<script type="application/ld+json">\n' + JSON.stringify(graph, null, 2) + '\n  </script>');
  }
  return html.replace(/<head>[\s\S]*?<\/head>/, fragment => fragment.replace(/\n{3,}/g, '\n\n'));
}

function historicalCaseEntry() {
  const ids = projects.map(project => project.id);
  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Case study | web4biz.pl</title>
  <script>
    const url = new URL(location.href);
    const ids = ${JSON.stringify(ids)};
    const id = url.searchParams.get("project");
    const requested = url.searchParams.get("lang");
    let stored;
    try { stored = localStorage.getItem("lang"); } catch {}
    const supported = ["pl", "en", "it"];
    const lang = supported.includes(requested) ? requested : supported.includes(stored) ? stored : "pl";
    const destination = new URL("case-studies/" + (ids.includes(id) ? id : ids[0]) + "/" + lang + ".html", url);
    url.searchParams.delete("project");
    url.searchParams.delete("lang");
    destination.search = url.search;
    destination.hash = url.hash;
    location.replace(destination);
  </script>
</head>
<body><a href="projects.html">Projekty / Projects / Progetti</a></body>
</html>
`;
}

function contextFor(controller, page, lang, project) {
  const rootApp = { index: 'web4bizApp', projects: 'projectsPageApp', 'case-study': 'caseStudyApp' }[page];
  const globals = {
    window: dataContext.window, document: { documentElement: { dataset: {theme: 'editorial'} }, addEventListener() {} },
    localStorage: { getItem() { return null; } },
    web4bizSeo: { ...seo, language: () => lang, route: () => ({ project: project?.id }) }
  };
  vm.runInNewContext(controller, globals);
  return vm.createContext(Object.assign({}, globals[rootApp](), { window: globals.window, lang, currentCase: project }));
}

const startTag = String.raw`<([a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>`;
// Static text and static hrefs stay readable when a crawler does not execute Alpine.
function fill(html, page, lang, scope) {
  function textBindings(source) {
    return source.replace(new RegExp(startTag + String.raw`([^<]*)<\/\1>`, 'gi'), (full, tag, attrs) => {
      const expression = attrs.match(/\sx-text="([^"]+)"/);
      if (!expression) return full;
      try {
        const value = vm.runInContext(decode(expression[1]), scope);
        if (typeof value !== 'string' && typeof value !== 'number') return full;
        return '<' + tag + attrs + '>' + esc(value) + '</' + tag + '>';
      } catch { return full; } // Loop-local bindings are rendered by Alpine.
    });
  }
  html = html.replace(/<article\b[^]*?<\/article>/g, block => {
    const match = block.match(/item\.id === '([\w-]+)'/);
    if (!match) return block;
    scope.project = projects.find(p => p.id === match[1]);
    const filled = textBindings(block).replace(/(x-html="projectPreview\(project.id, lang\)">)[\s\S]*?<\/a>/,
      (_, opening) => opening + dataContext.window.projectPreview(scope.project.id, lang) + '</a>');
    delete scope.project;
    return filled;
  });
  html = textBindings(html);
  return html.replace(/(\shref=")([^"]+)(")/g, (attr, a, raw, b) => {
    const url = decode(raw);
    if (!/^(?:\.\/|index(?:-(?:en|it))?\.html|projects(?:-(?:en|it))?\.html|case-study\.html|case-studies\/[\w-]+\/(?:pl|en|it)\.html|polityka-prywatnosci\.html|privacy-policy\.html|informativa-privacy\.html|demos\/[\w-]+\/(?:index|it)\.html)(?:[?#]|$)/.test(url)) return attr;
    return a + esc(seo.link(url, lang)) + b;
  });
}

function caseFallback(html, project, lang) {
  const sections = project.sections[lang].map((section, i) =>
    '<section id="case-section-' + (i + 1) + '"><h2>' + esc(section.heading) + '</h2><p>' + esc(section.body) + '</p></section>').join('\n');
  const base = dataContext.window.projectPreview(project.id, lang);
  if (project.id === 'more-dough' || project.demoLanguage) {
    html = html.replace(/(class="case-tool-link" x-show="[^"]+") x-cloak/,
      '$1 href="' + esc(seo.link(project.url, lang)) + '"' +
      (project.demoLanguage ? ' hreflang="' + esc(project.demoLanguage) + '"' : ''));
  }
  return html.replace(/(x-html="projectPreview\(projectId, lang\)">)<\/div>/, (_, tag) => tag + base + '</div>')
    .replace('<div class="case-prose">', '<div class="case-prose"><noscript>' + sections + '</noscript>')
    .replace('<a :href="web4bizSeo.link(currentCase.url, lang)"',
      '<a href="' + esc(seo.link(project.url, lang)) + '" :href="web4bizSeo.link(currentCase.url, lang)"')
    .replace(/<a (:href="[^"]+" class="btn-case-secondary tactile")/, (_, binding) =>
      '<a href="' + esc(seo.link('index.html?inquiry=' + project.id + '#contact-form', lang)) + '" ' + binding)
    .replace(/(<a )(:href="[^"]*nextProjectId[^"]*")/, (_, start, bind) => {
      const i = projects.indexOf(project);
      return start + 'href="' + fileName(projects[(i + 1) % projects.length].id, lang) + '" ' + bind;
    });
}

for (const page of ['index', 'projects', 'case-study']) {
  const source = page === 'case-study' ? 'tools/templates/case-study.html' : page + '.html';
  const template = read(source).replace(/src="projects-data\.js(?:\?v=[a-f0-9]+)?"/g,
    'src="projects-data.js?v=' + projectDataVersion + '"')
    .replace(/\b(src|href)="(project-previews\.(?:css|js)|portfolio-layout\.css|seo\.js|assets\/(?:index|projects|case-study)\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g,
      (_, attr, file) => attr + '="' + file + '?v=' + (sharedAssetVersions[file] ?? pageAssetVersions[file]) + '"');
  const controller = read('assets/' + page + '.js');
  if (page === 'case-study') {
    for (const project of projects) {
      fs.mkdirSync(path.join(root, 'case-studies', project.id), { recursive: true });
      for (const lang of locales) {
        const scope = contextFor(controller, page, lang, project);
        const html = fill(head(template, page, lang, project), page, lang, scope);
        const content = withSiteNavigation(caseFallback(html, project, lang), page, lang, { count: projects.length, project: project.id });
        write(fileName(project.id, lang), caseRelativePaths(content));
        if (lang !== 'it') legacyCaseRedirect(project, lang);
      }
    }
    write('case-study.html', historicalCaseEntry());
  } else {
    for (const lang of locales) {
      const scope = contextFor(controller, page, lang);
      const html = fill(head(template, page, lang), page, lang, scope);
      write(page + (lang === 'pl' ? '' : '-' + lang) + '.html', withSiteNavigation(html, page, lang, { count: projects.length }));
    }
  }
}

function localizeStatic(file) {
  const dict = italianStatic[file];
  return read(file).replace(/>([^<>]+)</g, (_, text) =>
    '>' + text.replace(text.trim(), word => dict[word] ?? word) + '<')
    .replace(/\b(?:aria-label|alt|placeholder)="[^"]*"/g, attr => dict[attr] ?? attr);
}

for (const lang of locales) {
  const file = seo.path('polityka-prywatnosci', lang);
  const html = lang === 'it' ? localizeStatic('privacy-policy.html') : read(file);
  write(file, withSiteNavigation(head(html, 'polityka-prywatnosci', lang), 'polityka-prywatnosci', lang, { count: projects.length }));
}

const homepageFooter = read('index.html').match(/<footer\b[\s\S]*?<\/footer>/)[0];
function aboutFooter(html, lang) {
  const footer = homepageFooter
    .replace('web4biz.pl · Artur Załuska', 'web4biz.pl')
    .replace(/\s+x-text="[^"]*"/g, '')
    .replace(/\s+:href="[^"]*"/g, '')
    .replace('href="polityka-prywatnosci.html"', 'href="' + seo.path('polityka-prywatnosci', lang) + '"')
    .replace('>Polityka prywatności<', { pl: '>Polityka prywatności<', en: '>Privacy policy<', it: '>Informativa sulla privacy<' }[lang])
    .replace('>↑ Na górę<', { pl: '>↑ Na górę<', en: '>↑ Back to top<', it: '>↑ Torna in alto<' }[lang]);
  return html.replace(/<!-- w4 about footer:start -->[\s\S]*?<!-- w4 about footer:end -->/,
    '<!-- w4 about footer:start -->\n  ' + footer + '\n  <!-- w4 about footer:end -->');
}

function aboutProjectLabels(html, lang) {
  return html.replace(/(<h3><a href="case-studies\/([\w-]+)\/(?:pl|en)\.html">[^<]+<\/a>)(?:<span class="about-project-type">[^<]+<\/span>)?(<\/h3>)/g,
    (_, heading, id, end) => {
      const label = projects.find(project => project.id === id)?.concept
        ? '<span class="about-project-type">' + { pl: 'Projekt koncepcyjny', en: 'Concept project', it: 'Progetto concettuale' }[lang] + '</span>'
        : '';
      return heading + label + end;
    });
}

const processController = read('assets/index.js');
function aboutProcessHeadings(html, lang) {
  const { callTitle, scopeTitle, buildTitle, launchTitle } = contextFor(processController, 'index', lang).t.process;
  const titles = [callTitle, scopeTitle, buildTitle, launchTitle];
  return html.replace(/<ol class="about-process"[^]*?<\/ol>/, list => {
    let index = 0;
    return list.replace(/<h3>[^<]*<\/h3>/g, heading =>
      index < titles.length ? '<h3>' + esc(titles[index++]) + '</h3>' : heading);
  });
}

for (const lang of locales) {
  const file = seo.path('about', lang);
  const html = lang === 'it' ? localizeStatic('about.html').replace(/(case-studies\/[\w-]+\/)en\.html/g, '$1it.html')
    .replace(/index-en\.html/g, 'index-it.html').replace(/projects-en\.html/g, 'projects-it.html') : read(file);
  write(file, withSiteNavigation(aboutFooter(head(aboutProcessHeadings(aboutProjectLabels(html, lang), lang), 'about', lang), lang), 'about', lang, { count: projects.length }));
}
const errorPage = read('404.html');
write('404.html', withSiteNavigation(errorPage, '404', 'pl', { count: projects.length }));
for (const [lang, text] of [
  ['en', ['Page not found', 'The address may have changed or contain a typo.', 'Navigation', 'Home', 'See projects', 'Contact', 'Privacy policy']],
  ['it', ['Pagina non trovata', 'L’indirizzo potrebbe essere cambiato o contenere un errore.', 'Navigazione', 'Pagina iniziale', 'Vedi i progetti', 'Contatti', 'Informativa sulla privacy']]
]) {
  const [title, detail, nav, home, projectsLabel, contact, privacy] = text;
  const prefix = process.env.WEB4BIZ_BASE_PATH || '/web4biz/';
  const html = withSiteNavigation(errorPage.replace('lang="pl"', 'lang="' + lang + '"'), '404', lang, { count: projects.length })
    .replaceAll('Nie znaleziono strony', title)
    .replace('Adres mógł się zmienić lub zawierać literówkę.', detail)
    .replace('aria-label="Nawigacja"', 'aria-label="' + nav + '"')
    .replace('href="' + prefix + '">Strona główna', 'href="' + prefix + seo.path('index', lang) + '">' + home)
    .replace('href="' + prefix + 'projects.html">Zobacz projekty', 'href="' + prefix + seo.path('projects', lang) + '">' + projectsLabel)
    .replace('href="' + prefix + '#contact">Kontakt', 'href="' + prefix + seo.path('index', lang) + '#contact">' + contact)
    .replace('href="' + prefix + 'polityka-prywatnosci.html">Polityka prywatności', 'href="' + prefix + seo.path('polityka-prywatnosci', lang) + '">' + privacy);
  write(seo.path('404', lang), html);
}

for (const demo of ['hauhaus', 'kubatura']) {
  const file = seo.path(demo, 'pl');
  const html = read(file);
  write(file, html
    .replace(/\s*<link rel="alternate" hreflang="it"[^>]*>/, '')
    .replace('<link rel="alternate" hreflang="x-default"', '<link rel="alternate" hreflang="it" href="' + seo.metadata(demo, 'it').url + '">\n  <link rel="alternate" hreflang="x-default"')
    .replace(/(src="\.\.\/\.\.\/seo\.js)(?:\?v=[a-f0-9]+)?"/, '$1?v=' + sharedAssetVersions['seo.js'] + '"')
    .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]+(")/g, '$1' + esc(caseImages.pl[demo].url) + '$2'));
}

const trainingDemo = 'demos/superagents/index.html';
write(trainingDemo, read(trainingDemo).replace(/(<meta property="og:image" content=")[^"]+(")/,
  '$1' + esc(caseImages.pl.superagents.url) + '$2'));

const groupDemo = 'demos/dalej-razem/index.html';
write(groupDemo, read(groupDemo).replace(/(<meta property="og:image" content=")[^"]+(")/,
  '$1' + esc(versionedShareImage('assets/dalej-razem-preview.webp')) + '$2'));

const furnitureDemo = 'demos/forma/index.html';
write(furnitureDemo, read(furnitureDemo).replace(/(<meta property="og:image" content=")[^"]+(")/,
  '$1' + esc(caseImages.pl.forma.url) + '$2'));

const gameFinder = 'demos/turlaj/index.html';
write(gameFinder, read(gameFinder).replace(/(<meta property="og:image" content=")[^"]+(")/,
  '$1' + esc(caseImages.pl.turlaj.url) + '$2'));

const darumaDemo = 'demos/daruma/index.html';
write(darumaDemo, read(darumaDemo).replace(/(<meta property="og:image" content=")[^"]+(")/,
  '$1' + esc(caseImages.pl.daruma.url) + '$2'));

const pizzaTitles = {
  'index.html': 'More Dough | Pizza alta al taglio',
  'menu/pepperoni-po-uszy/index.html': 'Pepperoni a volontà | More Dough',
  'menu/pomidor-mordo/index.html': 'Pomodoro, amico | More Dough',
  'menu/ziemniak-w-mundurku/index.html': 'Patate in buccia | More Dough'
};
function pizzaSource(html) {
  return html.replace(/<!-- w4 more-dough locales:start -->[\s\S]*?<!-- w4 more-dough locales:end -->\n?/g, '')
    .replace(/<a class="pizza-locale"[^>]*>IT<\/a>/, '');
}
for (const [page, title] of Object.entries(pizzaTitles)) {
  const file = 'demos/more-dough/' + page;
  const italian = file.replace(/index\.html$/, 'it.html');
  const base = new URL(seo.metadata('index', 'pl').url);
  const alternate = [
    '<link rel="alternate" hreflang="pl" href="' + new URL(file, base).href + '">',
    '<link rel="alternate" hreflang="it" href="' + new URL(italian, base).href + '">'
  ].join('\n');
  const content = pizzaSource(localizeStatic(file))
    .replace('lang="pl"', 'lang="it"')
    .replace('content="pl_PL"', 'content="it_IT"')
    .replace(/<title>[^<]+<\/title>/, '<title>' + title + '</title>')
    .replace(/(<meta property="og:title" content=")[^"]+"/, '$1' + title + '"')
    .replace(/(<meta (?:name|property)="(?:og:)?description" content=")[^"]+"/g,
      '$1Pizza alta al taglio More Dough. Scopri i tre gusti, componi la teglia e condividila con gli amici."')
    .replace(/(href="(?:[^"#?]*\/)?)(index\.html)(?=["#?])/g, '$1it.html')
    .replace('Włącz JavaScript, żeby złożyć własną blachę.', 'Attiva JavaScript per comporre la tua teglia.')
    .replace('</nav>', '<a class="pizza-locale" href="index.html" hreflang="pl" lang="pl">PL</a></nav>')
    .replace('</head>', '<link rel="canonical" href="' + new URL(italian, base).href + '">\n' + alternate + '\n</head>');
  write(italian, content);
  write(file, pizzaSource(read(file))
    .replace('</nav>', '<a class="pizza-locale" href="it.html" hreflang="it" lang="it">IT</a></nav>')
    .replace('</head>', '<!-- w4 more-dough locales:start -->' + alternate + '<!-- w4 more-dough locales:end -->\n</head>'));
}

const sitemap = [
  ...['index', 'projects', 'about', 'polityka-prywatnosci'].flatMap(page =>
    locales.map(lang => seo.metadata(page, lang).url)),
  ...projects.flatMap(project => locales.map(lang => seo.metadata('case-study', lang, project).url))
];
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sitemap.map(url => '  <url><loc>' + esc(url) + '</loc></url>').join('\n') + '\n</urlset>\n');
