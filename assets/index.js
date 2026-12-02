document.addEventListener('DOMContentLoaded', () => {
      if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      document.documentElement.classList.add('motion-ready');
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
      document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element));
    });

    function web4bizApp() {
      const shared = window.WEB4BIZ_DATA || {};
      const sharedProjects = shared.projects || [];
      const projectsCount = sharedProjects.length || 5;

      return {
        direction: document.documentElement.dataset.theme,
        mobileMenuOpen: false,
        lang: web4bizSeo.language(),
        projectsCount: projectsCount,

        selectedTier: '',
        openTier: '',
        form: { name: '', email: '', message: '', honey: '' },
        formStatus: 'idle',
        formFeedback: '',

        tiers: [
          {
            id: 'seo-landing',
            price: { pl: 2190, en: 499, it: 499 },
            badge: { pl: 'SZYBKI START', en: 'QUICK START', it: 'PARTENZA RAPIDA' },
            timeline: { pl: 'Czas: ~2 tygodnie', en: 'Timeline: ~2 weeks', it: 'Tempi: circa 2 settimane' },
            title: { pl: 'Strona wizytówka', en: 'Small Business Website', it: 'Sito vetrina' },
            desc: {
              pl: 'Prosta strona, która pokazuje, czym zajmuje się Twoja firma i jak się z Tobą skontaktować. Wybierz landing page albo witrynę z maksymalnie trzema podstronami w jednym języku.',
              en: 'A straightforward website that shows what your business does and how to get in touch. Choose a landing page or a site with up to three pages in one language.',
              it: 'Un sito semplice che presenta la tua attività e spiega come contattarti. Puoi scegliere una landing page oppure un sito fino a tre pagine in una lingua.'
            },
            bullets: {
              pl: ['Projekt i wdrożenie strony dopasowanej do telefonu i komputera', 'Formularz kontaktowy i podstawy technicznego SEO', 'Publikacja na Twojej domenie'],
              en: ['Design and build for mobile and desktop', 'Contact form and technical SEO basics', 'Launch on your domain'],
              it: ['Progettazione e sviluppo per smartphone e desktop', 'Modulo di contatto e basi di SEO tecnica', 'Pubblicazione sul tuo dominio']
            },
            example: { pl: 'Przykład: ck-adrem.pl', en: 'Example: ck-adrem.pl', it: 'Esempio: ck-adrem.pl' }
          },
          {
            id: 'tools',
            price: { pl: 4290, en: 999, it: 999 },
            badge: { pl: 'NAJCZĘŚCIEJ WYBIERANY', en: 'MOST POPULAR', it: 'IL PIÙ SCELTO' },
            timeline: { pl: 'Czas: 2–3 tygodnie', en: 'Timeline: 2–3 weeks', it: 'Tempi: 2–3 settimane' },
            title: { pl: 'Strona z narzędziem', en: 'Website with an Interactive Tool', it: 'Sito con uno strumento interattivo' },
            desc: {
              pl: 'Strona ofertowa z jednym narzędziem. Klient sam dobiera usługę albo sprawdza orientacyjny koszt, a w zapytaniu przesyła Ci od razu potrzebne dane.',
              en: 'A website with one interactive tool. Customers can choose a service or get a cost estimate and send you the details with their enquiry.',
              it: 'Un sito che presenta la tua offerta e include uno strumento interattivo. I clienti possono scegliere un servizio o stimare il costo e inviarti subito i dati nella richiesta.'
            },
            bullets: {
              pl: ['Strona ofertowa z formularzem i podstawami SEO', 'Jedno narzędzie, np. kalkulator, konfigurator albo formularz doboru usługi', 'Wynik lub wybrane parametry dołączane do zapytania'],
              en: ['A website with a contact form and SEO basics', 'One tool, such as a calculator, configurator or service selector', 'The result or selected options included in the enquiry'],
              it: ['Sito con modulo di contatto e basi di SEO', 'Uno strumento, ad esempio un calcolatore, un configuratore o una guida alla scelta del servizio', 'Risultato o opzioni scelte allegati alla richiesta']
            },
            example: { pl: 'Przykłady: KUBATURA / adremt2.pl', en: 'Examples: KUBATURA / adremt2.pl', it: 'Esempi: KUBATURA / adremt2.pl' }
          },
          {
            id: 'react-app',
            price: { pl: 6490, en: 1490, it: 1490 },
            badge: { pl: 'APLIKACJA NA ZAMÓWIENIE', en: 'CUSTOM APP', it: 'APP SU MISURA' },
            timeline: { pl: 'Czas: 3–4 tygodnie', en: 'Timeline: 3–4 weeks', it: 'Tempi: 3–4 settimane' },
            title: { pl: 'Aplikacja do konkretnego zadania', en: 'Web App for a Specific Task', it: 'App web per un’attività specifica' },
            desc: {
              pl: 'Przenieś do przeglądarki jedno zadanie, które dziś zajmuje zespołowi czas. Na przykład pracownik opisuje problem, odpowiada na kilka pytań i dostaje gotową listę działań do wykonania.',
              en: 'Move one time-consuming task into a web app. For example, a team member describes a problem, answers a few questions and gets a checklist of what to do next.',
              it: 'Porta nel browser un’attività che oggi richiede tempo al tuo team. Per esempio, un collaboratore descrive un problema, risponde a qualche domanda e ottiene una lista di azioni da fare.'
            },
            bullets: {
              pl: ['Projekt i wdrożenie jednej ścieżki, od wpisania informacji do wyniku', 'Pytania, reguły i ekran wyniku dopasowane do Twojego zadania', 'Uruchomienie działającej aplikacji w przeglądarce', 'Konta użytkowników, historia i integracje wyceniane osobno'],
              en: ['Design and build one flow from input to result', 'Questions, rules and a result screen tailored to the task', 'Launch a working app that runs in the browser', 'User accounts, saved history and integrations are quoted separately'],
              it: ['Progettazione e sviluppo di un percorso, dall’inserimento dei dati al risultato', 'Domande, regole e schermata del risultato adatte all’attività', 'Pubblicazione di un’app utilizzabile nel browser', 'Account, storico e integrazioni con preventivo separato']
            },
            example: { pl: 'Przykład: 玄 GEMBA', en: 'Example: 玄 GEMBA', it: 'Esempio: 玄 GEMBA' }
          }
        ],

        copy: {
          pl: {
            tierFrom: 'od',
            tierCurrency: 'zł',
            tierTax: 'netto',
            tierOpenScope: 'Zobacz zakres',
            tierCloseScope: 'Zwiń zakres',
            tierQuote: 'Zapytaj',
            tierSelect: 'Wybierz pakiet',
            tierPriceNote: 'Ostateczna wycena zależy od zakresu projektu.',
            navEstimator: 'Co robię',
            navAbout: 'Jak pracuję',
            navContact: 'Kontakt',
            navCta: 'Wyceń projekt',
            eyebrow: 'WEB4BIZ.PL · NIEZALEŻNA PRAKTYKA CYFROWA (POLSKA / EUROPA)',
            heroLine1: 'Strony.',
            heroLine2: 'Narzędzia.',
            heroLine3: 'Aplikacje.',
            heroIntro: 'Projektuję i tworzę strony internetowe, narzędzia online oraz aplikacje webowe dla firm.',
            heroBtnPrimary: 'Porozmawiajmy o projekcie',
            heroBtnSecondary: 'Zobacz 4 wybrane projekty',
            proof: ['10+ LAT W B2B', '5+ LAT W AGILE & LEAN', 'PL · EN · IT'],
            workKicker: '01 / WYBRANE PROJEKTY',
            workTitle: 'Wybrane projekty.',
            workSub: 'Cztery projekty. Różne branże i wyzwania. Każdy z nich łączy czytelny projekt z konkretnym celem biznesowym.'
          },
          en: {
            tierFrom: 'from',
            tierCurrency: 'EUR',
            tierTax: 'excl. VAT',
            tierOpenScope: 'View scope',
            tierCloseScope: 'Hide scope',
            tierQuote: 'Enquire',
            tierSelect: 'Select package',
            tierPriceNote: 'The final quote depends on the scope of the project.',
            navEstimator: 'What I do',
            navAbout: 'How I work',
            navContact: 'Contact',
            navCta: 'Start a project',
            eyebrow: 'WEB4BIZ.PL · INDEPENDENT DIGITAL PRACTICE (POLAND / EUROPE)',
            heroLine1: 'Websites.',
            heroLine2: 'Tools.',
            heroLine3: 'Web apps.',
            heroIntro: 'I design and build websites, online tools and web apps for businesses.',
            heroBtnPrimary: 'Let’s discuss your project',
            heroBtnSecondary: 'See 4 selected projects',
            proof: ['10+ YEARS IN B2B', '5+ YEARS IN AGILE & LEAN', 'PL · EN · IT'],
            workKicker: '01 / SELECTED PROJECTS',
            workTitle: 'Selected projects.',
            workSub: 'Four projects across different industries and challenges. Each pairs a clear experience with a specific business goal.'
          },
          it: {
            tierFrom: 'da',
            tierCurrency: 'EUR',
            tierTax: 'IVA esclusa',
            tierOpenScope: 'Vedi i dettagli',
            tierCloseScope: 'Nascondi i dettagli',
            tierQuote: 'Chiedi',
            tierSelect: 'Seleziona il pacchetto',
            tierPriceNote: 'Il preventivo finale dipende dalla portata del progetto.',
            navEstimator: "Cosa faccio",
            navAbout: "Come lavoro",
            navContact: "Contatti",
            navCta: "Parliamo del progetto",
            eyebrow: "WEB4BIZ.PL · STUDIO DIGITALE INDIPENDENTE (POLONIA / EUROPA)",
            heroLine1: "Siti web.",
            heroLine2: "Strumenti.",
            heroLine3: "App web.",
            heroIntro: "Progetto e sviluppo siti, strumenti online e applicazioni web per le aziende.",
            heroBtnPrimary: "Parliamo del tuo progetto",
            heroBtnSecondary: "Vedi 4 progetti selezionati",
            proof: ["OLTRE 10 ANNI NEL B2B", "OLTRE 5 ANNI IN AGILE E LEAN", 'PL · EN · IT'],
            workKicker: "01 / PROGETTI SELEZIONATI",
            workTitle: "Progetti selezionati.",
            workSub: "Quattro progetti, settori e sfide diverse. Ogni progetto combina un’esperienza chiara con un obiettivo aziendale preciso."
          }
        },

        get t() {
          return this.copy[this.lang];
        },

        formatTierPrice(price) {
          const locale = { pl: 'pl-PL', en: 'en-GB', it: 'it-IT' }[this.lang];
          return new Intl.NumberFormat(locale, { useGrouping: 'always' }).format(price);
        },

        get activeTierObj() {
          return this.tiers.find(item => item.id === this.selectedTier) || this.tiers[1];
        },

        setDirection(dir) {
          document.documentElement.classList.add('theme-selected');
          this.direction = dir;
          try { localStorage.setItem('w4b_theme', dir); } catch { /* Keep the selection for this visit. */ }
        },


        updateDocumentMetadata() {
          web4bizSeo.apply('index', this.lang);
        },

        prefillContact() {
          const tier = this.activeTierObj;
          if (this.lang === 'it') {
            this.form.message = `Buongiorno, mi interessa il pacchetto «${tier.title.it}» (${tier.timeline.it}).\n\nBreve descrizione del progetto: `;
          } else if (this.lang === 'pl') {
            this.form.message = `Dzień dobry, interesuje mnie wariant: ${tier.title.pl} (${tier.timeline.pl}).\n\nKrótki opis mojego projektu: `;
          } else {
            this.form.message = `Hi, I am interested in the "${tier.title.en}" tier (${tier.timeline.en}).\n\nBrief description of my project: `;
          }
          document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
          setTimeout(() => {
            document.getElementById('contact-name')?.focus({ preventScroll: true });
          }, 420);
        },

        async sendMail() {
          if (this.form.honey) return;

          const name = this.form.name.trim();
          const email = this.form.email.trim();
          const msg = this.form.message.trim();

          if (name.length < 2 || msg.length < 10 || !/[aeiouyąęó]/i.test(msg)) {
            this.formStatus = 'error';
            this.formFeedback = this.lang === 'it' ? "Indica il tuo nome e descrivi il progetto." : this.lang === 'pl'
              ? 'Proszę wpisać poprawne imię oraz pełną treść wiadomości (min. kilka słów).'
              : 'Please enter a valid name and a meaningful project description.';
            return;
          }

          this.formStatus = 'sending';
          this.formFeedback = '';

          try {
            const response = await fetch('https://formsubmit.co/ajax/' + shared.brand.email, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              },
              body: JSON.stringify({
                _subject: this.lang === 'it' ? `Nuova richiesta (${this.activeTierObj.title.it}) – web4biz.pl` : this.lang === 'pl'
                  ? `Nowe zapytanie (${this.activeTierObj.title.pl}) - web4biz.pl`
                  : `New enquiry (${this.activeTierObj.title.en}) - web4biz.pl`,
                Imię: name,
                Email: email,
                Pakiet: this.activeTierObj.title[this.lang],
                Wiadomość: msg,
                _template: 'table'
              })
            });

            const data = await response.json();

            if (response.ok && (data.success === true || data.success === 'true')) {
              this.formStatus = 'success';
              this.formFeedback = this.lang === 'it' ? "Grazie! Il tuo messaggio è arrivato nella mia casella di posta." : this.lang === 'pl'
                ? 'Dziękuję! Wiadomość została wysłana bezpośrednio na moją skrzynkę. Odezwę się wkrótce.'
                : 'Thank you! Your message has been sent directly to my inbox.';
              this.form.name = '';
              this.form.email = '';
              this.form.message = '';
            } else {
              throw new Error('FormSubmit error');
            }
          } catch (err) {
            this.formStatus = 'error';
            this.formFeedback = this.lang === 'it'
              ? 'Invio non riuscito. Scrivimi direttamente a ' + shared.brand.email
              : this.lang === 'pl'
              ? 'Nie udało się wysłać automatycznie. Napisz bezpośrednio na ' + shared.brand.email
              : 'Could not send automatically. Please email me at ' + shared.brand.email;
          }
        },

      };
    }
