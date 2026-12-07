    document.addEventListener('DOMContentLoaded', () => {
      const section = document.querySelector('.work-process');
      const spotlight = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
      if (!section) return;
      section.addEventListener('pointermove', (event) => {
        if (!spotlight.matches || event.pointerType !== 'mouse') return;
        const bounds = section.getBoundingClientRect();
        section.style.setProperty('--wp-x', (event.clientX - bounds.left) + 'px');
        section.style.setProperty('--wp-y', (event.clientY - bounds.top) + 'px');
        section.style.setProperty('--wp-spotlight', '1');
      }, { passive: true });
      section.addEventListener('pointerleave', () => section.style.removeProperty('--wp-spotlight'));
    });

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
        formStatus: 'idle',
        formFeedback: '',

        copy: {
          pl: {
            enquirySubject: "Nowe zapytanie o projekt – web4biz.pl",
            process: {
              kicker: "02 / WSPÓŁPRACA",
              title: "Pierwszy prototyp w",
              subtitle: "Tak wygląda współpraca.",
              weekUnit: "dni",

              callTitle: "Rozmowa i diagnoza",

              callText: "Ustalamy, co chcesz usprawnić i jaki efekt ma dać projekt.",
              scopeTitle: "Zakres i wycena",
              scopeTime: "48 h od rozmowy",
              scopeText: "Pokazuję prototyp i przedstawiam zakres oraz wycenę.",
              buildTitle: "Budowa etapami",
              buildText: "Co tydzień pokazuję gotowy fragment i zbieram Twoje uwagi.",
              launchTitle: "Wdrożenie",
              launchText: "Publikuję projekt na Twojej domenie, testuję kluczowe funkcje i pokazuję, jak go obsługiwać.",
              note: "Przyjdź z linkiem do obecnej strony, przykładem zapytania od klienta albo opisem zadania, które zespół wykonuje ręcznie.",
              action: "Napisz o swoim projekcie",
              reply: "Odpowiem w ciągu 24 h w dni robocze."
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
            enquirySubject: "New project enquiry – web4biz.pl",
            process: {
              kicker: "02 / WORKING TOGETHER",
              title: "Your first prototype in",
              subtitle: "Here’s how we work together.",
              weekUnit: "days",

              callTitle: "Discovery call",

              callText: "We agree on what to improve and what the project should achieve.",
              scopeTitle: "Scope and quote",
              scopeTime: "48 h after the call",
              scopeText: "I share a prototype, a proposed scope and a tailored quote.",
              buildTitle: "Build in stages",
              buildText: "Each week I show you a working piece and gather your feedback.",
              launchTitle: "Launch",
              launchText: "I launch on your domain, test key features and show you how to manage it.",
              note: "Bring a link to your current website, a sample customer enquiry or a task your team does by hand.",
              action: "Tell me about your project",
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
            enquirySubject: "Nuova richiesta per un progetto – web4biz.pl",
            process: {
              kicker: "02 / COME COLLABORIAMO",
              title: "Il primo prototipo in",
              subtitle: "Ecco come collaboriamo.",
              weekUnit: "giorni",

              callTitle: "Colloquio e analisi",

              callText: "Definiamo cosa migliorare e quale risultato vuoi ottenere.",
              scopeTitle: "Ambito e preventivo",
              scopeTime: "48 ore dal colloquio",
              scopeText: "Ti presento un prototipo, la proposta di lavoro e il preventivo.",
              buildTitle: "Sviluppo per fasi",
              buildText: "Ogni settimana ti mostro una parte funzionante e raccolgo i tuoi commenti.",
              launchTitle: "Pubblicazione",
              launchText: "Pubblico sul tuo dominio, verifico le funzioni e ti spiego come gestirle.",
              note: "Porta il link al tuo sito, un esempio di richiesta di un cliente o la descrizione di un’attività che il team svolge a mano.",
              action: "Raccontami il tuo progetto",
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
