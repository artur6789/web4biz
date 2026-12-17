function caseStudyApp() {
      const shared = window.WEB4BIZ_DATA || {};
      const sharedProjects = shared.projects;

      const images = JSON.parse(document.documentElement.dataset.caseImages || '{}');
      const casesMap = {};
      const projectOrder = [];
      sharedProjects.forEach((p) => {
        casesMap[p.id] = p;
        projectOrder.push(p.id);
      });

      const requestedProject = web4bizSeo.route().project;
      const initialProject = casesMap[requestedProject] ? requestedProject : projectOrder[0];

      return {
        direction: document.documentElement.dataset.theme,
        mobileMenuOpen: false,
        lang: web4bizSeo.language(),
        scrollProgress: 0,
        projectId: initialProject,
        projectOrder: projectOrder,
        cases: casesMap,

        // Snapshot of eight example road distances from the AD REM T2 map.
        // The live site calculates the current city-centre distances with OSRM.
        selectedCityIdx: 1,
        heroCities: [
          { id: 'ams', x: 295, y: 235, km: 1197, country: 'NL', name: { pl: 'Amsterdam', en: 'Amsterdam', it: 'Amsterdam' } },
          { id: 'ber', x: 418, y: 222, km: 571, country: 'DE', name: { pl: 'Berlin', en: 'Berlin', it: 'Berlino' } },
          { id: 'mil', x: 375, y: 365, km: 1497, country: 'IT', name: { pl: 'Mediolan', en: 'Milan', it: 'Milano' } },
          { id: 'par', x: 245, y: 285, km: 1590, country: 'FR', name: { pl: 'Paryż', en: 'Paris', it: 'Parigi' } },
          { id: 'vie', x: 468, y: 318, km: 663, country: 'AT', name: { pl: 'Wiedeń', en: 'Vienna', it: 'Vienna' } },
          { id: 'prg', x: 438, y: 270, km: 741, country: 'CZ', name: { pl: 'Praga', en: 'Prague', it: 'Praga' } },
          { id: 'sto', x: 485, y: 120, km: 1939, country: 'SE', name: { pl: 'Sztokholm', en: 'Stockholm', it: 'Stoccolma' } },
          { id: 'mad', x: 155, y: 395, km: 2859, country: 'ES', name: { pl: 'Madryt', en: 'Madrid', it: 'Madrid' } },
        ],

        // Interaktywne demo diagnostyki dla 玄 GEMBA
        gembaDemoIdx: 0,
        gembaDemos: [
          {
            id: 'changeover',
            symptom: {
              pl: '„Przezbrojenie maszyny zjada całe popołudnie”',
              en: '“Changeovers eat a whole afternoon of capacity”',
              it: "“I cambi di produzione occupano un intero pomeriggio”"
            },
            waste: { pl: 'Strata: Oczekiwanie (Muda)', en: 'Waste: Waiting (Muda)', it: "Spreco: attesa (muda)" },
            method: {pl:'SMED (Shingo)', en:'SMED (Shingo)', it: "SMED (Shingo)"}
          },
          {
            id: 'defect',
            symptom: {
              pl: '„Ten sam defekt wraca na kontroli końcowej”',
              en: '“The same defect keeps coming back at final inspection”',
              it: "“Lo stesso difetto continua a tornare all’ispezione”"
            },
            waste: { pl: 'Strata: Defekty (Muda)', en: 'Waste: Defects (Muda)', it: "Spreco: difetti (muda)" },
            method: { pl: 'Poka-yoke', en: 'Poka-yoke', it: 'Poka-yoke' }
          }
        ],

        // Interaktywny symulator ładunku KUBATURA B2B
        kubaturaPreset: 'corp',
        kubaturaItems: [
          { id: 'desk', name: { pl: 'Stanowisko z fotelem i 2 monitorami', en: 'Desk, chair and two monitors', it: "Scrivania, sedia e due monitor" }, m3: 1.4, kg: 65, qty: 8 },
          { id: 'cab',  name: { pl: 'Szafa aktowa RODO (pełna)', en: 'Loaded GDPR Filing Cabinet', it: "Armadio pieno per documenti riservati (GDPR)" }, m3: 1.1, kg: 145, qty: 5 },
          { id: 'safe', name: { pl: 'Sejf ognioodporny', en: 'Fireproof safe', it: "Cassaforte ignifuga" }, m3: 0.9, kg: 420, qty: 2 }
        ],

        get projectsCount() {
          return this.projectOrder.length;
        },

        get backProjectsLabel() {
          return this.lang === 'it' ? `Tutti i progetti (${this.projectsCount})` : this.lang === 'pl' ? `Wszystkie projekty (${this.projectsCount})` : `All projects (${this.projectsCount})`;
        },

        get kubaturaTotalM3() {
          return this.kubaturaItems.reduce((s, i) => s + i.m3 * i.qty, 0);
        },
        get kubaturaTotalKg() {
          return this.kubaturaItems.reduce((s, i) => s + i.kg * i.qty, 0);
        },
        get kubaturaTrips() {
          if (this.kubaturaTotalM3 === 0 && this.kubaturaTotalKg === 0) return 1;
          return Math.max(1, Math.ceil(this.kubaturaTotalM3 / 24), Math.ceil(this.kubaturaTotalKg / 3500));
        },
        get kubaturaVolPct() {
          if (this.kubaturaTotalM3 === 0) return 0;
          return Math.min(100, Math.round((this.kubaturaTotalM3 / (this.kubaturaTrips * 24)) * 100));
        },
        get kubaturaKgPct() {
          if (this.kubaturaTotalKg === 0) return 0;
          return Math.min(100, Math.round((this.kubaturaTotalKg / (this.kubaturaTrips * 3500)) * 100));
        },
        get kubaturaOverload() {
          return this.kubaturaKgPct >= 88;
        },
        get kubaturaActiveSlots() {
          const pct = Math.max(this.kubaturaVolPct, this.kubaturaKgPct);
          if (pct === 0) return 0;
          return Math.max(1, Math.min(15, Math.round((pct / 100) * 15)));
        },
        applyKubaturaPreset(type) {
          this.kubaturaPreset = type;
          const map = {
            small:   { desk: 6, cab: 2, safe: 1 },
            corp:    { desk: 8, cab: 5, safe: 2 },
            archive: { desk: 2, cab: 12, safe: 4 },
            clear:   { desk: 0, cab: 0, safe: 0 }
          }[type];
          if (!map) return;
          this.kubaturaItems.forEach(i => { i.qty = map[i.id] ?? 0; });
        },
        setKubaturaTargetSlots(targetIdx) {
          this.kubaturaPreset = 'custom';
          const level = this.kubaturaActiveSlots === targetIdx ? targetIdx - 1 : targetIdx;
          const exactLoad = [
            [0, 0, 0], // 0 slots
            [1, 0, 0], // 1 slot
            [1, 0, 1], // 2 slots
            [2, 1, 1], // 3 slots
            [3, 2, 0], // 4 slots
            [5, 0, 1], // 5 slots
            [4, 2, 2], // 6 slots
            [5, 3, 1], // 7 slots
            [6, 4, 0], // 8 slots
            [5, 5, 2], // 9 slots
            [7, 4, 2], // 10 slots
            [8, 5, 1], // 11 slots
            [7, 6, 3], // 12 slots
            [9, 5, 3], // 13 slots
            [10, 6, 2], // 14 slots
            [9, 7, 4], // 15 slots
          ][Math.max(0, Math.min(15, level))];
          this.kubaturaItems[0].qty = exactLoad[0];
          this.kubaturaItems[1].qty = exactLoad[1];
          this.kubaturaItems[2].qty = exactLoad[2];
        },

        get currentCase() {
          return this.cases[this.projectId] || this.cases[this.projectOrder[0]];
        },

        get activeCity() {
          return this.heroCities[this.selectedCityIdx] || this.heroCities[0];
        },

        get nextProjectId() {
          const idx = this.projectOrder.indexOf(this.projectId);
          return this.projectOrder[(idx + 1) % this.projectOrder.length];
        },


        updateDocumentTitle() {
          web4bizSeo.apply('case-study', this.lang, this.currentCase);
          const image = images[this.projectId] || images.default;
          if (!image) return;
          document.querySelector('meta[property="og:image"]').content = image.url;
          document.querySelector('meta[property="og:image:alt"]').content = image.alt;
          document.querySelector('meta[name="twitter:image"]').content = image.url;
        },

        selectProject(id, pushHistory = true) {
          if (!this.cases[id]) return;
          this.projectId = id;
          if (this.$refs.demo) this.$refs.demo.open = false;
          this.updateDocumentTitle();

          if (pushHistory) web4bizSeo.updateUrl('case-study', this.lang, id, true);
        },

        onSwitcherKeydown(e, idx) {
          let nextIdx = null;
          if (e.key === 'ArrowRight') {
            nextIdx = (idx + 1) % this.projectOrder.length;
          } else if (e.key === 'ArrowLeft') {
            nextIdx = (idx - 1 + this.projectOrder.length) % this.projectOrder.length;
          }
          if (nextIdx !== null) {
            e.preventDefault();
            this.selectProject(this.projectOrder[nextIdx]);
            this.$nextTick(() => {
              const tabs = this.$refs.switcherList?.querySelectorAll('[role="tab"]');
              if (tabs && tabs[nextIdx]) tabs[nextIdx].focus();
            });
          }
        },

        setDirection(dir) {
          document.documentElement.classList.add('theme-selected');
          this.direction = dir;
          try { localStorage.setItem('w4b_theme', dir); } catch { /* Keep the selection for this visit. */ }
        },

        init() {
          this.updateDocumentTitle();

          window.addEventListener('popstate', () => {
            this.lang = web4bizSeo.language();
            const requested = web4bizSeo.route().project;
            const nextId = this.cases[requested] ? requested : this.projectOrder[0];
            this.selectProject(nextId, false);
          });

          window.addEventListener('scroll', () => {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            this.scrollProgress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
          }, { passive: true });
        }
      };
    }
