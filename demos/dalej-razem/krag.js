(() => {
  const root = document.documentElement;
  const header = document.querySelector('header');
  const navCapsule = header.querySelector('.nav-capsule');
  const navSlider = header.querySelector('.nav-slider');
  const journey = document.querySelector('.journey');
  const story = journey.querySelector('.story');
  const stage = journey.querySelector('.story-stage');
  const glow = stage.querySelector('.stage-glow');
  const trailView = stage.querySelector('.trail-view');
  const object = stage.querySelector('.story-object');
  const chapters = [...story.querySelectorAll('.story-chapter')];
  const numberedChapters = [...journey.querySelectorAll('[data-chapter]')];
  const closing = story.querySelector('.closing');
  const closingHeading = closing.querySelector('h2');
  const sections = [...journey.querySelectorAll('[data-scene]')];
  const calendar = sections[0];
  const calendarCard = calendar.querySelector('.calendar');
  const trip = journey.querySelector('#wyjazdy');
  const readingContent = journey.querySelector('#materialy .reading');
  const toggle = document.querySelector('.motion-switch');
  const toggleState = toggle.querySelector('.motion-state');
  const chapterBadgeNum = header.querySelector('.chapter-badge-num');
  const railLinks = [...journey.querySelectorAll('.story-rail a')];
  const studyDetails = [...journey.querySelectorAll('#materialy details[data-study-index]')];
  const cursorAura = document.querySelector('.cursor-aura');
  const preferences = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const links = [...header.querySelectorAll('.nav-capsule a')].map(link => [link, document.querySelector(link.hash)]);
  const revealTargets = [
    ...story.querySelectorAll('.story-chapter:not(.opening) .story-copy'),
    ...calendar.querySelectorAll('.content-grid > *'),
    ...journey.querySelectorAll('.editorial-scene .reading'),
    journey.querySelector('.journey-footer .footer'),
  ].filter(Boolean);
  let pendingReveals = [...revealTargets];

  const bootStarted = performance.now();
  let stageReady = false;
  function releaseStageCurtain() {
    if (stageReady) return;
    stageReady = true;
    const elapsed = performance.now() - bootStarted;
    const wait = targetScroll > 40 ? 0 : Math.max(0, 320 - elapsed);
    setTimeout(() => {
      root.classList.add('stage-ready');
      if (introStart === 0) introStart = performance.now();
    }, wait);
  }
  if (root.classList.contains('stage-boot')) {
    setTimeout(releaseStageCurtain, 780);
  } else {
    stageReady = true;
  }

  let renderModel;
  let triedModel = false;
  let active = false;
  let enabled = true;
  let frame = null;
  let lastTime = 0;
  let targetScroll = window.scrollY;
  let smoothScroll = targetScroll;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let clientPointerX = -999;
  let clientPointerY = -999;
  let auraX = -999;
  let auraY = -999;
  let pointerInside = false;
  let pointerInteractive = false;
  let targetStudyFocus = 0;
  let studyFocus = 0;
  let introStart = targetScroll > 40 ? -1 : 0;
  const introDuration = 950;
  let layout = null;
  let calendarBounds = null;
  let revealObserver = null;
  let lastChapterCode = '';
  let activeNavLink = null;
  let hoveredNavLink = null;

  const gather = { orbit: 0, height: 2.94, zoom: 5.95, spacing: 1, x: .735, y: .49, tone: [42, 32, 27] };
  const workshopView = { orbit: .74, height: 2.08, zoom: 3.65, spacing: 1.72, x: .73, y: .50, tone: [30, 21, 18], atelier: 1 };
  const readingView = { ...workshopView, tone: [27, 19, 16], study: 1 };
  const tripView = { ...readingView, tone: [24, 18, 16], travel: 1 };
  const footerTone = [20, 15, 14];
  const views = {
    calendar: { orbit: .28, height: 3.92, zoom: 6.1, spacing: 1.04, x: .735, y: .50, tone: [72, 52, 41] },
    meeting: { orbit: -.12, height: 2.88, zoom: 5.8, spacing: .94, x: .735, y: .52, tone: [76, 55, 44] },
    workshop: workshopView,
    reading: readingView,
    trip: tripView,
  };

  const clamp = value => Math.max(0, Math.min(1, value));
  const clampRange = (value, min, max) => Math.max(min, Math.min(max, value));
  const mix = (a, b, t) => a + (b - a) * t;
  const colorAt = (from, to, t) => from.map((value, i) => mix(value, to[i], t));
  const rgb = color => 'rgb(' + color.map(Math.round).join(' ') + ')';
  const easeOutExpo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)));
  function ease(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  }
  function smoothSmoother(value) {
    const t = clamp(value);
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  function updateNavSlider(target) {
    if (!navCapsule || !navSlider || !layout) return;
    const item = layout.navMetrics.find(entry => entry.link === target);
    if (!item || item.width === 0) {
      navCapsule.classList.remove('has-slider');
      return;
    }
    navSlider.style.transform = `translate3d(${item.left}px, 0, 0)`;
    navSlider.style.width = `${item.width}px`;
    navCapsule.classList.add('has-slider');
  }

  function measureLayout() {
    const scrollY = window.scrollY;
    const headerHeight = header.offsetHeight;
    const screenWidth = root.clientWidth;
    const screenHeight = root.clientHeight;
    const stageWidth = stage.clientWidth || screenWidth;
    const stageHeight = stage.clientHeight || Math.max(490, screenHeight);
    const scrollMax = Math.max(0, root.scrollHeight - screenHeight);
    const storyTop = story.getBoundingClientRect().top + scrollY;
    const closingOffset = closing.offsetTop;
    const tripRect = trip.getBoundingClientRect();
    const readingRect = readingContent.getBoundingClientRect();
    if (calendarCard) {
      const cr = calendarCard.getBoundingClientRect();
      calendarBounds = { left: cr.left, docTop: cr.top + scrollY, width: cr.width, height: cr.height };
    } else {
      calendarBounds = null;
    }

    const sectionMetrics = sections.map(section => ({
      el: section,
      scene: section.dataset.scene,
      docTop: section.getBoundingClientRect().top + scrollY,
    }));
    const chapterMetrics = chapters.map(chapter => ({
      copy: chapter.querySelector('.story-copy'),
      docTop: chapter.getBoundingClientRect().top + scrollY,
      height: chapter.offsetHeight,
    }));
    const milestoneMetrics = numberedChapters.map(el => ({
      code: el.dataset.chapter || '01',
      id: el.id || '',
      docTop: el.getBoundingClientRect().top + scrollY,
    }));
    const linkTargets = links.map(([link, target]) => [
      link,
      target,
      target ? target.getBoundingClientRect().top + scrollY : 0,
    ]);
    const navMetrics = links.map(([link]) => ({
      link,
      left: link.offsetLeft,
      width: link.offsetWidth,
    }));
    const readingAreas = [...journey.querySelectorAll('.editorial-scene .reading')];
    const maxReadingRight = readingAreas.reduce((max, el) => Math.max(max, el.getBoundingClientRect().right), 0);
    const desktopSafeLeft = Math.max(calendarCard.getBoundingClientRect().right, maxReadingRight) + 28;
    const closingCopyLeft = closingHeading ? closingHeading.getBoundingClientRect().left : screenWidth * .59;

    layout = {
      headerHeight,
      screenWidth,
      screenHeight,
      stageWidth,
      stageHeight,
      scrollMax,
      storyTop,
      closingOffset,
      objectLeft: object.offsetLeft,
      objectTop: object.offsetTop,
      objectWidth: object.clientWidth,
      objectHeight: object.clientHeight,
      tripTopDoc: tripRect.top + scrollY,
      tripHeight: Math.max(1, trip.offsetHeight),
      readingTopDoc: readingRect.top + scrollY,
      readingBottomDoc: readingRect.bottom + scrollY,
      desktopSafeLeft,
      closingCopyLeft,
      sectionMetrics,
      chapterMetrics,
      milestoneMetrics,
      linkTargets,
      navMetrics,
    };

    const navHeight = headerHeight + 'px';
    if (root.style.getPropertyValue('--nav-height') !== navHeight) {
      root.style.setProperty('--nav-height', navHeight);
    }
    updateNavSlider(hoveredNavLink || activeNavLink);
    revealVisibleTargets(scrollY);
  }

  function revealVisibleTargets(scrollY) {
    if (!active || pendingReveals.length === 0) return;
    const cutoff = scrollY + (layout ? layout.screenHeight : root.clientHeight) * .95;
    pendingReveals = pendingReveals.filter(el => {
      if (el.classList.contains('is-revealed')) return false;
      if (el.getBoundingClientRect().top + window.scrollY <= cutoff) {
        el.classList.add('is-revealed');
        revealObserver?.unobserve(el);
        return false;
      }
      return true;
    });
  }

  function setupReveals() {
    if (!('IntersectionObserver' in window)) {
      revealTargets.forEach(el => el.classList.add('is-revealed'));
      return;
    }
    revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -5% 0px', threshold: .05 });

    root.classList.add('has-reveal');
    for (const el of revealTargets) {
      if (!el.classList.contains('is-revealed')) revealObserver.observe(el);
    }
    revealVisibleTargets(window.scrollY);
  }

  function viewAt(scrollY, m) {
    const { screenHeight, headerHeight, scrollMax, sectionMetrics } = m;
    let pose = gather;
    const focus = headerHeight + (screenHeight - headerHeight) * .32;
    const baseTransition = Math.min(340, screenHeight * .34);
    const remaining = scrollMax - scrollY;

    for (const { scene, docTop } of sectionMetrics) {
      if (scene === 'footer') continue;
      const top = docTop - scrollY;
      let progress = 0;
      if (scene === 'workshop') {
        const span = Math.max(540, screenHeight * .95);
        progress = smoothSmoother((screenHeight * 1.16 - top) / span);
      } else if (scene === 'reading') {
        const span = Math.max(440, screenHeight * .74);
        progress = smoothSmoother((screenHeight * .88 - top) / span);
      } else if (scene === 'trip') {
        const span = Math.max(560, screenHeight * .98);
        progress = smoothSmoother((screenHeight * 1.06 - top) / span);
      } else {
        progress = ease((focus + baseTransition - top) / (baseTransition * 2));
      }
      if (progress === 0) break;
      const next = views[scene];
      pose = {
        orbit: mix(pose.orbit, next.orbit, progress),
        height: mix(pose.height, next.height, progress),
        zoom: mix(pose.zoom, next.zoom, progress),
        spacing: mix(pose.spacing, next.spacing, progress),
        x: mix(pose.x, next.x, progress),
        y: mix(pose.y, next.y, progress),
        tone: colorAt(pose.tone, next.tone, progress),
        atelier: mix(pose.atelier ?? 0, next.atelier ?? 0, progress),
        study: mix(pose.study ?? 0, next.study ?? 0, progress),
        travel: mix(pose.travel ?? 0, next.travel ?? 0, progress),
      };
      if (progress < 1) break;
    }

    const footerProgress = ease(1 - remaining / (screenHeight * .58));
    if (footerProgress > 0) {
      pose = { ...pose, tone: colorAt(pose.tone, footerTone, footerProgress) };
    }
    return pose;
  }

  function updateNavState(scrollY, m) {
    const { headerHeight, screenHeight, sectionMetrics, milestoneMetrics, linkTargets } = m;
    const readingLine = headerHeight + screenHeight * .32;

    let chapter = null;
    for (const item of sectionMetrics) {
      if (item.docTop - scrollY <= readingLine) chapter = item.el;
    }
    let current = null;
    if (chapter) {
      current = linkTargets.find(([, target]) =>
        target === chapter || (chapter.id === 'zasady' && target?.id === 'pierwsze-spotkanie')
      )?.[0];
    } else {
      for (const [link, target, docTop] of linkTargets) {
        if (target && docTop - scrollY <= readingLine) current = link;
      }
    }
    if (current !== activeNavLink) {
      activeNavLink = current;
      for (const [link] of links) {
        if (link === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
      if (!hoveredNavLink) updateNavSlider(activeNavLink);
    }

    let activeMilestone = milestoneMetrics[0];
    for (const item of milestoneMetrics) {
      if (item.docTop - scrollY <= readingLine + screenHeight * .08) activeMilestone = item;
    }
    if (activeMilestone && activeMilestone.code !== lastChapterCode) {
      lastChapterCode = activeMilestone.code;
      if (chapterBadgeNum) chapterBadgeNum.textContent = activeMilestone.code;
      for (const link of railLinks) {
        const index = railLinks.indexOf(link);
        const linkCode = String(index + 1).padStart(2, '0');
        if (linkCode === lastChapterCode) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
      }
    }
  }

  function clearChapterMotion() {
    for (const ch of chapters) {
      const copy = ch.querySelector('.story-copy');
      copy?.style.removeProperty('--chapter-shift');
      copy?.style.removeProperty('--chapter-focus');
    }
  }

  function drawFrame(now, instant = false) {
    if (!layout) measureLayout();
    const m = layout;
    targetScroll = window.scrollY;
    updateNavState(targetScroll, m);

    if (!active) {
      smoothScroll = targetScroll;
      pointerX = 0;
      pointerY = 0;
      root.style.removeProperty('--scroll-progress');
      header.classList.remove('is-scrolled');
      clearChapterMotion();
      frame = null;
      return;
    }

    if (introStart === 0 && stageReady) introStart = now;
    const introProgress = introStart < 0 ? 1 : (introStart === 0 ? 0 : clamp((now - introStart) / introDuration));
    const introEase = easeOutExpo(introProgress);

    let dt = 1 / 60;
    if (instant) {
      smoothScroll = targetScroll;
      pointerX = targetPointerX;
      pointerY = targetPointerY;
      studyFocus = targetStudyFocus;
      lastTime = now;
    } else {
      dt = lastTime ? Math.min(.05, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;
      const scrollAlpha = 1 - Math.exp(-13 * dt);
      smoothScroll += (targetScroll - smoothScroll) * scrollAlpha;
      if (Math.abs(targetScroll - smoothScroll) <= .35) smoothScroll = targetScroll;

      const pointerAlpha = 1 - Math.exp(-6.5 * dt);
      pointerX += (targetPointerX - pointerX) * pointerAlpha;
      pointerY += (targetPointerY - pointerY) * pointerAlpha;
      if (Math.abs(targetPointerX - pointerX) <= .001) pointerX = targetPointerX;
      if (Math.abs(targetPointerY - pointerY) <= .001) pointerY = targetPointerY;

      const studyAlpha = 1 - Math.exp(-5 * dt);
      studyFocus += (targetStudyFocus - studyFocus) * studyAlpha;
      if (Math.abs(targetStudyFocus - studyFocus) <= .002) studyFocus = targetStudyFocus;

      if (cursorAura && finePointer.matches && pointerInside && m.screenWidth >= 960) {
        if (auraX < -500) {
          auraX = clientPointerX;
          auraY = clientPointerY;
        } else {
          const auraAlpha = 1 - Math.exp(-16 * dt);
          auraX += (clientPointerX - auraX) * auraAlpha;
          auraY += (clientPointerY - auraY) * auraAlpha;
        }
        cursorAura.style.transform = `translate3d(${auraX.toFixed(1)}px, ${auraY.toFixed(1)}px, 0)`;
      }
    }

    const scrollY = smoothScroll;
    const {
      headerHeight, screenWidth, screenHeight, stageWidth, stageHeight,
      scrollMax, storyTop, closingOffset,
    } = m;
    const mobile = screenWidth <= 760;

    root.style.setProperty('--scroll-progress', String(scrollMax > 0 ? clamp(scrollY / scrollMax) : 0));
    header.classList.toggle('is-scrolled', scrollY > 28);

    for (const ch of m.chapterMetrics) {
      if (!ch.copy) continue;
      const center = ch.docTop + ch.height * .5 - scrollY - headerHeight;
      const norm = clampRange((center - stageHeight * .5) / (stageHeight * .74), -1, 1);
      const focus = clamp(1 - Math.max(0, Math.abs(norm) - .38) / .62 * .72);
      ch.copy.style.setProperty('--chapter-shift', (-norm * 14).toFixed(1) + 'px');
      ch.copy.style.setProperty('--chapter-focus', focus.toFixed(3));
    }

    const past = headerHeight - (storyTop - scrollY);
    const progress = clamp(past / Math.max(1, closingOffset));
    const turn = ease(progress / .63);
    const group = ease((progress - .45) / .55);
    const inward = ease((past - closingOffset + screenHeight * .10) / (screenHeight * .37));
    const light = ease(progress / .46);
    const tint = ease((progress - .45) / .40);
    const room = 1 - ease(progress / .52);

    const introTone = colorAt(colorAt([42, 32, 27], [116, 74, 48], light), gather.tone, tint);
    const calendarTop = m.sectionMetrics[0].docTop - scrollY - headerHeight;
    const handoff = renderModel ? ease((stageHeight * .86 - calendarTop) / (stageHeight * .80)) : 0;
    const remaining = scrollMax - scrollY;
    const pose = viewAt(scrollY, m);

    let nearHeading = 0;
    if (mobile) {
      nearHeading = Infinity;
      for (const item of m.sectionMetrics) {
        const dist = Math.abs(item.docTop - scrollY - headerHeight);
        if (dist < nearHeading) nearHeading = dist;
      }
    }
    const reading = mobile ? ease((nearHeading / stageHeight - .08) / .56) * (1 - ease(1 - remaining / (stageHeight * .44))) : 0;
    const atelier = ease((pose.atelier ?? 0) * handoff);
    const study = ease((pose.study ?? 0) * handoff);
    const travel = ease((pose.travel ?? 0) * handoff);
    const walk = ease(clamp((stageHeight * .26 - (m.tripTopDoc - scrollY) + headerHeight) / Math.max(1, m.tripHeight + stageHeight * .36)));
    const arc = Math.sin(Math.PI * handoff);

    const centreX = stageWidth * (mobile ? .50 : pose.x);
    const centreY = stageHeight * (mobile ? .25 - reading * .04 : pose.y);
    const targetX = mobile
      ? stageWidth * .50
      : mix(stageWidth * mix(.67, .33, group), centreX, handoff);
    const targetY = (mobile
      ? mix(stageHeight * .33, centreY, handoff)
      : mix(stageHeight * .50, centreY, handoff)) - arc * stageHeight * .07;

    const hasEditorial = journey.classList.contains('has-editorial');
    const canvasOpacity = renderModel
      ? (hasEditorial && atelier > .02 ? 1 : 1 - reading * handoff * .30 * (1 - atelier))
      : ease(calendarTop / (stageHeight * .6));

    stage.style.setProperty('--story-color', rgb(colorAt(introTone, pose.tone, handoff)));
    stage.style.setProperty('--paper-scene', String(room * .36));
    stage.style.setProperty('--shade-right', String(group * (1 - handoff)));
    stage.style.setProperty('--turn', String(turn));
    stage.style.setProperty('--object-opacity', String(canvasOpacity));
    stage.style.setProperty('--reading-shade', String(handoff * (1 - ease(atelier * 1.15)) * (mobile ? mix(.68, .95, reading) : .86)));

    if (glow) {
      const lightNormX = mix(.70 - group * .28, mobile ? .50 : pose.x, handoff);
      const lightNormY = mobile ? .33 : .42;
      const pointerGlowX = mobile ? 0 : pointerX * 14 * (1 - travel);
      const pointerGlowY = mobile ? 0 : pointerY * 10 * (1 - travel);
      glow.style.setProperty('--light-x', `${((lightNormX - .5) * stageWidth + pointerGlowX).toFixed(1)}px`);
      glow.style.setProperty('--light-y', `${((lightNormY - .5) * stageHeight + pointerGlowY).toFixed(1)}px`);
    }

    if (!renderModel) {
      const startX = mobile ? 0 : -screenWidth * .28 * group;
      const sceneX = mix(startX, centreX - m.objectLeft - m.objectWidth / 2, handoff);
      const sceneY = mix(0, centreY - m.objectTop - m.objectHeight / 2, handoff) - arc * stageHeight * .11;
      const scale = mobile ? mix(.96, .79, reading) : Math.min(1.17, screenWidth / (stageHeight * 1.08));
      stage.style.setProperty('--object-x', sceneX + 'px');
      stage.style.setProperty('--object-y', sceneY + 'px');
      stage.style.setProperty('--object-scale', String(mix(1, scale, handoff)));
    }

    if (mobile) {
      const readingTop = m.readingTopDoc - scrollY;
      const readingBottom = m.readingBottomDoc - scrollY;
      const overlap = ease((stageHeight * .38 - readingTop + headerHeight) / (stageHeight * .23))
        * ease((readingBottom - headerHeight) / (stageHeight * .23));
      stage.style.setProperty('--top-shade', String(overlap * .84 * (1 - atelier)));
    }

    if (renderModel) {
      renderModel(turn, group, inward, handoff, pose, mobile, atelier, study, travel, walk, targetX, targetY, m, now, introEase, progress, reading);
    }

    if ((!renderModel || !hasEditorial) && trailView) {
      const trailReveal = ease((travel - .12) / .55);
      const trailVisible = trailReveal > .001;
      trailView.style.visibility = trailVisible ? 'visible' : 'hidden';
      stage.style.setProperty('--trail-opacity', String(ease(trailReveal * 1.15)));
      if (trailVisible) {
        stage.style.setProperty('--trail-x', (mobile ? stageWidth * .5 : stageWidth * .72) + 'px');
        stage.style.setProperty('--trail-y', (mobile ? stageHeight * .38 : stageHeight * .5) + 'px');
        stage.style.setProperty('--trail-solid', mix(1, 150, trailReveal) + '%');
        stage.style.setProperty('--trail-edge', mix(14, 182, trailReveal) + '%');
        stage.style.setProperty('--trail-zoom', String(mix(1.04, 1.24, walk)));
        stage.style.setProperty('--trail-shift', -stageHeight * .035 * walk + 'px');
      }
    }

    const settlingScroll = Math.abs(targetScroll - smoothScroll) > .35;
    const settlingIntro = introProgress < 1;
    const settlingPointer = Math.abs(targetPointerX - pointerX) > .001 || Math.abs(targetPointerY - pointerY) > .001;
    const settlingStudy = Math.abs(targetStudyFocus - studyFocus) > .002;
    const liveScene = active && !document.hidden && (Boolean(renderModel) || (finePointer.matches && pointerInside));

    if (settlingScroll || settlingIntro || settlingPointer || settlingStudy || liveScene) {
      frame = requestAnimationFrame(draw);
    } else {
      frame = null;
    }
  }

  function draw(now) {
    drawFrame(now ?? performance.now(), false);
  }

  function schedule(instant = false) {
    if (instant) {
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
      drawFrame(performance.now(), true);
      return;
    }
    if (frame === null) frame = requestAnimationFrame(draw);
  }

  function syncMotion() {
    active = enabled && !preferences.matches;
    root.classList.toggle('has-motion', active);
    toggle.setAttribute('aria-pressed', String(active));
    if (toggleState) toggleState.textContent = enabled ? 'wł.' : 'wył.';
    if (active && !triedModel) {
      triedModel = true;
      initModel();
    }
    if (!active) releaseStageCurtain();
    const hasModel = active && Boolean(renderModel);
    journey.classList.toggle('rendered', hasModel);
    root.classList.toggle('has-journey', hasModel);
    if (!active) {
      stage.removeAttribute('style');
      glow?.removeAttribute('style');
      trailView?.removeAttribute('style');
    }
    measureLayout();
    schedule(true);
  }

  function initModel() {
    const THREE = window.THREE;
    if (!THREE) {
      releaseStageCurtain();
      return;
    }
    const canvas = stage.querySelector('#chair-model');
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      releaseStageCurtain();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0, 0);
    renderer.autoClear = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, .1, 60);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#271915');
    const winPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 7),
      new THREE.MeshBasicMaterial({ color: '#ffecd0', side: THREE.DoubleSide })
    );
    winPanel.position.set(5.5, 3.4, 2.5);
    winPanel.lookAt(0, 1, 0);
    const warmBounce = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshBasicMaterial({ color: '#7a4b32', side: THREE.DoubleSide })
    );
    warmBounce.position.set(-4, -1.5, -3);
    warmBounce.lookAt(0, 1, 0);
    envScene.add(winPanel, warmBounce);
    scene.environment = pmrem.fromScene(envScene, .04).texture;
    pmrem.dispose();

    const key = new THREE.DirectionalLight('#fff0d8', 2.55);
    key.position.set(3.6, 5.8, 3.8);
    const rim = new THREE.DirectionalLight('#ffe7c6', 2.15);
    rim.position.set(-5.2, 3.2, -3);
    scene.add(new THREE.HemisphereLight('#fff0dd', '#543022', 1.38), key, rim);

    function texture(width, height, paint) {
      const surface = document.createElement('canvas');
      surface.width = width;
      surface.height = height;
      paint(surface.getContext('2d'), width, height);
      const result = new THREE.CanvasTexture(surface);
      result.colorSpace = THREE.SRGBColorSpace;
      result.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      return result;
    }

    const canvasWeave = texture(512, 512, (ctx, width, height) => {
      ctx.fillStyle = '#5c321b';
      ctx.fillRect(0, 0, width, height);
      const spacing = 12;
      for (let x = 1; x < width; x += spacing) {
        ctx.fillStyle = '#e2a35a';
        ctx.fillRect(x, 0, 3, height);
        ctx.fillStyle = '#f5cb91';
        ctx.fillRect(x, 0, 1, height);
      }
      for (let y = 2; y < height; y += spacing) {
        ctx.fillStyle = '#9b5b2c';
        ctx.fillRect(0, y, width, 3);
        ctx.fillStyle = '#efb86a';
        ctx.fillRect(0, y, width, 1);
      }
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#eab476';
      for (const sign of [-1, 1]) {
        for (let x = -width; x < width * 2; x += spacing) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + height * sign, height);
          ctx.stroke();
        }
      }
    });
    const moteMap = texture(64, 64, (ctx, size) => {
      const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, '#fff7e6ff');
      gradient.addColorStop(.35, '#ffd58f88');
      gradient.addColorStop(1, '#ffd58f00');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
    });
    const grain = texture(256, 512, (ctx, width, height) => {
      ctx.fillStyle = '#c9a082';
      ctx.fillRect(0, 0, width, height);
      ctx.lineWidth = 1.2;
      for (let index = 0; index < 210; index++) {
        const x = (index * 47) % width;
        const waviness = 1.4 + (index % 7) * .45;
        ctx.strokeStyle = index % 4 === 0 ? '#f6dcc478' : '#4a2b1c48';
        ctx.beginPath();
        for (let y = 0; y <= height; y += 8) {
          ctx.lineTo(x + Math.sin(y / 42 + index) * waviness, y);
        }
        ctx.stroke();
      }
    });

    // Crisp handwritten journal prompt integrated directly onto left page paper
    const noteCanvas = document.createElement('canvas');
    noteCanvas.width = 1024;
    noteCanvas.height = 640;
    const noteTex = new THREE.CanvasTexture(noteCanvas);
    noteTex.colorSpace = THREE.SRGBColorSpace;
    noteTex.minFilter = THREE.LinearFilter;
    noteTex.magFilter = THREE.LinearFilter;
    noteTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    function paintNoteInk() {
      const ctx = noteCanvas.getContext('2d');
      ctx.clearRect(0, 0, noteCanvas.width, noteCanvas.height);
      ctx.save();
      ctx.fillStyle = '#24140e';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'italic 102px "Instrument Serif", Georgia, serif';
      ctx.shadowColor = 'rgba(36, 20, 14, 0.28)';
      ctx.shadowBlur = 1.5;
      ctx.fillText('Co chcę zabrać', 512, 232);
      ctx.fillText('ze sobą?', 512, 344);
      ctx.strokeStyle = 'rgba(54, 32, 22, 0.72)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(300, 424);
      ctx.quadraticCurveTo(512, 412, 724, 428);
      ctx.stroke();
      ctx.restore();
      noteTex.needsUpdate = true;
    }
    paintNoteInk();
    document.fonts?.ready.then(paintNoteInk);

    const walnut = new THREE.MeshStandardMaterial({ color: '#62321d', roughness: .40, envMapIntensity: .84, map: grain });
    const edge = new THREE.MeshStandardMaterial({ color: '#795138', roughness: .46, envMapIntensity: .76, map: grain });
    const wicker = new THREE.MeshStandardMaterial({ color: '#d1b18b', roughness: .77, envMapIntensity: .58, map: canvasWeave, side: THREE.DoubleSide });
    const front = new THREE.Group();
    scene.add(front);

    // Architectural studio floor: grounded parquet plane with sunlit window gobo, dappled tree shadows, and chair contact AO
    const floorUniforms = {
      uTime: { value: 0 },
      uChairs: { value: [new THREE.Vector4(0, 0, 1, 1), new THREE.Vector4(-2, -1, 0, 0), new THREE.Vector4(2, -1, 0, 0)] },
      uRingRadius: { value: 1.70 },
      uRingOpacity: { value: 0 },
      uSunStrength: { value: 1 },
      uFade: { value: 1 },
    };
    const floorMaterial = new THREE.ShaderMaterial({
      uniforms: floorUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorld;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform float uTime;
        uniform vec4 uChairs[3];
        uniform float uRingRadius;
        uniform float uRingOpacity;
        uniform float uSunStrength;
        uniform float uFade;
        varying vec3 vWorld;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }
        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 3; i++) {
            v += a * noise(p);
            p *= 2.1;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec2 p = vWorld.xz;
          float radial = length(p * vec2(0.88, 1.0));
          float edgeMask = 1.0 - smoothstep(1.9, 6.2, radial);
          if (edgeMask <= 0.001) discard;

          float plankBand = floor((p.x + 10.0) * 1.85);
          float seamX = smoothstep(0.03, 0.0, abs(fract((p.x + 10.0) * 1.85) - 0.5));
          float plankTone = hash(vec2(plankBand, floor((p.y + 10.0) * 0.45)));
          vec3 woodBase = mix(vec3(0.068, 0.041, 0.032), vec3(0.105, 0.064, 0.046), plankTone);
          woodBase *= (1.0 - seamX * 0.25);

          vec2 winCoord = vec2(p.x * 0.85 - p.y * 0.42, p.y * 0.88 + p.x * 0.22);
          float paneX = smoothstep(-2.4, -1.7, winCoord.x) * (1.0 - smoothstep(1.9, 2.7, winCoord.x));
          float paneZ = smoothstep(-2.2, -1.4, winCoord.y) * (1.0 - smoothstep(1.8, 2.5, winCoord.y));
          float mullionX = 1.0 - smoothstep(0.09, 0.0, abs(fract((winCoord.x + 1.8) * 0.48) - 0.5)) * 0.45;
          float leafShift = uTime * 0.18;
          float dapple = fbm(winCoord * 1.55 + vec2(leafShift, -leafShift * 0.6));
          float sunMask = paneX * paneZ * mullionX * smoothstep(0.32, 0.68, dapple) * uSunStrength;

          vec3 col = woodBase + vec3(0.34, 0.21, 0.11) * sunMask * 0.58;

          float ringDist = abs(length(p - vec2(0.0, -0.19)) - uRingRadius);
          float ringGlow = smoothstep(0.45, 0.0, ringDist) * uRingOpacity;
          col += vec3(0.38, 0.24, 0.10) * ringGlow * 0.45;

          float ao = 1.0;
          for (int i = 0; i < 3; i++) {
            float vis = uChairs[i].w;
            if (vis > 0.01) {
              vec2 d = (p - uChairs[i].xy) / max(0.35, uChairs[i].z);
              float dist = length(d * vec2(1.0, 1.08));
              float shadow = 1.0 - smoothstep(0.15, 0.85, dist);
              ao *= mix(1.0, 0.28, shadow * vis * 0.88);
            }
          }
          col *= ao;

          float alpha = edgeMask * clamp(0.46 + sunMask * 0.42 + (1.0 - ao) * 0.48 + ringGlow * 0.3, 0.0, 0.92) * uFade;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const studioFloor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), floorMaterial);
    studioFloor.rotation.x = -Math.PI / 2;
    studioFloor.position.y = .002;
    front.add(studioFloor);

    const beamUniforms = { uTime: { value: 0 }, uOpacity: { value: .24 } };
    const beamMat = new THREE.ShaderMaterial({
      uniforms: beamUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float edge = smoothstep(0.0, 0.36, vUv.x) * (1.0 - smoothstep(0.64, 1.0, vUv.x));
          float vertical = smoothstep(0.02, 0.42, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
          float shimmer = 0.82 + 0.18 * sin(uTime * 0.55 + vUv.x * 7.0);
          float a = edge * vertical * shimmer * uOpacity;
          gl_FragColor = vec4(vec3(1.0, 0.82, 0.54) * a, a);
        }
      `,
    });
    const sunBeam = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 5.2), beamMat);
    sunBeam.position.set(1.45, 2.15, -.7);
    sunBeam.rotation.set(-.18, -.28, .36);
    front.add(sunBeam);

    function tube(group, points, radius, material, closed = false) {
      const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)), closed);
      const item = new THREE.Mesh(new THREE.TubeGeometry(curve, closed ? 72 : 36, radius, 14, closed), material);
      group.add(item);
      return item;
    }

    function oval(group, segments, shape, radius, material) {
      tube(group, Array.from({ length: segments }, (_, index) => shape(index / segments * Math.PI * 2)), radius, material, true);
    }

    function mesh(group, geometry, material, x, y, z) {
      const item = new THREE.Mesh(geometry, material);
      item.position.set(x, y, z);
      group.add(item);
      return item;
    }

    function chair() {
      const item = new THREE.Group();
      const seat = mesh(item, new THREE.CylinderGeometry(.56, .55, .096, 56), walnut, 0, 1, .035);
      seat.scale.z = .92;
      const cushion = mesh(item, new THREE.CircleGeometry(.49, 56), wicker, 0, 1.053, .035);
      cushion.rotation.x = -Math.PI / 2;
      cushion.scale.y = .91;
      oval(item, 40, t => [.549 * Math.cos(t), 1.044, .035 + .506 * Math.sin(t)], .024, edge);
      oval(item, 40, t => [.423 * Math.cos(t), .416, .446 * Math.sin(t)], .033, walnut);
      for (const sign of [-1, 1]) {
        tube(item, [[sign * .426, .027, .435], [sign * .405, .45, .405], [sign * .36, 1.004, .36]], .048, walnut);
        tube(item, [[sign * .465, .027, -.458], [sign * .388, .59, -.353], [sign * .37, 1.02, -.34], [sign * .386, 1.43, -.455], [sign * .434, 1.68, -.518]], .052, walnut);
        tube(item, [[sign * .484, 1.02, .014], [sign * .423, 1.16, -.22], [sign * .403, 1.37, -.40]], .028, edge);
      }
      const backCenter = 1.676;
      const backDepth = -.51;
      const bend = .155;
      oval(item, 40, t => {
        const y = .483 * Math.sin(t);
        return [.444 * Math.cos(t), backCenter + y, backDepth - bend * y];
      }, .051, walnut);
      oval(item, 40, t => {
        const y = .447 * Math.sin(t);
        return [.407 * Math.cos(t), backCenter + y, backDepth - bend * y + .014];
      }, .013, edge);
      const back = mesh(item, new THREE.CircleGeometry(1, 56), wicker, 0, backCenter, backDepth);
      back.scale.set(.405, .446, 1);
      back.rotation.x = -Math.atan(bend);
      return item;
    }

    const lead = chair();
    const left = chair();
    const right = chair();
    front.add(lead, left, right);

    const circleSegments = 128;
    const circle = mesh(front, new THREE.RingGeometry(1.688, 1.703, circleSegments, 1, -Math.PI / 2, Math.PI * 2), new THREE.MeshBasicMaterial({
      color: '#ffd58f', transparent: true, opacity: 0, depthWrite: false,
    }), 0, .018, -.19);
    circle.rotation.x = -Math.PI / 2;

    const moteCount = 38;
    const motePositions = new Float32Array(moteCount * 3);
    const moteSeeds = Array.from({ length: moteCount }, (_, i) => {
      const angle = i * 2.39996;
      const radius = .45 + ((i * 37) % 100) / 100 * 2.15;
      const baseX = Math.cos(angle) * radius;
      const baseY = .35 + ((i * 53) % 100) / 100 * 2.25;
      const baseZ = Math.sin(angle) * radius * .75;
      motePositions[i * 3] = baseX;
      motePositions[i * 3 + 1] = baseY;
      motePositions[i * 3 + 2] = baseZ;
      return { baseX, baseY, baseZ, speed: .35 + (i % 7) * .09, phase: i * .9 };
    });
    const moteGeometry = new THREE.BufferGeometry();
    moteGeometry.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMaterial = new THREE.PointsMaterial({
      map: moteMap,
      size: .066,
      transparent: true,
      opacity: .36,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const motes = new THREE.Points(moteGeometry, moteMaterial);
    front.add(motes);

    const editorialScene = new THREE.Scene();
    const orthoCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const editorialUniforms = {
      uWorkshopTex: { value: null },
      uWorkshopDepth: { value: null },
      uNoteTex: { value: noteTex },
      uTrailTex: { value: null },
      uTrailDepth: { value: null },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uWorkshopAspect: { value: 16 / 9 },
      uTrailAspect: { value: 16 / 9 },
      uTime: { value: 0 },
      uAtelierReveal: { value: 0 },
      uStudy: { value: 0 },
      uStudyFocus: { value: 0 },
      uForestReveal: { value: 0 },
      uWalk: { value: 0 },
      uMobile: { value: 0 },
    };

    const editorialMaterial = new THREE.ShaderMaterial({
      uniforms: editorialUniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform sampler2D uWorkshopTex;
        uniform sampler2D uWorkshopDepth;
        uniform sampler2D uNoteTex;
        uniform sampler2D uTrailTex;
        uniform sampler2D uTrailDepth;
        uniform vec2 uResolution;
        uniform vec2 uPointer;
        uniform float uWorkshopAspect;
        uniform float uTrailAspect;
        uniform float uTime;
        uniform float uAtelierReveal;
        uniform float uStudy;
        uniform float uStudyFocus;
        uniform float uForestReveal;
        uniform float uWalk;
        uniform float uMobile;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.03;
            a *= 0.5;
          }
          return v;
        }

        vec2 coverUv(vec2 screenUv, float screenAspect, float imgAspect, vec2 focus) {
          vec2 uv = screenUv;
          if (screenAspect > imgAspect) {
            float scale = imgAspect / screenAspect;
            uv.y = (uv.y - focus.y) * scale + focus.y;
          } else {
            float scale = screenAspect / imgAspect;
            uv.x = (uv.x - focus.x) * scale + focus.x;
          }
          return uv;
        }

        vec3 sampleWorkshop(float screenAspect) {
          vec2 focus = mix(vec2(0.47, 0.48), vec2(0.58, 0.34), uMobile);
          vec2 baseUv = coverUv(vUv, screenAspect, uWorkshopAspect, focus);
          if (uMobile > 0.5) {
            baseUv.y = clamp((baseUv.y - 0.64) / 0.88 + 0.44, 0.008, 0.992);
          }

          float enterGlide = (1.0 - smoothstep(0.24, 0.96, uAtelierReveal)) * 0.055;
          float forestPush = uForestReveal * 0.14;
          float zoom = 1.055 + uStudy * mix(0.17, 0.04, uMobile) + forestPush + enterGlide;
          vec2 pivot = mix(vec2(0.58, 0.43), vec2(0.57, 0.39), uMobile);
          pivot = mix(pivot, vec2(0.68, 0.41), uForestReveal);
          baseUv = (baseUv - pivot) / zoom + pivot;
          baseUv.x -= enterGlide * 0.32;

          vec4 mapData = texture2D(uWorkshopDepth, clamp(baseUv, 0.006, 0.994));
          float depth = mapData.r;
          float sunMask = mapData.b;

          vec2 parallax = (uPointer * vec2(0.017, 0.011)) * (depth - 0.36);
          vec2 sampleUv = clamp(baseUv - parallax, 0.006, 0.994);
          vec3 col = texture2D(uWorkshopTex, sampleUv).rgb;

          // Perspective-aligned handwritten calligraphy on left sunlit page ("Co chcę zabrać ze sobą?")
          if (uStudy > 0.01) {
            vec2 pBL = vec2(0.506, 0.292);
            vec2 uVec = vec2(0.118, 0.060);
            vec2 vUp = vec2(-0.050, 0.142);
            float det = 0.019756;
            vec2 d = sampleUv - pBL;
            float tu = (d.x * vUp.y - d.y * vUp.x) / det;
            float tv = (-d.x * uVec.y + d.y * uVec.x) / det;
            if (tu >= 0.0 && tu <= 1.0 && tv >= 0.0 && tv <= 1.0) {
              float spineBend = 0.055 * pow(max(0.0, tu - 0.55), 1.8);
              vec4 ink = texture2D(uNoteTex, vec2(tu, clamp(tv + spineBend, 0.0, 1.0)));
              float writeProg = smoothstep(0.10, 0.72, uStudy);
              float strokeCoord = tu * 0.65 + (1.0 - tv) * 0.35;
              float inkReveal = 1.0 - smoothstep(writeProg * 1.18 - 0.16, writeProg * 1.18 + 0.02, strokeCoord);
              float inkAlpha = ink.a * inkReveal * (1.0 - smoothstep(0.42, 0.88, uForestReveal));
              col = mix(col, col * vec3(0.20, 0.13, 0.09), inkAlpha * 0.95);
            }
          }

          float leafShift = fbm(sampleUv * 4.5 + vec2(uTime * 0.08, -uTime * 0.05));
          float dappleWave = 0.5 + 0.5 * sin(uTime * 0.65 + sampleUv.x * 7.0 - sampleUv.y * 5.0 + leafShift * 2.2);
          col += vec3(0.095, 0.064, 0.028) * sunMask * dappleWave * (0.42 + 0.58 * uStudy);

          if (uStudyFocus > 0.02) {
            float pageOffset = (uStudyFocus - 1.0) * 0.08;
            vec2 bookSpot = mix(vec2(0.62 + pageOffset * 0.5, 0.38), vec2(0.58, 0.66), uMobile);
            float bookAura = exp(-dot(vUv - bookSpot, vUv - bookSpot) * 14.0) * uStudy;
            col += vec3(0.11, 0.075, 0.032) * bookAura;
          }

          float leftVignette = smoothstep(0.56, 0.14, vUv.x) * (1.0 - uMobile);
          float mobileBottom = smoothstep(0.64, 0.20, vUv.y) * uMobile;
          float mobileTop = smoothstep(0.76, 0.99, vUv.y) * 0.50 * uMobile;
          float scrim = max(leftVignette * 0.86, max(mobileBottom * 0.92, mobileTop));
          return mix(col, vec3(0.018, 0.011, 0.010), scrim);
        }

        vec3 sampleWoodland(float screenAspect) {
          vec2 focus = mix(vec2(0.52, 0.48), vec2(0.68, 0.48), uMobile);
          vec2 baseUv = coverUv(vUv, screenAspect, uTrailAspect, focus);

          float walkScale = 1.06 + uWalk * 0.15;
          vec2 walkPivot = mix(vec2(0.64, 0.46), vec2(0.60, 0.46), uMobile);
          baseUv = (baseUv - walkPivot) / walkScale + walkPivot;

          vec4 mapData = texture2D(uTrailDepth, clamp(baseUv, 0.008, 0.992));
          float depth = mapData.r;
          float foliage = mapData.g;

          vec2 parallax = (uPointer * vec2(0.020, 0.014)) * (depth - 0.34);
          vec2 walkExpand = (baseUv - walkPivot) * depth * uWalk * 0.07;
          float breeze = sin(uTime * 1.15 + baseUv.x * 8.5 + baseUv.y * 3.5) * 0.0044 * foliage;
          breeze += sin(uTime * 2.05 + baseUv.x * 14.5) * 0.0016 * foliage;
          vec2 sampleUv = clamp(baseUv - parallax - walkExpand + vec2(breeze, breeze * 0.24), 0.008, 0.992);

          vec3 col = texture2D(uTrailTex, sampleUv).rgb;

          vec2 sunPos = mix(vec2(0.56, 0.78), vec2(0.54, 0.80), uMobile);
          vec2 toSun = vUv - sunPos;
          float angle = atan(toSun.y, toSun.x);
          float distSun = length(toSun);
          float w1 = max(0.0001, 0.5 + 0.5 * sin(angle * 4.0 + uTime * 0.22));
          float w2 = max(0.0001, 0.5 + 0.5 * sin(angle * 8.0 - uTime * 0.15));
          float ray = pow(w1, 2.0) * 0.60 + pow(w2, 2.6) * 0.40;
          float beamFalloff = smoothstep(1.15, 0.06, distSun) * (1.0 - depth * 0.42);
          vec3 godRays = vec3(1.0, 0.80, 0.50) * ray * beamFalloff * (0.072 + 0.022 * sin(uTime * 0.45));

          float leftVignette = smoothstep(0.50, 0.08, vUv.x) * (1.0 - uMobile);
          float mobileBottom = smoothstep(0.68, 0.16, vUv.y) * uMobile;
          float mobileTop = smoothstep(0.36, 0.96, vUv.y) * mix(0.46, 0.84, uWalk) * uMobile;
          float scrim = max(leftVignette * 0.68, max(mobileBottom * 0.94, mobileTop));

          col += godRays * (1.0 - scrim * 0.85);
          return mix(col, vec3(0.018, 0.011, 0.009), scrim);
        }

        void main() {
          float screenAspect = uResolution.x / max(1.0, uResolution.y);
          float n = fbm(vUv * 4.2 + vec2(uTime * 0.025, -uTime * 0.018));

          vec3 color = vec3(0.0);
          float alpha = 1.0;

          if (uForestReveal < 0.999) {
            color = sampleWorkshop(screenAspect);
          }
          if (uForestReveal > 0.001) {
            vec3 forest = sampleWoodland(screenAspect);
            if (uForestReveal >= 0.999) {
              color = forest;
            } else {
              // Stepped out through the open right journal page: cotton brightness guides the meadow bloom
              float workLum = dot(color, vec3(0.299, 0.587, 0.114));
              float fSmooth = smoothstep(0.0, 1.0, uForestReveal);
              vec2 pageCenter = mix(vec2(0.67, 0.42), vec2(0.56, 0.46), uMobile);
              float pageDist = length((vUv - pageCenter) * vec2(screenAspect * 0.68, 1.0));
              float paperAffinity = smoothstep(0.18, 0.66, workLum) * smoothstep(0.30, 0.65, vUv.x);
              float portalWave = fSmooth * 1.48 - pageDist * 0.50 + paperAffinity * 0.36 * (1.0 - fSmooth * 0.4) + (n - 0.5) * 0.22;
              float fMix = smoothstep(0.06, 0.62, portalWave);
              float edgeGlow = fMix * (1.0 - fMix) * 4.0 * paperAffinity;
              color = mix(color, forest, fMix) + vec3(0.14, 0.10, 0.05) * edgeGlow;
            }
          }

          if (uAtelierReveal < 0.999) {
            // Waits briefly until foreground chairs pan clear, then sweeps open seamlessly with window light
            float sweep = smoothstep(0.26, 0.94, uAtelierReveal);
            float curtainAxis = dot(vUv, normalize(vec2(0.84, 0.42)));
            float sweepPos = mix(1.42, -0.36, sweep);
            float curtainEdge = curtainAxis - sweepPos + (n - 0.5) * 0.14 * sin(3.14159 * sweep);
            float deskAlpha = smoothstep(-0.20, 0.34, curtainEdge);
            float shimmerRim = exp(-curtainEdge * curtainEdge * 22.0) * sin(3.14159 * sweep);
            alpha = deskAlpha * smoothstep(0.0, 0.30, sweep);
            color += vec3(0.20, 0.14, 0.065) * shimmerRim * 0.55;
          }

          float grain = (hash(vUv * uResolution + fract(uTime * 17.0) * 100.0) - 0.5) * 0.013;
          color = max(vec3(0.0), color + grain);

          gl_FragColor = vec4(color, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    const editorialQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), editorialMaterial);
    editorialQuad.frustumCulled = false;
    editorialScene.add(editorialQuad);

    const pollenCount = 38;
    const pollenPos = new Float32Array(pollenCount * 3);
    const pollenSeeds = Array.from({ length: pollenCount }, (_, i) => {
      const bx = -0.95 + ((i * 73) % 100) / 100 * 1.90;
      const by = -0.85 + ((i * 41) % 100) / 100 * 1.70;
      pollenPos[i * 3] = bx;
      pollenPos[i * 3 + 1] = by;
      pollenPos[i * 3 + 2] = 0;
      return { bx, by, speed: .28 + (i % 6) * .08, phase: i * 1.1 };
    });
    const pollenGeo = new THREE.BufferGeometry();
    pollenGeo.setAttribute('position', new THREE.BufferAttribute(pollenPos, 3));
    const pollenMat = new THREE.PointsMaterial({
      map: moteMap,
      size: 8.5,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pollen = new THREE.Points(pollenGeo, pollenMat);
    pollen.frustumCulled = false;
    editorialScene.add(pollen);

    function buildDepthMap(img, isForest) {
      const size = 256;
      const surface = document.createElement('canvas');
      surface.width = size;
      surface.height = size;
      const ctx = surface.getContext('2d');
      ctx.drawImage(img, 0, 0, size, size);
      const src = ctx.getImageData(0, 0, size, size).data;
      const out = new Uint8Array(size * size * 4);
      for (let py = 0; py < size; py++) {
        const ny = py / (size - 1);
        for (let px = 0; px < size; px++) {
          const nx = px / (size - 1);
          const idx = (py * size + px) * 4;
          const r = src[idx] / 255;
          const g = src[idx + 1] / 255;
          const b = src[idx + 2] / 255;
          const lum = r * .299 + g * .587 + b * .114;

          let depth, foliage, sun;
          if (isForest) {
            const groundDepth = clamp((ny - .38) / .62);
            const leftPine = clamp((.46 - nx) / .38) * clamp(1 - lum * .7);
            const rightBirch = clamp((nx - .70) / .28) * clamp((.85 - Math.abs(ny - .48)) * 1.4);
            depth = clamp(Math.max(groundDepth * .88, leftPine * .94, rightBirch * .82));
            const trailGap = 1 - clamp(1 - Math.abs(nx - (.66 - (ny - .65) * .22)) / .14) * clamp((ny - .5) * 2.5);
            const canopy = clamp((.44 - ny) / .38) * clamp((1 - lum) * 1.1 + (r - b) * .45);
            foliage = clamp(Math.max(groundDepth * trailGap * .92, canopy * .88));
            sun = clamp(lum * 1.15 + (r - b) * .5);
          } else {
            const tableDepth = clamp((ny - .22) / .78);
            depth = clamp(tableDepth * .88 + (1 - lum) * .12);
            foliage = 0;
            sun = clamp((lum - .35) * 1.6) * clamp((nx - .38) / .35);
          }

          out[idx] = Math.round(depth * 255);
          out[idx + 1] = Math.round(foliage * 255);
          out[idx + 2] = Math.round(sun * 255);
          out[idx + 3] = 255;
        }
      }
      const dataTex = new THREE.DataTexture(out, size, size, THREE.RGBAFormat);
      dataTex.flipY = true;
      dataTex.minFilter = THREE.LinearFilter;
      dataTex.magFilter = THREE.LinearFilter;
      dataTex.needsUpdate = true;
      return dataTex;
    }

    let photosRequested = false;
    let editorialReady = false;

    function loadSingleImage(src) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.addEventListener('load', () => resolve(img), { once: true });
        img.addEventListener('error', reject, { once: true });
        img.src = src;
      });
    }

    async function decodePhotos(workshopSrc, trailSrc) {
      try {
        const [wImg, tImg] = await Promise.all([loadSingleImage(workshopSrc), loadSingleImage(trailSrc)]);
        const wDepth = buildDepthMap(wImg, false);
        const tDepth = buildDepthMap(tImg, true);

        const wTex = new THREE.Texture(wImg);
        wTex.colorSpace = THREE.SRGBColorSpace;
        wTex.minFilter = THREE.LinearFilter;
        wTex.magFilter = THREE.LinearFilter;
        wTex.needsUpdate = true;

        const tTex = new THREE.Texture(tImg);
        tTex.colorSpace = THREE.SRGBColorSpace;
        tTex.minFilter = THREE.LinearFilter;
        tTex.magFilter = THREE.LinearFilter;
        tTex.needsUpdate = true;

        editorialUniforms.uWorkshopTex.value = wTex;
        editorialUniforms.uWorkshopDepth.value = wDepth;
        editorialUniforms.uWorkshopAspect.value = (wImg.naturalWidth || wImg.width || 16) / Math.max(1, wImg.naturalHeight || wImg.height || 9);

        editorialUniforms.uTrailTex.value = tTex;
        editorialUniforms.uTrailDepth.value = tDepth;
        editorialUniforms.uTrailAspect.value = (tImg.naturalWidth || tImg.width || 16) / Math.max(1, tImg.naturalHeight || tImg.height || 9);

        editorialReady = true;
        journey.classList.add('has-editorial');
        schedule(true);
      } catch {
        // Keeps CSS static/trail fallback cleanly active
      }
    }

    function loadEditorialPhotos() {
      if (photosRequested) return;
      photosRequested = true;
      if (location.protocol === 'file:' && !window.DALEJ_SCENE_DATA) {
        const script = document.createElement('script');
        script.src = 'assets/scene-photos.js';
        script.onload = () => {
          const data = window.DALEJ_SCENE_DATA;
          if (data?.workshop && data?.trail) decodePhotos(data.workshop, data.trail);
        };
        document.head.append(script);
        return;
      }
      const data = window.DALEJ_SCENE_DATA;
      decodePhotos(data?.workshop || 'assets/warsztat.webp', data?.trail || 'assets/wyjazd.webp');
    }

    if ('requestIdleCallback' in window) requestIdleCallback(loadEditorialPhotos, { timeout: 1000 });
    else setTimeout(loadEditorialPhotos, 250);

    let previousWidth = 0;
    let previousHeight = 0;
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(36 / 2));

    renderModel = (turn, group, inward, handoff, pose, mobile, atelier, study, travel, walk, targetX, targetY, m, now, introEase, progress, reading) => {
      const width = Math.max(1, m.stageWidth);
      const height = Math.max(1, m.stageHeight);
      if (width !== previousWidth || height !== previousHeight) {
        camera.aspect = width / height;
        renderer.setSize(width, height, false);
        editorialUniforms.uResolution.value.set(width, height);
        previousWidth = width;
        previousHeight = height;
      }

      const t = now * .00065;
      const breath = !document.hidden ? Math.sin(t) : 0;
      const depthWeight = (1 - ease(atelier * 1.3)) * (mobile ? 0 : 1);
      const spacing = mix(1, pose.spacing, handoff);
      const introDecay = 1 - ease(progress * 4);
      const introZoomOffset = mix(.22, 0, introEase) * introDecay;
      const introHeightOffset = mix(.08, 0, introEase) * introDecay;

      // Sweeps chairs outward and dims before workshop table enters so zero ghost overlap remains
      const chairWalkAway = ease(atelier / .52);
      const chairsFade = 1 - ease(atelier / .46);

      const render3D = !(editorialReady && atelier >= .55);
      if (render3D) {
        front.rotation.y = pose.orbit * handoff + pointerX * .042 * depthWeight + breath * .012 * depthWeight;

        lead.visible = chairsFade > .01;
        lead.position.set(mix(.13, -.15, group) - chairWalkAway * 2.1, 0, mix(0, .91 * spacing, group) + chairWalkAway * 1.2);
        lead.rotation.y = mix(mix(-.56, 2.02, turn), Math.atan2(-lead.position.x, -lead.position.z), inward);

        const sides = [left, right];
        const sideProgress = [ease(group / .94), ease((group - .05) / .95)];
        for (let i = 0; i < sides.length; i++) {
          const sign = i === 0 ? -1 : 1;
          const item = sides[i];
          const g = sideProgress[i];
          item.visible = g > .015 && chairsFade > .01;
          item.position.set(sign * (mix(3.8, 1.14 * spacing, g) + chairWalkAway * 1.45), 0, mix(-2.2, -.71 * spacing, g) + chairWalkAway * .45);
          item.rotation.y = mix(sign * mix(.25, .92, g), Math.atan2(-item.position.x, -item.position.z), inward);
          item.scale.setScalar(mix(.58, .86, g));
        }

        const ringDraw = Math.round(ease((group - .04) / .88) * circleSegments) * 6;
        circle.visible = ringDraw > 0 && chairsFade > .01;
        circle.geometry.setDrawRange(0, ringDraw);
        circle.scale.setScalar(spacing);
        const ringAlpha = group * mix(.30, .54, handoff) * chairsFade;
        circle.material.opacity = ringAlpha;

        floorUniforms.uTime.value = now * .001;
        floorUniforms.uRingRadius.value = 1.70 * spacing;
        floorUniforms.uRingOpacity.value = ringAlpha;
        floorUniforms.uSunStrength.value = mix(.82, 1.12, ease(progress + handoff * .4));
        floorUniforms.uFade.value = chairsFade;
        [lead, left, right].forEach((item, index) => {
          floorUniforms.uChairs.value[index].set(item.position.x, item.position.z, item.scale.x, item.visible ? 1 : 0);
        });

        beamUniforms.uTime.value = now * .001;
        beamUniforms.uOpacity.value = mix(.22, .12, group) * chairsFade * (mobile ? .7 : 1);
        sunBeam.visible = beamUniforms.uOpacity.value > .004;

        const moteOpacity = .38 * (1 - atelier) * (1 - reading * .35);
        motes.visible = moteOpacity > .01;
        if (motes.visible) {
          moteMaterial.opacity = moteOpacity;
          const pos = moteGeometry.attributes.position;
          for (let i = 0; i < moteCount; i++) {
            const s = moteSeeds[i];
            const phase = t * s.speed + s.phase;
            pos.setXYZ(
              i,
              s.baseX + Math.sin(phase) * .12,
              s.baseY + Math.cos(phase * .8) * .09,
              s.baseZ + Math.sin(phase * .6) * .08
            );
          }
          pos.needsUpdate = true;
        }

        let baseZoom = mix(mix(mobile ? 5.6 : 5.2, mobile ? 6.6 : 6.0, group), pose.zoom, handoff);
        let heightAt = mix(mix(1.48, gather.height, group), pose.height, handoff);

        if (group > .01) {
          const aspect = width / height;
          const pad = mobile ? width * .055 : 22;
          const safeLeft = mobile ? pad : mix(pad, m.desktopSafeLeft, handoff);
          const safeRight = mobile ? width - pad : mix(m.closingCopyLeft - 20, width - pad, handoff);
          const safeHalfPx = Math.max(width * .12, Math.min(targetX - safeLeft, safeRight - targetX));
          const orbitSin = Math.abs(Math.sin(front.rotation.y));
          const orbitCos = Math.cos(front.rotation.y);
          const halfWorld = Math.max(
            1.71 * spacing,
            (1.14 * spacing * orbitCos + .71 * spacing * orbitSin) + .58
          );
          const minDist = (halfWorld * (width / (2 * safeHalfPx))) / (tanHalfFov * aspect);
          const targetZoom = Math.sqrt(Math.max(0, minDist * minDist - Math.pow(heightAt - .95, 2)));
          baseZoom = Math.max(baseZoom, mix(baseZoom, targetZoom, group * (1 - chairWalkAway)));
        }

        camera.position.set(
          pointerX * .045 * depthWeight + mix(0, .55, chairWalkAway),
          heightAt + introHeightOffset - pointerY * .032 * depthWeight + breath * .014 * depthWeight,
          baseZoom + introZoomOffset - chairWalkAway * 1.4
        );
        camera.lookAt(
          mobile ? 0 : mix(-.08, .35, chairWalkAway),
          mix(mix(1.11, .96, group), .82, chairWalkAway),
          mix(-.08, -.28, chairWalkAway)
        );
        camera.setViewOffset(width, height, -(targetX - width * .5), -(targetY - height * .5), width, height);

        renderer.clear();
        renderer.render(scene, camera);
      } else {
        renderer.clear();
      }

      if (editorialReady && atelier > .14) {
        editorialUniforms.uTime.value = now * .001;
        editorialUniforms.uAtelierReveal.value = atelier;
        editorialUniforms.uStudy.value = study;
        editorialUniforms.uStudyFocus.value = studyFocus;
        editorialUniforms.uForestReveal.value = travel;
        editorialUniforms.uWalk.value = walk;
        editorialUniforms.uMobile.value = mobile ? 1 : 0;
        editorialUniforms.uPointer.value.set(pointerX, pointerY);

        pollenMat.opacity = .36 * ease((atelier - .28) / .45);
        const pAttr = pollenGeo.attributes.position;
        const wt = now * .00075;
        for (let i = 0; i < pollenCount; i++) {
          const s = pollenSeeds[i];
          const ph = wt * s.speed + s.phase;
          pAttr.setXYZ(i, s.bx + Math.sin(ph) * .04 + pointerX * .015, s.by + Math.cos(ph * .85) * .035, 0);
        }
        pAttr.needsUpdate = true;

        renderer.render(editorialScene, orthoCamera);
      }

      if (!stageReady) releaseStageCurtain();
    };

    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      renderModel = null;
      syncMotion();
    });
  }

  function syncStudyFocus() {
    const openIndex = studyDetails.findIndex(el => el.open);
    targetStudyFocus = openIndex >= 0 ? openIndex + 1 : 0;
    schedule(false);
  }
  for (const el of studyDetails) {
    el.addEventListener('toggle', syncStudyFocus);
  }

  for (const [link] of links) {
    link.addEventListener('pointerenter', () => {
      hoveredNavLink = link;
      updateNavSlider(link);
    });
  }
  navCapsule?.addEventListener('pointerleave', () => {
    hoveredNavLink = null;
    updateNavSlider(activeNavLink);
  });

  root.classList.add('js');
  toggle.addEventListener('click', () => {
    const readingLine = (layout ? layout.headerHeight : header.offsetHeight) + (layout ? layout.screenHeight : root.clientHeight) * .3;
    const current = sections.findLast(section => section.getBoundingClientRect().top <= readingLine);
    const top = current?.getBoundingClientRect().top;
    enabled = !enabled;
    syncMotion();
    if (current) window.scrollBy(0, current.getBoundingClientRect().top - top);
    measureLayout();
    schedule(true);
  });
  preferences.addEventListener('change', syncMotion);
  window.addEventListener('scroll', () => {
    targetScroll = window.scrollY;
    revealVisibleTargets(targetScroll);
    schedule(false);
  }, { passive: true });

  if (finePointer.matches) {
    window.addEventListener('pointermove', event => {
      if (!active || !layout) return;
      pointerInside = true;
      clientPointerX = event.clientX;
      clientPointerY = event.clientY;
      targetPointerX = clampRange((event.clientX / Math.max(1, layout.screenWidth) - .5) * 2, -1, 1);
      targetPointerY = clampRange((event.clientY / Math.max(1, layout.screenHeight) - .5) * 2, -1, 1);

      if (calendarCard && calendarBounds && calendarBounds.width > 0) {
        const sx = ((event.clientX - calendarBounds.left) / calendarBounds.width) * 100;
        const sy = ((event.clientY - (calendarBounds.docTop - targetScroll)) / calendarBounds.height) * 100;
        calendarCard.style.setProperty('--mouse-x', `${sx.toFixed(1)}%`);
        calendarCard.style.setProperty('--mouse-y', `${sy.toFixed(1)}%`);
      }

      const isNarrow = layout.screenWidth < 960;
      const hoverControl = !isNarrow && event.target instanceof Element && Boolean(event.target.closest('a, button, summary'));
      if (hoverControl !== pointerInteractive) {
        pointerInteractive = hoverControl;
        cursorAura?.classList.toggle('is-hovering', hoverControl);
      }
      if (isNarrow) cursorAura?.classList.remove('is-visible');
      else cursorAura?.classList.add('is-visible');
      schedule(false);
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      pointerInside = false;
      targetPointerX = 0;
      targetPointerY = 0;
      cursorAura?.classList.remove('is-visible', 'is-hovering');
      if (active) schedule(false);
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && active) {
      lastTime = performance.now();
      schedule(false);
    }
  });

  let resizeRaf = 0;
  function handleLayoutResize() {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      measureLayout();
      schedule(true);
    });
  }
  const layoutObserver = new ResizeObserver(handleLayoutResize);
  layoutObserver.observe(header);
  layoutObserver.observe(journey);
  if (calendarCard) layoutObserver.observe(calendarCard);
  document.addEventListener('toggle', event => {
    if (event.target instanceof HTMLDetailsElement) {
      handleLayoutResize();
    }
  }, { capture: true });
  window.addEventListener('resize', handleLayoutResize);
  document.fonts?.ready.then(() => {
    measureLayout();
    schedule(true);
  });

  measureLayout();
  syncMotion();
  setupReveals();
})();
