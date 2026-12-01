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
const shareImagePath = 'assets/share-web4biz.png';
const shareImageBase = (process.env.WEB4BIZ_BASE_PATH || '/web4biz/') === '/web4biz/'
  ? 'https://artur6789.github.io/web4biz/'
  : seo.metadata('index', 'pl').url;
const shareImageVersion = createHash('sha256').update(fs.readFileSync(path.join(root, shareImagePath))).digest('hex').slice(0, 12);
const shareImage = new URL(shareImagePath + '?v=' + shareImageVersion, shareImageBase).href;
const dataContext = { window: {} };
const projectData = read('projects-data.js');
const projectDataVersion = createHash('sha256').update(projectData).digest('hex').slice(0, 12);
const sharedAssetVersions = Object.fromEntries(['project-previews.js', 'project-previews.css', 'portfolio-layout.css', 'seo.js']
  .map(file => [file, createHash('sha256').update(read(file)).digest('hex').slice(0, 12)]));
vm.runInNewContext(projectData, dataContext);
vm.runInNewContext(read('project-previews.js'), dataContext);
const projects = dataContext.window.WEB4BIZ_DATA.projects;
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const decode = value => value.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&gt;', '>').replaceAll('&lt;', '<');
const fileName = (id, lang) => seo.path('case-study', lang, id);

function legacyCaseRedirect(project, lang) {
  const file = 'case-' + project.id + '-' + lang + '.html';
  if (process.env.WEB4BIZ_BASE_PATH === '/') {
    fs.rmSync(path.join(root, file), { force: true });
    return;
  }
  const destination = fileName(project.id, lang);
  const label = lang === 'pl' ? 'Przejdź do opisu projektu' : 'Open the case study';
  write(file, `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="robots" content="noindex">
  <title>${label} | web4biz.pl</title>
  <link rel="canonical" href="${esc(seo.metadata('case-study', lang, project).url)}">
  <script>location.replace(${JSON.stringify(destination)} + location.search + location.hash);</script>
  <noscript><meta http-equiv="refresh" content="0;url=${destination}"></noscript>
</head>
<body><a href="${destination}">${label}</a></body>
</html>
`);
}

function caseRelativePaths(html) {
  return html.replace(/(\s(?:href|src)=")(?![a-z]+:|\/|#)([^"]+)"/gi, '$1../../$2"');
}

function head(html, page, lang, project) {
  const data = seo.metadata(page, lang, project);
  const tags = [
    ['property', 'og:site_name', 'web4biz.pl'], ['property', 'og:type', project ? 'article' : 'website'],
    ['name', 'description', data.description], ['property', 'og:title', data.title],
    ['property', 'og:description', data.description], ['property', 'og:url', data.url],
    ['property', 'og:locale', data.locale], ['property', 'og:image', shareImage],
    ['property', 'og:image:width', '1200'], ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', lang === 'pl' ? 'web4biz.pl – strony i narzędzia dla firm B2B' : 'web4biz.pl – websites and tools for B2B companies'],
    ['name', 'twitter:card', 'summary_large_image'], ['name', 'twitter:image', shareImage],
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

function layers(template, page) {
  // Share the original layout and page controller among the generated pages.
  const asset = 'assets/' + page;
  let controller;
  fs.mkdirSync(path.join(root, 'assets'), { recursive: true });
  template = template.replace(/<style>([\s\S]*?)<\/style>/, (_, css) => {
    write(asset + '.css', css.trim() + '\n');
    const version = page !== 'case-study' ? '?v=' + createHash('sha256').update(css).digest('hex').slice(0, 12) : '';
    return '<link rel="stylesheet" href="' + asset + '.css' + version + '">';
  });
  template = template.replace(/<script>([\s\S]*?)<\/script>/g, (tag, js) => {
    if (!/function (web4bizApp|projectsPageApp|caseStudyApp)\(\)/.test(js)) return tag;
    controller = js;
    write(asset + '.js', js.trim() + '\n');
    const version = '?v=' + createHash('sha256').update(js).digest('hex').slice(0, 12);
    return '<script src="' + asset + '.js' + version + '"></script>';
  });
  return { template, controller };
}

function contextFor(controller, page, lang, project) {
  const rootApp = { index: 'web4bizApp', projects: 'projectsPageApp', 'case-study': 'caseStudyApp' }[page];
  const globals = {
    window: dataContext.window, document: { documentElement: { dataset: {theme: 'editorial'} }, addEventListener() {} },
    localStorage: { getItem() { return null; } },
    web4bizSeo: { ...seo, language: () => lang, route: () => ({ project: project?.id }) }
  };
  vm.runInNewContext(controller, globals);
  return vm.createContext(Object.assign({}, globals[rootApp](), { lang, currentCase: project }));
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
    if (!/^(?:\.\/|index(?:-en)?\.html|projects(?:-en)?\.html|case-study\.html|case-studies\/[\w-]+\/(?:pl|en)\.html|polityka-prywatnosci\.html|privacy-policy\.html|demos\/[\w-]+\/index\.html)(?:[?#]|$)/.test(url)) return attr;
    return a + esc(seo.link(url, lang)) + b;
  });
}

function caseFallback(html, project, lang) {
  const sections = project.sections[lang].map((section, i) =>
    '<section id="case-section-' + (i + 1) + '"><h2>' + esc(section.heading) + '</h2><p>' + esc(section.body) + '</p></section>').join('\n');
  const base = dataContext.window.projectPreview(project.id, lang);
  if (project.id === 'more-dough') {
    html = html.replace('class="case-tool-link" x-show="projectId === \'more-dough\'" x-cloak',
      'class="case-tool-link" x-show="projectId === \'more-dough\'" href="' + esc(project.url) + '"');
  }
  return html.replace(/(x-html="projectPreview\(projectId, lang\)">)<\/div>/, (_, tag) => tag + base + '</div>')
    .replace('<div class="case-prose">', '<div class="case-prose"><noscript>' + sections + '</noscript>')
    .replace('<a :href="web4bizSeo.link(currentCase.url, lang)"',
      '<a href="' + esc(seo.link(project.url, lang)) + '" :href="web4bizSeo.link(currentCase.url, lang)"')
    .replace(/(<a )(:href="[^"]*nextProjectId[^"]*")/, (_, start, bind) => {
      const i = projects.indexOf(project);
      return start + 'href="' + fileName(projects[(i + 1) % projects.length].id, lang) + '" ' + bind;
    });
}

for (const page of ['index', 'projects', 'case-study']) {
  const original = read(page + '.html').replace(/src="projects-data\.js(?:\?v=[a-f0-9]+)?"/g,
    'src="projects-data.js?v=' + projectDataVersion + '"')
    .replace(/\b(src|href)="(project-previews\.(?:css|js)|portfolio-layout\.css|seo\.js)(?:\?v=[a-f0-9]+)?"/g,
      (_, attr, file) => attr + '="' + file + '?v=' + sharedAssetVersions[file] + '"');
  const { template, controller } = layers(original, page);
  if (page === 'case-study') {
    for (const project of projects) {
      fs.mkdirSync(path.join(root, 'case-studies', project.id), { recursive: true });
      for (const lang of ['pl', 'en']) {
        const scope = contextFor(controller, page, lang, project);
        const html = fill(head(template, page, lang, project), page, lang, scope);
        const content = withSiteNavigation(caseFallback(html, project, lang), page, lang, { count: projects.length });
        write(fileName(project.id, lang), caseRelativePaths(content));
        legacyCaseRedirect(project, lang);
      }
    }
    // The historical query route remains a functioning entry point.
    write(page + '.html', withSiteNavigation(head(original, page, 'pl', projects[0]), page, 'pl', { count: projects.length }));
  } else {
    for (const lang of ['pl', 'en']) {
      const html = lang === 'pl' ? original : template;
      const scope = contextFor(controller, page, lang);
      let result = fill(head(html, page, lang), page, lang, scope);
      write(page + (lang === 'en' ? '-en' : '') + '.html', withSiteNavigation(result, page, lang, { count: projects.length }));
    }
  }
}

for (const [lang, file] of [['pl', 'polityka-prywatnosci.html'], ['en', 'privacy-policy.html']]) {
  write(file, withSiteNavigation(head(read(file), 'polityka-prywatnosci', lang), 'polityka-prywatnosci', lang, { count: projects.length }));
}

const homepageFooter = read('index.html').match(/<footer\b[\s\S]*?<\/footer>/)[0];
function aboutFooter(html, lang) {
  const footer = homepageFooter
    .replace('web4biz.pl · Artur Załuska', 'web4biz.pl')
    .replace(/\s+x-text="[^"]*"/g, '')
    .replace(/\s+:href="[^"]*"/g, '')
    .replace('href="polityka-prywatnosci.html"', 'href="' + seo.path('polityka-prywatnosci', lang) + '"')
    .replace('>Polityka prywatności<', lang === 'pl' ? '>Polityka prywatności<' : '>Privacy policy<')
    .replace('>↑ Na górę<', lang === 'pl' ? '>↑ Na górę<' : '>↑ Back to top<');
  return html.replace(/<!-- w4 about footer:start -->[\s\S]*?<!-- w4 about footer:end -->/,
    '<!-- w4 about footer:start -->\n  ' + footer + '\n  <!-- w4 about footer:end -->');
}

function aboutProjectLabels(html, lang) {
  return html.replace(/(<h3><a href="case-studies\/([\w-]+)\/(?:pl|en)\.html">[^<]+<\/a>)(?:<span class="about-project-type">[^<]+<\/span>)?(<\/h3>)/g,
    (_, heading, id, end) => {
      const label = projects.find(project => project.id === id)?.concept
        ? '<span class="about-project-type">' + (lang === 'pl' ? 'Projekt koncepcyjny' : 'Concept project') + '</span>'
        : '';
      return heading + label + end;
    });
}

for (const lang of ['pl', 'en']) {
  const file = seo.path('about', lang);
  write(file, withSiteNavigation(aboutFooter(head(aboutProjectLabels(read(file), lang), 'about', lang), lang), 'about', lang, { count: projects.length }));
}
write('404.html', withSiteNavigation(read('404.html'), '404', 'pl', { count: projects.length }));

for (const demo of ['bdc-academy', 'hauhaus', 'kubatura', 'pmclassics']) {
  const file = seo.path(demo, 'pl');
  write(file, read(file)
    .replace(/(src="\.\.\/\.\.\/seo\.js)(?:\?v=[a-f0-9]+)?"/, '$1?v=' + sharedAssetVersions['seo.js'] + '"')
    .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]+(")/g, '$1' + esc(shareImage) + '$2'));
}

const sitemap = [
  ...['index', 'projects', 'about', 'polityka-prywatnosci'].flatMap(page =>
    ['pl', 'en'].map(lang => seo.metadata(page, lang).url)),
  ...projects.flatMap(project => ['pl', 'en'].map(lang => seo.metadata('case-study', lang, project).url))
];
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sitemap.map(url => '  <url><loc>' + esc(url) + '</loc></url>').join('\n') + '\n</urlset>\n');
