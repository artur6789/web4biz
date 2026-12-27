// Localized project content for the homepage, portfolio and case studies.
window.WEB4BIZ_DATA = {
  "brand": {
    "name": "web4biz.pl",
    "author": "Artur Załuska (Archie)",
    "email": "kontakt@web4biz.pl",
    "linkedin": "https://www.linkedin.com/in/artur-zaluska/",
    "instagram": "https://www.instagram.com/agilearchie/"
  },
  "websiteLinkLabel": {
    "pl": "Otwórz stronę",
    "en": "Open website",
    "it": "Apri il sito"
  },
  websiteLabel(project, lang) {
    const label = project.liveLabel?.[lang] || this.websiteLinkLabel[lang];
    const demo = project.id === 'more-dough' && lang !== 'it' ? 'pl' : project.demoLanguage;
    return demo && demo !== lang ? label + ' (' + demo.toUpperCase() + ')' : label;
  },
  "filters": [
    {
      "id": "b2b",
      "label": {
        "pl": "Strony B2B & SEO",
        "en": "B2B & SEO Websites",
        "it": "Siti B2B e SEO"
      }
    },
    {
      "id": "tools",
      "label": {
        "pl": "Dodatkowe narzędzia",
        "en": "Custom Web Tools",
        "it": "Strumenti web su misura"
      }
    },
    {
      "id": "react",
      "label": {
        "pl": "Aplikacje webowe",
        "en": "Web apps",
        "it": "Applicazioni web"
      }
    },
    {
      "id": "brand",
      "label": {
        "pl": "Marki i usługi lokalne",
        "en": "Consumer brands and local services",
        "it": "Marchi di consumo e servizi locali"
      }
    }
  ],
  "projects": [
    {
      "id": "adremt2",
      "shareImage": {
        "pl": "assets/adremt2-social-pl.webp",
        "en": "assets/adremt2-social-en.webp",
        "it": "assets/adremt2-social-it.webp"
      },
      "num": "01",
      "year": "2026",
      "categories": [
        "b2b",
        "tools"
      ],
      "url": "https://adremt2.pl/index.html",
      "external": true,
      "shortName": {
        "pl": "AD REM T2",
        "en": "AD REM T2",
        "it": "AD REM T2"
      },
      "cardTitle": {
        "pl": "AD REM T2 - Transport, logistyka i spedycja",
        "en": "AD REM T2 - Transport, Logistics & Freight",
        "it": "AD REM T2 – Trasporti, logistica e spedizioni"
      },
      "cardDesc": {
        "pl": "Klient wybiera miasto na mapie, sprawdza odległość drogową z Warszawy i przenosi trasę do formularza wyceny.",
        "en": "Shippers select a city on the map, check the driving distance from Warsaw and carry the route into a quote request.",
        "it": "Chi organizza una spedizione sceglie una città sulla mappa, verifica la distanza stradale da Varsavia e ritrova la tratta nella richiesta di preventivo."
      },
      "title": {
        "pl": "Transport, logistyka i spedycja (AD REM T2)",
        "en": "Transport, Logistics & Freight Forwarding (AD REM T2)",
        "it": "Trasporti, logistica e trasporto merci (AD REM T2)"
      },
      "subtitle": {
        "pl": "Po wybraniu miasta klient widzi dystans drogowy z Warszawy. W formularzu ma już wpisaną trasę i może dodać wymiary, wagę oraz termin załadunku.",
        "en": "Choosing a destination shows the driving distance from Warsaw and fills in the route on the enquiry form. The customer can then add dimensions, weight and a loading date.",
        "it": "La mappa mostra la distanza stradale da Varsavia alla città scelta. Il modulo riporta già la tratta e permette di aggiungere dimensioni, peso e data di carico."
      },
      "tag": {
        "pl": "01 · Transport / TSL",
        "en": "01 · Transport / Logistics",
        "it": "01 · Trasporti / Logistica"
      },
      "technology": {
        "pl": "JavaScript · SVG · GeoJSON",
        "en": "JavaScript · SVG · GeoJSON",
        "it": "JavaScript · SVG · GeoJSON"
      },
      "sections": {
        "pl": [
          {
            "heading": "Dokąd ma dotrzeć ładunek?",
            "body": "Klient planujący przewóz do Berlina może zacząć od celu podróży. Na mapie Europy wybiera miasto, a punktem startowym jest baza AD REM T2 w Warszawie."
          },
          {
            "heading": "Co oznacza liczba kilometrów?",
            "body": "Łuk na mapie wskazuje kierunek. Dystans drogowy do centrum miasta oblicza OSRM. Na stronie wyjaśniam, że dokładna trasa i cena zależą od adresów odbioru i dostawy."
          },
          {
            "heading": "Trasa już czeka w formularzu",
            "body": "Przycisk „Zapytaj o tę trasę” przenosi klienta do wyceny z wpisanym kierunkiem. Klient opisuje ładunek i podaje dane kontaktowe. Dyspozytor dobiera pojazd i potwierdza warunki przewozu."
          }
        ],
        "en": [
          {
            "heading": "Where is the shipment going?",
            "body": "A customer planning a delivery to Berlin can start by selecting the city on a map of Europe. The starting point is the AD REM T2 base in Warsaw."
          },
          {
            "heading": "What does the distance mean?",
            "body": "The arc on the map shows the direction of travel. OSRM calculates the driving distance to the city centre. The site explains why the exact route and price depend on the collection and delivery addresses."
          },
          {
            "heading": "From the map to a quote request",
            "body": "The enquiry button takes the customer to a form with the route already filled in. They describe the load and add contact details. The dispatcher selects a vehicle and confirms the terms of transport."
          }
        ],
        "it": [
          {
            "heading": "Dove deve arrivare la merce?",
            "body": "Per organizzare una consegna a Berlino basta selezionare la città sulla mappa europea. Il punto di partenza è la sede di AD REM T2 a Varsavia."
          },
          {
            "heading": "Che cosa indicano i chilometri?",
            "body": "L’arco sulla mappa indica la direzione. OSRM calcola la distanza stradale fino al centro della città. Il sito spiega che il percorso preciso e il prezzo dipendono dagli indirizzi di ritiro e consegna."
          },
          {
            "heading": "Dalla mappa al preventivo",
            "body": "Il pulsante sotto la mappa apre il modulo con la tratta già inserita. Il cliente descrive la merce e lascia i propri recapiti. L’ufficio trasporti sceglie il mezzo e conferma le condizioni del servizio."
          }
        ]
      },
      "industry": {
        "pl": "Transport i spedycja",
        "en": "Freight and logistics",
        "it": "Trasporti e logistica"
      },
      "tool": {
        "pl": "Mapa i dystans drogowy",
        "en": "Road distance map",
        "it": "Mappa e distanze stradali"
      },
      "seoTopic": {
        "pl": "Mapa tras i zapytanie o transport",
        "en": "Road distances and freight enquiries",
        "it": "Distanze stradali e preventivi di trasporto"
      }
    },
    {
      "id": "ckadrem",
      "num": "02",
      "year": "2024–2025",
      "categories": [
        "b2b"
      ],
      "url": "https://ck-adrem.pl",
      "external": true,
      "shortName": {
        "pl": "CK Ad Rem",
        "en": "CK Ad Rem",
        "it": "CK Ad Rem"
      },
      "cardTitle": {
        "pl": "Ad Rem Centrum Księgowe",
        "en": "Ad Rem Accounting Centre",
        "it": "CK Ad Rem – Studio contabile"
      },
      "cardDesc": {
        "pl": "Klient porównuje zakres usług i stawki. Gdy wybiera ofertę w cenniku, formularz od razu zaznacza właściwy temat zapytania.",
        "en": "Visitors compare services and starting fees. Selecting a pricing option sets the subject of the enquiry form.",
        "it": "Il cliente confronta servizi e tariffe di partenza. La scelta nel listino imposta automaticamente l’oggetto della richiesta."
      },
      "title": {
        "pl": "Ad Rem Centrum Księgowe",
        "en": "Ad Rem Accounting Centre",
        "it": "CK Ad Rem – Studio contabile"
      },
      "subtitle": {
        "pl": "Dwujęzyczna strona rodzinnego biura rachunkowego na Saskiej Kępie. Klient poznaje zespół, sprawdza stawki i pyta o wybraną usługę.",
        "en": "A Polish and English website for a family accounting practice in Warsaw. Visitors meet the team, compare fees and enquire about a specific service.",
        "it": "Il sito in polacco e inglese di uno studio contabile a conduzione familiare di Varsavia presenta il team, le tariffe e un modulo per chiedere un preventivo."
      },
      "tag": {
        "pl": "02 · Finanse / Usługi B2B",
        "en": "02 · Finance / B2B Services",
        "it": "02 · Finanza / Servizi B2B"
      },
      "technology": {
        "pl": "HTML · CSS · JavaScript · PHP",
        "en": "HTML · CSS · JavaScript · PHP",
        "it": "HTML · CSS · JavaScript · PHP"
      },
      "sections": {
        "pl": [
          {
            "heading": "Kto poprowadzi moje księgi?",
            "body": "Na pierwszym ekranie obok zaproszenia na konsultację umieściłem film z biura. Dalej klient poznaje zespół i widzi, jak wygląda przejęcie ksiąg, od pierwszej rozmowy po comiesięczne przekazywanie dokumentów."
          },
          {
            "heading": "Sześć usług w jednym miejscu",
            "body": "Biuro prowadzi księgę przychodów i rozchodów (KPiR), pełną księgowość oraz kadry i płace. Osobne opisy dotyczą najmu, rejestracji firmy i obsługi fundacji oraz stowarzyszeń. Całą ofertę można przeczytać po polsku i angielsku."
          },
          {
            "heading": "Z cennika prosto do zapytania",
            "body": "Przy każdej z czterech pozycji cennika jest przycisk „Zapytaj o szczegóły”. Jeśli klient wybierze KPiR, formularz od razu zaznaczy tę usługę. Klient może od razu opisać swoją sytuację, na przykład podać liczbę dokumentów w miesiącu."
          }
        ],
        "en": [
          {
            "heading": "Who will look after my accounts?",
            "body": "A short video introduces the practice alongside the invitation to book a consultation. Visitors can then meet the team and see how a handover works, from the first conversation to the monthly exchange of documents."
          },
          {
            "heading": "Six services in one place",
            "body": "Business owners can read about revenue and expense ledgers, full accounting and payroll. Separate entries cover rental income, business registration and support for foundations and associations. All six descriptions are available in Polish and English."
          },
          {
            "heading": "From fees to a specific question",
            "body": "Each of the four pricing options links to the enquiry form. Choosing the revenue and expense ledger option, for example, preselects it in the form. The customer can go straight to details such as the number of documents they process each month."
          }
        ],
        "it": [
          {
            "heading": "Chi seguirà la mia contabilità?",
            "body": "Accanto all’invito a fissare una consulenza ho inserito un breve video dello studio. Il cliente può poi conoscere il team e capire come avviene il passaggio delle consegne, dal primo colloquio all’invio mensile dei documenti."
          },
          {
            "heading": "Sei servizi in un’unica pagina",
            "body": "Le imprese trovano informazioni sul registro delle entrate e delle uscite, sulla contabilità ordinaria e sulle paghe. Altre tre voci riguardano le locazioni, l’avvio di un’impresa e i servizi per fondazioni e associazioni. L’offerta è disponibile in polacco e inglese."
          },
          {
            "heading": "Dal listino alla richiesta",
            "body": "Ciascuna delle quattro voci del listino rimanda al modulo di contatto. Se si sceglie il registro delle entrate e delle uscite, il modulo riporta già il servizio. Il cliente può aggiungere subito dettagli come il numero di documenti da gestire ogni mese."
          }
        ]
      },
      "industry": {
        "pl": "Księgowość",
        "en": "Accounting",
        "it": "Contabilità"
      },
      "tool": {
        "pl": "Cennik połączony z formularzem",
        "en": "Enquiry form linked to pricing",
        "it": "Tariffe collegate al modulo di contatto"
      },
      "seoTopic": {
        "pl": "Strona biura rachunkowego w Warszawie",
        "en": "Website for a Warsaw accounting practice",
        "it": "Sito per uno studio contabile di Varsavia"
      },
      "shareImage": {
        "pl": "assets/ckadrem-share.webp",
        "en": "assets/ckadrem-share-en.webp",
        "it": "assets/ckadrem-social-it.webp"
      }
    },
    {
      "id": "kubatura",
      "shareImage": {
        "pl": "assets/kubatura-social-pl.webp",
        "en": "assets/kubatura-social-en.webp",
        "it": "assets/kubatura-social-it.webp"
      },
      "concept": true,
      "num": "03",
      "year": "2026",
      "categories": [
        "b2b",
        "tools"
      ],
      "url": "demos/kubatura/index.html",
      "external": false,
      "shortName": {
        "pl": "KUBATURA",
        "en": "KUBATURA",
        "it": "KUBATURA"
      },
      "cardTitle": {
        "pl": "KUBATURA – przeprowadzki biur i archiwów",
        "en": "KUBATURA – office and archive moves",
        "it": "KUBATURA – traslochi di uffici e archivi"
      },
      "cardDesc": {
        "pl": "Kalkulator przelicza listę wyposażenia na objętość i masę ładunku. Szacuje liczbę kursów, wielkość ekipy i koszt przeprowadzki.",
        "en": "The calculator uses the inventory to estimate load volume, weight, trips, crew size and the cost of the move.",
        "it": "Dall’elenco degli arredi il calcolatore ricava volume e peso del carico e stima il numero di viaggi, gli addetti necessari e il costo del trasloco."
      },
      "title": {
        "pl": "KUBATURA – kalkulator przeprowadzki biura",
        "en": "KUBATURA – office move calculator",
        "it": "KUBATURA – calcolatore per traslochi aziendali"
      },
      "subtitle": {
        "pl": "Ile kursów zajmie przeprowadzka biura? Po wpisaniu liczby stanowisk, szaf i innych sprzętów można przenieść wynik i spis wyposażenia do zapytania o wizję lokalną.",
        "en": "How many trips will an office move take? Enter quantities of desks, cabinets and other equipment, then add the estimate and inventory to a site survey request.",
        "it": "Quanti viaggi servono per trasferire un ufficio? Inserendo il numero di postazioni, armadi e altre attrezzature si ottengono una stima e un inventario da inserire nella richiesta di sopralluogo."
      },
      "tag": {
        "pl": "03 · Logistyka B2B / Kalkulator Floty",
        "en": "03 · B2B Logistics / Fleet Estimator",
        "it": "03 · Logistica B2B / Calcolo del numero di mezzi"
      },
      "technology": {
        "pl": "Alpine.js · SVG",
        "en": "Alpine.js · SVG",
        "it": "Alpine.js · SVG"
      },
      "sections": {
        "pl": [
          {
            "heading": "Pełny samochód ma dwa ograniczenia",
            "body": "Biurka szybko zajmują przestrzeń, a pełne szafy aktowe mogą wyczerpać limit masy, zanim auto będzie pełne. Przy samej liczbie stanowisk trudno ocenić skalę relokacji albo przygotować pytania na wizję lokalną."
          },
          {
            "heading": "Jak piętro i winda wpływają na koszt",
            "body": "Po każdej zmianie listy kalkulator przelicza masę, objętość i liczbę kursów. Dla tego samego biura można sprawdzić, jak brak windy towarowej na piętrze zmieni wielkość ekipy i szacowany koszt."
          },
          {
            "heading": "Lista do omówienia na miejscu",
            "body": "Do formularza można przenieść spis wyposażenia, masę, objętość, liczbę kursów i orientacyjny koszt. Po uzupełnieniu danych i terminu formularz otwiera szkic wiadomości w programie pocztowym."
          }
        ],
        "en": [
          {
            "heading": "A moving truck has two limits",
            "body": "Desks take up space quickly. Loaded filing cabinets can use up the weight allowance while there is still room in the vehicle. A desk count alone gives a facilities manager little basis for planning a move or a site survey."
          },
          {
            "heading": "What changes when there is no goods lift?",
            "body": "Every inventory change updates the weight, volume and trip count. For the same load on an upper floor, switching off goods lift access shows how many extra movers might be needed and how the estimate changes."
          },
          {
            "heading": "An inventory for the site survey",
            "body": "The form can import the inventory, weight, volume, trip count and estimated cost. Once the customer adds contact details and a date, it opens a draft in their email app."
          }
        ],
        "it": [
          {
            "heading": "Un camion ha due limiti",
            "body": "Le scrivanie occupano rapidamente spazio. Gli armadi pieni possono esaurire la portata anche quando nel mezzo c’è ancora spazio. Il solo numero di scrivanie dice poco a chi deve organizzare il trasloco o il sopralluogo."
          },
          {
            "heading": "Quanto incide l’assenza del montacarichi?",
            "body": "A ogni modifica dell’elenco si aggiornano peso, volume e numero di viaggi. A parità di carico, per un ufficio ai piani superiori si può vedere come cambia la stima degli addetti e dei costi se manca il montacarichi."
          },
          {
            "heading": "Un elenco per il sopralluogo",
            "body": "Il modulo può importare inventario, peso, volume, numero di viaggi e costo stimato. Dopo aver inserito i recapiti e la data, il cliente può aprire una bozza nel proprio programma di posta."
          }
        ]
      },
      "industry": {
        "pl": "Przeprowadzki biur",
        "en": "Office relocations",
        "it": "Traslochi di uffici"
      },
      "tool": {
        "pl": "Kalkulator ładunku",
        "en": "Load planner",
        "it": "Pianificatore di carico"
      },
      "seoTopic": {
        "pl": "Planowanie przeprowadzki biura",
        "en": "Office move planning",
        "it": "Pianificazione dei traslochi di uffici"
      }
    },
    {
      "id": "gemba",
      "shareImage": {
        "pl": "assets/gemba-social-pl.webp",
        "en": "assets/gemba-social-en.webp",
        "it": "assets/gemba-social-it.webp"
      },
      "num": "04",
      "year": "2026",
      "categories": [
        "tools",
        "react"
      ],
      "url": "https://www.web4biz.pl/gemba/",
      "external": true,
      "shortName": {
        "pl": "玄 GEMBA",
        "en": "玄 GEMBA",
        "it": "玄 GEMBA"
      },
      "cardTitle": {
        "pl": "玄 GEMBA - Diagnostyka Lean & Six Sigma",
        "en": "玄 GEMBA - Lean & Six Sigma Workspace",
        "it": "玄 GEMBA – Strumenti Lean e Six Sigma"
      },
      "cardDesc": {
        "pl": "Wystarczy opisać problem z pracy. GEMBA proponuje metodę Lean lub Six Sigma i rozpisuje działania na pięć etapów.",
        "en": "Describe a problem at work. GEMBA suggests a Lean or Six Sigma method and breaks it down into a five-step plan.",
        "it": "Partendo dalla descrizione di un problema, GEMBA suggerisce un metodo Lean o Six Sigma e propone un piano in cinque fasi."
      },
      "title": {
        "pl": "玄 GEMBA - Diagnostyka Lean, TPS & Six Sigma",
        "en": "玄 GEMBA - Lean, TPS & Six Sigma Diagnostic Workspace",
        "it": "玄 GEMBA – Diagnosi Lean, TPS e Six Sigma"
      },
      "subtitle": {
        "pl": "Anglojęzyczna aplikacja dobiera metodę usprawnienia na podstawie opisu problemu. Analiza odbywa się w przeglądarce, a plan pracy można uzupełniać własnymi notatkami.",
        "en": "GEMBA analyses a description of a workplace problem in the browser. It recommends a method and creates a five-step plan with room for notes at each step.",
        "it": "L’applicazione in inglese analizza nel browser la descrizione di un problema di lavoro. Suggerisce un metodo e propone un piano in cinque fasi con spazio per le note."
      },
      "tag": {
        "pl": "04 · Dodatkowe narzędzia / Lean & Six Sigma",
        "en": "04 · Custom Web Tools / Lean & Six Sigma",
        "it": "04 · Strumenti web personalizzati / Lean & Six Sigma"
      },
      "technology": {
        "pl": "React · Tailwind CSS",
        "en": "React · Tailwind CSS",
        "it": "React · Tailwind CSS"
      },
      "sections": {
        "pl": [
          {
            "heading": "Punktem wyjścia jest obserwacja",
            "body": "Operator wie, ile trwa przezbrojenie maszyny. Żeby zacząć, wystarczy, że opisze problem własnymi słowami. Pierwszy ekran prosi o opis zdarzenia i pozwala dopisać, gdzie ono występuje."
          },
          {
            "heading": "Dwa problemy, dwie różne metody",
            "body": "Gdy przezbrojenie maszyny zajmuje całe popołudnie, GEMBA proponuje SMED, czyli metodę skracania przezbrojeń. Dla wady powracającej podczas kontroli końcowej wskazuje poka-yoke, czyli zabezpieczenie procesu przed pomyłką."
          },
          {
            "heading": "Pięć kroków do sprawdzenia na miejscu",
            "body": "Plan SMED zaczyna się od nagrania jednego przezbrojenia z widocznym zegarem. Zespół rozdziela czynności wymagające postoju od tych, które można wykonać wcześniej. Przy każdym kroku może zapisać pomiary i zaznaczyć postęp."
          }
        ],
        "en": [
          {
            "heading": "Start with what the team can observe",
            "body": "Someone who sees a long stoppage during a changeover can describe what happened, even if they have never heard of SMED. The opening screen asks for that observation and provides an optional field for where it occurs."
          },
          {
            "heading": "Two problems, two methods",
            "body": "For a machine changeover that takes all afternoon, GEMBA suggests SMED to reduce setup time. For a defect that keeps returning at final inspection, it recommends mistake-proofing the process with poka-yoke."
          },
          {
            "heading": "Five steps to test on the shop floor",
            "body": "The SMED plan starts by filming one changeover with a clock in view. The team separates tasks that require a stopped machine from those it can do in advance. Each step has space to record measurements and mark work as complete."
          }
        ],
        "it": [
          {
            "heading": "Partire da ciò che il team può osservare",
            "body": "Chi vede un fermo prolungato durante un cambio di produzione può descrivere l’accaduto anche senza conoscere lo SMED. La prima schermata chiede di raccontare l’osservazione e offre un campo facoltativo per dire dove si verifica."
          },
          {
            "heading": "Due problemi, due metodi",
            "body": "Se il cambio di produzione occupa tutto il pomeriggio, GEMBA propone il metodo SMED per ridurre i tempi di attrezzaggio. Per un difetto che si ripresenta al controllo finale suggerisce il poka-yoke, un sistema per prevenire gli errori."
          },
          {
            "heading": "Cinque fasi da verificare sul campo",
            "body": "Il piano SMED inizia con la registrazione di un cambio di produzione con un orologio visibile. Il team distingue le attività che richiedono il fermo macchina da quelle che può anticipare. Per ogni fase può annotare le misurazioni e segnare il lavoro svolto."
          }
        ]
      },
      "industry": {
        "pl": "Doskonalenie procesów",
        "en": "Process improvement",
        "it": "Miglioramento dei processi"
      },
      "tool": {
        "pl": "Dobór metody Lean lub Six Sigma",
        "en": "Lean and Six Sigma method finder",
        "it": "Scelta del metodo Lean o Six Sigma"
      },
      "seoTopic": {
        "pl": "Dobór metody Lean",
        "en": "Lean method selection",
        "it": "Scelta del metodo Lean"
      }
    },
    {
      "id": "superagents",
      "shareImage": {
        "pl": "assets/superagents-social-pl.webp",
        "en": "assets/superagents-social-en.webp",
        "it": "assets/superagents-social-it.webp"
      },
      "concept": true,
      "num": "05",
      "year": "2026",
      "categories": [
        "b2b"
      ],
      "url": "demos/superagents/index.html",
      "external": false,
      "shortName": {
        "pl": "Superagents",
        "en": "Superagents",
        "it": "Superagents"
      },
      "cardTitle": {
        "pl": "Superagents – szkolenia dla call center",
        "en": "Superagents – call centre training",
        "it": "Superagents – formazione per call center"
      },
      "cardDesc": {
        "pl": "Trzy komiksowe scenariusze pokazują, jak przejąć reklamację, odpowiedzieć na pytanie o cenę i omówić trudną rozmowę z konsultantem.",
        "en": "Three comic-strip scenarios show how to take ownership of a complaint, answer a pricing question and coach an adviser after a difficult call.",
        "it": "Tre scenari a fumetti mostrano come gestire un reclamo, rispondere a una domanda sul prezzo e fare coaching dopo una chiamata difficile."
      },
      "title": {
        "pl": "Superagents – szkolenia dla call center",
        "en": "Superagents – call centre training",
        "it": "Superagents – formazione per call center"
      },
      "subtitle": {
        "pl": "Trzy scenki z rozmów telefonicznych prowadzą do odpowiednich szkoleń. Lider może połączyć kilka programów w jednym zapytaniu o warsztat.",
        "en": "Three short call scenarios lead to relevant courses. A team leader can combine several programmes in one workshop enquiry.",
        "it": "Tre brevi scene di conversazioni telefoniche portano ai relativi corsi. Chi guida il team può riunire più programmi in una sola richiesta di formazione."
      },
      "tag": {
        "pl": "05 · Contact center / B2B",
        "en": "05 · Contact center / B2B",
        "it": "05 · Contact center / B2B"
      },
      "technology": {
        "pl": "HTML · CSS · JavaScript",
        "en": "HTML · CSS · JavaScript",
        "it": "HTML · CSS · JavaScript"
      },
      "sections": {
        "pl": [
          {
            "heading": "Trzeci telefon w sprawie zwrotu",
            "body": "Klient czeka na zwrot i po raz trzeci dzwoni na infolinię. W komiksie konsultant odnajduje poprzednie zgłoszenia i podaje konkretną godzinę odpowiedzi. Pod scenką jest wskazówka do ćwiczenia i link do odpowiedniego szkolenia."
          },
          {
            "heading": "Wybór tematów dla zespołu",
            "body": "Oferta obejmuje obsługę klienta, sprzedaż i pracę liderów. Zakres poszczególnych szkoleń otwiera się osobno. Wybrane tematy trafiają na jedną listę i można je z niej usunąć podczas przeglądania kolejnych zakresów."
          },
          {
            "heading": "Zapytanie z wybranym programem",
            "body": "Formularz zbiera nazwę zespołu, wybrane szkolenia i preferowaną formę pracy. Otwiera szkic wiadomości, który można uzupełnić i wysłać z własnego programu pocztowego."
          }
        ],
        "en": [
          {
            "heading": "A third call about a refund",
            "body": "A customer calls for the third time about a refund. In the comic, the agent finds the previous reports and commits to a specific time for an update. A practice tip and a link to the relevant course follow the exchange."
          },
          {
            "heading": "Build a training brief",
            "body": "The offer covers customer service, sales and team coaching. Each programme opens separately. Managers can add or remove programmes from one shared selection while browsing."
          },
          {
            "heading": "Turn the selection into an enquiry",
            "body": "The form collects the team name, selected programmes and preferred training format. It opens a draft that the manager can review and send from their own email app."
          }
        ],
        "it": [
          {
            "heading": "La terza telefonata per un rimborso",
            "body": "Un cliente chiama per la terza volta per un rimborso. Nel fumetto l’operatore ritrova le segnalazioni precedenti e indica un orario preciso per la risposta. Seguono un suggerimento per l’esercitazione e il link al corso pertinente."
          },
          {
            "heading": "Scegliere i temi per il team",
            "body": "L’offerta copre assistenza clienti, vendita e coaching. Ogni scheda si apre separatamente. Chi organizza il corso può aggiungere o rimuovere i programmi da un’unica selezione durante la consultazione."
          },
          {
            "heading": "Preparare la richiesta",
            "body": "Il modulo raccoglie il nome del team, i corsi e il formato preferito. Poi apre una bozza da rivedere e inviare dal proprio programma di posta."
          }
        ]
      },
      "industry": {
        "pl": "Szkolenia dla call center",
        "en": "Call centre training",
        "it": "Formazione per call center"
      },
      "tool": {
        "pl": "Dobór szkoleń",
        "en": "Training brief builder",
        "it": "Composizione del programma formativo"
      },
      "seoTopic": {
        "pl": "Szkolenia dla call center",
        "en": "Call centre training",
        "it": "Formazione per call center"
      }
    },
    {
      "id": "hauhaus",
      "concept": true,
      "num": "06",
      "year": "2026",
      "categories": [
        "brand"
      ],
      "url": "demos/hauhaus/index.html",
      "external": false,
      "shortName": {
        "pl": "HAUHAUS",
        "en": "HAUHAUS",
        "it": "HAUHAUS"
      },
      "cardTitle": {
        "pl": "HAUHAUS - kameralne psiedszkole",
        "en": "HAUHAUS - neighbourhood dog daycare",
        "it": "HAUHAUS – Centro diurno di quartiere per cani"
      },
      "cardDesc": {
        "pl": "Opiekun poznaje rytm dnia, dobiera wariant pobytu i przenosi profil psa do formularza dnia adaptacyjnego.",
        "en": "Owners explore a typical day, choose a care plan and transfer their dog’s profile into an introductory visit form.",
        "it": "I proprietari esplorano la giornata tipo, scelgono un piano e trasferiscono il profilo del cane nel modulo per la prima visita."
      },
      "title": {
        "pl": "HAUHAUS - psiedszkole, ogród i opieka nad psami",
        "en": "HAUHAUS - dog daycare, garden and care",
        "it": "HAUHAUS – Centro diurno per cani, giardino e assistenza"
      },
      "subtitle": {
        "pl": "Opiekun sprawdza, do jakiej grupy trafiłby pies i ile kosztowałby pobyt. W formularzu wizyty adaptacyjnej może wykorzystać profil z planera.",
        "en": "Owners can see which group would suit their dog and what daycare would cost. They can reuse the profile in the introductory visit form.",
        "it": "Il proprietario può vedere quale gruppo sarebbe adatto al cane e quanto costerebbe la frequenza. Può poi usare il profilo nel modulo per la giornata di inserimento."
      },
      "tag": {
        "pl": "06 · Marka lokalna / Warszawa",
        "en": "06 · Local service / Warsaw",
        "it": "06 · Servizio locale / Varsavia"
      },
      "technology": {
        "pl": "HTML · CSS · Alpine.js",
        "en": "HTML · CSS · Alpine.js",
        "it": "HTML · CSS · Alpine.js"
      },
      "sections": {
        "pl": [
          {
            "heading": "Co właściciel chce wiedzieć przed wizytą?",
            "body": "Przed zapisaniem psa opiekun chce wiedzieć, jak wygląda dzień, kiedy pies odpoczywa i jak zostaną uwzględnione jego potrzeby. Dlatego prezentacja usługi prowadzi przez rozkład dnia i strefy opieki, zanim prosi o dane do kontaktu."
          },
          {
            "heading": "Dobór grupy i posiłków",
            "body": "W planerze wielkość psa, temperament i częstotliwość wizyt pomagają dobrać grupę i sprawdzić stawkę. W sekcji kuchni można ustawić wagę psa i wykluczenia żywieniowe, a następnie zobaczyć przykładowy jadłospis."
          },
          {
            "heading": "Profil w formularzu wizyty",
            "body": "Jednym kliknięciem opiekun przenosi do formularza grupę, wielkość i wagę psa, tryb pobytu oraz sposób żywienia. Może dopisać preferowany dzień. Formularz symuluje przyjęcie zgłoszenia bez rezerwowania terminu."
          }
        ],
        "en": [
          {
            "heading": "What does an owner need before a first visit?",
            "body": "Before arranging a visit, an owner needs to picture a typical day, including rest and how individual needs are handled. The site introduces the routine and care zones before asking the owner for contact details."
          },
          {
            "heading": "Choosing a group and planning meals",
            "body": "The planner uses the dog’s size, temperament and visit frequency to suggest a group and show the rate. In the kitchen section, owners can set weight and dietary restrictions to see a sample menu."
          },
          {
            "heading": "The profile in the visit form",
            "body": "One click transfers the group, size, weight, attendance plan and feeding arrangements to the form. Owners can add a preferred day. The demo simulates confirmation without booking a visit."
          }
        ],
        "it": [
          {
            "heading": "Cosa vuole sapere il proprietario prima della prima visita?",
            "body": "Prima di prenotare, il proprietario vuole immaginare la giornata tipo, capire come si organizzano il riposo e l’attenzione alle esigenze individuali. Il sito presenta attività e spazi prima di chiedere i contatti."
          },
          {
            "heading": "La scelta del gruppo e dei pasti",
            "body": "Il configuratore usa taglia, temperamento e frequenza per suggerire un gruppo e indicare la tariffa. Nella sezione dedicata alla cucina si possono impostare il peso e le esclusioni alimentari per vedere un menù di esempio."
          },
          {
            "heading": "Il profilo nel modulo di visita",
            "body": "Con un clic il proprietario trasferisce gruppo, taglia, peso, frequenza e alimentazione nel modulo. Può aggiungere il giorno preferito. La demo simula la conferma senza prenotare una visita."
          }
        ]
      },
      "industry": {
        "pl": "Opieka nad psami",
        "en": "Dog daycare",
        "it": "Centro diurno per cani"
      },
      "tool": {
        "pl": "Planer opieki",
        "en": "Daycare planner",
        "it": "Pianificatore diurno"
      },
      "seoTopic": {
        "pl": "Planer opieki nad psem",
        "en": "Dog daycare planner",
        "it": "Configuratore del centro diurno"
      },
      "shareImage": {
        "pl": "assets/hauhaus-share-pl.webp",
        "en": "assets/hauhaus-share-en.webp",
        "it": "assets/hauhaus-share-it.webp"
      }
    },
    {
      "id": "piec",
      "shareImage": "assets/piec-social-pl.webp",
      "demoLanguage": "pl",
      "concept": true,
      "num": "07",
      "year": "2026",
      "categories": [
        "brand"
      ],
      "url": "demos/piec/index.html",
      "external": false,
      "shortName": {
        "pl": "PIEC®",
        "en": "PIEC®",
        "it": "PIEC®"
      },
      "cardTitle": {
        "pl": "PIEC® - Niegrzeczny chleb",
        "en": "PIEC® - No-Nonsense Sourdough",
        "it": "PIEC® – Pane a lievitazione naturale"
      },
      "cardDesc": {
        "pl": "Cztery wypieki, każdy z własną stroną. Z katalogu można przejść do zdjęć i opisów, a z karty produktu do pytań o składniki i zakwas.",
        "en": "Four bakes, each with its own page. Visitors can open a photo and description from the menu, then follow a link to questions about ingredients and sourdough.",
        "it": "Quattro prodotti, ciascuno con una pagina dedicata. Dal catalogo si accede a foto e descrizioni e da ogni scheda alle domande su ingredienti e lievito madre."
      },
      "title": {
        "pl": "PIEC® – strona piekarni i katalog wypieków",
        "en": "PIEC® – bakery website and product catalogue",
        "it": "PIEC® – sito del forno e catalogo dei prodotti"
      },
      "subtitle": {
        "pl": "Strona piekarni prowadzi od wypieku chleba na zakwasie do katalogu czterech produktów. Każdy ma własną kartę ze zdjęciem i odsyłaczem do FAQ.",
        "en": "The bakery site follows the sourdough process and presents four bakes. Each has a dedicated page with a photograph and a link to the FAQ.",
        "it": "Il sito racconta la lavorazione del pane a lievitazione naturale e presenta quattro prodotti. Ogni scheda contiene una foto e un link alle domande frequenti."
      },
      "tag": {
        "pl": "07 · Marka / Żywność",
        "en": "07 · Brand / Food",
        "it": "07 · Marca / Cibo"
      },
      "technology": {
        "pl": "HTML · CSS · JavaScript",
        "en": "HTML · CSS · JavaScript",
        "it": "HTML · CSS · JavaScript"
      },
      "sections": {
        "pl": [
          {
            "heading": "Ciemne tło, czerwony sygnet i gorący bochenek",
            "body": "Hasło „Niegrzeczny chleb” otwiera stronę. Czerwony sygnet pieca i mocna typografia nadają marce charakter, a zbliżenie bochenka pokazuje jego skórkę. Delikatna para sugeruje świeży wypiek. Odwiedzający może ją wstrzymać."
          },
          {
            "heading": "Od bochenka do całej oferty",
            "body": "Chleb Buntownik, Croissant Chaos, Brioche Baby i Bagietki Rebel mają osobne strony. Na każdej, pod zdjęciem i opisem wybranego wypieku, pokazuję pozostałe trzy. Można je porównać bez wracania do katalogu."
          },
          {
            "heading": "Animacje pokazują etapy i liczby",
            "body": "Na szerszym ekranie zdjęcie zmienia się przy przewijaniu etapów od wyrabiania do przełamania wypieku. Sekcja fermentacji odlicza wartości po wejściu w pole widzenia. Przy ograniczonym ruchu liczby pojawiają się od razu, a etapy występują ze zdjęciami w zwykłym układzie."
          },
          {
            "heading": "Osiem stron gotowych na hosting statyczny",
            "body": "HTML opisuje katalog, karty, historię piekarni i FAQ. CSS odpowiada za układ i parę, a natywny JavaScript za sterowanie animacją, przewijany proces i liczniki. Fonty i obrazy są w paczce, a hero korzysta z WebP w dwóch rozmiarach. Do wdrożenia wystarcza hosting plików statycznych."
          }
        ],
        "en": [
          {
            "heading": "A dark palette, a red oven emblem and a hot loaf",
            "body": "The Polish headline “Niegrzeczny chleb” opens the site. A red oven emblem and bold type give the bakery its character, while a close-up shows the loaf’s crust. A light plume of steam suggests a fresh bake. Visitors can pause it."
          },
          {
            "heading": "From a single loaf to the full range",
            "body": "Chleb Buntownik, Croissant Chaos, Brioche Baby and Bagietki Rebel each have their own page. Below the main image and description, visitors can explore the other three bakes without returning to the menu."
          },
          {
            "heading": "Motion follows the baking process",
            "body": "On wider screens, the process photo changes as visitors scroll from kneading to breaking open the bake. The fermentation figures count up as they come into view. With reduced motion enabled, the figures appear immediately and each step has its own photo in the page flow."
          },
          {
            "heading": "Eight pages for static hosting",
            "body": "HTML structures the catalogue, product pages, bakery story and FAQ. CSS handles the layout and steam, while vanilla JavaScript controls animation, the scrolling process and the counters. The site bundles its fonts and images, including two WebP sizes for the hero, for deployment on static hosting."
          }
        ],
        "it": [
          {
            "heading": "Fondo scuro, simbolo rosso e pane appena sfornato",
            "body": "Il titolo polacco «Niegrzeczny chleb» apre il sito. Il simbolo rosso del forno e la tipografia marcata danno carattere al marchio, mentre un primo piano mostra la crosta della pagnotta. Un filo di vapore evoca il pane appena sfornato e si può mettere in pausa."
          },
          {
            "heading": "Da un pane all’intero assortimento",
            "body": "Chleb Buntownik, Croissant Chaos, Brioche Baby e Bagietki Rebel hanno pagine dedicate. Sotto la foto e la descrizione di ciascun prodotto si trovano gli altri tre, da confrontare senza tornare al catalogo."
          },
          {
            "heading": "Il movimento segue le fasi della lavorazione",
            "body": "Sugli schermi più ampi la foto cambia durante lo scorrimento, dall’impasto all’apertura del pane. I numeri della fermentazione crescono quando entrano nell’area visibile. Con la riduzione del movimento attiva, i valori appaiono subito e ogni fase ha la propria foto accanto al testo."
          },
          {
            "heading": "Otto pagine pronte per un hosting statico",
            "body": "L’HTML struttura il catalogo, le pagine prodotto, la storia del forno e le FAQ. Il CSS gestisce layout e vapore; JavaScript nativo controlla l’animazione, le immagini delle fasi e i contatori. I file da pubblicare includono font e immagini, con due risoluzioni WebP per la foto di apertura."
          }
        ]
      },
      "industry": {
        "pl": "Gastronomia",
        "en": "Food & drink",
        "it": "Ristorazione"
      },
      "tool": {
        "pl": "Katalog wypieków",
        "en": "Bakery range guide",
        "it": "Guida ai prodotti del forno"
      },
      "seoTopic": {
        "pl": "Strona marki piekarniczej",
        "en": "Bakery brand website",
        "it": "Sito web per un forno artigianale"
      }
    },
    {
      "id": "more-dough",
      "shareImage": {
        "pl": "assets/more-dough-social-pl.webp",
        "en": "assets/more-dough-social-en.webp",
        "it": "assets/more-dough-social-it.webp"
      },
      "concept": true,
      "num": "08",
      "year": "2026",
      "categories": [
        "brand",
        "tools"
      ],
      "url": "demos/more-dough/index.html?blacha=pomidor%2Cpepperoni%2Cziemniak%2Cpomidor#blacha",
      "external": false,
      "shortName": {
        "pl": "More Dough",
        "en": "More Dough",
        "it": "More Dough"
      },
      "cardTitle": {
        "pl": "More Dough - pizzeria z kreatorem blachy",
        "en": "More Dough - pizza shop and interactive tray",
        "it": "More Dough – Pizzeria e teglia interattiva"
      },
      "cardDesc": {
        "pl": "Kreator sumuje ceny maksymalnie czterech kawałków. Skopiowany link otwiera tę samą blachę u znajomych, także gdy zostały na niej wolne miejsca.",
        "en": "The tray builder adds up the price of up to four slices. Friends opening the shared link see the same layout, including any empty spaces.",
        "it": "Il configuratore somma i prezzi di un massimo di quattro tranci. Aprendo il link condiviso, gli amici ritrovano la stessa teglia, compresi gli spazi liberi."
      },
      "title": {
        "pl": "More Dough - strona pizzerii i kreator blachy",
        "en": "More Dough - pizza website and tray builder",
        "it": "More Dough – Sito per pizzeria con configuratore della teglia"
      },
      "subtitle": {
        "pl": "Znajomi wybierają spośród trzech smaków, układają kawałki na wspólnej blasze i sprawdzają łączną cenę. Swój wybór mogą przesłać w jednym linku.",
        "en": "Friends choose from three flavours, fill a shared pizza tray and check the total. A single link lets everyone see the selection.",
        "it": "Un gruppo di amici può scegliere fra tre gusti, comporre una teglia, controllare il totale e condividere la scelta con un link."
      },
      "tag": {
        "pl": "08 · Gastronomia / Projekt koncepcyjny",
        "en": "08 · Food & drink / Concept project",
        "it": "08 · Ristorazione / Progetto concettuale"
      },
      "technology": {
        "pl": "Astro · TypeScript · CSS",
        "en": "Astro · TypeScript · CSS",
        "it": "Astro · TypeScript · CSS"
      },
      "sections": {
        "pl": [
          {
            "heading": "Od menu do wspólnego wyboru",
            "body": "Kto wpada tylko sprawdzić ofertę, od razu widzi trzy smaki, skład i cenę za kawałek. Kreator jest tuż pod menu. Pomaga ekipie ustalić wspólny wybór: można dodać do czterech kawałków, powtórzyć smak i od razu zobaczyć łączną cenę."
          },
          {
            "heading": "Co trafiło na blachę?",
            "body": "Blachę i kawałki widać z góry. W przykładowym zestawie są dwa kawałki z pomidorem, jeden z pepperoni i jeden z ziemniakami. Kliknięcie jednego kawałka zdejmuje go z blachy i od razu zmienia sumę."
          },
          {
            "heading": "Ten sam układ po otwarciu linku",
            "body": "Skrypt zapisuje w adresie smak i pozycję każdego kawałka. Przycisk kopiuje link, który można wkleić do rozmowy ze znajomymi. Odbiorcy widzą tę samą blachę i mogą zmienić skład. Wersja demonstracyjna służy do wspólnego wyboru, bez składania zamówienia."
          }
        ],
        "en": [
          {
            "heading": "From browsing the menu to choosing together",
            "body": "Anyone checking the menu can find all three flavours, ingredients and prices at a glance. The builder sits just below it. Friends can put up to four slices on a tray, repeat a flavour and see the total as they go."
          },
          {
            "heading": "What is on the tray?",
            "body": "The tray and slices share the same overhead view. Two tomato slices, one pepperoni and one potato fill all four places. Clicking a slice removes it and updates the total."
          },
          {
            "heading": "One link preserves the layout",
            "body": "The script saves each slice’s flavour and position in the URL. The customer copies a link into a group chat. Friends can open the same tray and change their selection. The demo has no checkout."
          }
        ],
        "it": [
          {
            "heading": "Dal menù alla scelta di gruppo",
            "body": "Nel menù si vedono subito tutti e tre i gusti, gli ingredienti e i prezzi. Subito sotto, il configuratore permette di mettere fino a quattro tranci in teglia, ripetere un gusto e controllare il totale."
          },
          {
            "heading": "Che cosa c’è nella teglia?",
            "body": "Ogni trancio si vede dall’alto, nella stessa prospettiva della teglia. Due tranci al pomodoro, uno al salame e uno alle patate occupano tutti i posti. Un clic rimuove un trancio e aggiorna il totale."
          },
          {
            "heading": "La stessa disposizione tramite link",
            "body": "Lo script salva il gusto e la posizione di ogni trancio nell’indirizzo. Il cliente copia il link nella chat di gruppo e gli amici possono aprire la stessa teglia e cambiare la scelta. La demo non prevede l’invio di ordini."
          }
        ]
      },
      "industry": {
        "pl": "Gastronomia",
        "en": "Food & drink",
        "it": "Ristorazione"
      },
      "tool": {
        "pl": "Kreator blachy pizzy",
        "en": "Shareable pizza tray builder",
        "it": "Configuratore per comporre la teglia"
      },
      "seoTopic": {
        "pl": "Strona pizzerii i kreator blachy",
        "en": "Pizza website and tray builder",
        "it": "Sito per pizzeria e configuratore della teglia"
      }
    },
    {
      "id": "dalej-razem",
      "concept": true,
      "num": "09",
      "year": "2026",
      "categories": [
        "brand",
        "tools"
      ],
      "url": "demos/dalej-razem/index.html",
      "external": false,
      "demoLanguage": "pl",
      "shortName": {
        "pl": "Dalej, razem",
        "en": "Dalej, razem",
        "it": "Dalej, razem"
      },
      "cardTitle": {
        "pl": "Dalej, razem – strona grupy wsparcia",
        "en": "Dalej, razem – support group website",
        "it": "Dalej, razem – sito per un gruppo di supporto"
      },
      "cardDesc": {
        "pl": "Najbliższy termin widać tuż pod zdjęciem sali. W kalendarzu można wybrać spotkanie, warsztat lub wyjazd i pobrać termin na telefon.",
        "en": "The next meeting date appears just below the room photo. Visitors can choose a meeting, workshop or trip and save it to their phone.",
        "it": "La data del prossimo incontro compare sotto la foto della sala. Dal calendario si può scegliere un incontro, un laboratorio o un’uscita e salvare la data sul telefono."
      },
      "title": {
        "pl": "Dalej, razem – kalendarz grupy wsparcia",
        "en": "Dalej, razem – a calendar for a support group",
        "it": "Dalej, razem – il calendario di un gruppo di supporto"
      },
      "subtitle": {
        "pl": "Strona grupy wsparcia po psychoterapii. Przed pierwszym spotkaniem można poznać zasady grupy, przejrzeć ćwiczenia i zapisać wybrany termin w kalendarzu.",
        "en": "A website for a support group after psychotherapy. Visitors can read the group guidelines, explore short exercises and save a meeting to their calendar.",
        "it": "Un sito per un gruppo di supporto dopo la psicoterapia. Prima del primo incontro si possono leggere le regole del gruppo, esplorare gli esercizi e salvare una data in calendario."
      },
      "tag": {
        "pl": "09 · Wsparcie i psychoedukacja",
        "en": "09 · Support and psychoeducation",
        "it": "09 · Supporto e psicoeducazione"
      },
      "technology": {
        "pl": "HTML · CSS · JavaScript",
        "en": "HTML · CSS · JavaScript",
        "it": "HTML · CSS · JavaScript"
      },
      "sections": {
        "pl": [
          {
            "heading": "Co zobaczę, zanim przyjdę?",
            "body": "Przed pierwszym spotkaniem można sprawdzić, kiedy grupa się zbiera i jak wygląda rozmowa. Pod zdjęciem sali widać datę i godzinę, a w sekcji o grupie można przeczytać o poufności i prawie do słuchania bez zabierania głosu."
          },
          {
            "heading": "Ćwiczenia między spotkaniami",
            "body": "Zdjęcia sali, notesu i lasu prowadzą przez stronę. Tekst można czytać od razu. W części warsztatowej wystarczy rozwinąć jedno z trzech pytań, żeby zobaczyć ćwiczenie dotyczące granic, wsparcia lub codzienności po terapii."
          },
          {
            "heading": "Termin we własnym kalendarzu",
            "body": "Wydarzenia można filtrować według rodzaju i miesiąca. „Dodaj do kalendarza” pobiera plik ICS z godziną w polskiej strefie czasowej. Pobranie pliku nie rezerwuje miejsca w grupie. W osobnym edytorze organizator może dodać cykl spotkań i przełożyć pojedynczy termin. Daty w demie są przykładowe."
          }
        ],
        "en": [
          {
            "heading": "What can I find out before I come?",
            "body": "Before attending, visitors can check when the group meets and what to expect. The date and time appear below the room photo. The group section explains confidentiality and makes it clear that people can simply listen."
          },
          {
            "heading": "Exercises between meetings",
            "body": "Photos of the room, a notebook and a woodland path guide visitors through the page. Text is available immediately. Each of three questions opens a short exercise about boundaries, asking for support or daily life after therapy."
          },
          {
            "heading": "Saving an event",
            "body": "Visitors filter events by month and type. Adding a date downloads an ICS file in the Europe/Warsaw time zone without reserving a place. A separate editor lets organisers create a series and reschedule individual meetings. All dates in the demo are examples."
          }
        ],
        "it": [
          {
            "heading": "Cosa posso sapere prima di partecipare?",
            "body": "Prima di partecipare si può verificare quando si riunisce il gruppo e come si svolge un incontro. Data e ora compaiono sotto la foto della sala. La sezione dedicata al gruppo spiega le regole di riservatezza e chiarisce che si può anche solo ascoltare."
          },
          {
            "heading": "Esercizi tra un incontro e l’altro",
            "body": "Le foto della sala, di un quaderno e di un sentiero nel bosco accompagnano la lettura. I testi sono subito visibili. Ciascuna delle tre domande apre un breve esercizio sui limiti personali, sulla richiesta di aiuto o sulla vita quotidiana dopo la terapia."
          },
          {
            "heading": "Salvare un evento",
            "body": "Gli eventi si filtrano per mese e tipo. Il pulsante scarica un file ICS con il fuso orario di Varsavia senza prenotare un posto. Un editor separato permette di creare una serie e spostare un singolo incontro. Le date della demo sono indicative."
          }
        ]
      },
      "industry": {
        "pl": "Wsparcie i psychoedukacja",
        "en": "Support and psychoeducation",
        "it": "Supporto e psicoeducazione"
      },
      "tool": {
        "pl": "Kalendarz wydarzeń i eksport ICS",
        "en": "Event calendar and ICS export",
        "it": "Calendario eventi ed esportazione ICS"
      },
      "seoTopic": {
        "pl": "Strona grupy wsparcia z kalendarzem",
        "en": "Support group website with a calendar",
        "it": "Sito per un gruppo di supporto con calendario"
      },
      "shareImage": "assets/dalej-razem-preview.webp"
    },
    {
      "id": "forma",
      "concept": true,
      "num": "10",
      "year": "2026",
      "categories": [
        "brand",
        "tools",
        "react"
      ],
      "url": "demos/forma/index.html",
      "external": false,
      "demoLanguage": "pl",
      "shortName": {
        "pl": "FORMA",
        "en": "FORMA",
        "it": "FORMA"
      },
      "cardTitle": {
        "pl": "FORMA – konfigurator mebli",
        "en": "FORMA – furniture configurator",
        "it": "FORMA – configuratore di mobili"
      },
      "cardDesc": {
        "pl": "Klient wybiera komodę lub stół, dopasowuje wymiary i sprawdza detale na rysunku. Gotowy projekt może zapisać jako PDF lub wysłać do wyceny.",
        "en": "Customers choose a sideboard or table, adjust the dimensions and check the drawing. They can save the design as a PDF or request a quote by email.",
        "it": "Chi sceglie una madia o un tavolo può modificare le misure e controllare il disegno. Poi può salvare il progetto in PDF o chiedere un preventivo via email."
      },
      "title": {
        "pl": "FORMA – od wyboru mebla do wyceny",
        "en": "FORMA – from choosing furniture to requesting a quote",
        "it": "FORMA – dalla scelta del mobile al preventivo"
      },
      "subtitle": {
        "pl": "Czy stół zmieści się w jadalni? Jak będzie wyglądać komoda z czterema szufladami? Konfigurator pokazuje, jak każda zmiana wpływa na proporcje mebla.",
        "en": "Will the table fit in the dining room? How would the sideboard look with four drawers? The configurator shows how each choice changes the proportions of the piece.",
        "it": "Il tavolo entrerà in sala da pranzo? Come sarà la madia con quattro cassetti? Il configuratore mostra come ogni scelta modifica le proporzioni del mobile."
      },
      "tag": {
        "pl": "10 · Meble na wymiar",
        "en": "10 · Custom furniture",
        "it": "10 · Mobili su misura"
      },
      "technology": {
        "pl": "Astro · React · Tailwind CSS · GSAP",
        "en": "Astro · React · Tailwind CSS · GSAP",
        "it": "Astro · React · Tailwind CSS · GSAP"
      },
      "sections": {
        "pl": [
          {
            "heading": "Dwa modele, trzy wykończenia",
            "body": "Na początku można porównać komodę Linea i stół Onda w trzech wykończeniach drewna. Podczas przewijania model rozkłada się na części. Strzałki pozwalają zatrzymać się przy szufladach lub sprawdzić, jak blat łączy się z podstawami."
          },
          {
            "heading": "Jak zmieni się kształt mebla?",
            "body": "Przesunięcie suwaka od razu zmienia rysunek. W komodzie można dobrać liczbę szuflad i uchwyty, a w stole grubość blatu i wykończenie kolumn. Przy przełączaniu modeli każdy zachowuje własne ustawienia."
          },
          {
            "heading": "Jeden projekt dla klienta i pracowni",
            "body": "Link odtwarza wybrany wariant na innym urządzeniu. Karta PDF zawiera rysunek, wymiary i kod projektu. Przycisk wyceny otwiera w programie pocztowym szkic wiadomości ze specyfikacją. Klient sam decyduje, kiedy ją wysłać."
          }
        ],
        "en": [
          {
            "heading": "Two designs, three finishes",
            "body": "Visitors can compare the Linea sideboard and Onda table in three wood finishes. Scrolling separates each piece into its parts. Arrow controls let visitors inspect the drawers or see how the tabletop attaches to its bases."
          },
          {
            "heading": "Checking the proportions",
            "body": "The drawing updates as the customer moves a slider. They can choose the number of drawers and handles for the sideboard or the thickness of the top and the finish of the table legs. Each model keeps its settings when they switch between the two."
          },
          {
            "heading": "Sharing the design with the workshop",
            "body": "A link restores the design on another device. The PDF includes a drawing, measurements and a project code. Requesting a quote opens an email draft with the specifications so the customer can review it before sending."
          }
        ],
        "it": [
          {
            "heading": "Due modelli, tre finiture",
            "body": "Si possono confrontare la madia Linea e il tavolo Onda in tre finiture di legno. Scorrendo la pagina, i componenti si separano. Le frecce permettono di soffermarsi sui cassetti o di vedere come il piano si fissa alle basi."
          },
          {
            "heading": "Controllare le proporzioni",
            "body": "Il disegno si aggiorna mentre si regolano le misure. Per la madia si scelgono il numero di cassetti e le maniglie, per il tavolo lo spessore del piano e la finitura delle colonne. Ogni modello mantiene le proprie impostazioni quando si passa da uno all’altro."
          },
          {
            "heading": "Condividere il progetto con la falegnameria",
            "body": "Un link riapre la configurazione su un altro dispositivo. La scheda PDF contiene disegno, misure e codice del progetto. La richiesta di preventivo apre una bozza nel programma di posta con tutti i dettagli da controllare prima dell’invio."
          }
        ]
      },
      "industry": {
        "pl": "Meble na wymiar",
        "en": "Custom furniture",
        "it": "Mobili su misura"
      },
      "tool": {
        "pl": "Konfigurator z kartą PDF",
        "en": "Configurator with PDF export",
        "it": "Configuratore con esportazione PDF"
      },
      "seoTopic": {
        "pl": "Konfigurator mebli na wymiar z kartą PDF",
        "en": "Custom furniture configurator with PDF export",
        "it": "Configuratore di mobili su misura con scheda PDF"
      },
      "shareImage": {
        "pl": "assets/forma-pl.webp",
        "en": "assets/forma-en.webp",
        "it": "assets/forma-it.webp"
      }
    },
    {
      "id": "turlaj",
      "concept": true,
      "num": "11",
      "year": "2026",
      "categories": [
        "tools",
        "react"
      ],
      "url": "demos/turlaj/index.html",
      "external": false,
      "demoLanguage": "pl",
      "liveLabel": {
        "pl": "Otwórz aplikację",
        "en": "Open app",
        "it": "Apri l’app"
      },
      "shortName": {
        "pl": "Turlaj!",
        "en": "Turlaj!",
        "it": "Turlaj!"
      },
      "cardTitle": {
        "pl": "Turlaj! – w co dziś gramy?",
        "en": "Turlaj! – what shall we play?",
        "it": "Turlaj! – a cosa giochiamo?"
      },
      "cardDesc": {
        "pl": "Gracze podają liczbę osób, czas i nastrój. Mogą przypiąć jedną z trzech propozycji, wymienić pozostałe i wysłać znajomym link do całego zestawu.",
        "en": "Players choose their group size, time limit and mood. They can pin a favourite, deal new games into the other slots and share all three picks with friends.",
        "it": "I giocatori indicano in quanti sono, quanto tempo hanno e di cosa hanno voglia. Possono tenere una proposta, cambiare le altre due e condividere la selezione con un link."
      },
      "title": {
        "pl": "Turlaj! – jak wybrać grę na wspólny wieczór",
        "en": "Turlaj! – picking a game for game night",
        "it": "Turlaj! – come scegliere un gioco per la serata"
      },
      "subtitle": {
        "pl": "Cztery osoby, godzina do końca wieczoru. W co zdążymy zagrać? Turlaj! dobiera gry do składu grupy i pomaga porównać trzy tytuły naraz.",
        "en": "Four friends have an hour left. Which games can they finish in time? Turlaj! narrows the choices and lets the group compare three titles at a time.",
        "it": "Quattro amici e un’ora a disposizione. A cosa si fa in tempo a giocare? Turlaj! propone giochi adatti al gruppo e permette di confrontare tre titoli alla volta."
      },
      "tag": {
        "pl": "11 · Gry planszowe",
        "en": "11 · Tabletop games",
        "it": "11 · Giochi da tavolo"
      },
      "technology": {
        "pl": "HTML · CSS · JavaScript · SVG",
        "en": "HTML · CSS · JavaScript · SVG",
        "it": "HTML · CSS · JavaScript · SVG"
      },
      "sections": {
        "pl": [
          {
            "heading": "Co zmienia dodatkowe pół godziny?",
            "body": "Zacząłem od dwóch pytań, które padają przy stole. Ile osób gra i ile mamy czasu? Gdy cztery osoby mają pół godziny, z 60 gier w katalogu zostaje 21. Aplikacja od razu podpowiada, że dodatkowe 30 minut daje do wyboru jeszcze 11 tytułów."
          },
          {
            "heading": "Jedna gra zostaje, szukamy dalej",
            "body": "Grupa może mieć ochotę na współpracę albo na odrobinę rywalizacji. Po wyborze nastroju gracze widzą do trzech równorzędnych kart. Na każdej w tym samym miejscu umieściłem liczbę osób, czas i trudność zasad. Pinezka zatrzymuje wybrany tytuł, a kolejne rozdanie wymienia pozostałe."
          },
          {
            "heading": "Kto zaczyna?",
            "body": "Po kliknięciu „Gramy!” otwiera się panel „Przy stole”. Można wylosować pierwszego gracza, podzielić grupę na drużyny, rzucić kostką i zapisywać punkty. Stoper działa także po zwinięciu panelu. Wyniki zostają w tej samej karcie przeglądarki po odświeżeniu strony."
          }
        ],
        "en": [
          {
            "heading": "What does another half hour buy us?",
            "body": "I started with two questions. How many people are playing, and how much time do they have? Of the 60 games in the catalogue, 21 fit a group of four with half an hour to spare. Allowing an hour adds 11 more. Players see that difference before changing the time limit."
          },
          {
            "heading": "Keep one game and deal again",
            "body": "Some groups want to work together. Others are in the mood for a little competition. Once they choose a mood, players see up to three equally sized cards. I put the player count, playing time and rules complexity in the same place on each card. Pinning a favourite keeps it in place while the other picks change."
          },
          {
            "heading": "Who goes first?",
            "body": "Choosing “Gramy!” opens the “Przy stole” panel. The group can pick a starting player at random, split into teams, roll dice and keep score. The stopwatch keeps running when the panel is closed. Scores survive a refresh in the same browser tab."
          }
        ],
        "it": [
          {
            "heading": "Cosa cambia con mezz’ora in più?",
            "body": "Sono partito da due domande. In quanti giochiamo e quanto tempo abbiamo? Dei 60 giochi in catalogo, 21 sono adatti a quattro persone con mezz’ora a disposizione. Con un’ora se ne aggiungono altri 11. Il gruppo vede la differenza prima di cambiare il limite di tempo."
          },
          {
            "heading": "Teniamo questo e cambiamo gli altri",
            "body": "C’è chi ha voglia di collaborare e chi preferisce un po’ di competizione. Dopo la scelta, compaiono fino a tre schede di pari dimensioni. Ho messo il numero di giocatori, la durata e la difficoltà delle regole sempre nella stessa posizione. La puntina permette di tenere un titolo e sostituire gli altri."
          },
          {
            "heading": "Chi comincia?",
            "body": "Con il pulsante “Gramy!” si apre il pannello “Przy stole”. Il gruppo può sorteggiare chi comincia, formare le squadre, tirare i dadi e segnare i punti. Il cronometro continua a scorrere anche quando il pannello è chiuso. I punteggi restano disponibili se si ricarica la pagina nella stessa scheda del browser."
          }
        ]
      },
      "industry": {
        "pl": "Gry planszowe",
        "en": "Tabletop games",
        "it": "Giochi da tavolo"
      },
      "tool": {
        "pl": "Dobór gier i licznik punktów",
        "en": "Game finder and scorekeeper",
        "it": "Scelta del gioco e segnapunti"
      },
      "seoTopic": {
        "pl": "Aplikacja do wyboru gier planszowych",
        "en": "Tabletop game finder and scorekeeper",
        "it": "App per scegliere i giochi da tavolo"
      },
      "shareImage": "assets/turlaj-preview.webp"
    },
    {
      "id": "daruma",
      "concept": true,
      "num": "12",
      "year": "2026",
      "categories": [
        "tools"
      ],
      "url": "demos/daruma/index.html",
      "external": false,
      "demoLanguage": "pl",
      "liveLabel": {
        "pl": "Otwórz aplikację",
        "en": "Open app",
        "it": "Apri l’app"
      },
      "shortName": {
        "pl": "Daruma",
        "en": "Daruma",
        "it": "Daruma"
      },
      "cardTitle": {
        "pl": "Daruma – rytuał intencji",
        "en": "Daruma – a ritual for setting goals",
        "it": "Daruma – il rito delle intenzioni"
      },
      "cardDesc": {
        "pl": "Pierwsze oko malujesz, gdy wyznaczasz cel. Drugie, gdy go osiągniesz. W międzyczasie na wirtualnej półce zapisujesz kolejne kroki i notatki.",
        "en": "Paint one eye when you set a goal and the other when you reach it. In between, visit your virtual shelf to tick off milestones and jot down notes.",
        "it": "Dipingi un occhio quando scegli un obiettivo e l’altro quando lo raggiungi. Nel frattempo, sulla mensola virtuale puoi segnare le tappe e prendere appunti."
      },
      "title": {
        "pl": "Daruma – od intencji do drugiego oka",
        "en": "Daruma – from a first intention to the second eye",
        "it": "Daruma – dall’intenzione al secondo occhio"
      },
      "subtitle": {
        "pl": "Jak zachęcić do powrotu do własnego postanowienia? Na półce czeka Daruma z jednym okiem. To użytkownik decyduje, kiedy domalować drugie.",
        "en": "What brings someone back to a goal? A Daruma with one painted eye waits on the shelf. Its owner decides when to paint the other.",
        "it": "Cosa ci fa tornare a un proposito? Sulla mensola ci aspetta una Daruma con un solo occhio dipinto. Sta a noi decidere quando dipingere l’altro."
      },
      "tag": {
        "pl": "12 · Rozwój osobisty",
        "en": "12 · Personal development",
        "it": "12 · Crescita personale"
      },
      "technology": {
        "pl": "HTML · CSS · JavaScript · SVG · Canvas",
        "en": "HTML · CSS · JavaScript · SVG · Canvas",
        "it": "HTML · CSS · JavaScript · SVG · Canvas"
      },
      "sections": {
        "pl": [
          {
            "heading": "Po co wybierać kolor?",
            "body": "Zaprojektowałem rytuał wokół jednej figurki. Podczas przewijania zmienia się krajobraz, a Daruma zostaje w polu widzenia. Każdy z siedmiu kolorów ma krótkie objaśnienie. Po wyborze nadajesz figurce imię, wpisujesz cel i ruchem palca lub myszy malujesz jej lewe oko."
          },
          {
            "heading": "Co widać po powrocie?",
            "body": "Każda Daruma ma własną listę etapów i dziennik. Aplikacja zapisuje je w tej przeglądarce, więc po powrocie na tym samym urządzeniu możesz kontynuować bez logowania. Gdy osiągniesz cel, malujesz drugie oko i na ekranie opadają płatki wiśni."
          },
          {
            "heading": "Figurka na własne biurko",
            "body": "W konfiguratorze możesz zachować wybrany kolor, porównać trzy rozmiary i dodać napis na drewnianej tabliczce ema lub spodzie figurki. Cena zmienia się wraz z wyborem dodatków. Wersja demonstracyjna pozwala pobrać specyfikację bez płatności i wysyłki."
          }
        ],
        "en": [
          {
            "heading": "Why start with colour?",
            "body": "I built the ritual around a single figure. As you scroll, the landscape shifts and the Daruma stays in view. A short note explains each of the seven colours. Pick one, give the figure a name, write down a goal and paint its left eye with a finger or mouse."
          },
          {
            "heading": "What happens when you return?",
            "body": "Each Daruma has a journal and a list of milestones. The app saves both in your browser, so you can pick up where you left off on the same device without signing in. When you reach your goal, paint the second eye and cherry blossoms drift across the screen."
          },
          {
            "heading": "A Daruma for your desk",
            "body": "The configurator carries over your chosen colour. You can compare three sizes and add an inscription to a wooden ema plaque or the base of the figure. The price updates as you choose extras. The demo lets you download the specifications without payment or shipping."
          }
        ],
        "it": [
          {
            "heading": "Perché partire dal colore?",
            "body": "Ho costruito il rito attorno a un’unica statuetta. Mentre scorri la pagina, cambia il paesaggio e la Daruma resta in vista. Una breve nota spiega il significato di ciascuno dei sette colori. Scegline uno, dai un nome alla Daruma, scrivi il tuo obiettivo e dipingi il suo occhio sinistro con il dito o il mouse."
          },
          {
            "heading": "Cosa trovi al ritorno?",
            "body": "Ogni Daruma ha un diario e una lista di tappe. L’app salva tutto nel browser, così sullo stesso dispositivo puoi riprendere da dove avevi lasciato senza accedere a un account. Quando raggiungi l’obiettivo, dipingi il secondo occhio e sullo schermo cadono petali di ciliegio."
          },
          {
            "heading": "Una Daruma per la scrivania",
            "body": "Il configuratore mantiene il colore scelto. Puoi confrontare tre misure e aggiungere una scritta su una tavoletta di legno ema o sulla base della statuetta. Il prezzo si aggiorna in base agli extra. La demo permette di scaricare la scheda della statuetta senza pagamenti né spedizioni."
          }
        ]
      },
      "industry": {
        "pl": "Rozwój osobisty",
        "en": "Personal development",
        "it": "Crescita personale"
      },
      "tool": {
        "pl": "Dziennik celów i konfigurator figurki",
        "en": "Goal journal and figure configurator",
        "it": "Diario degli obiettivi e configuratore"
      },
      "seoTopic": {
        "pl": "Interaktywny dziennik celów",
        "en": "Interactive goal journal",
        "it": "Diario interattivo degli obiettivi"
      },
      "shareImage": "assets/daruma-preview.webp"
    }
  ]
};
