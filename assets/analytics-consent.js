(() => {
  const scriptUrl = document.currentScript.src;
  const containerId = 'GTM-56S9Q3HK';
  const analyticsId = 'G-PPEEPWZS3P';
  const storageKey = 'web4biz.analytics-consent.v1';
  const choiceAge = 180 * 24 * 60 * 60 * 1000;
  const settings = {
    pl: {
      title: 'Analityka strony',
      message: 'Za Twoją zgodą używam Google Analytics, żeby sprawdzić, które strony i projekty są najczęściej odwiedzane.',
      decline: 'Odrzuć', accept: 'Zezwól na analitykę', settings: 'Ustawienia prywatności',
      policy: 'Polityka prywatności', policyPath: 'polityka-prywatnosci.html'
    },
    en: {
      title: 'Website analytics',
      message: 'With your permission, I use Google Analytics to see which pages and projects people visit most.',
      decline: 'Decline', accept: 'Allow analytics', settings: 'Privacy settings',
      policy: 'Privacy policy', policyPath: 'privacy-policy.html'
    },
    it: {
      title: 'Statistiche del sito',
      message: 'Con il tuo consenso, uso Google Analytics per capire quali pagine e progetti vengono visitati di più.',
      decline: 'Rifiuta', accept: 'Consenti le statistiche', settings: 'Impostazioni sulla privacy',
      policy: 'Informativa sulla privacy', policyPath: 'informativa-privacy.html'
    }
  };

  function readChoice() {
    try {
      const entry = JSON.parse(localStorage.getItem(storageKey));
      if (entry?.expires > Date.now() && ['granted', 'denied'].includes(entry.value)) {
        return entry.value;
      }
    } catch { /* Treat unavailable storage as a fresh visit. */ }
    return '';
  }

  let choice = readChoice();
  let tagLoaded = false;

  function startAnalytics() {
    if (tagLoaded) return;
    tagLoaded = true;
    window['ga-disable-' + analyticsId] = false;
    window.dataLayer ||= [];
    const gtag = window.gtag ||= function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('set', {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      allow_enhanced_conversions: false
    });
    gtag('consent', 'update', { analytics_storage: 'granted' });
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtm.js?id=' + containerId;
    document.head.append(tag);
  }

  function clearAnalyticsCookies() {
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.trim().split('=')[0];
      if (!/^_ga(?:_[\w]+)?$/.test(name)) continue;
      const expired = name + '=; Max-Age=0; Path=/';
      document.cookie = expired;
      const host = location.hostname.split('.');
      for (let i = 0; i < host.length - 1; i++) {
        document.cookie = expired + '; Domain=' + host.slice(i).join('.');
      }
    }
  }

  const banner = document.createElement('section');
  banner.className = 'w4-analytics-consent';
  banner.hidden = true;
  banner.setAttribute('aria-labelledby', 'w4-analytics-title');
  banner.innerHTML = '<div><h2 id="w4-analytics-title"></h2><p></p><a></a></div>' +
    '<div class="w4-analytics-actions"><button type="button"></button><button type="button"></button></div>';
  const title = banner.querySelector('h2');
  const message = banner.querySelector('p');
  const policy = banner.querySelector('a');
  const [decline, accept] = banner.querySelectorAll('button');

  const footerSettings = document.createElement('button');
  footerSettings.type = 'button';
  footerSettings.className = 'w4-analytics-settings';
  banner.id = 'w4-analytics-consent';
  footerSettings.setAttribute('aria-controls', banner.id);
  document.body.append(banner);

  const footer = document.querySelector('footer');
  const contact = document.querySelector('#contact');
  if (contact && footer) {
    // At the contact form, place the prompt in the page so it cannot cover fields.
    footer.before(banner);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        banner.classList.toggle('at-contact', entry.isIntersecting);
      }, { rootMargin: '0px 0px 100px' });
      observer.observe(contact);
    } else {
      banner.classList.add('at-contact');
    }
  }
  if (footer) {
    const topLink = footer.querySelector('a[href="#top"]');
    if (topLink) topLink.before(footerSettings);
    else footer.append(footerSettings);
  }
  let settingsOpener;

  function renderLanguage() {
    const words = settings[document.documentElement.lang] || settings.pl;
    title.textContent = words.title;
    message.textContent = words.message;
    decline.textContent = words.decline;
    accept.textContent = words.accept;
    policy.textContent = words.policy;
    policy.href = new URL('../' + words.policyPath, scriptUrl).href;
    footerSettings.textContent = words.settings;
  }

  function toggle(open) {
    banner.hidden = !open;
    footerSettings.setAttribute('aria-expanded', String(open));
  }

  function choose(value) {
    choice = value;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ value, expires: Date.now() + choiceAge }));
    } catch { /* Keep this choice for the current page. */ }
    toggle(false);
    settingsOpener?.focus({ preventScroll: true });
    settingsOpener = null;
    if (value === 'granted') startAnalytics();
    else {
      window['ga-disable-' + analyticsId] = true;
      clearAnalyticsCookies();
      if (tagLoaded) location.reload();
    }
  }

  footerSettings.addEventListener('click', () => {
    settingsOpener = footerSettings;
    toggle(true);
    decline.focus();
    if (getComputedStyle(banner).position !== 'fixed') banner.scrollIntoView({block: 'center'});
  });
  decline.addEventListener('click', () => choose('denied'));
  accept.addEventListener('click', () => choose('granted'));
  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    const updated = readChoice();
    if (updated === choice) return;
    if (tagLoaded && updated !== 'granted') {
      window['ga-disable-' + analyticsId] = true;
      clearAnalyticsCookies();
      location.reload();
    } else {
      choice = updated;
      toggle(!choice);
      if (choice === 'granted') startAnalytics();
    }
  });
  new MutationObserver(renderLanguage).observe(document.documentElement, {
    attributes: true, attributeFilter: ['lang']
  });
  renderLanguage();
  toggle(!choice);
  if (choice === 'granted') startAnalytics();
})();
