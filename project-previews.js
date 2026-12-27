/* One set of editable illustrations for the home, archive and case study pages.
   Only the trusted strings defined here are interpolated into the markup. */
(() => {
  const assetRoot = typeof document === 'undefined' ? '' : new URL('./', document.currentScript.src).href;
  const row = (left, right) => `<div class="pv-top"><span>${left}</span><span>${right}</span></div>`;
  const pairs = (items) => items.map(([label, value]) =>
    `<div><b>${label}</b><small>${value}</small></div>`
  ).join('');

  function route(t) {
    const lang = t('pl', 'en', 'it');
    return `<img class="pv-route-screen" src="${assetRoot}assets/adremt2-routes-${lang}.webp" alt="" width="1800" height="972" loading="lazy" decoding="async">
      <div class="pv-route-compact">
        <div class="pv-route-bar">
          <span>${t('Zapytaj o transport', 'Request transport', 'Richiedi un trasporto')}</span>
        </div>
        <div class="pv-route-detail">
          <strong>${t('Wybierz kierunek', 'Choose a destination', 'Scegli la destinazione')}</strong>
          <div class="pv-route-map">
            <span>${t('Warszawa', 'Warsaw', 'Varsavia')}</span>
          </div>
        </div>
      </div>`;
  }

  function kubatura(t) {
    return `${row('<b>B2B</b> KUBATURA.', t('24 m³ / 3,5 t', '24 m³ / 3.5 t', "24 m³ / 3.5 t"))}
      <strong class="pv-truck-title"><em>${t('Przeprowadzka biura w weekend.', 'Move your office over the weekend.', "Sposta il tuo ufficio nel fine settimana.")}</em><br>${t('W poniedziałek wracacie do pracy.', 'Back at your desks on Monday.', "Di nuovo alla scrivania lunedi'.")}</strong>
      <div class="pv-truck-panel"><svg viewBox="0 0 460 114" aria-hidden="true">
                <line x1="6" y1="101" x2="454" y2="101" stroke="#cbd5e1" stroke-width="2"/>
                <path d="M10 99 L42 84 H54 V90 L16 101 Z" fill="#ea580c"/>
                <rect x="22" y="69" width="17" height="14" rx="2" fill="#ea580c"/>
                <line x1="25" y1="73" x2="36" y2="73" stroke="#ffffff" stroke-width="1.5"/>
                <rect x="54" y="8" width="272" height="82" rx="3" fill="#f8f9fb" stroke="#181a1f" stroke-width="2"/>
                <g stroke="#e2e8f0" stroke-width="1">
                  <line x1="108" y1="8" x2="108" y2="90"/>
                  <line x1="162" y1="8" x2="162" y2="90"/>
                  <line x1="216" y1="8" x2="216" y2="90"/>
                  <line x1="270" y1="8" x2="270" y2="90"/>
                  <line x1="54" y1="35" x2="326" y2="35"/>
                  <line x1="54" y1="63" x2="326" y2="63"/>
                </g>
                <rect x="275" y="66" width="46" height="21" rx="2" fill="#181a1f"/>
                <rect x="221" y="66" width="46" height="21" rx="2" fill="#ea580c"/>
                <rect x="167" y="66" width="46" height="21" rx="2" fill="#181a1f"/>
                <rect x="113" y="66" width="46" height="21" rx="2" fill="#181a1f"/>
                <rect x="59" y="66" width="46" height="21" rx="2" fill="#ea580c"/>
                <rect x="275" y="39" width="46" height="21" rx="2" fill="#ea580c"/>
                <rect x="221" y="39" width="46" height="21" rx="2" fill="#181a1f"/>
                <rect x="167" y="39" width="46" height="21" rx="2" fill="#ea580c"/>
                <rect x="113" y="39" width="46" height="21" rx="2" fill="#181a1f"/>
                <rect x="275" y="12" width="46" height="20" rx="2" fill="#181a1f"/>
                <rect x="221" y="12" width="46" height="20" rx="2" fill="#181a1f"/>
                <path d="M330 90 H426 V58 L400 28 H330 Z" fill="#181a1f"/>
                <path d="M344 36 H392 L412 56 H344 Z" fill="#334155"/>
                <rect x="330" y="66" width="96" height="6" fill="#ea580c"/>
                <circle cx="108" cy="95" r="12" fill="#181a1f" stroke="#ffffff" stroke-width="2.5"/>
                <circle cx="108" cy="95" r="4.5" fill="#94a3b8"/>
                <circle cx="384" cy="95" r="12" fill="#181a1f" stroke="#ffffff" stroke-width="2.5"/>
                <circle cx="384" cy="95" r="4.5" fill="#94a3b8"/>
              </svg>
        ${row(t('Ładunek', 'Load', "Carico") + ' · ' + t('18,5 m³ (77%)', '18.5 m³ (77%)', "18.5 m³ (77%)"), t('Masa · 2 085 kg', 'Weight · 2,085 kg', "Peso · 2,085 kg"))}
      </div>`;
  }

  function gemba(t) {
    const situations = [
      t('Przestoje na każdej zmianie', 'Stops on every shift', "Fermi a ogni turno"),
      t('Zamówienia czekają tygodniami', 'Orders take weeks to ship', "Ordini in attesa per settimane"),
      t('Ten sam defekt wraca', 'The same defect keeps returning', "Lo stesso difetto continua a tornare")
    ];
    return `<div class="pv-gemba-story">
      <small><i></i>${t('Myślenie Lean', 'Lean thinking', "Pensiero Lean")} · TPS · Six Sigma</small>
      <div><strong>${t('Opisz problem.', 'Describe the problem.', "Descrivi il problema.")}<em>${t('Znajdź metodę.', 'Get the method.', "Trova il metodo.")}</em></strong>
        <p>${t('Opisz, co nie działa w pracy. GEMBA dobierze metodę i przeprowadzi Cię przez kolejne kroki.', 'Describe what goes wrong at work. GEMBA suggests a method and walks you through the next steps.', "Descrivi cosa va storto al lavoro. GEMBA ti suggerisce un metodo e ti guida attraverso i passaggi successivi.")}</p></div>
      <div class="pv-gemba-stats">${pairs([['47',t('Metod','Methods', "Metodi")],['70+',t('Pojęć','Terms', "Termini")],['5',t('Etapów','Steps', "Passi")]])}</div>
    </div>
    <div class="pv-gemba-form">
      ${row(t('Opisz problem', 'Describe the problem', "Descrivi il problema"), t('Lokalnie', 'Local', 'In locale'))}
      <div class="pv-gemba-input"><span>${t('Co nie działa w pracy?', 'What is going wrong at work?', "Cosa sta succedendo al lavoro?")}</span><span>${t('Gdzie to się dzieje? (opcjonalnie)', 'Where does it happen? (optional)', "Dove succede? (opzionale)")}</span></div>
      <div class="pv-gemba-options"><small>${t('Wybierz przykład', 'Try one', "Prova un esempio")}</small><div>${situations.map(s => `<span>${s}</span>`).join('')}</div></div>
      <div class="pv-gemba-submit"><span>${t('Pisz własnymi słowami.', 'Use your own words.', "Usa le tue parole.")}</span><b>${t('Dobierz metodę', 'Find my method', "Trova il mio metodo")}</b></div>
    </div>`;
  }

  function piec() {
    return `<img class="pv-piec-image" src="${assetRoot}assets/piec-homepage.webp" srcset="${assetRoot}assets/piec-homepage-768.webp 768w, ${assetRoot}assets/piec-homepage.webp 1440w" sizes="(max-width: 960px) 92vw, 56vw" alt="" width="1440" height="814" loading="lazy" decoding="async">`;
  }

  function accounting(t) {
    return `<div class="ck-bar">
      <img src="${assetRoot}assets/ckadrem-logo.png" srcset="${assetRoot}assets/ckadrem-logo-344.webp 344w, ${assetRoot}assets/ckadrem-logo.png 664w" sizes="(max-width: 960px) 24vw, 14vw" alt="" width="664" height="298" loading="lazy">
      <span>${t('O firmie','About','Chi siamo')}</span><span>${t('Usługi','Services','Servizi')}</span><span>${t('Cennik','Pricing','Tariffe')}</span>
      <b>${t('Umów konsultację','Book a consultation','Prenota una consulenza')}</b>
    </div>
    <div class="ck-main">
      <div class="ck-title">
        <span>${t('Od 2004 r.', 'Since 2004', 'Dal 2004')}</span>
        <strong>${t('Księgowość,<br>która pozwala Ci<br><em>spać spokojnie.</em>', 'Accounting that<br>lets you <em>sleep<br>peacefully.</em>', 'Contabilità per<br><em>dormire sonni<br>tranquilli.</em>')}</strong>
      </div>
      <div class="ck-film"><img src="${assetRoot}assets/ckadrem-film.webp" srcset="${assetRoot}assets/ckadrem-film-480.webp 480w, ${assetRoot}assets/ckadrem-film.webp 1280w" sizes="(max-width: 960px) 42vw, 26vw" alt="" width="1280" height="720" loading="lazy"></div>
    </div>`;
  }

  function superagents(t) {
    return `<div class="pv-superagents-copy">
      <small>Superagents</small>
      <strong>${t('Trudne rozmowy.', 'Tough calls.', 'Chiamate difficili.')}<br>${t('Mocny zespół.', 'Strong teams.', 'Squadre forti.')}</strong>
      <p>${t('Szkolenia dla call center', 'Call centre training', 'Formazione per call center')}</p>
    </div>
    <img class="pv-superagents-art" src="${assetRoot}assets/superagents-preview.webp" srcset="${assetRoot}assets/superagents-preview-640.webp 640w, ${assetRoot}assets/superagents-preview.webp 1200w" sizes="(max-width: 960px) 74vw, 48vw" alt="" width="1200" height="630" loading="lazy">`;
  }

  function daycare(t) {
    return `<div class="pv-hau-copy">
      <div class="pv-hau-brand">
        <svg viewBox="0 0 42 39" fill="currentColor" aria-hidden="true">
          <ellipse cx="6" cy="17" rx="4.3" ry="6.3" transform="rotate(-25 6 17)"/>
          <ellipse cx="15.3" cy="8" rx="4.5" ry="6.8" transform="rotate(-12 15.3 8)"/>
          <ellipse cx="26.7" cy="8" rx="4.5" ry="6.8" transform="rotate(12 26.7 8)"/>
          <ellipse cx="36" cy="17" rx="4.3" ry="6.3" transform="rotate(25 36 17)"/>
          <path d="M21 17c5.4 0 7 4.7 10.4 8.3 6.4 6.5 2.3 13-4 11.6-2.7-.6-4.1-1.6-6.4-1.6s-3.7 1-6.4 1.6c-6.3 1.4-10.4-5.1-4-11.6C14 21.7 15.6 17 21 17Z"/>
        </svg>HAUHAUS
      </div>
      <div class="pv-hau-title">
        <span>${t('Spokojna głowa.', 'Peace of mind.', 'Più serenità.')}</span>
        <span>${t('Szczęśliwy pies.', 'A happier dog.', 'Un cane più felice.')}</span>
      </div>
      <div class="pv-hau-place">${t('Warszawa', 'Warsaw', 'Varsavia')} · Wilanów</div>
    </div>
    <div class="pv-hau-photo">
      <img src="${assetRoot}assets/hauhaus-vet.webp" srcset="${assetRoot}assets/hauhaus-vet-800.webp 800w, ${assetRoot}assets/hauhaus-vet.webp 1600w" sizes="(max-width: 960px) 54vw, 43vw" width="1600" height="1195" alt="" loading="lazy" decoding="async">
    </div>`;
  }

  function moreDough(t) {
    const asset = assetRoot + 'demos/more-dough/assets/img/blacha/';
    const pieces = ['pomidor', 'pepperoni', 'ziemniak', 'pomidor'];
    const options = [t('Pomidor, mordo', 'Tomato & basil', "Pomodoro e basilico"), 'Pepperoni', t('Ziemniak w mundurku', 'Potato & rosemary', "Patate e rosmarino")];
    return `<div class="pv-dough-copy">
        <small>More Dough</small>
        <strong>${t('Mordo, złóż blachę.', 'Build your pizza tray.', "Componi la tua teglia.")}</strong>
        <div class="pv-dough-options">${options.map((name, index) =>
          `<div><span>${name}</span><b>${[14, 18, 16][index]} zł</b></div>`).join('')}</div>
      </div>
      <div class="pv-dough-tray">
        <img src="${asset}okienko-720.webp" srcset="${asset}okienko-360.webp 360w, ${asset}okienko-720.webp 720w" sizes="(max-width: 960px) 44vw, 28vw" alt="" width="720" height="720" loading="lazy">
        ${pieces.map((name) => `<img class="pv-dough-piece" src="${asset}${name}-384.webp" srcset="${asset}${name}-160.webp 160w, ${asset}${name}-384.webp 384w" sizes="(max-width: 960px) 19vw, 12vw" alt="" width="384" height="384" loading="lazy">`).join('')}
      </div>`;
  }

  function dalejRazem() {
    return `<img class="pv-dalej-razem-image" src="${assetRoot}assets/dalej-razem-preview.webp?v=6d5f9da9de94" alt="" width="1200" height="630" loading="lazy" decoding="async">
      <img class="pv-dalej-razem-compact" src="${assetRoot}assets/dalej-razem-compact.webp?v=0d0264392f7f" alt="" width="1000" height="850" loading="lazy" decoding="async">`;
  }

  function forma(t) {
    const lang = t('pl', 'en', 'it');
    return `<img class="pv-forma-wide" src="${assetRoot}assets/forma-${lang}.webp" width="1200" height="630" alt="" loading="lazy" decoding="async">
      <img class="pv-forma-compact" src="${assetRoot}assets/forma-${lang}-compact.webp" width="960" height="990" alt="" loading="lazy" decoding="async">`;
  }

  function turlaj() {
    return `<img class="pv-turlaj-wide" src="${assetRoot}assets/turlaj-preview.webp" width="1200" height="630" alt="" loading="lazy" decoding="async">
      <img class="pv-turlaj-compact" src="${assetRoot}assets/turlaj-compact.webp" width="960" height="960" alt="" loading="lazy" decoding="async">`;
  }

  function daruma() {
    return `<img class="pv-daruma-wide" src="${assetRoot}assets/daruma-preview.webp?v=5fd2b3dbf39f" width="1200" height="630" alt="" loading="lazy" decoding="async">
      <img class="pv-daruma-medium" src="${assetRoot}assets/daruma-medium.webp?v=e9934cd69d1b" width="1200" height="900" alt="" loading="lazy" decoding="async">
      <img class="pv-daruma-compact" src="${assetRoot}assets/daruma-compact.webp?v=5678e562371f" width="960" height="960" alt="" loading="lazy" decoding="async">`;
  }

  const render = new Map([
    ['adremt2', route], ['ckadrem', accounting],
    ['kubatura', kubatura], ['gemba', gemba], ['superagents', superagents],
    ['hauhaus', daycare], ['piec', piec], ['dalej-razem', dalejRazem], ['more-dough', moreDough], ['forma', forma], ['turlaj', turlaj], ['daruma', daruma]
  ]);

  window.projectPreview = function projectPreview(id, language = 'pl') {
    const draw = render.get(id);
    if (!draw) return '';
    const lang = ['pl', 'en', 'it'].includes(language) ? language : 'pl';
    const translate = (pl, en, it) => lang === 'it' ? it ?? en : lang === 'en' ? en : pl;
    return `<div class="pv pv-${id}" lang="${lang}" aria-hidden="true">
      <div class="pv-canvas">${draw(translate)}</div>
    </div>`;
  };
})();
