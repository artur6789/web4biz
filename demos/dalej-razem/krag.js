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
  const calendar = journey.querySelector('#spotkania') || sections[0];
  const calendarCard = calendar ? calendar.querySelector('.calendar') : null;
  const trip = journey.querySelector('#wyjazdy');
  const readingContent = journey.querySelector('#psychoedukacja .reading');
  const toggle = document.querySelector('.motion-switch');
  const toggleState = toggle.querySelector('.motion-state');
  const chapterBadgeNum = header.querySelector('.chapter-badge-num');
  const railLinks = [...journey.querySelectorAll('.story-rail a')];
  const studyDetails = [...journey.querySelectorAll('#psychoedukacja details[data-study-index]')];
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
  let fontsReadyFlag = false;
  document.fonts?.ready.then(() => { fontsReadyFlag = true; }).catch(() => { fontsReadyFlag = true; });
  function releaseStageCurtain() {
    if (stageReady) return;
    stageReady = true;
    clearTimeout(window.__dalejCurtainTimer);
    const elapsed = performance.now() - bootStarted;
    const baseWait = targetScroll > 40 ? 0 : Math.max(0, 60 - elapsed);
    const waitForFonts = fontsReadyFlag || targetScroll > 40 || !document.fonts?.ready
      ? Promise.resolve()
      : Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 120))]);
    waitForFonts.then(() => setTimeout(() => {
      root.classList.add('stage-ready');
      if (introStart === 0) introStart = performance.now();
    }, baseWait));
  }
  if (root.classList.contains('stage-boot')) {
    setTimeout(releaseStageCurtain, 240);
  } else {
    stageReady = true;
  }

  let renderModel;
  let triedModel = false;
  let active = false;
  let stageVisible = true;
  let enabled = true;
  let frame = null;
  let idleTimer = 0;
  let lastActivity = performance.now();
  let lastTime = 0;
  function touchActivity() {
    lastActivity = performance.now();
  }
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
  let activeStudyIndex = -1;
  let prevStudyIndex = -1;
  let hasRightEntry = false;
  let studyAnimStart = 0;
  let studyAnimDur = 1400;
  let studyAnimMode = 'none';
  let studyAnimProgress = 1;
  let leftReplayActive = false;
  let leftReplayStart = 0;
  const leftReplayDur = 1950;
  let leftReplayProgress = 0;
  let penBlendFrom = { active: false, start: 0, dur: 220, pos: [0, 0, 0], dir: [0, 1, 0], ref: [0, 1, 0] };
  let penLivePos = null;
  let penLiveDir = null;
  let penLiveRef = null;
  let calendarMood = root.dataset.calendarKind || 'all';
  const calendarMoods = {
    all: { tone: [78, 62, 50], orbit: -.22, height: 3.45, zoom: 6.18, chairPart: .08, lookX: -.08, lookY: .72, lookZ: -.19, doorGlow: 0 },
    meeting: { tone: [88, 68, 52], orbit: .08, height: 2.05, zoom: 4.35, chairPart: .16, lookX: .34, lookY: .76, lookZ: .92, doorGlow: 0 },
    workshop: { tone: [96, 70, 48], orbit: -.04, height: 1.98, zoom: 2.75, chairPart: .46, lookX: .02, lookY: .88, lookZ: -.12, doorGlow: 0 },
    trip: { tone: [58, 70, 56], orbit: -.06, height: 2.28, zoom: 4.85, chairPart: .44, lookX: 0, lookY: 1.18, lookZ: -1.35, doorGlow: 1 },
  };
  let moodTone = [...calendarMoods.all.tone];
  let moodTargetTone = [...calendarMoods.all.tone];
  let moodOrbit = calendarMoods.all.orbit;
  let moodTargetOrbit = calendarMoods.all.orbit;
  let moodHeight = calendarMoods.all.height;
  let moodTargetHeight = calendarMoods.all.height;
  let moodZoom = calendarMoods.all.zoom;
  let moodTargetZoom = calendarMoods.all.zoom;
  let moodChairPart = calendarMoods.all.chairPart;
  let moodTargetChairPart = calendarMoods.all.chairPart;
  let moodLook = [calendarMoods.all.lookX, calendarMoods.all.lookY, calendarMoods.all.lookZ];
  let moodTargetLook = [...moodLook];
  let moodDoorGlow = 0;
  let moodTargetDoorGlow = 0;
  let introStart = targetScroll > 40 ? -1 : 0;
  const introDuration = 950;
  let layout = null;
  let calendarBounds = null;
  let revealObserver = null;
  let lastChapterCode = '';
  let activeNavLink = null;
  let hoveredNavLink = null;

  const gather = { orbit: 0, height: 2.58, zoom: 5.55, spacing: 1, chairPart: 0, tableIn: 1, writePhase: 0, x: .735, y: .49, tone: [56, 44, 36] };
  const workshopView = { orbit: -.02, height: 2.02, zoom: 1.18, spacing: 1.32, chairPart: .92, tableIn: 1, writePhase: 1, x: .72, y: .50, tone: [48, 37, 30], atelier: 1, study: 1 };
  const tripView = { orbit: 0, height: 2.02, zoom: 1.18, spacing: 1.18, chairPart: 1, tableIn: 1, writePhase: 1, x: .68, y: .51, tone: [34, 28, 23], atelier: 1, study: 1, travel: 1 };
  const footerTone = [24, 19, 16];
  const views = {
    meeting: { orbit: -.08, height: 2.38, zoom: 4.55, spacing: 1.16, chairPart: .18, tableIn: 1, writePhase: 0, x: .72, y: .50, tone: [70, 54, 42], atelier: .16 },
    calendar: { orbit: -.20, height: 3.12, zoom: 5.58, spacing: 1.18, chairPart: .08, tableIn: 1, writePhase: 0, x: .73, y: .50, tone: [78, 62, 50], atelier: .24 },
    workshop: workshopView,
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

  function applyCalendarMood(kind) {
    calendarMood = Object.hasOwn(calendarMoods, kind) ? kind : 'all';
    const next = calendarMoods[calendarMood];
    moodTargetTone = next.tone;
    moodTargetOrbit = next.orbit;
    moodTargetHeight = next.height;
    moodTargetZoom = next.zoom;
    moodTargetChairPart = next.chairPart;
    moodTargetLook = [next.lookX, next.lookY, next.lookZ];
    moodTargetDoorGlow = next.doorGlow;
    touchActivity();
    schedule(false);
  }
  applyCalendarMood(calendarMood);
  window.addEventListener('dalej:calendar', event => applyCalendarMood(event.detail?.category));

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
    const desktopSafeLeft = Math.max(calendarCard ? calendarCard.getBoundingClientRect().right : 0, maxReadingRight) + 28;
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
    let pose = { ...gather, moodWeight: 0 };
    const focus = headerHeight + (screenHeight - headerHeight) * .32;
    const baseTransition = Math.min(340, screenHeight * .34);
    const remaining = scrollMax - scrollY;

    for (const { scene, docTop } of sectionMetrics) {
      if (scene === 'footer') continue;
      const top = docTop - scrollY;
      let progress = 0;
      let rawProgress = 0;
      if (scene === 'workshop') {
        const span = Math.max(880, screenHeight * 1.12);
        rawProgress = clamp((screenHeight * 1.12 - top) / span);
        progress = ease(rawProgress);
      } else if (scene === 'trip') {
        const span = Math.max(1160, screenHeight * 1.38);
        rawProgress = clamp((screenHeight * 1.12 - top) / span);
        progress = rawProgress;
      } else {
        rawProgress = clamp((focus + baseTransition - top) / (baseTransition * 2));
        progress = ease(rawProgress);
      }
      if (rawProgress === 0) break;
      const baseNext = views[scene];
      const calActive = scene === 'calendar';
      const targetTone = calActive ? moodTone : baseNext.tone;
      const targetOrbit = calActive ? moodOrbit : baseNext.orbit;
      const targetHeight = calActive ? moodHeight : baseNext.height;
      const targetZoom = calActive ? moodZoom : baseNext.zoom;
      const targetChairPart = calActive ? moodChairPart : (baseNext.chairPart ?? 0);
      const writeVal = scene === 'workshop'
        ? rawProgress
        : mix(pose.writePhase ?? 0, baseNext.writePhase ?? 0, progress);
      const travelVal = scene === 'trip'
        ? rawProgress
        : mix(pose.travel ?? 0, baseNext.travel ?? 0, progress);
      const camBlend = scene === 'trip' ? ease(rawProgress) : progress;
      pose = {
        orbit: mix(pose.orbit, targetOrbit, camBlend),
        height: mix(pose.height, targetHeight, camBlend),
        zoom: mix(pose.zoom, targetZoom, camBlend),
        spacing: mix(pose.spacing, baseNext.spacing, camBlend),
        chairPart: mix(pose.chairPart ?? 0, targetChairPart, camBlend),
        tableIn: mix(pose.tableIn ?? 0, baseNext.tableIn ?? 0, camBlend),
        writePhase: writeVal,
        x: mix(pose.x, baseNext.x, camBlend),
        y: mix(pose.y, baseNext.y, camBlend),
        tone: colorAt(pose.tone, targetTone, camBlend),
        atelier: mix(pose.atelier ?? 0, baseNext.atelier ?? 0, camBlend),
        study: mix(pose.study ?? 0, baseNext.study ?? 0, camBlend),
        travel: travelVal,
        moodWeight: mix(pose.moodWeight ?? 0, calActive ? 1 : 0, camBlend),
        moodDoorGlow: mix(pose.moodDoorGlow ?? 0, calActive ? moodDoorGlow : 0, camBlend),
        moodLook: calActive ? moodLook : (pose.moodLook ?? null),
      };
      if (rawProgress < 1) break;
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
      moodTone = [...moodTargetTone];
      moodOrbit = moodTargetOrbit;
      moodHeight = moodTargetHeight;
      moodZoom = moodTargetZoom;
      moodChairPart = moodTargetChairPart;
      moodLook = [...moodTargetLook];
      moodDoorGlow = moodTargetDoorGlow;
      lastTime = now;
    } else {
      dt = lastTime ? Math.min(.05, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;
      const scrollAlpha = 1 - Math.exp(-16 * dt);
      smoothScroll += (targetScroll - smoothScroll) * scrollAlpha;
      if (Math.abs(targetScroll - smoothScroll) <= .35) smoothScroll = targetScroll;

      const pointerAlpha = 1 - Math.exp(-7 * dt);
      pointerX += (targetPointerX - pointerX) * pointerAlpha;
      pointerY += (targetPointerY - pointerY) * pointerAlpha;
      if (Math.abs(targetPointerX - pointerX) <= .001) pointerX = targetPointerX;
      if (Math.abs(targetPointerY - pointerY) <= .001) pointerY = targetPointerY;

      // Smooth 650-750ms 3D calendar transitions between categories
      const moodAlpha = 1 - Math.exp(-5.4 * dt);
      moodTone = colorAt(moodTone, moodTargetTone, moodAlpha);
      moodOrbit = mix(moodOrbit, moodTargetOrbit, moodAlpha);
      moodHeight = mix(moodHeight, moodTargetHeight, moodAlpha);
      moodZoom = mix(moodZoom, moodTargetZoom, moodAlpha);
      moodChairPart = mix(moodChairPart, moodTargetChairPart, moodAlpha);
      moodLook = colorAt(moodLook, moodTargetLook, moodAlpha);
      moodDoorGlow = mix(moodDoorGlow, moodTargetDoorGlow, moodAlpha);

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

    const introTone = colorAt(colorAt([56, 44, 36], [122, 86, 60], light), gather.tone, tint);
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
    const atelier = clamp((pose.atelier ?? 0) * handoff);
    const study = clamp((pose.study ?? 0) * handoff);
    const travel = clamp((pose.travel ?? 0) * handoff);
    const walk = ease(clamp((stageHeight * .26 - (m.tripTopDoc - scrollY) + headerHeight) / Math.max(1, m.tripHeight + stageHeight * .36)));
    const arc = Math.sin(Math.PI * handoff);

    const centreX = stageWidth * (mobile ? .50 : pose.x);
    const centreY = stageHeight * (mobile ? mix(.245 - reading * .03, .235, atelier) : pose.y);
    const targetX = mobile
      ? stageWidth * .50
      : mix(stageWidth * mix(.67, .245, group), centreX, handoff);
    const targetY = (mobile
      ? mix(stageHeight * mix(.30, .28, group), centreY, handoff)
      : mix(stageHeight * .50, centreY, handoff)) - arc * stageHeight * .07;

    const hasEditorial = journey.classList.contains('has-editorial');
    const canvasOpacity = renderModel
      ? 1 - reading * handoff * .26 * (1 - atelier)
      : ease(calendarTop / (stageHeight * .6));

    const roomTextScrim = 1 - ease((travel - .76) / .20);
    stage.style.setProperty('--story-color', rgb(colorAt(introTone, pose.tone, handoff)));
    stage.style.setProperty('--paper-scene', String(room * .36));
    stage.style.setProperty('--shade-right', String(group * (1 - handoff)));
    stage.style.setProperty('--turn', String(turn));
    stage.style.setProperty('--object-opacity', String(canvasOpacity));
    stage.style.setProperty('--reading-shade', String(handoff * roomTextScrim * (mobile ? mix(.68, .94, reading) : .88)));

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
    if (studyAnimMode !== 'none') {
      studyAnimProgress = clamp((now - studyAnimStart) / Math.max(1, studyAnimDur));
    }
    if (leftReplayActive) {
      leftReplayProgress = clamp((now - leftReplayStart) / leftReplayDur);
      if (leftReplayProgress >= 1) leftReplayActive = false;
    }
    const settlingStudy = (studyAnimMode !== 'none' && studyAnimProgress < 1) || leftReplayActive;
    const settlingMood = Math.abs(moodOrbit - moodTargetOrbit) > .001
      || Math.abs(moodZoom - moodTargetZoom) > .004
      || Math.abs(moodDoorGlow - moodTargetDoorGlow) > .002
      || Math.abs(moodTone[0] - moodTargetTone[0]) > .15;
    const activeAmbient = stageVisible && active && !document.hidden && Boolean(renderModel)
      && (now - lastActivity < 6500) && (atelier > .4 || travel > .4 || progress < .12 || (finePointer.matches && pointerInside));

    frame = null;
    if (settlingScroll || settlingIntro || settlingPointer || settlingStudy || settlingMood) {
      frame = requestAnimationFrame(draw);
    } else if (activeAmbient) {
      if (!idleTimer) {
        idleTimer = setTimeout(() => {
          idleTimer = 0;
          schedule(false);
        }, 36);
      }
    }
  }

  function draw(now) {
    drawFrame(now ?? performance.now(), false);
  }

  function schedule(instant = false) {
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = 0;
    }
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

  // Vector Bezier calligraphy curves + stroke-time encoder for authentic fountain pen script
  function buildCalligraphyAssets(renderer) {
    const glyphs = {
      'C': { adv: 1.02, strokes: [
        [[0.90,1.28], [0.64,1.58, 0.22,1.34, 0.14,0.68], [0.06,0.10, 0.36,-0.08, 0.86,0.22]]
      ]},
      'c': { adv: 0.64, strokes: [
        [[0.02,0.14], [0.18,0.44, 0.34,0.86, 0.56,0.90], [0.46,0.96, 0.18,0.92, 0.13,0.42], [0.10,0.02, 0.36,-0.04, 0.66,0.20]]
      ]},
      'o': { adv: 0.68, strokes: [
        [[0.02,0.16], [0.16,0.46, 0.24,0.88, 0.48,0.90], [0.22,0.94, 0.10,0.64, 0.12,0.22], [0.15,-0.05, 0.50,-0.02, 0.55,0.48], [0.58,0.82, 0.38,0.92, 0.29,0.74], [0.35,0.50, 0.56,0.54, 0.70,0.58]]
      ]},
      'h': { adv: 0.72, strokes: [
        [[0.00,0.12], [0.16,0.48, 0.42,1.35, 0.34,1.62], [0.24,1.68, 0.14,1.10, 0.08,0.02], [0.14,0.48, 0.38,0.96, 0.52,0.84], [0.56,0.60, 0.44,0.06, 0.62,0.02], [0.68,0.02, 0.74,0.14, 0.76,0.20]]
      ]},
      'e': { adv: 0.62, strokes: [
        [[0.02,0.14], [0.28,0.34, 0.52,0.58, 0.46,0.86], [0.40,0.98, 0.16,0.86, 0.12,0.42], [0.10,0.02, 0.36,-0.04, 0.64,0.20]]
      ]},
      'ę': { adv: 0.64, strokes: [
        [[0.02,0.14], [0.28,0.34, 0.52,0.58, 0.46,0.86], [0.40,0.98, 0.16,0.86, 0.12,0.42], [0.10,0.02, 0.36,-0.04, 0.64,0.20]],
        [[0.44,0.02], [0.30,-0.16, 0.38,-0.38, 0.56,-0.30]]
      ]},
      'z': { adv: 0.66, strokes: [
        [[0.06,0.66], [0.22,0.94, 0.42,0.92, 0.54,0.86], [0.40,0.52, 0.22,0.18, 0.10,0.02], [0.28,-0.06, 0.48,0.02, 0.68,0.20]]
      ]},
      'a': { adv: 0.74, strokes: [
        [[0.52,0.82], [0.36,0.98, 0.12,0.86, 0.10,0.38], [0.08,0.00, 0.34,-0.04, 0.54,0.46], [0.58,0.72, 0.56,0.92, 0.54,0.88], [0.50,0.50, 0.48,0.04, 0.64,0.02], [0.70,0.02, 0.74,0.14, 0.76,0.20]]
      ]},
      'b': { adv: 0.72, strokes: [
        [[0.02,0.12], [0.20,0.52, 0.44,1.38, 0.34,1.62], [0.24,1.66, 0.14,1.04, 0.12,0.22], [0.14,-0.04, 0.52,-0.02, 0.58,0.44], [0.60,0.78, 0.36,0.88, 0.30,0.68], [0.38,0.46, 0.58,0.50, 0.74,0.56]]
      ]},
      'r': { adv: 0.64, strokes: [
        [[0.02,0.44], [0.14,0.64, 0.20,0.84, 0.22,0.92], [0.34,0.82, 0.46,0.82, 0.54,0.88], [0.44,0.54, 0.38,0.08, 0.52,0.02], [0.60,0.00, 0.66,0.14, 0.68,0.20]]
      ]},
      'ć': { adv: 0.66, strokes: [
        [[0.02,0.12], [0.16,0.42, 0.32,0.88, 0.56,0.92], [0.48,0.98, 0.16,0.94, 0.12,0.42], [0.10,0.02, 0.36,-0.04, 0.66,0.20]],
        [[0.34,1.22], [0.46,1.34, 0.56,1.46, 0.62,1.52]]
      ]},
      's': { adv: 0.62, strokes: [
        [[0.02,0.14], [0.18,0.42, 0.38,0.78, 0.44,0.90], [0.50,0.72, 0.54,0.30, 0.44,0.06], [0.36,-0.04, 0.18,-0.04, 0.15,0.12], [0.24,0.14, 0.46,0.12, 0.64,0.20]]
      ]},
      'ą': { adv: 0.74, strokes: [
        [[0.52,0.82], [0.36,0.98, 0.12,0.86, 0.10,0.38], [0.08,0.00, 0.34,-0.04, 0.54,0.46], [0.58,0.72, 0.56,0.92, 0.54,0.88], [0.50,0.50, 0.48,0.04, 0.64,0.02], [0.70,0.02, 0.74,0.14, 0.76,0.20]],
        [[0.56,0.02], [0.44,-0.16, 0.50,-0.38, 0.66,-0.30]]
      ]},
      '?': { adv: 0.65, strokes: [
        [[0.16,1.18], [0.20,1.58, 0.68,1.58, 0.64,1.14], [0.60,0.80, 0.34,0.72, 0.34,0.40]],
        [[0.33,0.10], [0.34,0.04, 0.35,0.00, 0.36,0.04]]
      ]},
      '.': { adv: 0.34, strokes: [
        [[0.14,0.08], [0.16,0.02, 0.22,0.00, 0.24,0.06]]
      ]},
      'M': { adv: 1.24, strokes: [
        [[0.04,0.04], [0.16,0.68, 0.24,1.22, 0.30,1.50], [0.38,1.02, 0.48,0.62, 0.56,0.34], [0.70,0.74, 0.88,1.22, 0.98,1.50], [1.02,1.04, 1.00,0.36, 1.12,0.04]]
      ]},
      'd': { adv: 0.72, strokes: [
        [[0.48,0.82], [0.34,0.98, 0.12,0.86, 0.10,0.38], [0.08,0.00, 0.34,-0.04, 0.52,0.44], [0.56,0.84, 0.60,1.38, 0.56,1.62], [0.52,1.22, 0.48,0.22, 0.62,0.02], [0.68,0.02, 0.72,0.12, 0.74,0.18]]
      ]},
      'i': { adv: 0.36, strokes: [
        [[0.02,0.14], [0.12,0.48, 0.16,0.76, 0.18,0.90], [0.16,0.52, 0.14,0.08, 0.24,0.02], [0.28,0.02, 0.34,0.12, 0.36,0.18]],
        [[0.18,1.20], [0.20,1.16, 0.24,1.16, 0.24,1.22]]
      ]},
      'ś': { adv: 0.62, strokes: [
        [[0.02,0.14], [0.18,0.42, 0.38,0.78, 0.44,0.90], [0.50,0.72, 0.54,0.30, 0.44,0.06], [0.36,-0.04, 0.18,-0.04, 0.15,0.12], [0.24,0.14, 0.46,0.12, 0.64,0.20]],
        [[0.34,1.22], [0.46,1.34, 0.56,1.46, 0.62,1.52]]
      ]},
      'p': { adv: 0.72, strokes: [
        [[0.02,0.14], [0.14,0.50, 0.20,0.78, 0.20,0.90], [0.18,0.42, 0.12,-0.16, 0.08,-0.54]],
        [[0.20,0.68], [0.36,0.94, 0.58,0.88, 0.58,0.44], [0.58,0.06, 0.32,-0.04, 0.20,0.14], [0.36,0.04, 0.56,0.08, 0.72,0.18]]
      ]},
      'm': { adv: 1.04, strokes: [
        [[0.02,0.14], [0.12,0.54, 0.14,0.82, 0.14,0.90], [0.26,0.88, 0.42,0.90, 0.44,0.46], [0.46,0.12, 0.44,0.02, 0.44,0.02], [0.48,0.58, 0.68,0.92, 0.78,0.86], [0.84,0.64, 0.76,0.06, 0.92,0.02], [0.98,0.02, 1.02,0.14, 1.04,0.20]]
      ]},
      'g': { adv: 0.72, strokes: [
        [[0.52,0.82], [0.36,0.98, 0.12,0.86, 0.10,0.38], [0.08,0.00, 0.34,-0.04, 0.52,0.44], [0.56,0.76, 0.54,0.90, 0.52,0.86], [0.52,0.22, 0.48,-0.38, 0.24,-0.54], [0.06,-0.56, 0.08,-0.28, 0.34,-0.08], [0.50,0.04, 0.64,0.12, 0.74,0.18]]
      ]},
      'ł': { adv: 0.42, strokes: [
        [[0.02,0.14], [0.18,0.62, 0.32,1.32, 0.24,1.62], [0.16,1.66, 0.10,0.92, 0.14,0.12], [0.16,-0.02, 0.28,0.04, 0.42,0.18]],
        [[0.06,0.84], [0.20,0.94, 0.34,1.04, 0.42,1.10]]
      ]},
      'ó': { adv: 0.68, strokes: [
        [[0.02,0.16], [0.16,0.46, 0.24,0.88, 0.48,0.90], [0.22,0.94, 0.10,0.64, 0.12,0.22], [0.15,-0.05, 0.50,-0.02, 0.55,0.48], [0.58,0.82, 0.38,0.92, 0.29,0.74], [0.35,0.50, 0.56,0.54, 0.70,0.58]],
        [[0.36,1.18], [0.46,1.32, 0.56,1.44, 0.64,1.50]]
      ]},
      'w': { adv: 0.94, strokes: [
        [[0.02,0.68], [0.12,0.88, 0.14,0.42, 0.18,0.08], [0.28,-0.04, 0.44,0.36, 0.48,0.82], [0.52,0.38, 0.60,-0.02, 0.70,0.06], [0.80,0.34, 0.78,0.74, 0.70,0.84], [0.76,0.62, 0.86,0.54, 0.96,0.56]]
      ]},
      'n': { adv: 0.70, strokes: [
        [[0.02,0.14], [0.12,0.52, 0.16,0.82, 0.16,0.90], [0.28,0.88, 0.46,0.92, 0.52,0.82], [0.56,0.54, 0.44,0.06, 0.62,0.02], [0.68,0.02, 0.72,0.12, 0.74,0.18]]
      ]},
      'y': { adv: 0.68, strokes: [
        [[0.04,0.68], [0.14,0.88, 0.16,0.36, 0.24,0.08], [0.36,-0.02, 0.48,0.42, 0.54,0.86], [0.52,0.22, 0.46,-0.38, 0.24,-0.54], [0.06,-0.56, 0.08,-0.28, 0.34,-0.08], [0.50,0.04, 0.62,0.12, 0.70,0.18]]
      ]},
      'ż': { adv: 0.66, strokes: [
        [[0.06,0.66], [0.22,0.94, 0.42,0.92, 0.54,0.86], [0.40,0.52, 0.22,0.18, 0.10,0.02], [0.28,-0.06, 0.48,0.02, 0.68,0.20]],
        [[0.36,1.22], [0.38,1.18, 0.42,1.18, 0.42,1.24]]
      ]},
      'u': { adv: 0.70, strokes: [
        [[0.02,0.66], [0.14,0.86, 0.16,0.36, 0.22,0.06], [0.32,-0.04, 0.48,0.40, 0.54,0.88], [0.54,0.44, 0.48,0.04, 0.64,0.02], [0.68,0.02, 0.72,0.12, 0.74,0.18]]
      ]},
      ' ': { adv: 0.42, strokes: [] }
    };

    function cubicPt(p0, p1, p2, p3, t) {
      const mt = 1 - t;
      return [
        mt*mt*mt*p0[0] + 3*mt*mt*t*p1[0] + 3*mt*t*t*p2[0] + t*t*t*p3[0],
        mt*mt*mt*p0[1] + 3*mt*mt*t*p1[1] + 3*mt*t*t*p2[1] + t*t*t*p3[1],
      ];
    }

    function layoutLine(text, startX, baseY, scale) {
      const pts = [];
      let cursorX = startX;
      const slant = .21;
      for (const ch of text) {
        const g = glyphs[ch] || glyphs[' '];
        for (const stroke of g.strokes) {
          let cur = stroke[0];
          const segPts = [];
          for (let i = 1; i < stroke.length; i++) {
            const s = stroke[i];
            const p1 = [s[0], s[1]], p2 = [s[2], s[3]], p3 = [s[4], s[5]];
            const steps = 18;
            for (let step = 0; step <= steps; step++) {
              const [gx, gy] = cubicPt(cur, p1, p2, p3, step / steps);
              const wx = cursorX + (gx + gy * slant) * scale;
              const wy = baseY - gy * scale + Math.sin(wx * .014) * 2.5;
              segPts.push([wx, wy]);
            }
            cur = p3;
          }
          pts.push(segPts);
        }
        cursorX += g.adv * scale;
      }
      return pts;
    }

    function compileScript(linesSpec, canvasW, canvasH, withFlourish = true) {
      const allStrokes = [];
      for (const spec of linesSpec) {
        allStrokes.push(...layoutLine(spec.text, spec.x, spec.y, spec.scale));
      }
      if (withFlourish) {
        allStrokes.push([Array.from({ length: 36 }, (_, i) => cubicPt([240, 416], [380, 394], [580, 390], [768, 406], i / 35))]);
      }

      const segs = [];
      let totalLen = 0;
      let prev = null;
      for (const stroke of allStrokes) {
        if (!stroke || stroke.length < 2) continue;
        if (prev) {
          const [sx, sy] = stroke[0];
          const jdx = sx - prev[0];
          const jdy = sy - prev[1];
          const jumpDist = Math.hypot(jdx, jdy);
          if (jumpDist > 4) {
            const jumpCost = clampRange(jumpDist * .42, 8, 92);
            const steps = Math.max(2, Math.round(jumpCost / 10));
            const jumpH = clampRange(jumpDist * .00018, .009, .026);
            for (let k = 0; k < steps; k++) {
              const t0 = k / steps, t1 = (k + 1) / steps;
              const startM = totalLen;
              totalLen += jumpCost / steps;
              segs.push({
                x0: mix(prev[0], sx, t0), y0: mix(prev[1], sy, t0),
                x1: mix(prev[0], sx, t1), y1: mix(prev[1], sy, t1),
                width: 0, ink: false,
                hop0: Math.sin(Math.PI * t0) * jumpH,
                hop1: Math.sin(Math.PI * t1) * jumpH,
                startM, endM: totalLen, angle: Math.atan2(jdy, jdx),
              });
            }
          }
        }
        for (let i = 1; i < stroke.length; i++) {
          const [x0, y0] = stroke[i - 1], [x1, y1] = stroke[i];
          const dx = x1 - x0, dy = y1 - y0;
          const len = Math.max(.01, Math.hypot(dx, dy));
          const downW = Math.max(0, dy / len);
          const startM = totalLen;
          totalLen += len;
          segs.push({
            x0, y0, x1, y1,
            width: 4.2 + downW * 4.8, ink: true, hop0: 0, hop1: 0,
            startM, endM: totalLen, angle: Math.atan2(dy, dx),
          });
        }
        prev = stroke[stroke.length - 1];
      }

      const canvas = document.createElement('canvas');
      canvas.width = canvasW;
      canvas.height = canvasH;
      const ctx = canvas.getContext('2d');
      ctx.strokeStyle = '#140905';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const progW = canvasW >> 1, progH = canvasH >> 1;
      const progCanvas = document.createElement('canvas');
      progCanvas.width = progW;
      progCanvas.height = progH;
      const pCtx = progCanvas.getContext('2d');
      pCtx.fillStyle = '#000';
      pCtx.fillRect(0, 0, progW, progH);
      pCtx.lineCap = 'round';
      pCtx.lineJoin = 'round';

      for (const seg of segs) {
        if (!seg.ink) continue;
        ctx.lineWidth = seg.width;
        ctx.beginPath();
        ctx.moveTo(seg.x0, seg.y0);
        ctx.lineTo(seg.x1, seg.y1);
        ctx.stroke();

        const tVal = seg.endM / Math.max(1, totalLen);
        const vByte = Math.round(10 + 242 * tVal);
        pCtx.strokeStyle = `rgb(${vByte},${vByte},${vByte})`;
        pCtx.lineWidth = seg.width * .5 + 8;
        pCtx.beginPath();
        pCtx.moveTo(seg.x0 * .5, seg.y0 * .5);
        pCtx.lineTo(seg.x1 * .5, seg.y1 * .5);
        pCtx.stroke();
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      tex.needsUpdate = true;

      const progTex = new THREE.CanvasTexture(progCanvas);
      progTex.minFilter = THREE.LinearFilter;
      progTex.magFilter = THREE.LinearFilter;
      progTex.generateMipmaps = false;
      progTex.needsUpdate = true;

      const lutCount = 220;
      const lut = Array.from({ length: lutCount }, (_, i) => {
        const dTarget = (i / (lutCount - 1)) * totalLen;
        const seg = segs.find(s => dTarget <= s.endM) || segs[segs.length - 1];
        const localT = clamp((dTarget - seg.startM) / Math.max(.001, seg.endM - seg.startM));
        const px = mix(seg.x0, seg.x1, localT);
        const py = mix(seg.y0, seg.y1, localT);
        return {
          tu: px / canvasW,
          tv: 1 - py / canvasH,
          hop: mix(seg.hop0, seg.hop1, localT),
          slope: Math.sin(seg.angle) * .05,
        };
      });

      function samplePen(progress) {
        const idxF = clamp(progress) * (lutCount - 1);
        const i0 = Math.floor(idxF);
        const i1 = Math.min(lutCount - 1, i0 + 1);
        const f = idxF - i0;
        return {
          tu: mix(lut[i0].tu, lut[i1].tu, f),
          tv: mix(lut[i0].tv, lut[i1].tv, f),
          hop: mix(lut[i0].hop, lut[i1].hop, f),
          slope: mix(lut[i0].slope, lut[i1].slope, f),
        };
      }
      return { tex, progTex, samplePen };
    }

    const mainScript = compileScript([
      { text: 'Co chcę zabrać', x: 112, y: 214, scale: 72 },
      { text: 'ze sobą?', x: 244, y: 368, scale: 72 },
    ], 1024, 580, true);

    const studyScripts = [
      compileScript([
        { text: 'Co mi dziś', x: 136, y: 266, scale: 69 },
        { text: 'pomogło?', x: 192, y: 404, scale: 69 },
      ], 1024, 580, false),
      compileScript([
        { text: 'Mam prawo', x: 138, y: 266, scale: 69 },
        { text: 'odmówić.', x: 194, y: 404, scale: 69 },
      ], 1024, 580, false),
      compileScript([
        { text: 'Czy możesz mnie', x: 82, y: 260, scale: 59 },
        { text: 'wysłuchać?', x: 184, y: 398, scale: 67 },
      ], 1024, 580, false),
    ];

    // Right page quiet base sheet: header, gentle ruled workbook cues, and botanical eucalyptus sprig
    const restCanvas = document.createElement('canvas');
    restCanvas.width = 1024;
    restCanvas.height = 1024;
    const rCtx = restCanvas.getContext('2d');
    const restTex = new THREE.CanvasTexture(restCanvas);
    restTex.colorSpace = THREE.SRGBColorSpace;
    restTex.minFilter = THREE.LinearFilter;
    restTex.magFilter = THREE.LinearFilter;
    restTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    function paintRightBaseSheet() {
      rCtx.clearRect(0, 0, 1024, 1024);
      rCtx.save();
      rCtx.fillStyle = 'rgba(38, 22, 13, 0.84)';
      rCtx.font = 'italic 54px "Instrument Serif", Georgia, serif';
      rCtx.textAlign = 'left';
      rCtx.textBaseline = 'middle';
      rCtx.fillText('Notatki z kręgu', 72, 118);
      rCtx.strokeStyle = 'rgba(54, 32, 18, 0.36)';
      rCtx.lineWidth = 2.6;
      rCtx.beginPath();
      rCtx.moveTo(72, 176);
      rCtx.lineTo(952, 176);
      rCtx.stroke();

      rCtx.strokeStyle = 'rgba(54, 32, 18, 0.16)';
      rCtx.lineWidth = 2.0;
      for (const ry of [280, 392, 504, 616, 728, 840]) {
        rCtx.beginPath();
        rCtx.moveTo(72, ry);
        rCtx.lineTo(952, ry);
        rCtx.stroke();
      }

      // Eucalyptus corner sprig drawing
      rCtx.strokeStyle = 'rgba(38, 22, 14, 0.64)';
      rCtx.lineWidth = 3.0;
      rCtx.beginPath();
      rCtx.moveTo(896, 962);
      rCtx.quadraticCurveTo(852, 852, 792, 756);
      rCtx.stroke();
      for (const [lx, ly, ang, rx, ry] of [
        [854, 898, -.65, 26, 11],
        [886, 864, .48, 25, 10.5],
        [822, 830, -.58, 28, 11.5],
        [858, 800, .52, 22, 9.5],
        [792, 756, -.35, 21, 9.0],
      ]) {
        rCtx.beginPath();
        rCtx.ellipse(lx, ly, rx, ry, ang, 0, Math.PI * 2);
        rCtx.stroke();
      }
      rCtx.restore();
      restTex.needsUpdate = true;
    }
    paintRightBaseSheet();
    document.fonts?.ready.then(paintRightBaseSheet);

    return {
      noteTex: mainScript.tex,
      progTex: mainScript.progTex,
      penSample: mainScript.samplePen,
      restTex,
      studyScripts,
    };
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
    const mobileGpu = (layout ? layout.screenWidth : root.clientWidth) <= 760 || (navigator.hardwareConcurrency || 8) <= 4;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileGpu ? 1.5 : 1.75));
    renderer.setClearColor(0, 0);
    renderer.autoClear = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#352a22', .012);
    const camera = new THREE.PerspectiveCamera(36, 1, .1, 60);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#4a3c32');
    const skyPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 10),
      new THREE.MeshBasicMaterial({ color: '#eef4fa', side: THREE.DoubleSide })
    );
    skyPanel.position.set(0, 7.2, 0);
    skyPanel.lookAt(0, 1, 0);
    for (const [wx, wy, wz, w, h, col] of [
      [5.4, 3.8, 2.0, 4.2, 6.2, '#fff7e8'],
      [5.4, 3.8, -2.0, 3.8, 6.2, '#ffeed2'],
      [-5.4, 2.8, 1.5, 5.4, 4.8, '#95806e'],
    ]) {
      const p = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
      );
      p.position.set(wx, wy, wz);
      p.lookAt(0, 1, 0);
      envScene.add(p);
    }
    const warmBounce = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshBasicMaterial({ color: '#9c836c', side: THREE.DoubleSide })
    );
    warmBounce.position.set(-1.2, -2.4, -0.8);
    warmBounce.lookAt(0, 1, 0);
    envScene.add(skyPanel, warmBounce);
    scene.environment = pmrem.fromScene(envScene, .035).texture;
    pmrem.dispose();

    const key = new THREE.DirectionalLight('#fff2de', 2.65);
    key.position.set(3.5, 5.3, 3.2);
    key.castShadow = true;
    key.shadow.radius = 3.8;
    const shadowSize = mobileGpu ? 1024 : 2048;
    key.shadow.mapSize.set(shadowSize, shadowSize);
    key.shadow.camera.near = 1.0;
    key.shadow.camera.far = 14.0;
    key.shadow.camera.left = -3.4;
    key.shadow.camera.right = 3.4;
    key.shadow.camera.top = 3.4;
    key.shadow.camera.bottom = -3.4;
    key.shadow.bias = -0.00018;
    key.shadow.normalBias = 0.0045;
    key.target.position.set(0, .9, -.19);
    const fill = new THREE.DirectionalLight('#dde9f5', .72);
    fill.position.set(-4.0, 4.2, 3.0);
    const rim = new THREE.DirectionalLight('#ffe6c2', 1.48);
    rim.position.set(-5.0, 2.9, -3.2);
    const lampFill = new THREE.PointLight('#ffd399', .85, 6.8, 1.8);
    lampFill.position.set(-1.32, 1.82, -2.22);
    const hemiLight = new THREE.HemisphereLight('#fff8ed', '#7a634f', 1.34);
    scene.add(hemiLight, key, key.target, fill, rim, lampFill);

    function texture(width, height, paint, isColor = true) {
      const surface = document.createElement('canvas');
      surface.width = width;
      surface.height = height;
      paint(surface.getContext('2d'), width, height);
      const result = new THREE.CanvasTexture(surface);
      if (isColor) result.colorSpace = THREE.SRGBColorSpace;
      result.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      return result;
    }

    const canvasWeave = texture(512, 512, (ctx, width, height) => {
      ctx.fillStyle = '#5c321b';
      ctx.fillRect(0, 0, width, height);
      const spacing = 12;
      for (let x = 1; x < width; x += spacing) {
        const shade = ((x / spacing) | 0) % 3 === 0 ? '#dca058' : '#e6ab62';
        ctx.fillStyle = shade;
        ctx.fillRect(x, 0, 3, height);
        ctx.fillStyle = '#f5cb91';
        ctx.fillRect(x, 0, 1, height);
      }
      for (let y = 2; y < height; y += spacing) {
        ctx.fillStyle = ((y / spacing) | 0) % 2 === 0 ? '#945427' : '#a46032';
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
      for (let i = 0; i < 650; i++) {
        const px = ((i * 197 + 7) % 509);
        const py = ((i * 271 + 13) % 509);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 178, 0.08)' : 'rgba(42, 22, 12, 0.14)';
        ctx.fillRect(px, py, 3, 2);
      }
    });
    const weaveBump = texture(512, 512, (ctx, width, height) => {
      ctx.fillStyle = '#505050';
      ctx.fillRect(0, 0, width, height);
      const spacing = 12;
      ctx.fillStyle = '#dcdcdc';
      for (let x = 1; x < width; x += spacing) ctx.fillRect(x, 0, 3, height);
      for (let y = 2; y < height; y += spacing) ctx.fillRect(0, y, width, 3);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#b4b4b4';
      for (const sign of [-1, 1]) {
        for (let x = -width; x < width * 2; x += spacing) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + height * sign, height);
          ctx.stroke();
        }
      }
    }, false);
    const moteMap = texture(64, 64, (ctx, size) => {
      const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, '#fff7e6ff');
      gradient.addColorStop(.35, '#ffd58f88');
      gradient.addColorStop(1, '#ffd58f00');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
    });
    const grain = texture(256, 512, (ctx, width, height) => {
      const baseGrad = ctx.createLinearGradient(0, 0, width, 0);
      baseGrad.addColorStop(0, '#cca984');
      baseGrad.addColorStop(.5, '#d8b996');
      baseGrad.addColorStop(1, '#c39f78');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, width, height);
      ctx.lineWidth = 1.0;
      for (let index = 0; index < 190; index++) {
        const x = (index * 53) % width;
        const waviness = .45 + (index % 5) * .18;
        ctx.strokeStyle = index % 3 === 0 ? 'rgba(255, 242, 224, 0.13)' : 'rgba(116, 78, 44, 0.08)';
        ctx.beginPath();
        for (let y = 0; y <= height; y += 12) {
          ctx.lineTo(x + Math.sin(y / 96 + index) * waviness, y);
        }
        ctx.stroke();
      }
    });
    const floorFallbackTex = texture(512, 512, (ctx, w, h) => {
      const cols = 6;
      const pw = w / cols;
      const tones = ['#c8b398', '#bfa88c', '#cebba1', '#b8a083', '#cab69b', '#c2ac90'];
      for (let p = 0; p < cols; p++) {
        ctx.fillStyle = tones[p];
        ctx.fillRect(p * pw, 0, pw, h);
        for (let i = 0; i < 65; i++) {
          const lx = p * pw + ((i * 29 + p * 7) % Math.max(8, pw - 2));
          ctx.strokeStyle = i % 3 === 0 ? 'rgba(248, 234, 214, 0.24)' : 'rgba(96, 72, 48, 0.14)';
          ctx.lineWidth = .9;
          ctx.beginPath();
          for (let y = 0; y <= h; y += 12) {
            ctx.lineTo(lx + Math.sin(y / 65 + i + p) * 1.4, y);
          }
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(72, 52, 34, 0.26)';
        ctx.fillRect(p * pw, 0, 1.3, h);
      }
    });
    floorFallbackTex.wrapS = floorFallbackTex.wrapT = THREE.RepeatWrapping;
    const rugFallbackTex = texture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#ddd3c4';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 6) {
        for (let x = 0; x < w; x += 6) {
          const knot = ((x * 13 + y * 29) % 10);
          ctx.fillStyle = knot > 5 ? 'rgba(248, 242, 232, 0.35)' : 'rgba(138, 120, 98, 0.24)';
          ctx.beginPath();
          ctx.arc(x + (y % 12 === 0 ? 3 : 0), y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
    rugFallbackTex.wrapS = rugFallbackTex.wrapT = THREE.RepeatWrapping;
    rugFallbackTex.repeat.set(6, 6);
    const upholsteryFallbackTex = texture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#e5dac8';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? 'rgba(255, 250, 242, 0.28)' : 'rgba(116, 98, 78, 0.14)';
        ctx.fillRect(0, y, w, 2);
      }
      for (let x = 0; x < w; x += 4) {
        ctx.fillStyle = x % 8 === 0 ? 'rgba(255, 250, 242, 0.22)' : 'rgba(116, 98, 78, 0.14)';
        ctx.fillRect(x, 0, 2, h);
      }
    });
    upholsteryFallbackTex.wrapS = upholsteryFallbackTex.wrapT = THREE.RepeatWrapping;
    upholsteryFallbackTex.repeat.set(3.2, 3.2);
    const upholsteryBump = texture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? '#a8a8a8' : '#585858';
        ctx.fillRect(0, y, w, 2);
      }
      for (let x = 0; x < w; x += 4) {
        ctx.fillStyle = x % 8 === 0 ? '#9c9c9c' : '#646464';
        ctx.fillRect(x, 0, 2, h);
      }
    }, false);
    upholsteryBump.wrapS = upholsteryBump.wrapT = THREE.RepeatWrapping;
    upholsteryBump.repeat.set(4, 4);
    const rugBump = upholsteryBump.clone();
    rugBump.repeat.set(8, 8);
    rugBump.needsUpdate = true;
    const legContactTex = texture(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, w * .05, w / 2, h / 2, w * .5);
      g.addColorStop(0, 'rgba(6, 3, 2, 0.84)');
      g.addColorStop(.38, 'rgba(8, 4, 2, 0.56)');
      g.addColorStop(.72, 'rgba(10, 5, 3, 0.18)');
      g.addColorStop(1, 'rgba(10, 5, 3, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    const woodBump = texture(256, 512, (ctx, width, height) => {
      ctx.fillStyle = '#888888';
      ctx.fillRect(0, 0, width, height);
      ctx.lineWidth = 1.3;
      for (let index = 0; index < 210; index++) {
        const x = (index * 47) % width;
        const waviness = 1.4 + (index % 7) * .45;
        ctx.strokeStyle = index % 3 === 0 ? '#c2c2c2' : '#424242';
        ctx.beginPath();
        for (let y = 0; y <= height; y += 8) {
          ctx.lineTo(x + Math.sin(y / 42 + index) * waviness, y);
        }
        ctx.stroke();
      }
    }, false);
    const woodRough = texture(256, 512, (ctx, width, height) => {
      ctx.fillStyle = '#909090';
      ctx.fillRect(0, 0, width, height);
      ctx.lineWidth = 2;
      for (let index = 0; index < 140; index++) {
        const x = (index * 53) % width;
        ctx.strokeStyle = index % 2 === 0 ? '#a8a8a8' : '#707070';
        ctx.beginPath();
        for (let y = 0; y <= height; y += 10) {
          ctx.lineTo(x + Math.sin(y / 38 + index) * 1.5, y);
        }
        ctx.stroke();
      }
    }, false);

    // Unifies chair wood & rattan + macro tabletop with organic sunlit tree-leaf window gobo
    const chairShaderShared = {
      uTime: { value: 0 },
      uSunStrength: { value: 1 },
      uMoodTint: { value: new THREE.Vector3(1, 1, 1) },
    };
    function applyChairWindowLight(mat, cacheKey = 'chair-window', isTabletop = false) {
      mat.customProgramCacheKey = () => cacheKey;
      mat.onBeforeCompile = shader => {
        shader.uniforms.uChairTime = chairShaderShared.uTime;
        shader.uniforms.uChairSun = chairShaderShared.uSunStrength;
        shader.uniforms.uChairMood = chairShaderShared.uMoodTint;
        shader.vertexShader = 'varying vec3 vChairWorldPos;\n' + shader.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\n  vChairWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
        );
        const modSnippet = isTabletop
          ? `#include <opaque_fragment>
          vec2 tw = vChairWorldPos.xz - vec2(0.02, -0.20);
          float beamBand = smoothstep(-0.34, 0.04, tw.x * 0.78 + tw.y * 0.62) * (1.0 - smoothstep(0.28, 0.62, tw.x * 0.78 + tw.y * 0.62));
          float leaf1 = sin(tw.x * 16.5 + tw.y * 12.0 + uChairTime * 0.42) * cos(tw.y * 14.5 - tw.x * 11.0 - uChairTime * 0.28);
          float leaf2 = sin(tw.x * 29.0 - tw.y * 23.0 - uChairTime * 0.35);
          float canopyGap = smoothstep(-0.22, 0.56, leaf1 * 0.65 + leaf2 * 0.35);
          float sunShaft = beamBand * mix(0.66, 1.24, canopyGap) + (1.0 - beamBand) * mix(0.82, 0.96, canopyGap);
          gl_FragColor.rgb *= mix(0.92, sunShaft, clamp(uChairSun, 0.5, 1.2)) * uChairMood;`
          : `#include <opaque_fragment>
          vec2 cw = vec2(vChairWorldPos.x * 0.88 - vChairWorldPos.z * 0.40, vChairWorldPos.y * 0.95 - vChairWorldPos.x * 0.25);
          float cLeaf = 0.5 + 0.5 * sin(cw.x * 3.4 + uChairTime * 0.35) * cos(cw.y * 3.1 - uChairTime * 0.24);
          float dappleMod = mix(0.84, 1.14, smoothstep(0.28, 0.78, cLeaf) * clamp(uChairSun, 0.5, 1.2));
          gl_FragColor.rgb *= dappleMod * uChairMood;`;
        shader.fragmentShader = 'uniform float uChairTime;\nuniform float uChairSun;\nuniform vec3 uChairMood;\nvarying vec3 vChairWorldPos;\n' + shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          modSnippet
        );
      };
      return mat;
    }

    // Organic natural aged-walnut fallback before 1024px studio photo drewno.webp decodes (zero cartoon ellipse rings)
    const tableWoodColor = texture(512, 512, (ctx, w, h) => {
      const planks = 5;
      const pw = w / planks;
      const tones = ['#5a3824', '#65402a', '#533220', '#603b26', '#583522'];
      for (let p = 0; p < planks; p++) {
        ctx.fillStyle = tones[p % tones.length];
        ctx.fillRect(p * pw, 0, pw, h);
        for (let i = 0; i < 95; i++) {
          const lx = p * pw + ((i * 23 + p * 11) % Math.max(8, pw - 2));
          const wave = 1.4 + (i % 6) * .55;
          ctx.strokeStyle = i % 3 === 0 ? 'rgba(182, 128, 86, 0.14)' : 'rgba(26, 13, 7, 0.24)';
          ctx.lineWidth = i % 5 === 0 ? 1.6 : .9;
          ctx.beginPath();
          for (let y = 0; y <= h; y += 8) {
            const xOff = Math.sin(y / 68 + i * .5 + p * 2.1) * wave + Math.cos(y / 27 - i * .3) * .6;
            if (y === 0) ctx.moveTo(lx + xOff, y);
            else ctx.lineTo(lx + xOff, y);
          }
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(20, 10, 6, 0.42)';
        ctx.fillRect(p * pw, 0, 1.5, h);
      }
    });
    const tableWoodBump = texture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      const planks = 5;
      const pw = w / planks;
      for (let p = 0; p < planks; p++) {
        for (let i = 0; i < 80; i++) {
          const lx = p * pw + ((i * 29 + 3) % Math.max(8, pw - 2));
          ctx.strokeStyle = i % 3 === 0 ? '#a4a4a4' : '#585858';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          for (let y = 0; y <= h; y += 8) {
            const xOff = Math.sin(y / 68 + i * .5 + p * 2.1) * 1.6;
            if (y === 0) ctx.moveTo(lx + xOff, y);
            else ctx.lineTo(lx + xOff, y);
          }
          ctx.stroke();
        }
        ctx.fillStyle = '#383838';
        ctx.fillRect(p * pw, 0, 1.5, h);
      }
    }, false);
    const tableWoodRough = texture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#7c7c7c';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 180; i++) {
        const lx = (i * 37) % w;
        ctx.strokeStyle = i % 2 === 0 ? '#909090' : '#646464';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let y = 0; y <= h; y += 12) {
          ctx.lineTo(lx + Math.sin(y / 52 + i) * 1.8, y);
        }
        ctx.stroke();
      }
    }, false);

    // Artisanal Japanese-Nordic muted oatmeal stoneware glaze (unglazed clay foot -> wavy glaze drip -> eggshell glaze -> toasted lip)
    const cupColor = texture(512, 512, (ctx, w, h) => {
      const upperGrad = ctx.createLinearGradient(0, 0, 0, h * .78);
      upperGrad.addColorStop(0, '#7c6552');   // Deep shadowed interior well bottom
      upperGrad.addColorStop(.32, '#c8b6a0'); // Soft shaded interior cup wall
      upperGrad.addColorStop(.52, '#966341'); // Toasted kiln rim band
      upperGrad.addColorStop(.58, '#dfd2c0'); // Muted natural oat-stoneware exterior
      upperGrad.addColorStop(.82, '#cfc0aa');
      upperGrad.addColorStop(1, '#baa78e');
      ctx.fillStyle = upperGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#6f523e';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 4) {
        const dripY = h * .77 + Math.sin(x * .055) * 8 + Math.cos(x * .13) * 3.5;
        ctx.lineTo(x, dripY);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(56, 36, 22, 0.36)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const dripY = h * .77 + Math.sin(x * .055) * 8 + Math.cos(x * .13) * 3.5;
        if (x === 0) ctx.moveTo(x, dripY);
        else ctx.lineTo(x, dripY);
      }
      ctx.stroke();

      for (let i = 0; i < 2800; i++) {
        const fx = ((i * 131 + 17) % 1021) / 1021 * w;
        const fy = ((i * 223 + 31) % 1019) / 1019 * h;
        const rawBase = fy > h * .77;
        const r = rawBase ? .65 + (i % 4) * .4 : .35 + (i % 3) * .38;
        ctx.fillStyle = rawBase
          ? (i % 2 === 0 ? 'rgba(42, 26, 16, 0.44)' : 'rgba(205, 182, 155, 0.22)')
          : (i % 4 === 0 ? 'rgba(64, 42, 28, 0.42)' : 'rgba(110, 76, 52, 0.20)');
        ctx.beginPath();
        ctx.arc(fx, fy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    const cupBump = texture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        const rib = Math.round(128 + Math.sin(y * .32) * 12 + (y > h * .77 ? ((y * 19) % 12 - 6) : 0));
        ctx.fillStyle = `rgb(${rib},${rib},${rib})`;
        ctx.fillRect(0, y, w, 2);
      }
    }, false);
    const cupRough = texture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#383838';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#e8e8e8';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 4) {
        const dripY = h * .77 + Math.sin(x * .055) * 8 + Math.cos(x * .13) * 3.5;
        ctx.lineTo(x, dripY);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    }, false);

    // Saucer glazed map with sunken contact well AO & ceramic speckles (prevents flat white disk blow-out)
    const saucerColor = texture(512, 512, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#725d4c');
      grad.addColorStop(.16, '#9c8673');
      grad.addColorStop(.32, '#cab9a4');
      grad.addColorStop(.55, '#dcd0bf');
      grad.addColorStop(.82, '#cfc1ae');
      grad.addColorStop(1, '#7a6655');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1600; i++) {
        const fx = ((i * 149 + 29) % 1021) / 1021 * w;
        const fy = ((i * 211 + 13) % 1019) / 1019 * h;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(66, 44, 28, 0.28)' : 'rgba(128, 92, 64, 0.16)';
        ctx.beginPath();
        ctx.arc(fx, fy, .35 + (i % 3) * .35, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Woven raw oatmeal linen coaster texture & relief bump
    const coasterTex = texture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#8b7b67';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 5) {
        ctx.fillStyle = y % 10 === 0 ? 'rgba(232, 218, 198, 0.22)' : 'rgba(54, 42, 32, 0.24)';
        ctx.fillRect(0, y, w, 2.5);
      }
      for (let x = 0; x < w; x += 5) {
        ctx.fillStyle = x % 10 === 0 ? 'rgba(228, 214, 192, 0.19)' : 'rgba(48, 36, 28, 0.22)';
        ctx.fillRect(x, 0, 2.5, h);
      }
      for (let i = 0; i < 1200; i++) {
        const fx = ((i * 197 + 11) % 1021) / 1021 * w;
        const fy = ((i * 263 + 23) % 1019) / 1019 * h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(245, 234, 216, 0.16)' : 'rgba(42, 30, 22, 0.18)';
        ctx.fillRect(fx, fy, 3, 1.5);
      }
    });
    const coasterBump = texture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#787878';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 5) {
        ctx.fillStyle = y % 10 === 0 ? '#b2b2b2' : '#4a4a4a';
        ctx.fillRect(0, y, w, 2.5);
      }
      for (let x = 0; x < w; x += 5) {
        ctx.fillStyle = x % 10 === 0 ? '#a6a6a6' : '#525252';
        ctx.fillRect(x, 0, 2.5, h);
      }
    }, false);

    // Rich dark roast espresso + foaming micro-bubble amber crema halo
    const cremaTex = texture(512, 512, (ctx, w, h) => {
      const cx = w / 2, cy = h / 2, rad = w / 2;
      const g = ctx.createRadialGradient(cx, cy, rad * .08, cx, cy, rad);
      g.addColorStop(0, '#0a0402');
      g.addColorStop(.52, '#140804');
      g.addColorStop(.72, '#4a2511');
      g.addColorStop(.86, '#965c2b');
      g.addColorStop(.95, '#be8446');
      g.addColorStop(1, '#8c5325');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1800; i++) {
        const ang = (i * 2.39996) % (Math.PI * 2);
        const rr = (.64 + ((i * 41) % 100) / 100 * .34) * rad;
        const px = cx + Math.cos(ang) * rr;
        const py = cy + Math.sin(ang) * rr;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(222, 168, 104, 0.36)' : 'rgba(42, 18, 8, 0.32)';
        ctx.beginPath();
        ctx.arc(px, py, .8 + (i % 4) * .55, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Soft radial ambient occlusion contact shadow sprite for tabletop grounding
    const contactAoTex = texture(256, 256, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, w * .08, w / 2, h / 2, w * .5);
      g.addColorStop(0, 'rgba(10, 5, 3, 0.72)');
      g.addColorStop(.45, 'rgba(10, 5, 3, 0.42)');
      g.addColorStop(.78, 'rgba(10, 5, 3, 0.14)');
      g.addColorStop(1, 'rgba(10, 5, 3, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });

    // Warm cream deckle cotton paper with delicate 4mm dot-grid & subtle warm edge vignette
    const paperTex = texture(512, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#eee2cd');
      g.addColorStop(.5, '#f6ecda');
      g.addColorStop(1, '#e6d8c0');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(105, 76, 52, 0.12)';
      for (let y = 32; y < h - 20; y += 22) {
        for (let x = 28; x < w - 24; x += 22) {
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }
      for (let i = 0; i < 2800; i++) {
        const x = ((i * 173 + 7) % 1021) / 1021 * w;
        const y = ((i * 251 + 19) % 1019) / 1019 * h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(128, 96, 68, 0.05)' : 'rgba(255, 250, 240, 0.06)';
        ctx.fillRect(x, y, 2.2, 1.2);
      }
      const vig = ctx.createRadialGradient(w / 2, h / 2, w * .30, w / 2, h / 2, w * .74);
      vig.addColorStop(0, 'rgba(60, 40, 24, 0)');
      vig.addColorStop(1, 'rgba(60, 40, 24, 0.10)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    });
    const paperBump = texture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 3200; i++) {
        const x = ((i * 197 + 13) % 1021) / 1021 * w;
        const y = ((i * 263 + 29) % 1019) / 1019 * h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
        ctx.fillRect(x, y, 2.2, 1.4);
      }
    }, false);
    const linenTex = texture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#5a4e44';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 3) {
        ctx.fillStyle = x % 6 === 0 ? 'rgba(255,244,228,0.08)' : 'rgba(22,16,12,0.14)';
        ctx.fillRect(x, 0, 1.5, h);
      }
      for (let y = 0; y < h; y += 3) {
        ctx.fillStyle = y % 6 === 0 ? 'rgba(255,244,228,0.08)' : 'rgba(22,16,12,0.14)';
        ctx.fillRect(0, y, w, 1.5);
      }
    });
    const pageEdgeTex = texture(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#dfd0b8';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 3) {
        ctx.fillStyle = y % 6 === 0 ? 'rgba(90, 68, 48, 0.28)' : 'rgba(255, 248, 236, 0.30)';
        ctx.fillRect(0, y, w, 1.5);
      }
    });
    const nibTex = texture(128, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#e8c47a');
      grad.addColorStop(.45, '#f4d996');
      grad.addColorStop(1, '#c89e52');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Breather hole & engraved center slit
      ctx.strokeStyle = '#3e2712';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w / 2, h);
      ctx.lineTo(w / 2, h * .46);
      ctx.stroke();
      ctx.fillStyle = '#2d1a0b';
      ctx.beginPath();
      ctx.arc(w / 2, h * .45, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(110, 74, 34, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * .24, h * .18);
      ctx.quadraticCurveTo(w * .14, h * .48, w * .34, h * .76);
      ctx.moveTo(w * .76, h * .18);
      ctx.quadraticCurveTo(w * .86, h * .48, w * .66, h * .76);
      ctx.stroke();
    });

    const oakPalettes = [
      '#b88b61', // Warm oiled honey oak (hero guest chair)
      '#cca67d', // Light natural ash
      '#9c734f', // Warm smoked oak
      '#bf956b', // Golden Scandinavian oak
      '#c7a078', // Creamy pale ash
    ];
    const fabricPalettes = [
      '#ebe1d2', // Oatmeal linen (hero guest chair)
      '#dfd3c1', // Warm greige linen
      '#e5d8c6', // Warm flax oatmeal linen
      '#e2d4c0', // Warm sand wool
      '#d8c8b4', // Soft stone taupe linen
    ];
    const blanketMat = applyChairWindowLight(new THREE.MeshPhysicalMaterial({
      color: '#f2eadc',
      roughness: .94,
      metalness: 0,
      sheen: .68,
      sheenRoughness: .66,
      sheenColor: new THREE.Color('#fff9ee'),
      envMapIntensity: .42,
      map: upholsteryFallbackTex,
      bumpMap: upholsteryBump,
      bumpScale: .018,
      side: THREE.DoubleSide,
    }), 'chair-blanket');
    const pillowOliveMat = applyChairWindowLight(new THREE.MeshPhysicalMaterial({
      color: '#9aa488',
      roughness: .90,
      metalness: 0,
      sheen: .58,
      sheenRoughness: .72,
      sheenColor: new THREE.Color('#dfe6d2'),
      envMapIntensity: .46,
      map: upholsteryFallbackTex,
      bumpMap: upholsteryBump,
      bumpScale: .014,
    }), 'chair-pillow-olive');
    const padFootMat = new THREE.MeshStandardMaterial({
      color: '#3c322b', roughness: .88, metalness: .04, envMapIntensity: .28,
    });
    const chairFabricRefs = [blanketMat, pillowOliveMat];
    const rivetMat = new THREE.MeshStandardMaterial({
      color: '#bfa06e', metalness: .68, roughness: .32, envMapIntensity: .95,
    });
    const legShadowMat = new THREE.MeshBasicMaterial({
      map: legContactTex, transparent: true, opacity: .66, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
    });
    const front = new THREE.Group();
    scene.add(front);

    // Architectural sunlit oak studio floor + textured plank weave + window gobo shafts + woodland bounce + contact AO
    const floorUniforms = {
      uTime: { value: 0 },
      uFloorTex: { value: floorFallbackTex },
      uChairs: { value: Array.from({ length: 5 }, (_, i) => new THREE.Vector4(i === 0 ? 0 : -4, i === 0 ? 0 : -4, i === 0 ? 1 : 0, i === 0 ? 1 : 0)) },
      uTableAo: { value: new THREE.Vector2(1, 0) },
      uRingRadius: { value: 1.71 },
      uRingOpacity: { value: 0 },
      uSunStrength: { value: 1 },
      uFade: { value: 1 },
      uRoomReveal: { value: 0 },
      uForestBounce: { value: 0 },
      uMoodTint: { value: new THREE.Vector3(1, 1, 1) },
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
        uniform sampler2D uFloorTex;
        uniform vec4 uChairs[5];
        uniform vec2 uTableAo;
        uniform float uRingRadius;
        uniform float uRingOpacity;
        uniform float uSunStrength;
        uniform float uFade;
        uniform float uRoomReveal;
        uniform float uForestBounce;
        uniform vec3 uMoodTint;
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
          if (uRoomReveal > 0.05 && p.y < -2.58) discard;
          float radial = length(p * vec2(0.86, 1.0));
          float edgeMask = mix(1.0 - smoothstep(2.0, 6.4, radial), 1.0, smoothstep(0.0, 0.25, uRoomReveal));
          float roomSide = smoothstep(-2.60, -2.55, p.y);
          float roomMask = mix(1.0, roomSide, uRoomReveal);
          if (edgeMask * roomMask <= 0.001) discard;

          vec3 plankTex = pow(texture2D(uFloorTex, p * 0.34).rgb, vec3(2.2));
          vec3 woodBase = plankTex * mix(0.62, 0.90, smoothstep(0.0, 0.45, uRoomReveal));

          vec2 winCoord = vec2(p.x * 0.85 - p.y * 0.42, p.y * 0.88 + p.x * 0.22);
          float paneX = smoothstep(-2.5, -1.5, winCoord.x) * (1.0 - smoothstep(1.9, 2.9, winCoord.x));
          float paneZ = smoothstep(-2.3, -1.3, winCoord.y) * (1.0 - smoothstep(1.8, 2.7, winCoord.y));
          float mullionX = 1.0 - smoothstep(0.09, 0.0, abs(fract((winCoord.x + 1.8) * 0.48) - 0.5)) * 0.25;
          float leafShift = uTime * 0.16;
          float dapple = fbm(winCoord * 1.45 + vec2(leafShift, -leafShift * 0.6));
          float sunMask = paneX * paneZ * mullionX * smoothstep(0.32, 0.72, dapple) * uSunStrength;

          vec3 col = woodBase + woodBase * vec3(1.08, 0.94, 0.76) * sunMask * 0.54 * uMoodTint;
          float doorSpill = exp(-pow(p.x * 1.12, 2.0)) * smoothstep(-0.35, -2.56, p.y) * uForestBounce;
          col += vec3(0.20, 0.30, 0.16) * doorSpill * 0.58 + vec3(0.36, 0.32, 0.22) * doorSpill * 0.34;

          // Subtle natural shadow left-edge corner vignette in room view
          float wallCornerAo = 1.0 - (1.0 - smoothstep(-2.58, -1.85, p.y)) * 0.22 * uRoomReveal;
          col *= wallCornerAo;

          float ringDist = abs(length(p - vec2(0.0, -0.19)) - uRingRadius);
          float ringGlow = smoothstep(0.42, 0.0, ringDist) * uRingOpacity;
          float centerWell = (1.0 - smoothstep(0.18, 0.74, length(p - vec2(0.0, -0.19)))) * clamp(uRingOpacity * 1.1, 0.0, 1.0);
          col += vec3(0.46, 0.34, 0.18) * (ringGlow * 0.32 + centerWell * 0.20);

          float ao = 1.0;
          for (int i = 0; i < 5; i++) {
            float vis = uChairs[i].w;
            if (vis > 0.01) {
              vec2 d = (p - uChairs[i].xy) / max(0.35, uChairs[i].z);
              float dist = length(d * vec2(1.0, 1.08));
              float shadow = 1.0 - smoothstep(0.16, 0.88, dist);
              ao *= mix(1.0, 0.44, shadow * vis * 0.76);
            }
          }
          if (uTableAo.y > 0.01) {
            vec2 dt = (p - vec2(0.0, -0.19)) / max(0.35, uTableAo.x);
            float tDist = length(dt);
            float tShadow = 1.0 - smoothstep(0.10, 0.74, tDist);
            ao *= mix(1.0, 0.38, tShadow * uTableAo.y * 0.80);
          }
          col *= ao;

          float alphaBase = edgeMask * clamp(0.58 + sunMask * 0.36 + (1.0 - ao) * 0.42 + ringGlow * 0.25, 0.0, 0.96);
          float alpha = mix(alphaBase, 1.0, smoothstep(0.0, 0.24, uRoomReveal)) * roomMask * uFade;
          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    const studioFloor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), floorMaterial);
    studioFloor.rotation.x = -Math.PI / 2;
    studioFloor.position.y = .002;
    studioFloor.receiveShadow = true;
    front.add(studioFloor);

    // Tactile sculpted wool-jute area rug with soft organic edge contour & beveled tufted rim
    const rugMat = applyChairWindowLight(new THREE.MeshPhysicalMaterial({
      color: '#cec1ae',
      map: rugFallbackTex,
      bumpMap: rugBump,
      bumpScale: .028,
      roughness: .96,
      metalness: 0,
      sheen: .46,
      sheenRoughness: .82,
      sheenColor: new THREE.Color('#f4ede1'),
      envMapIntensity: .28,
      transparent: true,
      opacity: 0,
    }), 'studio-boucle-rug');
    const rugTrimMat = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#b4a48f',
      roughness: .95,
      metalness: 0,
      bumpMap: rugBump,
      bumpScale: .022,
      envMapIntensity: .24,
      transparent: true,
      opacity: 0,
    }), 'studio-rug-trim');
    const areaRug = new THREE.Group();
    const rugGeo = new THREE.CylinderGeometry(2.34, 2.38, .022, 84, 6);
    const rPos = rugGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const rx = rPos.getX(i), ry = rPos.getY(i), rz = rPos.getZ(i);
      const rad = Math.hypot(rx, rz);
      const ang = Math.atan2(rz, rx);
      const organicScale = 1 + (Math.sin(ang * 5 + .6) * .009 + Math.cos(ang * 9) * .005) * (rad / 2.38);
      const tuftRipple = ry > 0 ? Math.sin(rx * 3.1) * Math.cos(rz * 2.8) * .003 + (rad > 2.26 ? -.004 * ((rad - 2.26) / .12) : 0) : 0;
      rPos.setXYZ(i, rx * organicScale, ry + tuftRipple, rz * organicScale);
    }
    rugGeo.computeVertexNormals();
    const rugDisk = new THREE.Mesh(rugGeo, rugMat);
    rugDisk.receiveShadow = true;
    areaRug.add(rugDisk);
    const rugBorderPts = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const organicScale = 1 + Math.sin(a * 5 + .6) * .009 + Math.cos(a * 9) * .005;
      const rr = 2.355 * organicScale;
      rugBorderPts.push(new THREE.Vector3(Math.cos(a) * rr, .003 + Math.sin(a * 7) * .001, Math.sin(a) * rr));
    }
    const rugBorderCurve = new THREE.CatmullRomCurve3(rugBorderPts, true);
    const rugBorder = new THREE.Mesh(new THREE.TubeGeometry(rugBorderCurve, 96, .013, 8, true), rugTrimMat);
    rugBorder.receiveShadow = true;
    areaRug.add(rugBorder);
    areaRug.position.set(0, .011, -.19);
    areaRug.visible = false;
    front.add(areaRug);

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

    function tube(group, points, radius, material, closed = false, castShadow = true) {
      const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)), closed);
      const item = new THREE.Mesh(new THREE.TubeGeometry(curve, closed ? 72 : 36, radius, 14, closed), material);
      item.castShadow = castShadow;
      item.receiveShadow = true;
      group.add(item);
      return item;
    }

    function oval(group, segments, shape, radius, material) {
      tube(group, Array.from({ length: segments }, (_, index) => shape(index / segments * Math.PI * 2)), radius, material, true);
    }

    function mesh(group, geometry, material, x, y, z, castShadow = true) {
      const item = new THREE.Mesh(geometry, material);
      item.position.set(x, y, z);
      item.castShadow = castShadow;
      item.receiveShadow = true;
      group.add(item);
      return item;
    }

    const rivetGeo = new THREE.SphereGeometry(.014, 10, 8);
    const ferruleGeo = new THREE.CylinderGeometry(.024, .026, .016, 12);
    const legShadowGeo = new THREE.PlaneGeometry(.24, .24);

    function buildPillowGeo(w, h, d, curveBack = 0) {
      const geo = new THREE.BoxGeometry(w, h, d, 14, 6, 14);
      const pos = geo.attributes.position;
      const hw = w * .5, hh = h * .5, hd = d * .5;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const nx = x / hw, ny = y / hh, nz = z / hd;
        const planR2 = nx * nx + nz * nz;
        const cornerSoft = 1 - Math.min(1, planR2 * .52) * .16;
        const seam = 1 - (1 - Math.abs(ny)) * .06;
        const pz = z * cornerSoft * seam + (curveBack ? curveBack * (1 - nx * nx) : 0);
        const px = x * cornerSoft * seam;
        const py = y * (1 - Math.min(1, planR2 * .52) * .28) * (1 + .16 * (1 - Math.min(1, planR2 * .68)));
        pos.setXYZ(i, px, py, pz);
      }
      geo.computeVertexNormals();
      return geo;
    }

    function buildThrowBlanketGeo(armX = .49, armTopY = .80, seatTopY = .62) {
      const segU = 32, segV = 14;
      const verts = [], uvs = [], idx = [];
      const crossPts = Array.from({ length: segU + 1 }, (_, iu) => {
        const u = iu / segU;
        if (u < .30) {
          const t = u / .30;
          return [mix(armX - .14, armX - .02, t), mix(seatTopY + .018, armTopY + .014, Math.pow(t, .82))];
        } else if (u < .48) {
          const t = (u - .30) / .18;
          return [mix(armX - .02, armX + .065, t), armTopY + .016 + Math.sin(t * Math.PI) * .020];
        } else {
          const t = (u - .48) / .52;
          return [mix(armX + .065, armX + .10, Math.pow(t, .7)) + Math.sin(t * Math.PI * 2.4) * .012, mix(armTopY + .012, .22, t)];
        }
      });
      for (let iv = 0; iv <= segV; iv++) {
        const v = iv / segV;
        const taper = .88 + .18 * Math.sin(v * Math.PI);
        const z = mix(-.22, .22, v) * taper - .02;
        for (let iu = 0; iu <= segU; iu++) {
          const u = iu / segU;
          const [bx, by] = crossPts[iu];
          const fold = Math.sin(v * Math.PI * 6 + u * 2.8) * .010 * (u > .44 ? 1 : .28);
          const edgeDrop = Math.pow(Math.abs(v - .5) * 2, 2) * .018 * (u > .48 ? 1 : 0);
          verts.push(bx + fold, by - edgeDrop, z + Math.sin(u * Math.PI * 1.4) * .014);
          uvs.push(u * 1.5, v * 1.5);
        }
      }
      for (let iv = 0; iv < segV; iv++) {
        for (let iu = 0; iu < segU; iu++) {
          const a = iv * (segU + 1) + iu, b = a + 1, c = a + (segU + 1), d = c + 1;
          idx.push(a, b, c, b, d, c);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
    const throwBlanketGeo = buildThrowBlanketGeo(.50, .80, .62);
    const seatCushionGeo = buildPillowGeo(.92, .20, .88);
    const backCushionGeo = buildPillowGeo(.84, .56, .18, .065);
    const lumbarPillowGeo = buildPillowGeo(.44, .32, .15, .02);

    function setChairFade(item, opacity) {
      const a = clamp(opacity);
      const mats = item.userData.fadeMats;
      if (!mats || Math.abs(a - (item.userData.prevFade ?? -1)) <= .003) return;
      item.userData.prevFade = a;
      const solid = a >= .995;
      for (const m of mats) {
        if (m.transparent !== !solid) {
          m.transparent = !solid;
          m.needsUpdate = true;
        }
        m.depthWrite = solid || a > .55;
        m.opacity = a;
      }
      if (item.userData.shadows) {
        for (const s of item.userData.shadows) s.material.opacity = .66 * a;
      }
    }

    // Lowered cozy lounge armchair (procedural placeholder matching exact 1.32x Poly Haven modern_arm_chair_01 lounge silhouette)
    function chair(variant = 0) {
      const woodMat = applyChairWindowLight(new THREE.MeshPhysicalMaterial({
        color: oakPalettes[variant % oakPalettes.length],
        roughness: .62,
        clearcoat: .08,
        clearcoatRoughness: .62,
        metalness: .01,
        envMapIntensity: .72,
        map: grain,
        bumpMap: woodBump,
        bumpScale: .012,
        roughnessMap: woodRough,
      }), 'scandi-oak-' + (variant % 5));
      const cushionMat = applyChairWindowLight(new THREE.MeshPhysicalMaterial({
        color: fabricPalettes[variant % fabricPalettes.length],
        roughness: .91,
        metalness: 0,
        sheen: .56,
        sheenRoughness: .74,
        sheenColor: new THREE.Color('#fff8ed'),
        envMapIntensity: .44,
        map: upholsteryFallbackTex,
        bumpMap: upholsteryBump,
        bumpScale: .016,
      }), 'scandi-linen-' + (variant % 5));
      chairFabricRefs.push(cushionMat);

      const item = new THREE.Group();
      const shell = new THREE.Group();
      item.add(shell);
      const fadeMats = [woodMat, cushionMat];
      const shadows = [];

      // Low lounge oak frame (seat rail y = 0.52, plump seat 0.64, wide backrest 1.32)
      const apronFront = mesh(shell, new THREE.BoxGeometry(.94, .062, .056), woodMat, 0, .50, .43);
      const apronBack = mesh(shell, new THREE.BoxGeometry(.90, .068, .056), woodMat, 0, .46, -.44);
      apronFront.receiveShadow = apronBack.receiveShadow = true;
      for (const sign of [-1, 1]) {
        mesh(shell, new THREE.BoxGeometry(.054, .062, .88), woodMat, sign * .46, .48, 0);
        tube(shell, [[sign * .465, .012, .45], [sign * .458, .26, .44], [sign * .455, .52, .42]], .030, woodMat);
        tube(shell, [[sign * .475, .012, -.48], [sign * .458, .24, -.45], [sign * .452, .48, -.42], [sign * .465, 1.06, -.48]], .032, woodMat);
        tube(shell, [[sign * .458, .52, .40], [sign * .478, .66, .39], [sign * .492, .79, .36]], .028, woodMat);

        for (const [fx, fz] of [[sign * .465, .45], [sign * .475, -.48]]) {
          mesh(shell, ferruleGeo, padFootMat, fx, .009, fz, false);
          const lsMat = legShadowMat.clone();
          const lShadow = new THREE.Mesh(legShadowGeo, lsMat);
          lShadow.rotation.x = -Math.PI / 2;
          lShadow.position.set(fx, .0045, fz);
          item.add(lShadow);
          shadows.push(lShadow);
        }
      }

      tube(shell, [
        [-.492, .79, .36],
        [-.498, .805, .04],
        [-.485, .94, -.30],
        [-.415, 1.24, -.48],
        [0, 1.32, -.54],
        [.415, 1.24, -.48],
        [.485, .94, -.30],
        [.498, .805, .04],
        [.492, .79, .36],
      ], .038, woodMat);

      const seat = mesh(shell, seatCushionGeo, cushionMat, 0, .595, .02);
      const back = mesh(shell, backCushionGeo, cushionMat, 0, .945, -.355);
      back.rotation.x = -.175;
      seat.receiveShadow = back.receiveShadow = true;

      if (variant === 0) {
        const pillow = mesh(shell, lumbarPillowGeo, pillowOliveMat, -.06, .71, -.16);
        pillow.rotation.set(.26, .16, -.06);
        const plaid = mesh(item, throwBlanketGeo, blanketMat, 0, 0, 0);
        plaid.castShadow = true;
        fadeMats.push(pillowOliveMat, blanketMat);
        item.userData.plaid = plaid;
        item.userData.procPillow = pillow;
      }

      item.userData.variant = variant;
      item.userData.shell = shell;
      item.userData.fadeMats = fadeMats;
      item.userData.shadows = shadows;
      item.userData.prevFade = -1;
      return item;
    }

    // 5-lounge-chair therapy circle: hero lead guest armchair (with plaid & olive pillow) + 4 encircling members
    const lead = chair(0);
    const circleMembers = [chair(1), chair(2), chair(3), chair(4)];
    const allChairs = [lead, ...circleMembers];
    front.add(...allChairs);

    const circleSegments = 128;
    const circle = mesh(front, new THREE.RingGeometry(1.708, 1.718, circleSegments, 1, -Math.PI / 2, Math.PI * 2), new THREE.MeshBasicMaterial({
      color: '#e8c488', transparent: true, opacity: 0, depthWrite: false,
    }), 0, .020, -.19, false);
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

    const calligraphy = buildCalligraphyAssets(renderer);

    // 3D Round Low Occasional Coffee Table (lowered TABLE_Y = 0.86 to harmonize with lounge seating)
    const TABLE_X = 0;
    const TABLE_Z = -.19;
    const TABLE_Y = .86;
    const TABLE_R = .64;
    const tableFadeMats = [];
    const tableAoEntries = [];
    let prevTableOpacity = -1;

    const tableWoodMat = applyChairWindowLight(new THREE.MeshPhysicalMaterial({
      color: '#ebd9c8',
      roughness: .50,
      metalness: .01,
      clearcoat: .20,
      clearcoatRoughness: .44,
      envMapIntensity: .82,
      map: tableWoodColor,
      bumpMap: tableWoodBump,
      bumpScale: .010,
      roughnessMap: tableWoodRough,
    }), 'table-wood-phys-solid', true);

    const tablePedestalMat = applyChairWindowLight(new THREE.MeshPhysicalMaterial({
      color: '#8f6443',
      roughness: .48,
      clearcoat: .16,
      clearcoatRoughness: .48,
      envMapIntensity: .78,
      map: grain,
      bumpMap: woodBump,
      bumpScale: .012,
      roughnessMap: woodRough,
    }), 'table-pedestal-solid');

    const tableBrassMat = new THREE.MeshStandardMaterial({
      color: '#c8a361',
      metalness: .84,
      roughness: .28,
      envMapIntensity: 1.0,
    });
    tableFadeMats.push(tableWoodMat, tablePedestalMat, tableBrassMat);

    // Subtle sunlit studio architectural wall glow behind table in macro Psychoedukacja
    const atelierHazeUniforms = { uTime: chairShaderShared.uTime, uOpacity: { value: 0 } };
    const atelierWallHaze = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 4.4),
      new THREE.ShaderMaterial({
        uniforms: atelierHazeUniforms,
        transparent: true,
        depthWrite: false,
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
            if (uOpacity <= 0.004) discard;
            float beam = exp(-pow((vUv.x - 0.62 - (vUv.y - 0.5) * 0.35) * 2.8, 2.0));
            float vert = smoothstep(0.08, 0.55, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
            float leaf = 0.85 + 0.15 * sin(vUv.x * 24.0 + uTime * 0.3) * cos(vUv.y * 18.0 - uTime * 0.25);
            vec3 plaster = mix(vec3(0.24, 0.19, 0.15), vec3(0.46, 0.36, 0.27), beam * vert * leaf);
            float vignette = smoothstep(0.0, 0.35, vUv.x) * (1.0 - smoothstep(0.78, 1.0, vUv.x)) * smoothstep(0.02, 0.25, vUv.y);
            gl_FragColor = vec4(plaster, vignette * uOpacity);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      })
    );
    atelierWallHaze.position.set(.25, 1.85, -2.56);
    atelierWallHaze.visible = false;
    front.add(atelierWallHaze);

    const workshopTable = new THREE.Group();
    workshopTable.position.set(TABLE_X, 0, TABLE_Z);
    workshopTable.visible = false;
    front.add(workshopTable);

    // Molded round tabletop bevel rim + inlaid brushed-brass bead + smooth 96-seg disk
    const rimPoints = [
      new THREE.Vector2(.14, TABLE_Y - .044),
      new THREE.Vector2(.588, TABLE_Y - .044),
      new THREE.Vector2(.624, TABLE_Y - .034),
      new THREE.Vector2(.642, TABLE_Y - .020),
      new THREE.Vector2(.636, TABLE_Y - .005),
      new THREE.Vector2(.616, TABLE_Y),
    ];
    const tableRim = new THREE.Mesh(new THREE.LatheGeometry(rimPoints, 96), tableWoodMat);
    tableRim.castShadow = true;
    tableRim.receiveShadow = true;
    workshopTable.add(tableRim);

    const rimBrassRing = new THREE.Mesh(new THREE.TorusGeometry(.632, .0030, 12, 96), tableBrassMat);
    rimBrassRing.rotation.x = Math.PI / 2;
    rimBrassRing.position.y = TABLE_Y - .014;
    rimBrassRing.receiveShadow = true;
    workshopTable.add(rimBrassRing);

    const tableTopGeo = new THREE.CircleGeometry(.618, 96);
    tableTopGeo.rotateX(-Math.PI / 2);
    const tPos = tableTopGeo.attributes.position;
    const tUv = tableTopGeo.attributes.uv;
    for (let i = 0; i < tPos.count; i++) {
      tUv.setXY(i, tPos.getX(i) / (TABLE_R * 2) + .5, tPos.getZ(i) / (TABLE_R * 2) + .5);
    }
    const tableTopDisk = new THREE.Mesh(tableTopGeo, tableWoodMat);
    tableTopDisk.position.y = TABLE_Y;
    tableTopDisk.receiveShadow = true;
    tableTopDisk.castShadow = true;
    workshopTable.add(tableTopDisk);

    // Turned baluster pedestal column proportioned to lowered 0.86m coffee table height
    const pedPoints = [
      new THREE.Vector2(.001, .21),
      new THREE.Vector2(.058, .21),
      new THREE.Vector2(.084, .26),
      new THREE.Vector2(.062, .38),
      new THREE.Vector2(.048, .54),
      new THREE.Vector2(.068, .66),
      new THREE.Vector2(.096, .74),
      new THREE.Vector2(.114, .78),
      new THREE.Vector2(.172, TABLE_Y - .044),
    ];
    const tablePedestal = new THREE.Mesh(new THREE.LatheGeometry(pedPoints, 36), tablePedestalMat);
    tablePedestal.castShadow = true;
    tablePedestal.receiveShadow = true;
    workshopTable.add(tablePedestal);

    const colRing = new THREE.Mesh(new THREE.TorusGeometry(.082, .007, 10, 32), tableBrassMat);
    colRing.rotation.x = Math.PI / 2;
    colRing.position.y = .26;
    workshopTable.add(colRing);

    oval(workshopTable, 36, a => [.245 * Math.cos(a), .14, .245 * Math.sin(a)], .019, tablePedestalMat);
    for (let k = 0; k < 3; k++) {
      const ang = k * (Math.PI * 2 / 3) + .52;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      tube(workshopTable, [
        [ca * .068, .26, sa * .068],
        [ca * .185, .21, sa * .185],
        [ca * .325, .11, sa * .325],
        [ca * .435, .022, sa * .435],
      ], .028, tablePedestalMat);
      mesh(workshopTable, rivetGeo, tableBrassMat, ca * .245, .14, sa * .245);
      const ferrule = mesh(workshopTable, new THREE.CylinderGeometry(.024, .026, .032, 16), tableBrassMat, ca * .435, .016, sa * .435);
      ferrule.rotation.set(sa * .42, 0, -ca * .42);
    }

    // Four steam-bent wood scroll brackets supporting underside of tabletop
    for (let b = 0; b < 4; b++) {
      const ang = b * (Math.PI * .5) + Math.PI * .25;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      tube(workshopTable, [
        [ca * .088, TABLE_Y - .22, sa * .088],
        [ca * .20, TABLE_Y - .11, sa * .20],
        [ca * .36, TABLE_Y - .044, sa * .36],
      ], .017, tablePedestalMat);
      mesh(workshopTable, rivetGeo, tableBrassMat, ca * .36, TABLE_Y - .048, sa * .36);
    }

    // Separate props parented cleanly on tabletop + grounded contact AO sprites
    const tablePropsGroup = new THREE.Group();
    workshopTable.add(tablePropsGroup);

    const contactAoMat = new THREE.MeshBasicMaterial({
      map: contactAoTex,
      transparent: true,
      opacity: .92,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    function addTableContactAo(x, z, w, d, rotY = 0, op = .88) {
      const m = contactAoMat.clone();
      m.opacity = op;
      tableAoEntries.push({ mat: m, base: op });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m);
      p.rotation.set(-Math.PI / 2, 0, rotY);
      p.position.set(x, TABLE_Y + .0006, z);
      tablePropsGroup.add(p);
      return p;
    }

    // Tactile raw woven-linen coaster resting underneath ceramic coffee service
    const coasterMat = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#d4c3ad',
      map: coasterTex,
      bumpMap: coasterBump,
      bumpScale: .0045,
      roughness: .94,
      metalness: 0,
      envMapIntensity: .28,
    }), 'linen-coaster-solid', true);
    tableFadeMats.push(coasterMat);
    const coasterMesh = new THREE.Mesh(new THREE.CylinderGeometry(.142, .145, .0038, 64), coasterMat);
    coasterMesh.position.set(.305, TABLE_Y + .0019, -.165);
    coasterMesh.castShadow = true;
    coasterMesh.receiveShadow = true;
    tablePropsGroup.add(coasterMesh);
    addTableContactAo(.302, -.162, .34, .34, 0, .74);

    // Artisanal Ceramic Saucer, Ergonomic Curved Spoon & Stoneware Espresso Cup + Gossamer Steam
    const mugGroup = new THREE.Group();
    mugGroup.position.set(.305, TABLE_Y + .0038, -.165);
    tablePropsGroup.add(mugGroup);

    const ceramicMat = applyChairWindowLight(new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      map: cupColor,
      bumpMap: cupBump,
      bumpScale: .0032,
      roughnessMap: cupRough,
      roughness: .84,
      clearcoat: .76,
      clearcoatRoughness: .16,
      metalness: .02,
      envMapIntensity: .88,
    }), 'ceramic-cup-phys-solid', true);
    const saucerMat = applyChairWindowLight(new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      map: saucerColor,
      bumpMap: cupBump,
      bumpScale: .002,
      roughness: .26,
      clearcoat: .78,
      clearcoatRoughness: .14,
      metalness: .02,
      envMapIntensity: .88,
    }), 'ceramic-saucer-phys-solid', true);
    tableFadeMats.push(ceramicMat, saucerMat);

    const saucerProfile = [
      new THREE.Vector2(.001, .0006),
      new THREE.Vector2(.054, .0006),
      new THREE.Vector2(.063, .0045),
      new THREE.Vector2(.094, .0115),
      new THREE.Vector2(.122, .020),
      new THREE.Vector2(.126, .0218),
      new THREE.Vector2(.121, .0232),
      new THREE.Vector2(.088, .014),
      new THREE.Vector2(.053, .0082),
      new THREE.Vector2(.048, .0076),
      new THREE.Vector2(.001, .0076),
    ];
    const saucerMesh = new THREE.Mesh(new THREE.LatheGeometry(saucerProfile, 72), saucerMat);
    saucerMesh.castShadow = true;
    saucerMesh.receiveShadow = true;
    mugGroup.add(saucerMesh);

    // Ergonomic sculpted champagne-brass teaspoon (concave teardrop bowl + slender curved handle)
    const spoonGroup = new THREE.Group();
    spoonGroup.position.set(.082, .0175, .015);
    spoonGroup.rotation.set(.10, -.52, -.15);
    const sSw = 10, sSl = 12, sPos = [], sIdx = [];
    for (let il = 0; il <= sSl; il++) {
      const vl = il / sSl;
      const z = (vl - .5) * .030;
      const wProfile = Math.sin(Math.pow(vl, .82) * Math.PI) * .0105;
      for (let iw = 0; iw <= sSw; iw++) {
        const vw = (iw / sSw) * 2 - 1;
        const x = vw * wProfile;
        const r2 = Math.min(1, vw * vw + Math.pow((vl - .5) * 2, 2));
        const y = -(1 - r2) * .0036;
        sPos.push(x, y, z);
      }
    }
    for (let il = 0; il < sSl; il++) {
      for (let iw = 0; iw < sSw; iw++) {
        const a = il * (sSw + 1) + iw, b = a + 1, c = a + sSw + 1, d = c + 1;
        sIdx.push(a, b, c, b, d, c);
      }
    }
    const spoonBowlGeo = new THREE.BufferGeometry();
    spoonBowlGeo.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
    spoonBowlGeo.setIndex(sIdx);
    spoonBowlGeo.computeVertexNormals();
    const spoonMat = new THREE.MeshStandardMaterial({
      color: '#ba9254', metalness: .86, roughness: .28, envMapIntensity: 1.08, side: THREE.DoubleSide,
    });
    tableFadeMats.push(spoonMat);
    const spoonBowl = new THREE.Mesh(spoonBowlGeo, spoonMat);
    spoonBowl.position.set(0, .0015, -.024);
    spoonBowl.castShadow = true;
    spoonGroup.add(spoonBowl);
    const spoonStem = tube(spoonGroup, [
      [0, .0016, -.009],
      [0, .0048, .014],
      [0, .0062, .042],
      [0, .0046, .068],
    ], .0021, spoonMat, false, true);
    spoonStem.scale.set(1.45, .52, 1);
    mugGroup.add(spoonGroup);

    // Thin-walled sculpted stoneware cup with darker coffee rim contrast
    const mugProfile = [
      new THREE.Vector2(.001, .0072),
      new THREE.Vector2(.045, .0072),
      new THREE.Vector2(.048, .014),
      new THREE.Vector2(.054, .028),
      new THREE.Vector2(.064, .048),
      new THREE.Vector2(.072, .068),
      new THREE.Vector2(.075, .090),
      new THREE.Vector2(.074, .112),
      new THREE.Vector2(.072, .128),
      new THREE.Vector2(.070, .137),
      new THREE.Vector2(.0685, .141),
      new THREE.Vector2(.0665, .142),
      new THREE.Vector2(.0652, .1405),
      new THREE.Vector2(.0646, .132),
      new THREE.Vector2(.0644, .116),
      new THREE.Vector2(.0625, .094),
      new THREE.Vector2(.058, .072),
      new THREE.Vector2(.052, .050),
      new THREE.Vector2(.042, .032),
      new THREE.Vector2(.026, .022),
      new THREE.Vector2(.001, .020),
    ];
    const mugBody = new THREE.Mesh(new THREE.LatheGeometry(mugProfile, 72), ceramicMat);
    mugBody.castShadow = true;
    mugBody.receiveShadow = true;
    mugGroup.add(mugBody);

    const mugHandle = tube(mugGroup, [
      [.068, .118, 0],
      [.100, .125, 0],
      [.113, .091, 0],
      [.094, .054, 0],
      [.064, .050, 0],
    ], .0074, saucerMat);
    mugHandle.scale.set(1, 1, .74);
    mugHandle.rotation.y = .26;

    const coffeeUniforms = { uTime: chairShaderShared.uTime };
    const coffeeMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      map: cremaTex,
      roughness: .07,
      metalness: .04,
      clearcoat: 1.0,
      clearcoatRoughness: .04,
      envMapIntensity: 2.1,
    });
    tableFadeMats.push(coffeeMat);
    coffeeMat.customProgramCacheKey = () => 'coffee-crema-meniscus-phys';
    coffeeMat.onBeforeCompile = shader => {
      shader.uniforms.uCoffeeTime = coffeeUniforms.uTime;
      shader.vertexShader = 'varying vec2 vCoffeePos;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n  vCoffeePos = position.xz;'
      );
      shader.fragmentShader = 'uniform float uCoffeeTime;\nvarying vec2 vCoffeePos;\n' + shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `#include <opaque_fragment>
        float rNorm = clamp(length(vCoffeePos) / 0.0645, 0.0, 1.0);
        float crema = smoothstep(0.66, 0.98, rNorm);
        float swirl = 0.78 + 0.22 * sin(atan(vCoffeePos.y, vCoffeePos.x) * 3.0 - uCoffeeTime * 0.45 + rNorm * 8.0);
        gl_FragColor.rgb *= mix(0.90, 1.08, crema * swirl);`
      );
    };
    const meniscusPts = [
      new THREE.Vector2(.0001, .1285),
      new THREE.Vector2(.028, .1287),
      new THREE.Vector2(.054, .1295),
      new THREE.Vector2(.0645, .1312),
    ];
    const coffeeLiquid = new THREE.Mesh(new THREE.LatheGeometry(meniscusPts, 64), coffeeMat);
    coffeeLiquid.receiveShadow = true;
    mugGroup.add(coffeeLiquid);

    // Multi-ribbon billowing 3D coffee steam with FBM convection curls
    function createSteamMesh() {
      const ribbons = 5;
      const sx = 6, sy = 18;
      const vxPer = (sx + 1) * (sy + 1);
      const pos = [];
      const norm = [];
      const uvs = [];
      const seeds = [];
      const idx = [];

      for (let r = 0; r < ribbons; r++) {
        const ang = (r / ribbons) * Math.PI + .15;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const w = .145 + (r % 2) * .028;
        const h = .32 + ((r * 3) % 5) * .026;
        const ox = Math.cos(r * 2.3) * .014;
        const oz = Math.sin(r * 2.3) * .014;
        const seed = r * 2.71 + .8;
        const base = r * vxPer;

        for (let iy = 0; iy <= sy; iy++) {
          const v = iy / sy;
          for (let ix = 0; ix <= sx; ix++) {
            const u = ix / sx;
            const lx = (u - .5) * w * (1 + v * .72);
            const ly = v * h;
            pos.push(lx * ca + ox, ly, -lx * sa + oz);
            norm.push(sa, 0, ca);
            uvs.push(u, v);
            seeds.push(seed);
          }
        }
        for (let iy = 0; iy < sy; iy++) {
          for (let ix = 0; ix < sx; ix++) {
            const a = base + iy * (sx + 1) + ix;
            const b = a + 1;
            const c = a + (sx + 1);
            const d = c + 1;
            idx.push(a, b, c, b, d, c);
          }
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1));
      geo.setIndex(idx);

      const steamUniforms = {
        uTime: chairShaderShared.uTime,
        uOpacity: { value: 0 },
      };
      const mat = new THREE.ShaderMaterial({
        uniforms: steamUniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: `
          attribute float aSeed;
          uniform float uTime;
          varying vec2 vUv;
          varying float vSeed;
          varying vec3 vNormalW;
          varying vec3 vViewW;
          void main() {
            vUv = uv;
            vSeed = aSeed;
            vec3 p = position;
            float sway = sin(uv.y * 5.2 - uTime * 1.15 + aSeed) * 0.022 * uv.y;
            float drift = cos(uv.y * 4.2 - uTime * 0.92 + aSeed * 1.6) * 0.016 * uv.y;
            p.x += sway;
            p.z += drift;
            vec4 wp = modelMatrix * vec4(p, 1.0);
            vNormalW = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
            vViewW = normalize(cameraPosition - wp.xyz);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          precision highp float;
          uniform float uTime;
          uniform float uOpacity;
          varying vec2 vUv;
          varying float vSeed;
          varying vec3 vNormalW;
          varying vec3 vViewW;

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
          float steamFbm(vec2 p) {
            float v = 0.0;
            float a = 0.5;
            for (int i = 0; i < 3; i++) {
              v += a * noise(p);
              p *= 2.08;
              a *= 0.5;
            }
            return v;
          }
          void main() {
            float warp = sin(vUv.y * 4.6 - uTime * 1.1 + vSeed) * 0.24;
            float n1 = steamFbm(vec2(vUv.x * 2.5 + warp, vUv.y * 2.2 - uTime * 0.46 + vSeed * 1.3));
            float n2 = steamFbm(vec2(vUv.x * 4.6 - uTime * 0.16 + vSeed, vUv.y * 3.8 - uTime * 0.72));
            float wisp = smoothstep(0.30, 0.78, n1 * 0.68 + n2 * 0.32);
            float envX = exp(-pow((vUv.x - 0.5) * 3.0, 2.0));
            float envY = smoothstep(0.0, 0.11, vUv.y) * (1.0 - smoothstep(0.48, 1.0, vUv.y));
            float rim = pow(abs(dot(normalize(vNormalW), normalize(vViewW))), 0.85);
            float alpha = wisp * envX * envY * rim * 0.21 * uOpacity;
            if (alpha <= 0.002) discard;
            vec3 col = mix(vec3(0.92, 0.84, 0.76), vec3(1.0, 0.95, 0.87), clamp(vUv.y * 0.6 + n2 * 0.4, 0.0, 1.0));
            gl_FragColor = vec4(col, alpha);
          }
        `,
      });
      const meshObj = new THREE.Mesh(geo, mat);
      meshObj.position.y = .125;
      meshObj.renderOrder = 2;
      return { meshObj, steamUniforms };
    }
    const { meshObj: coffeeSteam, steamUniforms } = createSteamMesh();
    mugGroup.add(coffeeSteam);

    // Open 3D Linen Hardcover Notebook with parametric curved sheets & live calligraphy shaders
    const pageW = .235;
    const pageH = .335;
    const bookGutter = .008;
    const pageBedY = .017;

    function bookArch(uEdge) {
      return Math.sin(Math.pow(uEdge, .72) * Math.PI) * .019 + (1 - uEdge) * .002 + uEdge * .005;
    }
    function bookPageLocalPos(side, tu, tv) {
      const isRight = side === 'right';
      const uEdge = isRight ? tu : 1 - tu;
      const x = (isRight ? 1 : -1) * (bookGutter + uEdge * pageW);
      const z = (.5 - tv) * pageH;
      const y = pageBedY + bookArch(uEdge);
      return new THREE.Vector3(x, y, z);
    }

    const notebookGroup = new THREE.Group();
    notebookGroup.position.set(-.092, TABLE_Y + .0004, .055);
    notebookGroup.rotation.y = .05;
    notebookGroup.scale.setScalar(1.12);
    tablePropsGroup.add(notebookGroup);
    addTableContactAo(-.092, .057, .67, .52, .05, .84);
    addTableContactAo(.272, .056, .085, .28, .28, .64);

    const coverMat = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#4e423a', map: linenTex, roughness: .88, metalness: .02, envMapIntensity: .36,
    }), 'book-cover-solid', true);
    const pageEdgeMat = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#e0d2bc', map: pageEdgeTex, roughness: .86, metalness: 0, envMapIntensity: .32,
    }), 'book-edge-solid', true);
    const ribbonMat = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#7a3326', roughness: .72, metalness: .04, envMapIntensity: .45,
    }), 'book-ribbon-solid', true);
    tableFadeMats.push(coverMat, pageEdgeMat, ribbonMat);

    const spineMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(.011, .011, pageH + .014, 20, 1, false, Math.PI * .5, Math.PI),
      coverMat
    );
    spineMesh.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
    spineMesh.position.set(0, .005, 0);
    spineMesh.receiveShadow = true;
    notebookGroup.add(spineMesh);

    // Closed solid curved page-block geometry conforming directly to bookArch(uEdge) (zero hollow gap under page)
    function buildPageBlockGeo(isRight) {
      const segX = 28;
      const verts = [];
      const uvs = [];
      const idx = [];
      const sideSign = isRight ? 1 : -1;
      const pushQuad = (a, b, c, d, u0, u1) => {
        const base = verts.length / 3;
        verts.push(...a, ...b, ...c, ...d);
        uvs.push(u0, 0, u1, 0, u1, 1, u0, 1);
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      };
      // Top & bottom curved edge ribbons along front (+Z) and back (-Z) edges
      for (const zSign of [-1, 1]) {
        const z = zSign * (pageH * .5 - .001);
        for (let ix = 0; ix < segX; ix++) {
          const u0 = ix / segX, u1 = (ix + 1) / segX;
          const x0 = sideSign * (bookGutter + u0 * (pageW - .002));
          const x1 = sideSign * (bookGutter + u1 * (pageW - .002));
          const y0 = pageBedY + bookArch(u0) - .0002;
          const y1 = pageBedY + bookArch(u1) - .0002;
          const pBot0 = [x0, .006, z], pBot1 = [x1, .006, z];
          const pTop0 = [x0, y0, z], pTop1 = [x1, y1, z];
          if (sideSign * zSign > 0) pushQuad(pBot0, pBot1, pTop1, pTop0, u0, u1);
          else pushQuad(pBot1, pBot0, pTop0, pTop1, u1, u0);
        }
      }
      // Outer fore-edge strip
      const xOut = sideSign * (bookGutter + (pageW - .002));
      const yOut = pageBedY + bookArch(1) - .0002;
      const zF = pageH * .5 - .001, zB = -(pageH * .5 - .001);
      if (isRight) pushQuad([xOut, .006, zF], [xOut, .006, zB], [xOut, yOut, zB], [xOut, yOut, zF], 0, 1);
      else pushQuad([xOut, .006, zB], [xOut, .006, zF], [xOut, yOut, zF], [xOut, yOut, zB], 0, 1);

      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }

    for (const sideSign of [-1, 1]) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(pageW + .012, .0055, pageH + .014), coverMat);
      board.position.set(sideSign * (bookGutter + (pageW + .012) * .5), .0028, 0);
      board.castShadow = true;
      board.receiveShadow = true;
      notebookGroup.add(board);

      const block = new THREE.Mesh(buildPageBlockGeo(sideSign > 0), pageEdgeMat);
      block.castShadow = true;
      block.receiveShadow = true;
      notebookGroup.add(block);
    }

    // Silk terracotta bookmark ribbon flowing out lower binding spine onto oak surface
    const ribbon = tube(notebookGroup, [
      [.003, .016, .08],
      [.005, .010, .172],
      [.012, .002, .206],
      [.034, .0014, .248],
      [.062, .0012, .282],
    ], .0024, ribbonMat, false, true);
    ribbon.scale.set(1.8, .35, 1);

    function buildCurvedPageGeo(isRight) {
      const segX = 28, segZ = 12;
      const verts = [];
      const uvs = [];
      const indices = [];
      for (let iz = 0; iz <= segZ; iz++) {
        const tv = iz / segZ;
        for (let ix = 0; ix <= segX; ix++) {
          const tu = ix / segX;
          const p = bookPageLocalPos(isRight ? 'right' : 'left', tu, tv);
          verts.push(p.x, p.y, p.z);
          uvs.push(tu, tv);
        }
      }
      for (let iz = 0; iz < segZ; iz++) {
        for (let ix = 0; ix < segX; ix++) {
          const a = iz * (segX + 1) + ix;
          const b = a + 1;
          const c = a + (segX + 1);
          const d = c + 1;
          indices.push(a, b, c, b, d, c);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(indices);
      g.computeVertexNormals();
      return g;
    }

    const bookShaderUniforms = {
      uInkWrite: { value: 0 },
      uNoteTex: { value: calligraphy.noteTex },
      uNoteProgTex: { value: calligraphy.progTex },
      uRightBaseTex: { value: calligraphy.restTex },
      uRightInkTex: { value: calligraphy.studyScripts[0].tex },
      uRightProgTex: { value: calligraphy.studyScripts[0].progTex },
      uPrevRightInkTex: { value: calligraphy.studyScripts[0].tex },
      uHasPrevInk: { value: 0 },
      uRightInkWrite: { value: 0 },
      uRightUncover: { value: 1 },
    };
    window.__dalejSetTurnPrev = prevIdx => {
      if (prevIdx >= 0 && calligraphy.studyScripts[prevIdx]) {
        bookShaderUniforms.uPrevRightInkTex.value = calligraphy.studyScripts[prevIdx].tex;
        bookShaderUniforms.uHasPrevInk.value = 1;
      } else {
        bookShaderUniforms.uHasPrevInk.value = 0;
      }
    };

    function createBookPageMaterial(isRight) {
      const mat = new THREE.MeshStandardMaterial({
        color: '#f8f0e2',
        map: paperTex,
        bumpMap: paperBump,
        bumpScale: .0028,
        roughness: .90,
        metalness: 0,
        envMapIntensity: .34,
      });
      tableFadeMats.push(mat);
      mat.customProgramCacheKey = () => (isRight ? 'book-page-right-interactive' : 'book-page-left-wet');
      mat.onBeforeCompile = shader => {
        shader.uniforms.uChairTime = chairShaderShared.uTime;
        shader.uniforms.uChairSun = chairShaderShared.uSunStrength;
        shader.uniforms.uChairMood = chairShaderShared.uMoodTint;
        shader.uniforms.uInkWrite = bookShaderUniforms.uInkWrite;
        shader.uniforms.uNoteTex = bookShaderUniforms.uNoteTex;
        shader.uniforms.uNoteProgTex = bookShaderUniforms.uNoteProgTex;
        shader.uniforms.uRightBaseTex = bookShaderUniforms.uRightBaseTex;
        shader.uniforms.uRightInkTex = bookShaderUniforms.uRightInkTex;
        shader.uniforms.uRightProgTex = bookShaderUniforms.uRightProgTex;
        shader.uniforms.uRightInkWrite = bookShaderUniforms.uRightInkWrite;
        shader.uniforms.uRightUncover = bookShaderUniforms.uRightUncover;

        shader.vertexShader = 'varying vec2 vBookUv;\nvarying vec3 vChairWorldPos;\n' + shader.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\n  vBookUv = uv;\n  vChairWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
        );

        const inkLogic = isRight
          ? `
            float spineCrease = smoothstep(0.20, 0.0, vBookUv.x) * 0.28;
            gl_FragColor.rgb *= (1.0 - spineCrease);
            vec4 rBase = texture2D(uRightBaseTex, vec2(vBookUv.x, vBookUv.y));
            gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.24, 0.14, 0.09), rBase.a * 0.88);
            if (uRightInkWrite > 0.004 && uRightUncover > 0.004) {
              vec4 rInk = texture2D(uRightInkTex, vec2(vBookUv.x, vBookUv.y));
              float rTrace = texture2D(uRightProgTex, vec2(vBookUv.x, vBookUv.y)).r;
              float strokeVis = smoothstep(rTrace - 0.024, rTrace + 0.008, uRightInkWrite) * step(0.01, rTrace);
              float edgeUncover = smoothstep(1.0 - uRightUncover - 0.06, 1.0 - uRightUncover + 0.02, vBookUv.x);
              float finalAlpha = rInk.a * strokeVis * edgeUncover;
              float wet = smoothstep(rTrace + 0.09, rTrace, uRightInkWrite) * step(max(0.01, rTrace - 0.15), uRightInkWrite) * (1.0 - smoothstep(0.95, 1.0, uRightInkWrite));
              gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.12, 0.06, 0.04), finalAlpha * 0.98);
              gl_FragColor.rgb += vec3(0.32, 0.20, 0.11) * finalAlpha * wet * 0.72;
            }
          `
          : `
            float spineCrease = smoothstep(0.80, 1.0, vBookUv.x) * 0.28;
            gl_FragColor.rgb *= (1.0 - spineCrease);
            if (uInkWrite > 0.005) {
              float spineBend = 0.055 * pow(max(0.0, vBookUv.x - 0.55), 1.8);
              float tvB = clamp(vBookUv.y + spineBend, 0.0, 1.0);
              vec4 ink = texture2D(uNoteTex, vec2(vBookUv.x, tvB));
              float traceT = texture2D(uNoteProgTex, vec2(vBookUv.x, tvB)).r;
              float strokeReveal = smoothstep(traceT - 0.022, traceT + 0.008, uInkWrite) * step(0.01, traceT);
              float wet = smoothstep(traceT + 0.09, traceT, uInkWrite) * step(max(0.01, traceT - 0.15), uInkWrite) * (1.0 - smoothstep(0.95, 1.0, uInkWrite));
              gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.12, 0.06, 0.04), ink.a * strokeReveal * 0.98);
              gl_FragColor.rgb += vec3(0.34, 0.22, 0.12) * ink.a * strokeReveal * wet * 0.72;
            }
          `;

        shader.fragmentShader =
          'uniform float uChairTime;\nuniform float uChairSun;\nuniform vec3 uChairMood;\n' +
          'uniform float uInkWrite;\nuniform float uRightInkWrite;\nuniform float uRightUncover;\n' +
          'uniform sampler2D uNoteTex;\nuniform sampler2D uNoteProgTex;\n' +
          'uniform sampler2D uRightBaseTex;\nuniform sampler2D uRightInkTex;\nuniform sampler2D uRightProgTex;\n' +
          'varying vec2 vBookUv;\nvarying vec3 vChairWorldPos;\n' +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `#include <opaque_fragment>
            vec2 tw = vChairWorldPos.xz - vec2(0.02, -0.20);
            float beamBand = smoothstep(-0.34, 0.04, tw.x * 0.78 + tw.y * 0.62) * (1.0 - smoothstep(0.28, 0.62, tw.x * 0.78 + tw.y * 0.62));
            float leaf1 = sin(tw.x * 16.5 + tw.y * 12.0 + uChairTime * 0.42) * cos(tw.y * 14.5 - tw.x * 11.0 - uChairTime * 0.28);
            float leaf2 = sin(tw.x * 29.0 - tw.y * 23.0 - uChairTime * 0.35);
            float canopyGap = smoothstep(-0.22, 0.56, leaf1 * 0.65 + leaf2 * 0.35);
            float sunShaft = beamBand * mix(0.74, 1.18, canopyGap) + (1.0 - beamBand) * mix(0.86, 0.96, canopyGap);
            gl_FragColor.rgb *= mix(0.92, sunShaft, clamp(uChairSun, 0.5, 1.2)) * uChairMood;
            ${inkLogic}`
          );
      };
      return mat;
    }

    const leftPageMesh = new THREE.Mesh(buildCurvedPageGeo(false), createBookPageMaterial(false));
    leftPageMesh.receiveShadow = true;
    const rightPageMesh = new THREE.Mesh(buildCurvedPageGeo(true), createBookPageMaterial(true));
    rightPageMesh.receiveShadow = true;

    // Physical curved turning cotton-paper leaf hinged along spine (carries old page note away onto left stack)
    const leafSegX = 28, leafSegZ = 12;
    const leafGeo = new THREE.BufferGeometry();
    const leafPos = new Float32Array((leafSegX + 1) * (leafSegZ + 1) * 3);
    const leafUvs = [];
    const leafIdx = [];
    for (let iz = 0; iz <= leafSegZ; iz++) {
      const tv = iz / leafSegZ;
      for (let ix = 0; ix <= leafSegX; ix++) leafUvs.push(ix / leafSegX, tv);
    }
    for (let iz = 0; iz < leafSegZ; iz++) {
      for (let ix = 0; ix < leafSegX; ix++) {
        const a = iz * (leafSegX + 1) + ix, b = a + 1, c = a + (leafSegX + 1), d = c + 1;
        leafIdx.push(a, b, c, b, d, c);
      }
    }
    leafGeo.setAttribute('position', new THREE.BufferAttribute(leafPos, 3));
    leafGeo.setAttribute('uv', new THREE.Float32BufferAttribute(leafUvs, 2));
    leafGeo.setIndex(leafIdx);
    const turningLeafMat = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#f6ede0', map: paperTex, bumpMap: paperBump, bumpScale: .0026, roughness: .88, metalness: 0, envMapIntensity: .34, side: THREE.DoubleSide,
    }), 'turning-leaf-solid', true);
    turningLeafMat.onBeforeCompile = shader => {
      shader.uniforms.uChairTime = chairShaderShared.uTime;
      shader.uniforms.uChairSun = chairShaderShared.uSunStrength;
      shader.uniforms.uChairMood = chairShaderShared.uMoodTint;
      shader.uniforms.uRightBaseTex = bookShaderUniforms.uRightBaseTex;
      shader.uniforms.uPrevRightInkTex = bookShaderUniforms.uPrevRightInkTex;
      shader.uniforms.uHasPrevInk = bookShaderUniforms.uHasPrevInk;
      shader.vertexShader = 'varying vec2 vLeafUv;\nvarying vec3 vChairWorldPos;\n' + shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n  vLeafUv = uv;\n  vChairWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
      );
      shader.fragmentShader =
        'uniform float uChairTime;\nuniform float uChairSun;\nuniform vec3 uChairMood;\n' +
        'uniform sampler2D uRightBaseTex;\nuniform sampler2D uPrevRightInkTex;\nuniform float uHasPrevInk;\n' +
        'varying vec2 vLeafUv;\nvarying vec3 vChairWorldPos;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `#include <opaque_fragment>
          if (gl_FrontFacing) {
            vec4 rBaseL = texture2D(uRightBaseTex, vLeafUv);
            gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.24, 0.14, 0.09), rBaseL.a * 0.88);
            if (uHasPrevInk > 0.5) {
              vec4 pInk = texture2D(uPrevRightInkTex, vLeafUv);
              gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.14, 0.07, 0.05), pInk.a * 0.94);
            }
          } else {
            float creaseBack = smoothstep(0.22, 0.0, vLeafUv.x) * 0.18;
            gl_FragColor.rgb *= (1.0 - creaseBack);
          }`
        );
    };
    tableFadeMats.push(turningLeafMat);
    const turningLeafMesh = new THREE.Mesh(leafGeo, turningLeafMat);
    turningLeafMesh.castShadow = true;
    turningLeafMesh.receiveShadow = true;
    turningLeafMesh.visible = false;

    function updateTurningLeaf(flipT) {
      const ft = clamp(flipT);
      turningLeafMesh.visible = ft > .004 && ft < .996;
      if (!turningLeafMesh.visible) return;
      const baseAngle = ft * Math.PI;
      const cornerWave = Math.sin(ft * Math.PI);
      const arr = leafGeo.attributes.position.array;
      let ptr = 0;
      for (let iz = 0; iz <= leafSegZ; iz++) {
        const tv = iz / leafSegZ;
        const z = (.5 - tv) * pageH;
        for (let ix = 0; ix <= leafSegX; ix++) {
          const tu = ix / leafSegX;
          const cornerLag = cornerWave * (tv - .35) * .22 * tu;
          const theta = clampRange(baseAngle - cornerLag, 0, Math.PI);
          const ca = Math.cos(theta), sa = Math.sin(theta);
          const radial = tu * pageW;
          const archH = bookArch(tu);
          const spineLift = sa * .020 * Math.sin(tu * Math.PI);
          arr[ptr++] = bookGutter * ca + ca * radial - sa * (archH * .75);
          arr[ptr++] = pageBedY + sa * radial + Math.abs(ca) * archH + spineLift;
          arr[ptr++] = z;
        }
      }
      leafGeo.attributes.position.needsUpdate = true;
      leafGeo.computeVertexNormals();
    }

    notebookGroup.add(leftPageMesh, rightPageMesh, turningLeafMesh);

    // Sculpted 3D Espresso Lacquer & Brushed-Brass Fountain Pen (origin (0,0,0) = exact gold nib tip)
    function createFountainPen() {
      const pen = new THREE.Group();
      const espressoMat = new THREE.MeshPhysicalMaterial({
        color: '#1b110d', roughness: .18, clearcoat: .92, clearcoatRoughness: .08, metalness: .06, envMapIntensity: 1.15,
      });
      const brassMat = new THREE.MeshStandardMaterial({
        color: '#cfa45a', roughness: .24, metalness: .90, envMapIntensity: 1.18,
      });
      const eboniteMat = new THREE.MeshStandardMaterial({
        color: '#140d0a', roughness: .65, metalness: .04,
      });
      const nibMat = new THREE.MeshStandardMaterial({
        color: '#ebca86', map: nibTex, roughness: .18, metalness: .90, envMapIntensity: 1.25, side: THREE.DoubleSide,
      });
      tableFadeMats.push(espressoMat, brassMat, eboniteMat, nibMat);

      // Cambered sculpted gold nib starting cleanly at origin (0,0,0)
      const nSegW = 8, nSegL = 12;
      const nPos = [], nUvs = [], nIdx = [];
      for (let il = 0; il <= nSegL; il++) {
        const tl = il / nSegL;
        const y = tl * .032;
        const halfW = tl < .60
          ? .00045 + Math.pow(tl / .60, .82) * .0043
          : .00475 - ((tl - .60) / .40) * .0012;
        const archH = .0018 * Math.sin(tl * Math.PI * .78);
        for (let iw = 0; iw <= nSegW; iw++) {
          const tu = iw / nSegW;
          const xNorm = tu * 2 - 1;
          const x = xNorm * halfW;
          const z = archH * (1 - xNorm * xNorm);
          nPos.push(x, y, z);
          nUvs.push(tu, tl);
        }
      }
      for (let il = 0; il < nSegL; il++) {
        for (let iw = 0; iw < nSegW; iw++) {
          const a = il * (nSegW + 1) + iw;
          const b = a + 1;
          const c = a + (nSegW + 1);
          const d = c + 1;
          nIdx.push(a, b, c, b, d, c);
        }
      }
      const nibGeo = new THREE.BufferGeometry();
      nibGeo.setAttribute('position', new THREE.Float32BufferAttribute(nPos, 3));
      nibGeo.setAttribute('uv', new THREE.Float32BufferAttribute(nUvs, 2));
      nibGeo.setIndex(nIdx);
      nibGeo.computeVertexNormals();
      const nibMesh = new THREE.Mesh(nibGeo, nibMat);
      nibMesh.castShadow = true;
      pen.add(nibMesh);

      const feedGeo = new THREE.ConeGeometry(.0034, .028, 12);
      feedGeo.translate(0, .018, -.0012);
      const feedMesh = new THREE.Mesh(feedGeo, eboniteMat);
      feedMesh.castShadow = true;
      pen.add(feedMesh);

      const bodyProfile = [
        new THREE.Vector2(.0038, .030),
        new THREE.Vector2(.0066, .033),
        new THREE.Vector2(.0060, .050),
        new THREE.Vector2(.0086, .068),
        new THREE.Vector2(.0100, .071),
        new THREE.Vector2(.0112, .118),
        new THREE.Vector2(.0116, .165),
        new THREE.Vector2(.0122, .168),
        new THREE.Vector2(.0120, .218),
        new THREE.Vector2(.0108, .268),
        new THREE.Vector2(.0110, .273),
        new THREE.Vector2(.0082, .282),
        new THREE.Vector2(.0001, .285),
      ];
      const barrel = new THREE.Mesh(new THREE.LatheGeometry(bodyProfile, 32), espressoMat);
      barrel.castShadow = true;
      barrel.receiveShadow = true;
      pen.add(barrel);

      // Brushed brass rings + arched pocket clip along +Z
      for (const [ry, rMin, rMax, h] of [
        [.033, .0067, .0069, .0035],
        [.070, .0102, .0103, .0045],
        [.168, .0124, .0125, .0075],
        [.273, .0112, .0113, .0040],
      ]) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(rMax, rMin, h, 32), brassMat);
        ring.position.y = ry;
        ring.castShadow = true;
        pen.add(ring);
      }

      tube(pen, [
        [0, .272, .0102],
        [0, .264, .0164],
        [0, .225, .0158],
        [0, .182, .0146],
      ], .0021, brassMat);

      return pen;
    }
    const fountainPen = createFountainPen();
    fountainPen.scale.setScalar(.84);
    tablePropsGroup.add(fountainPen);

    // Architectural Japandi Therapy Room: warm limewash walls, oak terrace doors, credenza, lamp, plant & linen curtains
    const studioRoom = new THREE.Group();
    studioRoom.position.set(0, 0, -2.58);
    studioRoom.visible = false;
    front.add(studioRoom);

    const wallTex = texture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#ddd3c6';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 3600; i++) {
        const x = ((i * 197 + 13) % 1021) / 1021 * w;
        const y = ((i * 311 + 29) % 1019) / 1019 * h;
        const r = 1.2 + (i % 5) * 1.1;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 248, 236, 0.032)' : 'rgba(62, 48, 36, 0.024)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    const wallBump = texture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2400; i++) {
        const x = ((i * 179 + 7) % 1021) / 1021 * w;
        const y = ((i * 271 + 19) % 1019) / 1019 * h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
        ctx.fillRect(x, y, 2 + (i % 4), 1.5);
      }
    }, false);
    wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
    wallBump.wrapS = wallBump.wrapT = THREE.RepeatWrapping;
    wallTex.repeat.set(6, 4);
    wallBump.repeat.set(6, 4);

    const wallMat = new THREE.MeshStandardMaterial({
      color: '#ffffff', map: wallTex, bumpMap: wallBump, bumpScale: .007,
      roughness: .95, metalness: .01, envMapIntensity: .38, transparent: false, opacity: 1,
    });
    const doorWoodMat = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#a87c52', roughness: .52, envMapIntensity: .76,
      map: grain, bumpMap: woodBump, bumpScale: .013, roughnessMap: woodRough,
      transparent: false, opacity: 1,
    }), 'door-oak-solid');
    const doorBrassMat = new THREE.MeshStandardMaterial({
      color: '#c8a362', metalness: .82, roughness: .28, envMapIntensity: 1.0, transparent: false, opacity: 1,
    });
    const doorGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#eef3ea', roughness: .07, metalness: .02, clearcoat: 1.0, clearcoatRoughness: .05,
      transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide,
    });
    const roomFadeMats = [wallMat, doorWoodMat, doorBrassMat];

    // Wide architectural plaster walls framing 1.64m x 2.56m oak doorway aperture + honey oak skirting trim
    const wLeft = mesh(studioRoom, new THREE.BoxGeometry(16, 12, .18), wallMat, -8.82, 5.0, 0, false);
    const wRight = mesh(studioRoom, new THREE.BoxGeometry(16, 12, .18), wallMat, 8.82, 5.0, 0, false);
    const wTop = mesh(studioRoom, new THREE.BoxGeometry(1.78, 8, .18), wallMat, 0, 2.56 + 4.0, 0, false);
    wLeft.receiveShadow = wRight.receiveShadow = wTop.receiveShadow = true;
    mesh(studioRoom, new THREE.BoxGeometry(14, .11, .025), doorWoodMat, -7.85, .055, .10, false);
    mesh(studioRoom, new THREE.BoxGeometry(14, .11, .025), doorWoodMat, 7.85, .055, .10, false);

    // Carved honey-oak framuga: reveal jambs, architrave casing, brass hinges & flush saddle threshold
    mesh(studioRoom, new THREE.BoxGeometry(.095, 2.60, .25), doorWoodMat, -.868, 1.30, 0);
    mesh(studioRoom, new THREE.BoxGeometry(.095, 2.60, .25), doorWoodMat, .868, 1.30, 0);
    mesh(studioRoom, new THREE.BoxGeometry(1.86, .10, .26), doorWoodMat, 0, 2.61, 0);
    for (const zSide of [-.098, .098]) {
      mesh(studioRoom, new THREE.BoxGeometry(.115, 2.68, .028), doorWoodMat, -.90, 1.34, zSide);
      mesh(studioRoom, new THREE.BoxGeometry(.115, 2.68, .028), doorWoodMat, .90, 1.34, zSide);
      mesh(studioRoom, new THREE.BoxGeometry(1.92, .115, .028), doorWoodMat, 0, 2.66, zSide);
    }
    mesh(studioRoom, new THREE.BoxGeometry(1.72, .014, .23), doorWoodMat, 0, .007, 0, false);
    mesh(studioRoom, new THREE.BoxGeometry(1.66, .015, .04), doorBrassMat, 0, .008, .092, false);

    function createDoorWing(sideSign) {
      const pivot = new THREE.Group();
      pivot.position.set(sideSign * .82, 0, 0);
      const wingW = .82;
      const center = -sideSign * (wingW * .5);

      for (const hy of [.40, 1.30, 2.20]) {
        mesh(pivot, new THREE.CylinderGeometry(.012, .012, .095, 14), doorBrassMat, 0, hy, -.026);
      }
      mesh(pivot, new THREE.BoxGeometry(.095, 2.55, .052), doorWoodMat, -sideSign * .048, 1.275, 0);
      mesh(pivot, new THREE.BoxGeometry(.095, 2.55, .052), doorWoodMat, -sideSign * (wingW - .048), 1.275, 0);
      if (sideSign < 0) {
        mesh(pivot, new THREE.BoxGeometry(.034, 2.55, .062), doorWoodMat, wingW, 1.275, 0);
      }
      mesh(pivot, new THREE.BoxGeometry(wingW, .72, .052), doorWoodMat, center, .36, 0);
      mesh(pivot, new THREE.BoxGeometry(wingW, .12, .052), doorWoodMat, center, 2.49, 0);
      for (const gy of [1.28, 1.88]) {
        mesh(pivot, new THREE.BoxGeometry(wingW - .14, .04, .042), doorWoodMat, center, gy, 0);
      }
      mesh(pivot, new THREE.BoxGeometry(.036, 1.70, .040), doorWoodMat, center, 1.56, 0);
      mesh(pivot, new THREE.PlaneGeometry(wingW - .16, 1.68), doorGlassMat, center, 1.56, 0, false);
      const handleBase = -sideSign * (wingW - .07);
      mesh(pivot, new THREE.BoxGeometry(.028, .12, .062), doorBrassMat, handleBase, 1.02, 0);
      mesh(pivot, new THREE.BoxGeometry(.10, .022, .085), doorBrassMat, handleBase + sideSign * .045, 1.04, 0);

      studioRoom.add(pivot);
      return pivot;
    }
    const leftDoorPivot = createDoorWing(-1);
    const rightDoorPivot = createDoorWing(1);

    // 1. Minimalist Oak Bookcase Credenza (back-right pocket z = +0.40 local -> -2.18 world)
    const propCeramicMat = applyChairWindowLight(new THREE.MeshPhysicalMaterial({
      color: '#e6ded0', roughness: .72, clearcoat: .22, clearcoatRoughness: .45, envMapIntensity: .46,
    }), 'room-ceramic-mat');
    const propTwigMat = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#6b5342', roughness: .88, envMapIntensity: .28,
    }), 'room-twig-mat');
    const lampStemMat = new THREE.MeshStandardMaterial({
      color: '#251d17', metalness: .42, roughness: .46, envMapIntensity: .78,
    });
    const lampShadeTex = texture(256, 128, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#856243');
      grad.addColorStop(.52, '#ad835a');
      grad.addColorStop(1, '#7c593c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 6) {
        ctx.fillStyle = x % 12 === 0 ? 'rgba(42, 26, 14, 0.16)' : 'rgba(255, 224, 178, 0.10)';
        ctx.fillRect(x, 0, 2, h);
      }
      for (let y = 0; y < h; y += 5) {
        ctx.fillStyle = 'rgba(34, 22, 12, 0.08)';
        ctx.fillRect(0, y, w, 1.5);
      }
    });
    const lampShadeMat = new THREE.MeshPhysicalMaterial({
      color: '#b88f68', map: lampShadeTex, emissive: '#ffbc6b', emissiveIntensity: .38, roughness: .88, envMapIntensity: .46, side: THREE.DoubleSide,
    });
    const printArtTex = texture(256, 320, (ctx, w, h) => {
      ctx.fillStyle = '#efe7da';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(54, 42, 34, 0.72)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * .28, h * .76);
      ctx.bezierCurveTo(w * .22, h * .48, w * .38, h * .28, w * .54, h * .26);
      ctx.bezierCurveTo(w * .74, h * .24, w * .76, h * .56, w * .52, h * .64);
      ctx.stroke();
      ctx.fillStyle = 'rgba(164, 128, 92, 0.24)';
      ctx.beginPath();
      ctx.arc(w * .56, h * .46, w * .22, 0, Math.PI * 2);
      ctx.fill();
    });
    const printMat = new THREE.MeshStandardMaterial({
      color: '#ffffff', map: printArtTex, roughness: .86, envMapIntensity: .25,
    });
    const booksMat = new THREE.MeshStandardMaterial({
      color: '#ffffff', roughness: .82, metalness: .02, envMapIntensity: .38,
    });
    const leavesMat = new THREE.MeshStandardMaterial({
      color: '#ffffff', roughness: .62, metalness: .02, envMapIntensity: .52, side: THREE.DoubleSide,
    });
    roomFadeMats.push(propCeramicMat, propTwigMat, lampStemMat, lampShadeMat, printMat, booksMat, leavesMat);

    const credenza = new THREE.Group();
    credenza.position.set(2.58, 0, .40);
    studioRoom.add(credenza);
    mesh(credenza, new THREE.BoxGeometry(1.42, .048, .44), doorWoodMat, 0, .78, 0);
    mesh(credenza, new THREE.BoxGeometry(1.36, .34, .40), doorWoodMat, 0, .58, 0);
    mesh(credenza, new THREE.BoxGeometry(1.38, .036, .41), doorWoodMat, 0, .24, 0);
    for (const [lx, lz] of [[-.62, -.16], [.62, -.16], [-.62, .16], [.62, .16]]) {
      mesh(credenza, new THREE.CylinderGeometry(.024, .018, .25, 12), doorWoodMat, lx, .125, lz, false);
    }
    const vaseProfile = [
      new THREE.Vector2(.001, 0), new THREE.Vector2(.062, .01), new THREE.Vector2(.094, .11),
      new THREE.Vector2(.086, .20), new THREE.Vector2(.048, .27), new THREE.Vector2(.054, .30), new THREE.Vector2(.040, .30),
    ];
    mesh(credenza, new THREE.LatheGeometry(vaseProfile, 28), propCeramicMat, -.36, .805, .02, false);
    for (const [tx, tz] of [[-.02, 0], [.03, .02], [-.04, -.02]]) {
      tube(credenza, [[-.36, 1.08, .02], [-.36 + tx * 2.2, 1.28, .02 + tz * 2], [-.36 + tx * 4.5, 1.46, .02 + tz * 3.5]], .006, propTwigMat, false, false);
    }
    // Instanced books (1 draw call) sitting along right top shelf of credenza
    const bookGeo = new THREE.BoxGeometry(1, 1, 1);
    const bookCount = 12;
    const booksInst = new THREE.InstancedMesh(bookGeo, booksMat, bookCount);
    const bookPalette = ['#e6ded0', '#9ea68c', '#c8b29b', '#7c6552', '#d7cbb9', '#b57b5b'];
    const bDummy = new THREE.Object3D();
    const bCol = new THREE.Color();
    for (let i = 0; i < bookCount; i++) {
      const bw = .034 + (i % 3) * .008;
      const bh = .24 + (i % 4) * .026;
      const bd = .19;
      bDummy.position.set(-.02 + i * .045, .804 + bh * .5, .01);
      bDummy.rotation.set(0, 0, i === 11 ? .14 : 0);
      bDummy.scale.set(bw, bh, bd);
      bDummy.updateMatrix();
      booksInst.setMatrixAt(i, bDummy.matrix);
      bCol.set(bookPalette[i % bookPalette.length]);
      booksInst.setColorAt(i, bCol);
    }
    booksInst.instanceMatrix.needsUpdate = true;
    booksInst.instanceColor.needsUpdate = true;
    credenza.add(booksInst);

    // 2. Standing Warm Woven-Linen Floor Lamp on Left Pocket (x = -1.32, z = +0.36 local)
    const floorLamp = new THREE.Group();
    floorLamp.position.set(-1.32, 0, .36);
    studioRoom.add(floorLamp);
    mesh(floorLamp, new THREE.CylinderGeometry(.19, .21, .030, 28), lampStemMat, 0, .015, 0, false);
    mesh(floorLamp, new THREE.CylinderGeometry(.021, .025, 1.56, 14), lampStemMat, 0, .79, 0, false);
    mesh(floorLamp, new THREE.CylinderGeometry(.030, .030, .036, 16), doorBrassMat, 0, 1.46, 0, false);
    mesh(floorLamp, new THREE.CylinderGeometry(.21, .28, .38, 32, 1, true), lampShadeMat, 0, 1.66, 0, false);
    const shadeTopTrim = mesh(floorLamp, new THREE.TorusGeometry(.21, .0055, 8, 36), doorBrassMat, 0, 1.85, 0, false);
    shadeTopTrim.rotation.x = Math.PI / 2;
    const shadeBotTrim = mesh(floorLamp, new THREE.TorusGeometry(.28, .0065, 8, 36), doorBrassMat, 0, 1.47, 0, false);
    shadeBotTrim.rotation.x = Math.PI / 2;

    // 3. Minimalist Framed Botanical Gallery Diptych on Left Wall
    const printArt2Tex = texture(256, 320, (ctx, w, h) => {
      ctx.fillStyle = '#efe7da';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(138, 148, 120, 0.36)';
      ctx.beginPath();
      ctx.ellipse(w * .52, h * .50, w * .26, h * .34, -.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(62, 48, 36, 0.65)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(w * .48, h * .82);
      ctx.quadraticCurveTo(w * .46, h * .48, w * .56, h * .22);
      ctx.stroke();
    });
    const print2Mat = new THREE.MeshStandardMaterial({
      color: '#ffffff', map: printArt2Tex, roughness: .86, envMapIntensity: .25,
    });
    roomFadeMats.push(print2Mat);

    const artGroup = new THREE.Group();
    artGroup.position.set(-2.10, 1.56, .105);
    studioRoom.add(artGroup);
    mesh(artGroup, new THREE.BoxGeometry(.74, .94, .032), doorWoodMat, 0, 0, 0, false);
    mesh(artGroup, new THREE.PlaneGeometry(.66, .86), printMat, 0, 0, .018, false);

    const artGroup2 = new THREE.Group();
    artGroup2.position.set(-2.98, 1.44, .105);
    studioRoom.add(artGroup2);
    mesh(artGroup2, new THREE.BoxGeometry(.54, .68, .028), doorWoodMat, 0, 0, 0, false);
    mesh(artGroup2, new THREE.PlaneGeometry(.47, .61), print2Mat, 0, 0, .016, false);

    // Subtle interior wall sconce & fluted credenza / plant holders cleanly populated by Poly Haven GLBs
    const plantGroup = new THREE.Group();
    plantGroup.position.set(1.36, 0, .38);
    studioRoom.add(plantGroup);
    const potPts = [
      new THREE.Vector2(.001, 0), new THREE.Vector2(.17, .01), new THREE.Vector2(.22, .22),
      new THREE.Vector2(.20, .42), new THREE.Vector2(.17, .42),
    ];
    mesh(plantGroup, new THREE.LatheGeometry(potPts, 28), propCeramicMat, 0, 0, 0, false);
    tube(plantGroup, [[0, .38, 0], [.02, .74, -.01], [-.02, 1.08, .03], [.03, 1.38, -.02]], .018, propTwigMat, false, false);
    tube(plantGroup, [[0, .54, 0], [.14, .82, .08], [.22, 1.06, .10]], .012, propTwigMat, false, false);
    tube(plantGroup, [[-.01, .68, .01], [-.15, .94, -.06], [-.21, 1.18, .04]], .012, propTwigMat, false, false);
    const leafShape = new THREE.CircleGeometry(.095, 10);
    leafShape.scale(.62, 1.25, 1);
    const leafCount = 32;
    const leavesInst = new THREE.InstancedMesh(leafShape, leavesMat, leafCount);
    const lDummy = new THREE.Object3D();
    const lCol = new THREE.Color();
    const leafShades = ['#667854', '#768862', '#5b6d4a', '#82946d'];
    for (let i = 0; i < leafCount; i++) {
      const a = i * 2.39996;
      const tier = i / leafCount;
      const rad = .08 + (1 - Math.abs(tier - .48) * 1.4) * .20;
      lDummy.position.set(Math.cos(a) * rad, .74 + tier * .76, Math.sin(a) * rad);
      lDummy.rotation.set(.5 + (i % 5) * .22, a + .4, (i % 3) * .35 - .35);
      lDummy.scale.setScalar(.82 + (i % 4) * .14);
      lDummy.updateMatrix();
      leavesInst.setMatrixAt(i, lDummy.matrix);
      lCol.set(leafShades[i % leafShades.length]);
      leavesInst.setColorAt(i, lCol);
    }
    leavesInst.instanceMatrix.needsUpdate = true;
    leavesInst.instanceColor.needsUpdate = true;
    plantGroup.add(leavesInst);

    const restPenPos = new THREE.Vector3(.248, TABLE_Y + .00725, .052);
    const restPenDir = new THREE.Vector3(.34, .02245, .940).normalize();
    const writePenDir = new THREE.Vector3(.54, .72, .43).normalize();
    const penBasis = new THREE.Matrix4();
    const penX = new THREE.Vector3();
    const penY = new THREE.Vector3();
    const penZ = new THREE.Vector3();
    const worldUpVec = new THREE.Vector3(0, 1, 0);
    const writeRefUp = new THREE.Vector3(0, 1, .34).normalize();
    const tmpDir = new THREE.Vector3();
    const tmpRef = new THREE.Vector3();
    const tmpNibBook = new THREE.Vector3();
    const tmpNibTable = new THREE.Vector3();

    function orientPen(pen, dir, refUpVec) {
      penY.copy(dir).normalize();
      penX.crossVectors(penY, refUpVec);
      if (penX.lengthSq() < 1e-6) penX.set(1, 0, 0);
      else penX.normalize();
      penZ.crossVectors(penX, penY).normalize();
      penBasis.makeBasis(penX, penY, penZ);
      pen.quaternion.setFromRotationMatrix(penBasis);
    }

    const editorialScene = new THREE.Scene();
    const orthoCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const editorialUniforms = {
      uTrailTex: { value: null },
      uTrailDepth: { value: null },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uTrailAspect: { value: 16 / 9 },
      uTime: { value: 0 },
      uForestLight: { value: 0 },
      uScrimReveal: { value: 0 },
      uWalk: { value: 0 },
      uMobile: { value: 0 },
    };

    const editorialMaterial = new THREE.ShaderMaterial({
      uniforms: editorialUniforms,
      transparent: false,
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
        uniform sampler2D uTrailTex;
        uniform sampler2D uTrailDepth;
        uniform vec2 uResolution;
        uniform vec2 uPointer;
        uniform float uTrailAspect;
        uniform float uTime;
        uniform float uForestLight;
        uniform float uScrimReveal;
        uniform float uWalk;
        uniform float uMobile;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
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
        vec3 sampleWoodland(float screenAspect) {
          vec2 focus = mix(vec2(0.55, 0.48), vec2(0.56, 0.48), uMobile);
          vec2 baseUv = coverUv(vUv, screenAspect, uTrailAspect, focus);

          float walkScale = 1.00 + uWalk * 0.045;
          vec2 walkPivot = vec2(0.57, 0.56);
          baseUv = (baseUv - walkPivot) / walkScale + walkPivot;

          vec4 mapData = texture2D(uTrailDepth, clamp(baseUv, 0.008, 0.992));
          float depth = mapData.r;
          float foliage = mapData.g;

          vec2 parallax = (uPointer * vec2(0.012, 0.008)) * (depth - 0.34);
          vec2 walkExpand = (baseUv - walkPivot) * depth * uWalk * 0.022;
          float breeze = sin(uTime * 1.12 + baseUv.x * 8.2 + baseUv.y * 3.4) * 0.0020 * foliage;
          breeze += sin(uTime * 1.98 + baseUv.x * 13.8) * 0.0008 * foliage;
          vec2 sampleUv = clamp(baseUv - parallax - walkExpand + vec2(breeze, breeze * 0.22), 0.003, 0.997);

          vec3 col = texture2D(uTrailTex, sampleUv).rgb;

          vec2 sunPos = vec2(0.46, 0.72);
          vec2 toSun = vUv - sunPos;
          float angle = atan(toSun.y, toSun.x);
          float distSun = length(toSun);
          float w1 = max(0.0001, 0.5 + 0.5 * sin(angle * 4.0 + uTime * 0.22));
          float w2 = max(0.0001, 0.5 + 0.5 * sin(angle * 8.0 - uTime * 0.15));
          float ray = pow(w1, 2.0) * 0.60 + pow(w2, 2.6) * 0.40;
          float beamFalloff = smoothstep(1.15, 0.06, distSun) * (1.0 - depth * 0.42);
          vec3 godRays = vec3(1.0, 0.85, 0.60) * ray * beamFalloff * (0.042 + 0.014 * sin(uTime * 0.45));

          float leftVignette = smoothstep(0.56, 0.10, vUv.x) * (1.0 - uMobile);
          float bottomLeftSpot = smoothstep(0.64, 0.14, vUv.x) * smoothstep(0.58, 0.08, vUv.y) * (1.0 - uMobile);
          float footerBand = smoothstep(0.36, 0.02, vUv.y) * smoothstep(0.92, 0.22, vUv.x) * 0.78 * uWalk;
          float mobileBottom = smoothstep(0.68, 0.16, vUv.y) * uMobile;
          float mobileTop = smoothstep(0.36, 0.96, vUv.y) * mix(0.42, 0.78, uWalk) * uMobile;
          float scrim = max(max(leftVignette * 0.66, max(bottomLeftSpot * 0.84, footerBand)), max(mobileBottom * 0.92, mobileTop)) * uScrimReveal;

          col += godRays * (1.0 - scrim * 0.85);
          return mix(col, vec3(0.022, 0.017, 0.012), scrim);
        }
        void main() {
          float screenAspect = uResolution.x / max(1.0, uResolution.y);
          vec3 forest = sampleWoodland(screenAspect);
          float grain = (hash(vUv * uResolution + fract(uTime * 17.0) * 100.0) - 0.5) * 0.005;
          forest = max(vec3(0.0), forest + grain);
          vec3 litForest = mix(vec3(0.015, 0.009, 0.007), forest, uForestLight);

          gl_FragColor = vec4(litForest, 1.0);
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

    function buildDepthMap(img) {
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

          const groundDepth = clamp((ny - .42) / .58);
          const leftOak = clamp((.45 - nx) / .35) * clamp(1 - lum * .65);
          const rightBirch = clamp(1 - Math.abs(nx - .82) / .14) * clamp(1 - ny * .25);
          const midBirch = clamp(1 - Math.abs(nx - .50) / .08) * .54;
          const depth = clamp(Math.max(groundDepth * .84, leftOak * .92, rightBirch * .88, midBirch));
          const pathCenter = .57 - (ny - .62) * .08;
          const trailGap = 1 - clamp(1 - Math.abs(nx - pathCenter) / .14) * clamp((ny - .48) * 2.4);
          const canopy = clamp((.46 - ny) / .38) * clamp((1 - lum) * 1.05 + (r - b) * .4);
          const foliage = clamp(Math.max(groundDepth * trailGap * .85, canopy * .88));
          const sun = clamp(lum * 1.15 + (r - b) * .45);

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

    async function decodeTrailPhoto(trailSrc) {
      try {
        const tImg = await loadSingleImage(trailSrc);
        const tDepth = buildDepthMap(tImg);
        const tTex = new THREE.Texture(tImg);
        tTex.colorSpace = THREE.SRGBColorSpace;
        tTex.minFilter = THREE.LinearMipmapLinearFilter;
        tTex.magFilter = THREE.LinearFilter;
        tTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        tTex.needsUpdate = true;

        editorialUniforms.uTrailTex.value = tTex;
        editorialUniforms.uTrailDepth.value = tDepth;
        editorialUniforms.uTrailAspect.value = (tImg.naturalWidth || tImg.width || 16) / Math.max(1, tImg.naturalHeight || tImg.height || 9);

        editorialReady = true;
        journey.classList.add('has-editorial');
        schedule(false);
      } catch {
        // Keeps CSS trail fallback active
      }
    }

    async function decodeWoodPhoto(woodSrc) {
      try {
        const wImg = await loadSingleImage(woodSrc);
        const wSize = 512;
        const bumpC = document.createElement('canvas');
        bumpC.width = wSize; bumpC.height = wSize;
        const bCtx = bumpC.getContext('2d');
        bCtx.drawImage(wImg, 0, 0, wSize, wSize);
        const src = bCtx.getImageData(0, 0, wSize, wSize).data;

        const bumpOut = bCtx.createImageData(wSize, wSize);
        const roughC = document.createElement('canvas');
        roughC.width = wSize; roughC.height = wSize;
        const rCtx = roughC.getContext('2d');
        const roughOut = rCtx.createImageData(wSize, wSize);

        for (let i = 0; i < wSize * wSize; i++) {
          const j = i * 4;
          const lum = (src[j] * .299 + src[j + 1] * .587 + src[j + 2] * .114) / 255;
          const bVal = clampRange(Math.round(84 + lum * 165), 0, 255);
          const rVal = clampRange(Math.round(186 - lum * 86), 74, 212);
          bumpOut.data[j] = bumpOut.data[j + 1] = bumpOut.data[j + 2] = bVal; bumpOut.data[j + 3] = 255;
          roughOut.data[j] = roughOut.data[j + 1] = roughOut.data[j + 2] = rVal; roughOut.data[j + 3] = 255;
        }
        bCtx.putImageData(bumpOut, 0, 0);
        rCtx.putImageData(roughOut, 0, 0);

        const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        const wTex = new THREE.Texture(wImg);
        wTex.colorSpace = THREE.SRGBColorSpace;
        wTex.wrapS = wTex.wrapT = THREE.RepeatWrapping;
        wTex.minFilter = THREE.LinearMipmapLinearFilter;
        wTex.magFilter = THREE.LinearFilter;
        wTex.anisotropy = maxAniso;
        wTex.needsUpdate = true;

        const bTex = new THREE.CanvasTexture(bumpC);
        bTex.wrapS = bTex.wrapT = THREE.RepeatWrapping;
        bTex.minFilter = THREE.LinearMipmapLinearFilter;
        bTex.anisotropy = maxAniso;

        const rTex = new THREE.CanvasTexture(roughC);
        rTex.wrapS = rTex.wrapT = THREE.RepeatWrapping;
        rTex.minFilter = THREE.LinearMipmapLinearFilter;
        rTex.anisotropy = maxAniso;

        tableWoodMat.map = wTex;
        tableWoodMat.bumpMap = bTex;
        tableWoodMat.roughnessMap = rTex;
        tableWoodMat.needsUpdate = true;
        schedule(false);
      } catch {
        // Keeps natural organic fallback
      }
    }

    async function decodeSurfaceTexture(srcUrl, repeatCount, onReady) {
      try {
        const img = await loadSingleImage(srcUrl);
        const tex = new THREE.Texture(img);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        if (repeatCount > 1) tex.repeat.set(repeatCount, repeatCount);
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        tex.needsUpdate = true;
        onReady(tex);
        schedule(false);
      } catch {
        // Keeps seeded fallback
      }
    }

    let activeLinenMap = upholsteryFallbackTex;
    const glbCushionMats = [];

    let secondaryAssetsRequested = false;
    let sceneBundleData = null;

    function loadSecondaryAssets() {
      if (secondaryAssetsRequested) return;
      secondaryAssetsRequested = true;
      const data = sceneBundleData;
      decodeSurfaceTexture(data?.rug || 'assets/dywan.webp', 6, rTex => {
        rugMat.map = rTex;
        rugMat.needsUpdate = true;
      });
      decodeSurfaceTexture('assets/tynk.webp', 5, tTex => {
        wallMat.map = tTex;
        wallMat.needsUpdate = true;
      });
      decodeSurfaceTexture('assets/tynk_nor.webp', 5, nTex => {
        nTex.colorSpace = THREE.NoColorSpace;
        wallMat.normalMap = nTex;
        wallMat.normalScale = new THREE.Vector2(.42, .42);
        wallMat.bumpMap = null;
        wallMat.needsUpdate = true;
      });
      decodeSurfaceTexture('assets/tynk_rough.webp', 5, rgTex => {
        rgTex.colorSpace = THREE.NoColorSpace;
        wallMat.roughnessMap = rgTex;
        wallMat.roughness = 1.0;
        wallMat.needsUpdate = true;
      });
      decodeWoodPhoto(data?.wood || 'assets/drewno.webp');
      decodeTrailPhoto(data?.trail || 'assets/wyjazd.webp');

      if (!window.THREE?.GLTFLoader || location.protocol === 'file:') return;
      const loader = new THREE.GLTFLoader();

      // Botanical Potted Houseplant (potted_plant_02)
      loader.load('assets/models/roslina.glb', rGltf => {
        plantGroup.clear();
        const rScene = rGltf.scene;
        rScene.scale.setScalar(1.28);
        rScene.traverse(n => {
          if (!n.isMesh) return;
          n.castShadow = false;
          n.receiveShadow = true;
          const rm = n.material.clone();
          rm.envMapIntensity = .48;
          n.material = rm;
          roomFadeMats.push(rm);
        });
        const soilMat = new THREE.MeshStandardMaterial({ color: '#3b2e24', roughness: .96, metalness: 0 });
        roomFadeMats.push(soilMat);
        mesh(plantGroup, new THREE.CylinderGeometry(.25, .25, .02, 24), soilMat, 0, .35, 0, false);
        plantGroup.add(rScene);
        schedule(false);
      }, undefined, () => {});

      // Fluted Oak Tambour Credenza Sideboard (modern_wooden_cabinet) + Ceramic Stoneware Vase (wazon.glb)
      loader.load('assets/models/komoda.glb', kGltf => {
        credenza.clear();
        credenza.position.set(2.42, 0, .34);
        const kScene = kGltf.scene;
        kScene.scale.setScalar(.78);
        kScene.traverse(n => {
          if (!n.isMesh) return;
          n.castShadow = true;
          n.receiveShadow = true;
          const km = n.material.clone();
          km.color = new THREE.Color('#dec8b2');
          km.envMapIntensity = .68;
          n.material = km;
          roomFadeMats.push(km);
        });
        credenza.add(kScene);
        const topY = .68 * .78;
        credenza.add(booksInst);
        booksInst.position.set(.32, topY - .804, 0);
        for (const [tx, tz] of [[-.02, 0], [.03, .02], [-.04, -.02]]) {
          tube(credenza, [[-.44, topY + .24, .02], [-.44 + tx * 2.2, topY + .45, .02 + tz * 2], [-.44 + tx * 4.5, topY + .64, .02 + tz * 3.5]], .0055, propTwigMat, false, false);
        }
        loader.load('assets/models/wazon.glb', vGltf => {
          const vScene = vGltf.scene;
          vScene.position.set(-.44, topY, .02);
          vScene.scale.setScalar(.95);
          vScene.traverse(n => {
            if (!n.isMesh) return;
            n.castShadow = false;
            n.receiveShadow = true;
            const vm = n.material.clone();
            vm.envMapIntensity = .48;
            n.material = vm;
            roomFadeMats.push(vm);
          });
          credenza.add(vScene);
          schedule(false);
        }, undefined, () => {});
        schedule(false);
      }, undefined, () => {});
    }

    function applyPhotoBundle(data) {
      sceneBundleData = data;
      decodeSurfaceTexture(data?.floor || 'assets/podloga.webp', 1, fTex => {
        floorUniforms.uFloorTex.value = fTex;
      });
      decodeSurfaceTexture(data?.linen || 'assets/tkanina.webp', 3.2, lTex => {
        activeLinenMap = lTex;
        for (const fMat of chairFabricRefs) {
          fMat.map = lTex;
          fMat.needsUpdate = true;
        }
        for (const gMat of glbCushionMats) {
          gMat.map = lTex;
          gMat.needsUpdate = true;
        }
        coverMat.map = lTex;
        coverMat.needsUpdate = true;
      });
      window.addEventListener('dalej:load-secondary', loadSecondaryAssets, { once: true });
      if (targetScroll > 60) {
        loadSecondaryAssets();
      } else if ('requestIdleCallback' in window) {
        requestIdleCallback(loadSecondaryAssets, { timeout: 650 });
      } else {
        setTimeout(loadSecondaryAssets, 420);
      }
    }

    function loadPolyHavenModels() {
      if (!window.THREE?.GLTFLoader || location.protocol === 'file:') return;
      const loader = new THREE.GLTFLoader();

      // Phase 1 Hero Armchair (modern_arm_chair_01) — priority load for instant 01/02 paint
      loader.load('assets/models/fotel.glb', gltf => {
        const CHAIR_SCALE = 1.32;
        let armX = .385, armTopY = .61, seatTopY = .36;
        gltf.scene.traverse(n => {
          if (n.isMesh && n.geometry?.attributes?.position) {
            const p = n.geometry.attributes.position;
            const isCushion = (n.material?.name || '').includes('pillow');
            for (let i = 0; i < p.count; i++) {
              const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
              if (!isCushion && x > .34 && z > -.12 && z < .28 && y > armTopY && y < .74) {
                armTopY = y; armX = Math.max(armX, x - .01);
              }
              if (isCushion && Math.abs(x) < .14 && z > -.18 && z < .06 && y > seatTopY && y < .48) {
                seatTopY = y;
              }
            }
          }
        });

        for (const item of allChairs) {
          const variant = item.userData.variant || 0;
          const glbChair = gltf.scene.clone(true);
          glbChair.scale.setScalar(CHAIR_SCALE);
          const nextFadeMats = [];

          glbChair.traverse(node => {
            if (!node.isMesh) return;
            node.castShadow = true;
            node.receiveShadow = true;
            const origMat = node.material;
            const isCushion = (origMat.name || '').includes('pillow');
            const m = origMat.clone();
            if (isCushion) {
              m.color = new THREE.Color(fabricPalettes[variant % fabricPalettes.length]);
              m.map = activeLinenMap;
              m.metalness = 0;
              m.roughness = .92;
              m.sheen = .55;
              m.sheenRoughness = .75;
              m.envMapIntensity = .44;
              glbCushionMats.push(m);
            } else {
              m.color = new THREE.Color(['#eedcc7', '#f7ead8', '#d2b28e', '#e5cca9', '#f0dfc9'][variant % 5]);
              m.metalness = 0;
              m.roughness = .66;
              m.envMapIntensity = .72;
            }
            m.needsUpdate = true;
            node.material = m;
            nextFadeMats.push(m);
          });

          if (item.userData.shell) item.userData.shell.visible = false;
          item.add(glbChair);
          if (item.userData.shadows?.length === 4) {
            const footCoords = [
              [-.38 * CHAIR_SCALE, .38 * CHAIR_SCALE],
              [-.38 * CHAIR_SCALE, -.46 * CHAIR_SCALE],
              [.38 * CHAIR_SCALE, .38 * CHAIR_SCALE],
              [.38 * CHAIR_SCALE, -.46 * CHAIR_SCALE],
            ];
            item.userData.shadows.forEach((s, idx) => s.position.set(footCoords[idx][0], .0045, footCoords[idx][1]));
          }
          if (item.userData.plaid) {
            item.userData.plaid.geometry.dispose();
            item.userData.plaid.geometry = buildThrowBlanketGeo(armX * CHAIR_SCALE, armTopY * CHAIR_SCALE, seatTopY * CHAIR_SCALE);
            nextFadeMats.push(item.userData.plaid.material);
          }
          item.userData.fadeMats = nextFadeMats;
          item.userData.prevFade = -1;
        }

        // Ground sewn olive lumbar pillow physically onto seat-backrest crease via post-rotation Box3 min.y
        loader.load('assets/models/poduszki.glb', pGltf => {
          const leadChair = allChairs[0];
          const srcMesh = pGltf.scene.getObjectByName('Plane.005') || pGltf.scene.children[0];
          if (!srcMesh || !leadChair) return;
          const pWrap = srcMesh.clone();
          pWrap.rotation.set(-1.12, .16, -.08);
          pWrap.scale.setScalar(.84);
          pWrap.updateMatrixWorld(true);
          const rotBox = new THREE.Box3().setFromObject(pWrap);
          pWrap.position.set(
            -(rotBox.min.x + rotBox.max.x) * .5,
            -rotBox.min.y,
            -(rotBox.min.z + rotBox.max.z) * .5
          );
          const pPivot = new THREE.Group();
          pPivot.add(pWrap);
          pPivot.position.set(-.05, seatTopY * CHAIR_SCALE - .022, -.11);
          pWrap.traverse(n => {
            if (!n.isMesh) return;
            n.castShadow = true; n.receiveShadow = true;
            const pm = n.material.clone();
            pm.color = new THREE.Color('#9ea98d');
            pm.map = activeLinenMap;
            pm.metalness = 0;
            pm.roughness = .92;
            pm.envMapIntensity = .44;
            n.material = pm;
            glbCushionMats.push(pm);
            leadChair.userData.fadeMats.push(pm);
          });
          leadChair.userData.prevFade = -1;
          leadChair.add(pPivot);
          schedule(false);
        }, undefined, () => {});

        schedule(false);
      }, undefined, () => {});
    }

    function loadEditorialPhotos() {
      if (photosRequested) return;
      photosRequested = true;
      loadPolyHavenModels();
      if (location.protocol === 'file:' && !window.DALEJ_SCENE_DATA) {
        const script = document.createElement('script');
        script.src = 'assets/scene-photos.js';
        script.onload = () => applyPhotoBundle(window.DALEJ_SCENE_DATA);
        document.head.append(script);
        return;
      }
      applyPhotoBundle(window.DALEJ_SCENE_DATA);
    }

    setTimeout(loadEditorialPhotos, 10);

    let previousWidth = 0;
    let previousHeight = 0;
    let prevShadowHalf = 3.2;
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
      const depthWeight = (1 - ease(atelier * .85)) * (1 - ease(travel * 1.4)) * (mobile ? 0 : 1);
      const spacingBase = mix(1, pose.spacing, handoff);
      const chairPartBase = clamp((pose.chairPart ?? 0) * handoff);
      const leadCircle = Math.max(group, smoothSmoother((progress - .08) / .32));
      const preGroup = Math.max(group, smoothSmoother((progress - .10) / .42) * .62);
      const tablePresence = Math.max(smoothSmoother((progress - .16) / .20), smoothSmoother((pose.tableIn ?? 0) * handoff));
      const introDecay = 1 - ease(progress * 4);
      const introZoomOffset = mix(.22, 0, introEase) * introDecay;
      const introHeightOffset = mix(.08, 0, introEase) * introDecay;

      // 6-stage cinematic exit choreography (06 -> 07):
      // 0-20% step back | 20-35% aim on doors | 35-55% open doors | 55-70% sunlight + forest floor spill | 70-90% walk through | 90-100% stabilize
      const stepBack = ease(travel / .20);
      const aimDoor = ease((travel - .20) / .15);
      const pullBack = Math.max(stepBack * .65, aimDoor);
      const roomIntroFade = smoothSmoother((group - .14) / .76);
      const roomExitFade = smoothSmoother((travel - .01) / .14);
      const doorOpen = ease((travel - .32) / .26);
      const sunFlood = ease((travel - .54) / .18);
      const walkThrough = mobile
        ? ease((travel - .52) / .38)
        : ease((travel - .56) / .38);
      const calDoor = clamp((pose.moodDoorGlow ?? 0) * (pose.moodWeight ?? 0) * (1 - travel));
      const calWallFade = smoothSmoother(calDoor / .22);
      const activeRoomFade = Math.max(roomIntroFade, roomExitFade, calWallFade);
      const activeDoorOpen = Math.max(doorOpen, calDoor * .44);

      const chairPart = mix(chairPartBase, .04, pullBack);
      const spacing = mix(spacingBase, 1.18, pullBack);
      const chairsFade = Math.max(1 - ease((chairPartBase - .62) / .38), ease((pullBack - .10) / .52));
      const exitFadeOut = 1 - smoothSmoother((travel - .80) / .18);

      const moodW = pose.moodWeight ?? 0;
      const moodMulR = calendarMood === 'trip' ? .92 : (calendarMood === 'workshop' ? 1.06 : 1.0);
      const moodMulG = calendarMood === 'trip' ? 1.03 : (calendarMood === 'workshop' ? .99 : 1.0);
      const moodMulB = calendarMood === 'trip' ? .96 : (calendarMood === 'workshop' ? .90 : 1.0);
      floorUniforms.uMoodTint.value.set(mix(1, moodMulR, moodW), mix(1, moodMulG, moodW), mix(1, moodMulB, moodW));
      chairShaderShared.uMoodTint.value.copy(floorUniforms.uMoodTint.value);
      chairShaderShared.uTime.value = now * .001;
      chairShaderShared.uSunStrength.value = mix(.88, 1.16, Math.max(ease(progress + handoff * .4), sunFlood * .9));

      // Shift interior directional & hemisphere light cleanly toward natural morning forest daylight as doors open
      key.color.setRGB(mix(1.0, .96, sunFlood), mix(.95, .98, sunFlood), mix(.87, .91, sunFlood));
      hemiLight.color.setRGB(mix(1.0, .93, sunFlood), mix(.97, 1.0, sunFlood), mix(.93, .91, sunFlood));
      hemiLight.groundColor.setRGB(mix(.48, .38, sunFlood), mix(.39, .42, sunFlood), mix(.31, .30, sunFlood));
      wallMat.color.setRGB(mix(.98, 1.02, sunFlood), mix(.96, 1.06, sunFlood), mix(.93, .98, sunFlood));
      lampFill.intensity = mix(.85, .24, walkThrough) * exitFadeOut;

      // Tightly track shadow frustum onto central round table in macro, then widen smoothly during room exit
      const tightShadow = ease(atelier) * (1 - pullBack);
      const shadowHalf = mix(3.4, .58, tightShadow);
      if (Math.abs(shadowHalf - prevShadowHalf) > .01) {
        key.shadow.camera.left = -shadowHalf;
        key.shadow.camera.right = shadowHalf;
        key.shadow.camera.top = shadowHalf;
        key.shadow.camera.bottom = -shadowHalf;
        key.shadow.camera.updateProjectionMatrix();
        prevShadowHalf = shadowHalf;
      }
      key.target.position.set(0, mix(.68, TABLE_Y, tightShadow), TABLE_Z);

      renderer.clear();

      // Pass 1: native-resolution 2K outdoor forest behind clear glass doors & exit threshold
      const calForestLight = smoothSmoother((calDoor - .24) / .45) * .92;
      const tripForestLight = smoothSmoother((travel - .22) / .12);
      const roomWindowForestLight = activeRoomFade * mix(.76, .95, Math.max(activeDoorOpen, calDoor));
      const activeForestLight = Math.max(roomWindowForestLight, tripForestLight, calForestLight);
      if (editorialReady && (activeRoomFade > .01 || travel > .004 || calDoor > .06)) {
        editorialUniforms.uTime.value = now * .001;
        editorialUniforms.uForestLight.value = activeForestLight;
        editorialUniforms.uScrimReveal.value = smoothSmoother((travel - .74) / .20);
        editorialUniforms.uWalk.value = clamp(walkThrough * .45 + walk * .55);
        editorialUniforms.uMobile.value = mobile ? 1 : 0;
        editorialUniforms.uPointer.value.set(pointerX, pointerY);

        pollenMat.opacity = .36 * Math.max(ease((travel - .54) / .34), calDoor * .28);
        const pAttr = pollenGeo.attributes.position;
        const wt = now * .00075;
        for (let i = 0; i < pollenCount; i++) {
          const s = pollenSeeds[i];
          const ph = wt * s.speed + s.phase;
          pAttr.setXYZ(i, s.bx + Math.sin(ph) * .04 + pointerX * .015, s.by + Math.cos(ph * .85) * .035, 0);
        }
        pAttr.needsUpdate = true;

        renderer.render(editorialScene, orthoCamera);
        renderer.clearDepth();
      }

      const render3D = !(editorialReady && (mobile ? (travel >= .93 && walkThrough >= .98) : (travel >= .96 && walkThrough >= .995)));
      if (render3D) {
        scene.fog.density = mix(.012, .0035, activeRoomFade);
        front.rotation.y = mix(pose.orbit * handoff, 0, pullBack) + pointerX * mix(.024, .042, depthWeight) * (mobile ? 0 : 1) + breath * .012 * depthWeight;

        const qBez = (a, b, c, tVal) => {
          const mt = 1 - tVal;
          return mt * mt * a + 2 * mt * tVal * b + tVal * tVal * c;
        };

        // Welcoming guest armchair (larger on mobile 01, centered on 02, pulls slightly outward in circle 03, clears doorway in 07)
        const leadFade = clamp(Math.max(chairsFade * (1 - ease((chairPartBase - .14) / .32)), ease((pullBack - .12) / .48)) * mix(1, exitFadeOut, pullBack));
        lead.visible = leadFade > .004;
        setChairFade(lead, leadFade);
        const rLead = (1.74 + .22 * leadCircle) * spacing;
        const thLead = .32;
        const seatLeadX = Math.sin(thLead) * rLead;
        const seatLeadZ = TABLE_Z + Math.cos(thLead) * rLead;
        const baseLeadX = mix(mobile ? 0 : .12, seatLeadX * (mobile ? .28 : 1), leadCircle) + chairPart * (mobile ? .68 : .95);
        const baseLeadZ = mix(0, seatLeadZ, leadCircle) + chairPart * (mobile ? .72 : .85);
        lead.position.set(
          mix(baseLeadX, 2.48, pullBack),
          0,
          mix(baseLeadZ, .24, pullBack)
        );
        const leadCircleAim = Math.atan2(-baseLeadX, -baseLeadZ + TABLE_Z) - .22 * leadCircle * (1 - inward * .5);
        lead.rotation.y = mix(
          mix(mix(-.56, 2.02, turn), leadCircleAim, Math.max(inward, leadCircle * .75)) - chairPart * .26,
          Math.atan2(-lead.position.x, -lead.position.z + TABLE_Z),
          pullBack
        );
        lead.scale.setScalar(mix(mobile ? .72 : .98, mobile ? .80 : .86, leadCircle));

        // 4 encircling armchairs glide in from side room pockets (strictly clear of z = -2.58 back wall across 03-07)
        const memberSpecs = [
          { delay: .04, sx: 3.4, sz: -1.65, mx: 2.55, mz: -.72, th: 1.38, partDx: .86, partDz: .22, ex: 2.24, ez: -1.12, yawJitter: .06 },
          { delay: .14, sx: 2.45, sz: -2.02, mx: 2.15, mz: -1.86, th: 2.38, partDx: .78, partDz: .14, ex: 1.88, ez: -1.62, yawJitter: -.05 },
          { delay: .24, sx: -2.35, sz: -2.02, mx: -2.05, mz: -1.86, th: -2.38, partDx: -.78, partDz: .14, ex: -1.88, ez: -1.62, yawJitter: .05 },
          { delay: .34, sx: -3.25, sz: -1.60, mx: -2.55, mz: -.72, th: -1.38, partDx: -.86, partDz: .20, ex: -2.36, ez: -.68, yawJitter: -.06 },
        ];
        const ringRad = 1.74 * spacing;
        const partEased = ease(chairPart);
        for (let i = 0; i < circleMembers.length; i++) {
          const sp = memberSpecs[i];
          const item = circleMembers[i];
          const g = ease((group - sp.delay) / (1 - sp.delay));
          const itemFade = clamp(smoothSmoother(g / .38) * Math.max(1 - ease((chairPartBase - .62) / .38), ease((pullBack - .10) / .48)) * mix(1, exitFadeOut, pullBack));
          item.visible = itemFade > .004;
          setChairFade(item, itemFade);
          const endX = Math.sin(sp.th) * ringRad + sp.partDx * partEased;
          const endZ = Math.max(-1.86, TABLE_Z + Math.cos(sp.th) * ringRad + sp.partDz * partEased);
          const ax = qBez(sp.sx, sp.mx, endX, g);
          const az = Math.max(-2.02, qBez(sp.sz, sp.mz, endZ, g));
          item.position.set(mix(ax, sp.ex, pullBack), 0, Math.max(-2.02, mix(az, sp.ez, pullBack)));
          const aimAngle = Math.atan2(-item.position.x, -item.position.z + TABLE_Z);
          item.rotation.y = mix(aimAngle * .45, aimAngle, Math.max(inward, ease(g * 1.15))) + sp.yawJitter * (1 - pullBack * .6);
          item.scale.setScalar(mix(mobile ? .58 : .64, mobile ? .78 : .86, g));
        }

        const ringDraw = Math.round(ease((group - .06) / .88) * circleSegments) * 6;
        circle.visible = ringDraw > 0 && chairsFade > .01;
        circle.geometry.setDrawRange(0, ringDraw);
        circle.scale.setScalar(spacing);
        const entryPulse = 1 + Math.sin(Math.PI * tablePresence) * .22 * (1 - group) * (1 - pullBack);
        const ringAlpha = group * mix(.12, .22, handoff) * Math.max(chairsFade, .32 * (1 - pullBack)) * entryPulse * exitFadeOut;
        circle.material.opacity = ringAlpha;

        // Large woven bouclé area rug grounding the therapy seating circle
        const rugAlpha = clamp(Math.max(leadCircle * .92, group, activeRoomFade) * mix(1, exitFadeOut, pullBack));
        areaRug.visible = rugAlpha > .005;
        if (areaRug.visible) {
          rugMat.opacity = rugAlpha;
          rugTrimMat.opacity = rugAlpha;
        }

        // Round Honey-Oak & Walnut Workshop Table permanently grounded at y = 0 from Act 02 onward
        workshopTable.visible = tablePresence > .004;
        if (workshopTable.visible) {
          workshopTable.position.set(TABLE_X, 0, TABLE_Z);
          workshopTable.rotation.y = 0;
          tablePropsGroup.position.y = 0;
          const tableOpacity = clamp(tablePresence);
          if (Math.abs(tableOpacity - prevTableOpacity) > .002) {
            prevTableOpacity = tableOpacity;
            const solid = tableOpacity >= .995;
            for (const mat of tableFadeMats) {
              const wantTrans = !solid;
              if (mat.transparent !== wantTrans) {
                mat.transparent = wantTrans;
                mat.needsUpdate = true;
              }
              mat.depthWrite = true;
              mat.opacity = tableOpacity;
            }
            for (const entry of tableAoEntries) {
              entry.mat.opacity = entry.base * tableOpacity;
            }
          }
          steamUniforms.uOpacity.value = ease((tablePresence - .52) / .48) * exitFadeOut;
        }

        const wallHazeOpacity = ease(atelier) * (1 - activeRoomFade) * .32;
        atelierWallHaze.visible = wallHazeOpacity > .004;
        if (atelierWallHaze.visible) {
          atelierHazeUniforms.uOpacity.value = wallHazeOpacity;
        }

        // Sunlit Japandi studio walls, oak framuga, bookcase, lamp, plant & curtains remain grounded cleanly until past z = -2.58
        studioRoom.visible = activeRoomFade > .005;
        if (studioRoom.visible) {
          const solidRoom = activeRoomFade >= .992;
          for (const mat of roomFadeMats) {
            const wantTrans = !solidRoom;
            if (mat.transparent !== wantTrans) {
              mat.transparent = wantTrans;
              mat.needsUpdate = true;
            }
            mat.depthWrite = solidRoom || activeRoomFade > .55;
            mat.opacity = activeRoomFade;
          }
          doorGlassMat.opacity = activeRoomFade * mix(.14, .03, Math.max(activeDoorOpen, calDoor));
          leftDoorPivot.rotation.y = activeDoorOpen * 1.62;
          rightDoorPivot.rotation.y = -activeDoorOpen * 1.62;
        }

        // Fountain pen (417px middle-80% scroll pace on left page) + interactive all-3-questions flip-write ceremony + replay
        const write = clamp((pose.writePhase ?? 0) * handoff);
        const inkWrite = leftReplayActive
          ? ease((leftReplayProgress - .10) / .68)
          : ease((write - .12) / .68);
        bookShaderUniforms.uInkWrite.value = inkWrite;

        let flipT = 0;
        let rightPenPhase = 1;
        let rightStrokeT = 1;
        if (activeStudyIndex >= 0 && calligraphy.studyScripts[activeStudyIndex]) {
          const st = calligraphy.studyScripts[activeStudyIndex];
          bookShaderUniforms.uRightInkTex.value = st.tex;
          bookShaderUniforms.uRightProgTex.value = st.progTex;
          if (studyAnimMode === 'flip-write') {
            flipT = ease(studyAnimProgress / .34);
            bookShaderUniforms.uRightUncover.value = ease((studyAnimProgress - .02) / .30);
            rightPenPhase = studyAnimProgress >= .34 ? clamp((studyAnimProgress - .34) / .66) : 0;
            rightStrokeT = ease((rightPenPhase - .12) / .66);
            bookShaderUniforms.uRightInkWrite.value = studyAnimProgress >= .34 ? rightStrokeT : 0;
          } else {
            rightPenPhase = clamp(studyAnimProgress);
            rightStrokeT = ease((rightPenPhase - .12) / .68);
            bookShaderUniforms.uRightUncover.value = 1;
            bookShaderUniforms.uRightInkWrite.value = rightStrokeT;
          }
        } else {
          bookShaderUniforms.uRightInkWrite.value = 0;
          bookShaderUniforms.uRightUncover.value = 1;
        }
        updateTurningLeaf(flipT);

        const activeRightWrite = activeStudyIndex >= 0
          && studyAnimMode !== 'none'
          && rightPenPhase < .995
          && (studyAnimMode === 'write' || studyAnimProgress >= .34)
          && travel < .04 && atelier > .5;

        if (workshopTable.visible) {
          const penSide = activeRightWrite ? 'right' : 'left';
          const penPhase = activeRightWrite ? rightPenPhase : (leftReplayActive ? leftReplayProgress : write);
          const strokeT = activeRightWrite ? rightStrokeT : inkWrite;
          const nibSample = activeRightWrite
            ? calligraphy.studyScripts[activeStudyIndex].samplePen(strokeT)
            : calligraphy.penSample(strokeT);

          tmpNibBook.copy(bookPageLocalPos(penSide, nibSample.tu, nibSample.tv));
          tmpNibBook.y += .0008 + nibSample.hop;
          notebookGroup.updateMatrix();
          tmpNibTable.copy(tmpNibBook).applyMatrix4(notebookGroup.matrix);

          const startPick = .02;
          const endPick = .12;
          const startSettle = .78;
          const endSettle = .98;
          if (penPhase <= startPick) {
            fountainPen.position.copy(restPenPos);
            tmpDir.copy(restPenDir);
            tmpRef.copy(worldUpVec);
          } else if (penPhase < endPick) {
            const pick = ease((penPhase - startPick) / (endPick - startPick));
            const arcLift = Math.sin(Math.PI * pick) * .085;
            fountainPen.position.lerpVectors(restPenPos, tmpNibTable, pick);
            fountainPen.position.y += arcLift;
            tmpDir.lerpVectors(restPenDir, writePenDir, pick).normalize();
            tmpRef.lerpVectors(worldUpVec, writeRefUp, pick).normalize();
          } else if (strokeT < 1) {
            fountainPen.position.copy(tmpNibTable);
            tmpDir.copy(writePenDir);
            tmpDir.x += nibSample.slope * .45;
            tmpDir.z -= nibSample.slope * .25;
            tmpDir.normalize();
            tmpRef.copy(writeRefUp);
          } else {
            const settle = ease((penPhase - startSettle) / (endSettle - startSettle));
            const arcLift = Math.sin(Math.PI * settle) * .082;
            fountainPen.position.lerpVectors(tmpNibTable, restPenPos, settle);
            fountainPen.position.y += arcLift;
            tmpDir.lerpVectors(writePenDir, restPenDir, settle).normalize();
            tmpRef.lerpVectors(writeRefUp, worldUpVec, settle).normalize();
          }

          if (penBlendFrom.active) {
            const bt = ease((now - penBlendFrom.start) / penBlendFrom.dur);
            if (bt >= 1) {
              penBlendFrom.active = false;
            } else {
              fountainPen.position.x = mix(penBlendFrom.pos[0], fountainPen.position.x, bt);
              fountainPen.position.y = mix(penBlendFrom.pos[1], fountainPen.position.y, bt);
              fountainPen.position.z = mix(penBlendFrom.pos[2], fountainPen.position.z, bt);
              tmpDir.set(
                mix(penBlendFrom.dir[0], tmpDir.x, bt),
                mix(penBlendFrom.dir[1], tmpDir.y, bt),
                mix(penBlendFrom.dir[2], tmpDir.z, bt)
              ).normalize();
              tmpRef.set(
                mix(penBlendFrom.ref[0], tmpRef.x, bt),
                mix(penBlendFrom.ref[1], tmpRef.y, bt),
                mix(penBlendFrom.ref[2], tmpRef.z, bt)
              ).normalize();
            }
          }
          orientPen(fountainPen, tmpDir, tmpRef);
          if (!penLivePos) penLivePos = new THREE.Vector3();
          if (!penLiveDir) penLiveDir = new THREE.Vector3();
          if (!penLiveRef) penLiveRef = new THREE.Vector3();
          penLivePos.copy(fountainPen.position);
          penLiveDir.copy(tmpDir);
          penLiveRef.copy(tmpRef);
        }

        floorUniforms.uTime.value = now * .001;
        floorUniforms.uRingRadius.value = 1.73 * spacing;
        floorUniforms.uRingOpacity.value = ringAlpha;
        floorUniforms.uSunStrength.value = chairShaderShared.uSunStrength.value;
        floorUniforms.uFade.value = mix(mix(1, .52, ease(atelier)), 1, Math.max(pullBack, calWallFade, roomIntroFade));
        floorUniforms.uRoomReveal.value = activeRoomFade;
        floorUniforms.uForestBounce.value = Math.max(sunFlood, calDoor * .55);
        floorUniforms.uTableAo.value.set(mix(.78, 1, tablePresence), tablePresence * mix(exitFadeOut, 1, activeRoomFade));
        allChairs.forEach((item, index) => {
          floorUniforms.uChairs.value[index].set(item.position.x, item.position.z, item.scale.x, item.visible ? clamp(item.userData.prevFade ?? 1) : 0);
        });

        beamUniforms.uTime.value = now * .001;
        beamUniforms.uOpacity.value = Math.max(mix(.20, .14, group) * exitFadeOut, sunFlood * .26 * (1 - walkThrough)) * (mobile ? .7 : 1);
        sunBeam.visible = beamUniforms.uOpacity.value > .004;

        const moteOpacity = Math.max(.34 * exitFadeOut, .44 * doorOpen * (1 - walkThrough * .4)) * (1 - reading * .25);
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

        let baseZoom = mix(mix(mobile ? 6.45 : 5.2, mobile ? 7.05 : 5.75, preGroup), mobile && atelier > .5 ? 1.32 : pose.zoom, handoff);
        let heightAt = mix(mix(1.38, gather.height, preGroup), pose.height, handoff);

        if (mobile && atelier > .01) {
          baseZoom += ease(atelier) * .56;
          heightAt += ease(atelier) * .42;
        }

        if (group > .01 && chairPart < .85) {
          const aspect = width / height;
          const pad = mobile ? width * .045 : 22;
          const safeLeft = mobile ? pad : mix(pad, m.desktopSafeLeft, handoff);
          const safeRight = mobile ? width - pad : mix(m.closingCopyLeft - 20, width - pad, handoff);
          const safeHalfPx = Math.max(width * .12, Math.min(targetX - safeLeft, safeRight - targetX));
          const orbitSin = Math.abs(Math.sin(front.rotation.y));
          const orbitCos = Math.cos(front.rotation.y);
          const halfWorld = Math.max(
            1.76 * spacing,
            (1.72 * spacing * orbitCos + .72 * spacing * orbitSin) + .54
          );
          const minDist = (halfWorld * (width / (2 * safeHalfPx))) / (tanHalfFov * aspect);
          const targetZoom = Math.sqrt(Math.max(0, minDist * minDist - Math.pow(heightAt - .68, 2)));
          const fitWeight = group * (1 - ease(chairPart / .72));
          baseZoom = Math.max(baseZoom, mix(baseZoom, targetZoom, fitWeight));
        }

        // Compose normal Act 01-06 camera vs dedicated desktop/mobile Act 07 doorway exit
        let camX = pointerX * mix(.028, .045, depthWeight) * (mobile ? 0 : 1);
        let camY = heightAt + introHeightOffset - pointerY * mix(.020, .032, depthWeight) * (mobile ? 0 : 1) + breath * .014 * depthWeight;
        let camZ = baseZoom + introZoomOffset;

        let lookX = mobile ? mix(0, .015, ease(atelier)) : mix(-.08, .03, ease(atelier));
        let lookY = mix(mix(.78, .68, group), TABLE_Y + .035, ease(atelier + chairPartBase * .5));
        let lookZ = mix(-.08, TABLE_Z + .02, ease(atelier + chairPartBase * .5));
        if (pose.moodLook && moodW > .01 && atelier < .5) {
          const calFocusW = moodW * handoff * (1 - ease(atelier * 2));
          lookX = mix(lookX, pose.moodLook[0], calFocusW);
          lookY = mix(lookY, pose.moodLook[1], calFocusW);
          lookZ = mix(lookZ, pose.moodLook[2], calFocusW);
        }

        if (travel > .001) {
          const mPullBack = mobile ? ease(travel / .24) : pullBack;
          const mWalk = mobile ? ease((travel - .38) / .52) : walkThrough;
          const roomCamZ = mobile ? 2.65 : 3.04;
          const roomCamY = mobile ? 1.88 : 1.72;
          const pbX = mix(camX, mobile ? .02 : .16, mPullBack);
          const pbY = mix(camY, roomCamY, mPullBack);
          const pbZ = mix(camZ, roomCamZ, mPullBack);

          camX = mix(pbX, 0, mWalk);
          camY = mix(pbY, mobile ? 1.48 : 1.44, ease((mWalk - .26) / .74)) + Math.sin(Math.PI * mWalk) * .22;
          camZ = mix(pbZ, mobile ? -1.78 : -2.78, mWalk);

          const rLookX = mix(lookX, 0, mPullBack);
          const rLookY = mix(lookY, mix(1.06, 1.38, aimDoor), mPullBack);
          const rLookZ = mix(lookZ, mix(-1.20, -2.20, aimDoor), mPullBack);

          lookX = mix(rLookX, 0, mWalk);
          lookY = mix(rLookY, 1.44, mWalk);
          lookZ = mix(rLookZ, -6.20, mWalk);
        }

        window.__dalejState = () => ({
          scrollY: smoothScroll,
          write,
          inkWrite,
          travel,
          doorOpen,
          walkThrough,
          activeStudyIndex,
          studyAnimMode,
          studyAnimProgress,
          uRightInkWrite: bookShaderUniforms.uRightInkWrite.value,
          leftReplayActive,
          leftReplayProgress,
          editorialReady,
        });

        camera.position.set(camX, camY, camZ);
        camera.lookAt(lookX, lookY, lookZ);
        camera.setViewOffset(width, height, -(targetX - width * .5), -(targetY - height * .5), width, height);

        renderer.render(scene, camera);
      }

      if (!stageReady) releaseStageCurtain();
    };

    if (!canvas.dataset.boundContext) {
      canvas.dataset.boundContext = '1';
      canvas.addEventListener('webglcontextlost', event => {
        event.preventDefault();
        renderModel = null;
        syncMotion();
      });
      canvas.addEventListener('webglcontextrestored', () => {
        renderModel = null;
        triedModel = false;
        touchActivity();
        syncMotion();
        schedule(true);
      });
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      stageVisible = entries[0]?.isIntersecting ?? true;
      if (stageVisible && active) {
        touchActivity();
        schedule(false);
      }
    }, { threshold: .01 }).observe(journey);
  }

  function capturePenBlend() {
    if (!penLivePos || !penLiveDir || !penLiveRef) return;
    penBlendFrom = {
      active: true,
      start: performance.now(),
      dur: 210,
      pos: [penLivePos.x, penLivePos.y, penLivePos.z],
      dir: [penLiveDir.x, penLiveDir.y, penLiveDir.z],
      ref: [penLiveRef.x, penLiveRef.y, penLiveRef.z],
    };
  }

  function startStudyAnimation(idx, forceFlip = false) {
    touchActivity();
    capturePenBlend();
    leftReplayActive = false;
    prevStudyIndex = hasRightEntry ? activeStudyIndex : -1;
    hasRightEntry = true;
    activeStudyIndex = idx;
    const useFlip = forceFlip || prevStudyIndex >= 0 || idx === 1 || idx === 2;
    studyAnimMode = useFlip ? 'flip-write' : 'write';
    studyAnimDur = useFlip ? 2350 : 1850;
    studyAnimStart = performance.now();
    studyAnimProgress = 0;
    if (window.__dalejSetTurnPrev) {
      window.__dalejSetTurnPrev(prevStudyIndex);
    }
    schedule(false);
  }

  for (const el of studyDetails) {
    el.addEventListener('toggle', () => {
      const idx = Number(el.dataset.studyIndex);
      if (el.open) {
        for (const sib of studyDetails) {
          if (sib !== el && sib.open) sib.open = false;
        }
        startStudyAnimation(idx, false);
      } else if (activeStudyIndex === idx && !studyDetails.some(d => d.open)) {
        touchActivity();
        activeStudyIndex = -1;
        hasRightEntry = false;
        prevStudyIndex = -1;
        studyAnimMode = 'none';
        studyAnimProgress = 1;
        if (window.__dalejSetTurnPrev) window.__dalejSetTurnPrev(-1);
        schedule(false);
      }
    });
  }

  const studyReplayBtn = journey.querySelector('[data-study-replay]');
  studyReplayBtn?.addEventListener('click', () => {
    const openDetail = studyDetails.find(d => d.open);
    if (openDetail) {
      startStudyAnimation(Number(openDetail.dataset.studyIndex), true);
    } else {
      touchActivity();
      capturePenBlend();
      studyAnimMode = 'none';
      leftReplayActive = true;
      leftReplayStart = performance.now();
      leftReplayProgress = 0;
      schedule(false);
    }
  });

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
    touchActivity();
    if (targetScroll > 60) window.dispatchEvent(new Event('dalej:load-secondary'));
    revealVisibleTargets(targetScroll);
    schedule(false);
  }, { passive: true });

  if (finePointer.matches) {
    window.addEventListener('pointermove', event => {
      if (!active || !layout) return;
      touchActivity();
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
      schedule(false);
    });
  }
  let calResizeRaf = 0;
  function handleCalendarResize() {
    if (calResizeRaf) return;
    calResizeRaf = requestAnimationFrame(() => {
      calResizeRaf = 0;
      measureLayout();
    });
  }
  const layoutObserver = new ResizeObserver(handleLayoutResize);
  layoutObserver.observe(header);
  layoutObserver.observe(journey);
  if (calendarCard) {
    new ResizeObserver(handleCalendarResize).observe(calendarCard);
  }
  document.addEventListener('toggle', event => {
    if (event.target instanceof HTMLDetailsElement) {
      handleLayoutResize();
    }
  }, { capture: true });
  window.addEventListener('resize', () => {
    measureLayout();
    schedule(true);
  });
  document.fonts?.ready.then(() => {
    measureLayout();
    schedule(true);
  });

  measureLayout();
  syncMotion();
  setupReveals();
})();
