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
            timeline: { pl: 'Czas: ~2 tygodnie', en: 'Timeline: ~2 weeks', it: 'Tempi: circa 2 settimane' },
            title: { pl: 'Strona firmowa', en: 'Business website', it: 'Sito aziendale' },
            desc: {
              pl: 'Gdy chcesz jasno pokazać swoją ofertę i ułatwić klientom kontakt.',
              en: 'Show customers what you offer and make it easy to get in touch.',
              it: 'Presenta la tua offerta in modo chiaro e facilita il contatto con i clienti.'
            },
            deliverable: {
              pl: 'Landing page lub strona z maks. trzema podstronami w jednym języku.',
              en: 'A landing page or a website with up to three subpages in one language.',
              it: 'Una landing page o un sito con un massimo di tre pagine interne, in una lingua.'
            },
            bullets: {
              pl: ['Projekt i wdrożenie na telefon i komputer', 'Formularz kontaktowy i podstawy technicznego SEO', 'Publikacja na Twojej domenie'],
              en: ['Design and build for mobile and desktop', 'Contact form and technical SEO basics', 'Launch on your domain'],
              it: ['Progettazione e sviluppo per smartphone e desktop', 'Modulo di contatto e basi di SEO tecnica', 'Pubblicazione sul tuo dominio']
            },
            example: { id: 'ckadrem', name: 'CK Ad Rem' }
          },
          {
            id: 'tools',
            timeline: { pl: 'Czas: 2–3 tygodnie', en: 'Timeline: 2–3 weeks', it: 'Tempi: 2–3 settimane' },
            title: { pl: 'Strona z narzędziem', en: 'Website with a tool', it: 'Sito con strumento interattivo' },
            desc: {
              pl: 'Gdy klient chce sprawdzić orientacyjny koszt lub dobrać usługę przed kontaktem.',
              en: 'Let customers estimate a cost or choose a service before getting in touch.',
              it: 'Permetti ai clienti di stimare il costo o scegliere un servizio prima di contattarti.'
            },
            deliverable: {
              pl: 'Strona ofertowa i jedno narzędzie, np. kalkulator, konfigurator lub formularz doboru usługi.',
              en: 'A website and one interactive tool, such as a calculator, configurator or service selector.',
              it: 'Un sito e uno strumento interattivo, come un calcolatore, un configuratore o una guida alla scelta del servizio.'
            },
            bullets: {
              pl: ['Strona ofertowa z formularzem i podstawami SEO', 'Reguły narzędzia dopasowane do Twojej oferty', 'Wynik lub wybrane opcje dołączane do zapytania'],
              en: ['Website with a contact form and SEO basics', 'Tool rules tailored to your services', 'The result or selected options travel with the enquiry'],
              it: ['Sito con modulo di contatto e basi di SEO', 'Regole dello strumento adattate alla tua offerta', 'Risultato o opzioni scelte inclusi nella richiesta']
            },
            example: { id: 'kubatura', name: 'KUBATURA' }
          },
          {
            id: 'react-app',
            timeline: { pl: 'Czas: 3–4 tygodnie', en: 'Timeline: 3–4 weeks', it: 'Tempi: 3–4 settimane' },
            title: { pl: 'Aplikacja na zamówienie', en: 'Custom web app', it: 'App web su misura' },
            desc: {
              pl: 'Gdy zespół powtarza to samo zadanie, np. zbiera informacje i układa plan działania.',
              en: 'Give your team one place to complete a recurring task, such as turning inputs into an action plan.',
              it: 'Dai al tuo team uno strumento per svolgere un’attività ricorrente, come passare dalla raccolta dei dati a un piano d’azione.'
            },
            deliverable: {
              pl: 'Aplikacja w przeglądarce do jednego zadania, od wpisania danych po gotowy wynik.',
              en: 'A working browser app for one task, from entering information to getting a result.',
              it: 'Un’app da usare nel browser per una sola attività, dall’inserimento dei dati al risultato.'
            },
            bullets: {
              pl: ['Ekrany, pytania i reguły dopasowane do procesu', 'Ekran wyniku, np. lista kroków do wykonania', 'Konta użytkowników, historia i integracje ustalane osobno'],
              en: ['Screens, questions and rules tailored to the task', 'A result screen, such as a checklist of next steps', 'User accounts, saved history and integrations scoped separately'],
              it: ['Schermate, domande e regole adatte all’attività', 'Una schermata con il risultato, ad esempio un elenco di passi da seguire', 'Account, storico e integrazioni da concordare a parte']
            },
            example: { id: 'gemba', name: 'GEMBA' }
          }
        ],

        copy: {
          pl: {
            tierDeliverable: 'W pakiecie',
            tierExample: 'Zobacz realizację',
            tierOpenScope: 'Zobacz zakres',
            tierCloseScope: 'Zwiń zakres',
            tierQuote: 'Zapytaj',
            tierSelect: 'Wybierz pakiet',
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
            tierDeliverable: 'What you get',
            tierExample: 'See the case study',
            tierOpenScope: 'View scope',
            tierCloseScope: 'Hide scope',
            tierQuote: 'Enquire',
            tierSelect: 'Select package',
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
            tierDeliverable: 'Cosa include',
            tierExample: 'Vedi il caso di studio',
            tierOpenScope: 'Vedi i dettagli',
            tierCloseScope: 'Nascondi i dettagli',
            tierQuote: 'Chiedi',
            tierSelect: 'Seleziona il pacchetto',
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
