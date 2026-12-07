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

        form: { name: '', email: '', message: '', honey: '' },
        formStatus: 'idle',
        formFeedback: '',

        copy: {
          pl: {
            enquirySubject: "Nowe zapytanie o projekt – web4biz.pl",
            offer: {
              sitesTech: "Astro generuje podstrony, np. menu i karty smaków w More Dough. SEO techniczne obejmuje nagłówki, metadane i mapę witryny.",
              toolsTech: "Alpine.js do kalkulatorów na stronie. React do aplikacji z kilkoma ekranami, Tailwind CSS do spójnego wyglądu tych ekranów.",
              title: "Co mogę dla Ciebie zbudować",
              sitesTitle: "Strony internetowe dla firm",
              sitesIntro: "Uporządkuję ofertę tak, żeby klient znalazł usługę dla siebie, zobaczył realizacje i wiedział, jak się skontaktować.",
              landingTitle: "Landing page lub wizytówka",
              landingText: "Jedna strona dla konkretnej usługi, kampanii albo firmy, która potrzebuje prostego startu.",
              companyTitle: "Strona firmowa z podstronami",
              companyText: "Osobne strony dla usług, miejsce na realizacje i odpowiedzi na pytania klientów. Przy różnych grupach odbiorców mogę przygotować osobne ścieżki.",
              languagesTitle: "Strona wielojęzyczna",
              languagesText: "Osobne wersje językowe z nawigacją i formularzami w każdym języku. Zakres tłumaczeń ustalamy przed startem.",
              sitesExample: "CK Ad Rem · osobne ścieżki dla firm i organizacji",
              toolsTitle: "Kalkulatory, konfiguratory i aplikacje webowe",
              toolsIntro: "Buduję je na podstawie danych i reguł, których już używasz. Mogą działać na stronie dla klientów albo osobno, dla Twojego zespołu.",
              routeTitle: "Zbierz dane do zapytania o transport",
              routeText: "Klient wybiera cel na mapie, sprawdza trasę z Warszawy i dołącza ją do zapytania o przewóz.",
              routeExample: "Zobacz AD REM T2",
              loadTitle: "Oszacuj liczbę kursów przed przeprowadzką",
              loadText: "Klient wpisuje wyposażenie biura. Kalkulator liczy objętość i masę, szacuje liczbę kursów i przygotowuje listę do wyceny.",
              loadExample: "Zobacz KUBATURĘ",
              planTitle: "Zamień opis problemu w plan działania",
              planText: "Pracownik opisuje problem z produkcji. Aplikacja sugeruje metodę Lean i pomaga przejść od diagnozy do kolejnych kroków.",
              planExample: "Zobacz GEMBA",
              careTitle: "Hosting i opieka po wdrożeniu",
              careText: "Pomogę dobrać hosting, podłączyć domenę i uruchomić projekt. Zakres późniejszej opieki, sprawdzania działania strony i zmian ustalamy przed startem.",
              action: "Opowiedz o projekcie",
              message: "Opis projektu"
            },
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
            offer: {
              sitesTech: "Astro generates content pages, such as the menu and flavour pages in More Dough. Technical SEO covers headings, metadata and the sitemap.",
              toolsTech: "Alpine.js for on-site calculators. React for apps with several screens, with Tailwind CSS for consistent styling.",
              title: "What I can build for your business",
              sitesTitle: "Business websites",
              sitesIntro: "I organise your offer so customers can find the right service, see examples of your work and know how to get in touch.",
              landingTitle: "Landing page or one-page website",
              landingText: "A single page for a specific service, campaign or business that needs a simple first website.",
              companyTitle: "Multi-page business website",
              companyText: "Dedicated service pages, project examples and answers to common questions. Different customer groups can have their own paths.",
              languagesTitle: "Multilingual website",
              languagesText: "Separate language versions with navigation and forms in each language. We agree the translation scope before work starts.",
              sitesExample: "CK Ad Rem · separate paths for businesses and nonprofits",
              toolsTitle: "Calculators, configurators and web apps",
              toolsIntro: "I build around the data and rules you already use. The tool can sit on your website for customers or run separately for your team.",
              routeTitle: "Collect the details for a freight enquiry",
              routeText: "The customer selects a destination on a map, checks the route from Warsaw and includes it in the freight enquiry.",
              routeExample: "See AD REM T2",
              loadTitle: "Estimate how many trips an office move needs",
              loadText: "The customer enters the office inventory. The calculator estimates volume, weight and the number of trips, then prepares a list for quoting.",
              loadExample: "See KUBATURA",
              planTitle: "Turn a problem on the shop floor into an action plan",
              planText: "A team member describes a production problem. The app suggests a Lean method and helps them work through the next steps.",
              planExample: "See GEMBA",
              careTitle: "Hosting and post-launch support",
              careText: "I can help choose hosting, connect your domain and launch the project. We agree the scope of ongoing support, checks and changes before work starts.",
              action: "Tell me about your project",
              message: "Project description"
            },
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
            offer: {
              sitesTech: "Astro genera le pagine, come il menù e le schede dei gusti di More Dough. La SEO tecnica include titoli, metadati e sitemap.",
              toolsTech: "Alpine.js per i calcolatori sul sito. React per app con più schermate e Tailwind CSS per uno stile coerente.",
              title: "Cosa posso realizzare per la tua azienda",
              sitesTitle: "Siti web per aziende",
              sitesIntro: "Organizzo la tua offerta così i clienti possono trovare il servizio adatto, vedere i tuoi lavori e contattarti facilmente.",
              landingTitle: "Landing page o sito vetrina",
              landingText: "Una sola pagina per un servizio, una campagna o un’azienda che ha bisogno di un primo sito semplice.",
              companyTitle: "Sito aziendale con più pagine",
              companyText: "Pagine dedicate ai servizi, esempi di lavori e risposte alle domande frequenti. Posso creare percorsi distinti per pubblici diversi.",
              languagesTitle: "Sito multilingue",
              languagesText: "Versioni separate con menu e moduli in ogni lingua. Concordiamo il lavoro di traduzione prima di iniziare.",
              sitesExample: "CK Ad Rem · percorsi distinti per aziende ed enti non profit",
              toolsTitle: "Calcolatori, configuratori e app web",
              toolsIntro: "Sviluppo strumenti a partire dai dati e dalle regole che usi già. Possono stare sul sito per i clienti o funzionare a parte per il tuo team.",
              routeTitle: "Raccogli i dati per una richiesta di trasporto",
              routeText: "Il cliente sceglie una destinazione sulla mappa, controlla il percorso da Varsavia e lo allega alla richiesta di trasporto.",
              routeExample: "Vedi AD REM T2",
              loadTitle: "Stima il numero di viaggi per un trasloco d’ufficio",
              loadText: "Il cliente inserisce l’inventario dell’ufficio. Il calcolatore stima volume, peso e numero di viaggi, poi prepara un elenco per il preventivo.",
              loadExample: "Vedi KUBATURA",
              planTitle: "Trasforma un problema in produzione in un piano d’azione",
              planText: "Un collaboratore descrive un problema in produzione. L’app suggerisce un metodo Lean e aiuta a definire i passi successivi.",
              planExample: "Vedi GEMBA",
              careTitle: "Hosting e assistenza dopo il lancio",
              careText: "Posso aiutarti a scegliere l’hosting, collegare il dominio e pubblicare il progetto. Concordiamo prima assistenza, verifiche e modifiche future.",
              action: "Parlami del tuo progetto",
              message: "Descrizione del progetto"
            },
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
