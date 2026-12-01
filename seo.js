/* Shared by the portfolio, local project demos and the static page generator. */
const web4bizSeo = (() => {
  const base = 'https://www.web4biz.pl/';
  const brand = 'web4biz.pl';
  const pages = {
    index: {
      pl: ['Strony internetowe, narzędzia i aplikacje dla firm', 'Projektuję strony B2B, narzędzia online i aplikacje webowe. Zobacz realizacje, poznaj sposób współpracy i sprawdź, jaki zakres pasuje do Twojej firmy.'],
      en: ['Websites, tools and web apps for businesses', 'Explore B2B websites, online tools and web apps by web4biz. See selected work, compare project options and discuss what your business needs.'],
      it: ["Siti web, strumenti e applicazioni web per le aziende", "Scopri i siti B2B, gli strumenti online e le applicazioni web realizzati da web4biz. Esplora i progetti, confronta i pacchetti e raccontami cosa serve alla tua azienda."]
    },
    projects: {
      pl: ['Portfolio stron internetowych i aplikacji webowych', 'Zobacz realizacje i projekty koncepcyjne, od planera tras po interaktywne menu pizzerii.'],
      en: ['Website and web app portfolio', 'Explore client work and concept projects, from a freight route calculator to an interactive pizza menu.'],
      it: ["Portfolio di siti web e applicazioni", "Esplora progetti reali e concept, da un pianificatore di tratte a un menù per pizza con teglia interattiva."]
    },
    about: {
      pl: ['O firmie', 'Poznaj ofertę web4biz i sposób pracy nad stronami B2B, narzędziami online i aplikacjami.'],
      en: ['About web4biz', 'Learn how web4biz builds B2B websites, online tools and web apps.'],
      it: ["Chi sono", "Scopri come web4biz progetta siti B2B, strumenti online e applicazioni web."]
    },
    'polityka-prywatnosci': {
      pl: ['Polityka prywatności', 'Sprawdź, jak web4biz.pl przetwarza dane z formularza kontaktowego i korespondencji e-mail.'],
      en: ['Privacy policy', 'Learn how web4biz.pl processes data from the contact form and email correspondence.'],
      it: ["Informativa sulla privacy", "Scopri come web4biz.pl tratta i dati del modulo di contatto e della corrispondenza e-mail."]
    },
    'bdc-academy': {
      pl: ['BDC Academy - szkolenia dla salonów dealerskich', 'Porównaj programy BDC dla sprzedaży, serwisu i kierowników. Wybierz szkolenia dla swojego zespołu dealerskiego i przygotuj zapytanie.'],
      en: ['BDC Academy - automotive dealership training', 'Compare training for dealership sales, service and BDC leaders. Choose the programmes your team needs and prepare a training enquiry.'],
      it: ["BDC Academy – Formazione per concessionarie auto", "Confronta i corsi per i team vendite, assistenza e responsabili BDC. Scegli i moduli per la tua concessionaria e prepara una richiesta."]
    },
    hauhaus: {
      pl: ['HAUHAUS - psie przedszkole w Warszawie', 'Poznaj plan dnia, ogród i opiekę w warszawskim psim przedszkolu HAUHAUS. Sprawdź warunki pobytu i przygotuj wizytę adaptacyjną.'],
      en: ['HAUHAUS - dog daycare in Warsaw', 'Explore the daily routine, garden and care at HAUHAUS dog daycare in Warsaw. Review the options and plan an introductory visit for your dog.'],
      it: ["HAUHAUS – Centro diurno per cani a Varsavia", "Scopri una giornata tipo, il giardino e l’assistenza di HAUHAUS, centro diurno per cani a Varsavia. Esplora i piani e organizza una prima visita."]
    },
    kubatura: {
      pl: ['KUBATURA - przeprowadzki biur i kalkulator ładunku', 'Zaplanuj relokację biura lub archiwum. Dodaj wyposażenie, sprawdź objętość i masę ładunku oraz przygotuj zapytanie o wizję lokalną.'],
      en: ['KUBATURA - office moves and load calculator', 'Plan an office or archive move. Add items, estimate load volume and weight, and prepare a request for an on-site survey.'],
      it: ["KUBATURA – Traslochi per uffici e calcolo del carico", "Organizza il trasloco di un ufficio o archivio. Aggiungi le attrezzature, stima volume e peso del carico e prepara una richiesta di sopralluogo."]
    },
    pmclassics: {
      pl: ['PM Classics - renowacja i import klasyków', 'Przeglądaj klasyczne samochody i motocykle PM Classics, porównaj ceny w dostępnych walutach i przygotuj zapytanie o import lub renowację.'],
      en: ['PM Classics - classic vehicle restoration and import', 'Browse classic cars and motorcycles, compare prices in your currency and prepare a restoration or import brief for PM Classics.'],
      it: ["PM Classics – Restauro e importazione di veicoli d’epoca", "Sfoglia le auto e le moto d’epoca, confronta i prezzi nella tua valuta e prepara una richiesta di restauro o importazione."],
      no: ['PM Classics - restaurering og import av klassikere', 'Se klassiske biler og motorsykler, sjekk priser i ønsket valuta og send en forespørsel om restaurering eller import til PM Classics.']
    }
  };
  const languages = page => page === 'pmclassics' ? ['pl', 'en', 'it', 'no'] : ['pl', 'en', 'it'];
  const caseFile = (project, lang) => 'case-studies/' + project + '/' + lang + '.html';
  const casePattern = /^case-([a-z0-9-]+)-(pl|en)\.html$/;
  const nestedCasePattern = /(?:^|\/)case-studies\/([a-z0-9-]+)\/(pl|en|it)\.html$/;
  function siteHref(href) {
    if (typeof location === 'undefined' || /^(?:[a-z]+:|\/|#)/i.test(href)) return href;
    return nestedCasePattern.test(location.pathname) ? '../../' + href : href;
  }
  const demoPages = new Set(['bdc-academy', 'hauhaus', 'kubatura', 'pmclassics']);
  function demoPage(pathname) {
    const slug = pathname.match(/(?:^|\/)demos\/([\w-]+)\/(?:index\.html)?$/)?.[1];
    return demoPages.has(slug) ? slug : null;
  }
  const basename = () => location.pathname.split('/').pop() || 'index.html';

  function route() {
    const file = basename();
    const match = location.pathname.match(nestedCasePattern) || file.match(casePattern);
    const aboutLang = { 'o-firmie.html': 'pl', 'about.html': 'en', 'chi-sono.html': 'it' }[file];
    if (aboutLang) {
      return { page: 'about', lang: aboutLang, project: null };
    }
    const page = file === 'case-study.html' || match ? 'case-study'
      : demoPage(location.pathname) || file.replace(/(-(en|it))?\.html$/, '');
    return {
      page,
      project: new URLSearchParams(location.search).get('project') || (match && match[1]),
      lang: match ? match[2] : file.match(/-(en|it)\.html$/)?.[1] || null
    };
  }
  function language() {
    const current = route();
    const supported = languages(current.page);
    const requested = new URLSearchParams(location.search).get('lang');
    if (supported.includes(requested)) return requested;
    if (current.lang) return current.lang;
    if (current.page === 'index' || current.page === 'projects') return 'pl';
    try {
      const saved = localStorage.getItem(current.page === 'pmclassics' ? 'pmc_lang' : 'lang');
      return supported.includes(saved) ? saved : 'pl';
    } catch { return 'pl'; }
  }
  function path(page, lang, project) {
    if (page === 'case-study') return caseFile(project, lang);
    if (page === '404') return lang === 'pl' ? '404.html' : '404-' + lang + '.html';
    if (page === 'polityka-prywatnosci') return { pl: 'polityka-prywatnosci.html', en: 'privacy-policy.html', it: 'informativa-privacy.html' }[lang];
    if (page === 'index') {
      if (lang !== 'pl') return 'index-' + lang + '.html';
      return typeof location !== 'undefined' && location.protocol === 'file:' ? 'index.html' : './';
    }
    if (page === 'projects') return lang === 'pl' ? 'projects.html' : 'projects-' + lang + '.html';
    if (page === 'about') return { pl: 'o-firmie.html', en: 'about.html', it: 'chi-sono.html' }[lang];
    const file = demoPages.has(page) ? 'demos/' + page + '/index.html' : page + '.html';
    return file + (lang === 'pl' ? '' : '?lang=' + lang);
  }
  function canonical(page, lang, project) {
    return new URL(page === 'index' && lang === 'pl' ? './' : path(page, lang, project), base).href;
  }
  function link(href, lang) {
    if (!href || href.startsWith('#') || /^(?:[a-z]+:|\/\/)/i.test(href)) return href;
    const url = new URL(href, base);
    const rootPath = new URL(base).pathname;
    if (!url.pathname.startsWith(rootPath)) return href;
    const relativePath = url.pathname.slice(rootPath.length);
    if (/^demos\/more-dough\/(index|it)\.html$/.test(relativePath)) {
      return siteHref('demos/more-dough/' + (lang === 'it' ? 'it.html' : 'index.html') + url.search + url.hash);
    }
    const demo = demoPage(relativePath);
    const match = relativePath.match(nestedCasePattern) || relativePath.match(casePattern);
    if (!demo && !match && relativePath.includes('/')) return siteHref(href);
    const file = relativePath || 'index.html';
    const page = match || file === 'case-study.html' ? 'case-study'
      : ['o-firmie.html', 'chi-sono.html'].includes(file) ? 'about'
      : ['privacy-policy.html', 'informativa-privacy.html'].includes(file) ? 'polityka-prywatnosci' : demo || file.replace(/(-(en|it))?\.html$/, '');
    if (page !== 'case-study' && !pages[page]) return href;
    const id = url.searchParams.get('project') || (match && match[1]);
    if (page === 'case-study' && !id) return href;
    url.searchParams.delete('project');
    url.searchParams.delete('lang');
    const destination = path(page, lang, id);
    const result = new URL(destination, base);
    for (const [key, value] of url.searchParams) result.searchParams.append(key, value);
    return siteHref(destination.split('?')[0] + result.search + url.hash);
  }
  function metadata(page, lang, project) {
    const entry = project
      ? [project.shortName[lang] + ' - ' + (project.seoTopic?.[lang] || (lang === 'it' ? "caso di studio" : lang === 'pl' ? 'opis realizacji' : 'case study')), project.subtitle[lang]]
      : pages[page][lang];
    return {
      title: entry[0] + ' | ' + brand,
      description: (project?.concept ? (lang === 'it' ? 'Progetto concettuale. ' : lang === 'pl' ? 'Projekt koncepcyjny. ' : 'Concept project. ') : '') + entry[1],
      url: canonical(page, lang, project?.id), locale: { pl: 'pl_PL', en: 'en_GB', it: 'it_IT', no: 'nb_NO' }[lang],
      alternates: Object.fromEntries(languages(page).map(code => [code, canonical(page, code, project?.id)]))
    };
  }
  function caseSchema(project, lang) {
    const seo = metadata('case-study', lang, project);
    return {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Article', headline: project.title[lang], description: seo.description, inLanguage: lang,
          mainEntityOfPage: seo.url, author: { '@type': 'Person', name: 'Artur Załuska' },
          publisher: { '@type': 'Organization', name: brand, url: base } },
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: brand, item: canonical('index', lang) },
          { '@type': 'ListItem', position: 2, name: lang === 'it' ? "Progetti" : lang === 'pl' ? 'Projekty' : 'Projects', item: canonical('projects', lang) },
          { '@type': 'ListItem', position: 3, name: project.shortName[lang], item: seo.url }
        ] }
      ]
    };
  }
  function apply(page, lang, project) {
    const data = metadata(page, lang, project);
    document.documentElement.lang = lang;
    document.title = data.title;
    const content = (selector, value) => document.querySelector(selector)?.setAttribute('content', value);
    content('meta[name="description"]', data.description);
    content('meta[property="og:title"]', data.title);
    content('meta[name="twitter:title"]', data.title);
    content('meta[property="og:description"]', data.description);
    content('meta[name="twitter:description"]', data.description);
    content('meta[property="og:url"]', data.url);
    content('meta[property="og:locale"]', data.locale);
    document.querySelector('link[rel="canonical"]').href = data.url;
    Object.entries({ ...data.alternates, 'x-default': data.alternates.pl }).forEach(([code, url]) => {
      document.querySelector('link[hreflang="' + code + '"]').href = url;
    });
    if (project) document.querySelector('script[type="application/ld+json"]').textContent = JSON.stringify(caseSchema(project, lang));
  }
  function updateUrl(page, lang, project, push = false) {
    const previous = new URL(location.href);
    const destination = path(page, lang, project);
    const url = new URL(demoPages.has(page) ? destination.split('/').pop() : siteHref(destination), location.href);
    previous.searchParams.delete('project');
    previous.searchParams.delete('lang');
    previous.searchParams.forEach((value, key) => url.searchParams.append(key, value));
    if (!push) url.hash = previous.hash;
    if (url.href === location.href) return;
    try {
      if (push) history.pushState({ project }, '', url);
      else history.replaceState(history.state, '', url);
    } catch {
      /* Local file previews can forbid history writes across filenames. */
      if (location.protocol === 'file:') {
        if (push) location.assign(url.href);
        else location.replace(url.href);
      }
    }
  }
  return { route, language, path, link, siteHref, metadata, caseSchema, apply, updateUrl };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = web4bizSeo;
if (typeof window !== 'undefined') window.web4bizSeo = web4bizSeo;
