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
      document.querySelectorAll('[data-reveal], .wp-live-dot').forEach((element) => revealObserver.observe(element));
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

        form: { name: '', email: '', message: '', honey: '' },
        inquiryId: '',
        init() {
          const id = new URLSearchParams(location.search).get('inquiry');
          if (sharedProjects.some(project => project.id === id)) this.inquiryId = id;
        },
        get inquiryName() {
          return sharedProjects.find(project => project.id === this.inquiryId)?.shortName[this.lang] || '';
        },
        inquiryLanguageLink(code) {
          const suffix = this.inquiryId ? '?inquiry=' + this.inquiryId + '#contact-form' : '';
          return web4bizNavHref('index', code, suffix);
        },
        clearInquiry() {
          if (!this.inquiryId) return;
          this.inquiryId = '';
          const url = new URL(location.href);
          url.searchParams.delete('inquiry');
          history.replaceState(history.state, '', url);
        },
        formStatus: 'idle',
        formFeedback: '',

        copy: {
          pl: {
            inquiryLabel: 'Podobny projekt',
            removeInquiry: 'Usuń wybrany projekt',
            enquirySubject: "Nowe zapytanie o projekt – web4biz.pl",
            process: {
              kicker: "02 / TEMPO PRACY",
              title: "Pierwszy prototyp w",
              subtitle: "Bez lania wody.",
              callLabel: "Start",
              callTitle: "Konkretna rozmowa",
              callText: "Ustalamy cel, blokadę do usunięcia i jaki wynik ma dać strona albo narzędzie.",
              scopeLabel: "Kluczowa zasada",
              scopeBadge: "Zanim podpiszesz całość",
              scopeTitle: "Klikalny prototyp i indywidualna wycena",
              scopeText: "W dwie doby po rozmowie dostajesz prototyp i jasny zakres. Widzisz, jak to działa, zanim zdecydujesz o wdrożeniu.",
              action: "Sprawdź, co wymyślę",
              buildLabel: "Rytm",
              weekDuration: "7d",
              buildTitle: "Budowa etapami na żywo",
              buildText: "Co tydzień dostajesz działający fragment do przetestowania. Na bieżąco korygujemy kolejny krok.",
              launchLabel: "Finał",
              launchTitle: "Wdrożenie na Twojej domenie",
              launchText: "Publikuję projekt na Twojej domenie, testuję kluczowe ścieżki i pokazuję, jak go obsługiwać.",
              reply: "Odpowiadam w ciągu 24 h w dni robocze."
            },
            projectDescription: "Opis projektu",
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
            inquiryLabel: 'Similar project',
            removeInquiry: 'Remove selected project',
            enquirySubject: "New project enquiry – web4biz.pl",
            process: {
              kicker: "02 / HOW WE WORK",
              title: "Your first prototype in",
              subtitle: "Straight to the point.",
              callLabel: "Start",
              callTitle: "A focused conversation",
              callText: "We agree on the goal, the problem to solve and what the website or tool should achieve.",
              scopeLabel: "Key principle",
              scopeBadge: "Before you commit",
              scopeTitle: "Clickable prototype and tailored quote",
              scopeText: "Within two days of our call, you get a first prototype and a clear scope. You can try it before deciding whether to go ahead.",
              action: "See what I can come up with",
              buildLabel: "Weekly rhythm",
              weekDuration: "7d",
              buildTitle: "Build and test in stages",
              buildText: "Each week you get a working piece to test. We use your feedback to shape the next step.",
              launchLabel: "Launch",
              launchTitle: "Launch on your domain",
              launchText: "I publish your project, test the key user journeys and show you how to manage it.",
              reply: "I reply within 24 hours on business days."
            },
            projectDescription: "Project description",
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
            inquiryLabel: 'Progetto simile',
            removeInquiry: 'Rimuovi il progetto selezionato',
            enquirySubject: "Nuova richiesta per un progetto – web4biz.pl",
            process: {
              kicker: "02 / COME LAVORIAMO",
              title: "Il primo prototipo in",
              subtitle: "Dritti al punto.",
              callLabel: "Inizio",
              callTitle: "Un colloquio concreto",
              callText: "Definiamo l’obiettivo, l’ostacolo da rimuovere e il risultato che deve ottenere il sito o lo strumento.",
              scopeLabel: "Punto chiave",
              scopeBadge: "Prima di confermare",
              scopeTitle: "Prototipo navigabile e preventivo su misura",
              scopeText: "Entro due giorni dal colloquio ricevi un primo prototipo e una proposta chiara. Puoi provare come funziona prima di decidere se procedere.",
              action: "Scopri cosa posso proporti",
              buildLabel: "Ritmo",
              weekDuration: "7g",
              buildTitle: "Sviluppo e prove per fasi",
              buildText: "Ogni settimana ricevi una parte funzionante da provare. Usiamo i tuoi riscontri per definire il passo successivo.",
              launchLabel: "Consegna",
              launchTitle: "Pubblicazione sul tuo dominio",
              launchText: "Pubblico il progetto sul tuo dominio, verifico i percorsi principali e ti mostro come gestirlo.",
              reply: "Rispondo entro 24 ore nei giorni lavorativi."
            },
            projectDescription: "Descrizione del progetto",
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

        setDirection(dir) {
          document.documentElement.classList.add('theme-selected');
          this.direction = dir;
          try { localStorage.setItem('w4b_theme', dir); } catch { /* Keep the selection for this visit. */ }
        },


        updateDocumentMetadata() {
          web4bizSeo.apply('index', this.lang);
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
                _subject: this.t.enquirySubject,
                ...(this.inquiryName ? { Projekt: this.inquiryName } : {}),
                Imię: name,
                Email: email,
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
              this.clearInquiry();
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
