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
    const elapsed = performance.now() - bootStarted;
    const baseWait = targetScroll > 40 ? 0 : Math.max(0, 260 - elapsed);
    const waitForFonts = fontsReadyFlag || targetScroll > 40 || !document.fonts?.ready
      ? Promise.resolve()
      : Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 480))]);
    waitForFonts.then(() => setTimeout(() => {
      root.classList.add('stage-ready');
      if (introStart === 0) introStart = performance.now();
    }, baseWait));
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
  let calendarMood = root.dataset.calendarKind || 'all';
  let moodTone = [72, 52, 41];
  let moodTargetTone = [72, 52, 41];
  let moodOrbit = 0;
  let moodTargetOrbit = 0;
  let introStart = targetScroll > 40 ? -1 : 0;
  const introDuration = 950;
  let layout = null;
  let calendarBounds = null;
  let revealObserver = null;
  let lastChapterCode = '';
  let activeNavLink = null;
  let hoveredNavLink = null;

  const calendarMoods = {
    all: { tone: [72, 52, 41], orbit: 0 },
    meeting: { tone: [84, 58, 43], orbit: -.06 },
    workshop: { tone: [94, 59, 36], orbit: .12 },
    trip: { tone: [46, 62, 47], orbit: -.16 },
  };

  const gather = { orbit: 0, height: 2.94, zoom: 5.95, spacing: 1, chairPart: 0, tableIn: 0, writePhase: 0, x: .735, y: .49, tone: [42, 32, 27] };
  const workshopView = { orbit: -.04, height: 1.98, zoom: 1.44, spacing: 2.15, chairPart: 1, tableIn: 1, writePhase: 1, x: .72, y: .51, tone: [34, 24, 20], atelier: 1, study: 1 };
  const tripView = { orbit: 0, height: 1.98, zoom: 1.44, spacing: 1.18, chairPart: 1, tableIn: 1, writePhase: 1, x: .68, y: .51, tone: [26, 20, 17], atelier: 1, study: 1, travel: 1 };
  const footerTone = [20, 15, 14];
  const views = {
    calendar: { orbit: -.26, height: 3.82, zoom: 6.08, spacing: 1.24, chairPart: .08, tableIn: 1, writePhase: 0, x: .73, y: .50, tone: [72, 52, 41] },
    meeting: { orbit: -.04, height: 2.52, zoom: 3.30, spacing: 1.48, chairPart: .52, tableIn: 1, writePhase: 0, x: .72, y: .51, tone: [56, 40, 31], atelier: .28 },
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
    let pose = { ...gather, moodWeight: 0 };
    const focus = headerHeight + (screenHeight - headerHeight) * .32;
    const baseTransition = Math.min(340, screenHeight * .34);
    const remaining = scrollMax - scrollY;

    for (const { scene, docTop } of sectionMetrics) {
      if (scene === 'footer') continue;
      const top = docTop - scrollY;
      let progress = 0;
      if (scene === 'workshop') {
        const span = Math.max(580, screenHeight * .96);
        progress = smoothSmoother((screenHeight * 1.14 - top) / span);
      } else if (scene === 'trip') {
        const span = Math.max(760, screenHeight * 1.16);
        progress = smoothSmoother((screenHeight * 1.08 - top) / span);
      } else {
        progress = ease((focus + baseTransition - top) / (baseTransition * 2));
      }
      if (progress === 0) break;
      const baseNext = views[scene];
      const calActive = scene === 'calendar';
      const targetTone = calActive ? moodTone : baseNext.tone;
      const targetOrbit = calActive ? baseNext.orbit + moodOrbit : baseNext.orbit;
      pose = {
        orbit: mix(pose.orbit, targetOrbit, progress),
        height: mix(pose.height, baseNext.height, progress),
        zoom: mix(pose.zoom, baseNext.zoom, progress),
        spacing: mix(pose.spacing, baseNext.spacing, progress),
        chairPart: mix(pose.chairPart ?? 0, baseNext.chairPart ?? 0, progress),
        tableIn: mix(pose.tableIn ?? 0, baseNext.tableIn ?? 0, progress),
        writePhase: mix(pose.writePhase ?? 0, baseNext.writePhase ?? 0, progress),
        x: mix(pose.x, baseNext.x, progress),
        y: mix(pose.y, baseNext.y, progress),
        tone: colorAt(pose.tone, targetTone, progress),
        atelier: mix(pose.atelier ?? 0, baseNext.atelier ?? 0, progress),
        study: mix(pose.study ?? 0, baseNext.study ?? 0, progress),
        travel: mix(pose.travel ?? 0, baseNext.travel ?? 0, progress),
        moodWeight: mix(pose.moodWeight ?? 0, calActive ? 1 : 0, progress),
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
      moodTone = [...moodTargetTone];
      moodOrbit = moodTargetOrbit;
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

      const moodAlpha = 1 - Math.exp(-4.5 * dt);
      moodTone = colorAt(moodTone, moodTargetTone, moodAlpha);
      moodOrbit = mix(moodOrbit, moodTargetOrbit, moodAlpha);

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
    const centreY = stageHeight * (mobile ? mix(.25 - reading * .04, .29, atelier) : pose.y);
    const targetX = mobile
      ? stageWidth * .50
      : mix(stageWidth * mix(.67, .33, group), centreX, handoff);
    const targetY = (mobile
      ? mix(stageHeight * .33, centreY, handoff)
      : mix(stageHeight * .50, centreY, handoff)) - arc * stageHeight * .07;

    const hasEditorial = journey.classList.contains('has-editorial');
    const canvasOpacity = renderModel
      ? 1 - reading * handoff * .26 * (1 - atelier)
      : ease(calendarTop / (stageHeight * .6));

    stage.style.setProperty('--story-color', rgb(colorAt(introTone, pose.tone, handoff)));
    stage.style.setProperty('--paper-scene', String(room * .36));
    stage.style.setProperty('--shade-right', String(group * (1 - handoff)));
    stage.style.setProperty('--turn', String(turn));
    stage.style.setProperty('--object-opacity', String(canvasOpacity));
    stage.style.setProperty('--reading-shade', String(handoff * (1 - ease((travel - .08) / .68)) * (mobile ? mix(.68, .94, reading) : .88)));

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
    const settlingMood = Math.abs(moodOrbit - moodTargetOrbit) > .001 || Math.abs(moodTone[0] - moodTargetTone[0]) > .15;
    const liveScene = active && !document.hidden && (Boolean(renderModel) || (finePointer.matches && pointerInside));

    if (settlingScroll || settlingIntro || settlingPointer || settlingStudy || settlingMood || liveScene) {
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

    const line1 = layoutLine('Co chcę zabrać', 135, 224, 62);
    const line2 = layoutLine('ze sobą?', 272, 358, 62);
    const flourish = [Array.from({ length: 36 }, (_, i) => cubicPt([240, 416], [380, 394], [580, 390], [768, 406], i / 35))];
    const strokes = [...line1, ...line2, ...flourish];

    // Build motion segments including inked curves and airborne pen-lift transitions between separate strokes
    const segs = [];
    let totalMotionLen = 0;
    let prevEnd = null;
    for (const stroke of strokes) {
      if (!stroke || stroke.length < 2) continue;
      if (prevEnd) {
        const [sx, sy] = stroke[0];
        const jdx = sx - prevEnd[0];
        const jdy = sy - prevEnd[1];
        const jumpDist = Math.hypot(jdx, jdy);
        if (jumpDist > 4) {
          const jumpCost = clampRange(jumpDist * 0.42, 8, 92);
          const steps = Math.max(2, Math.round(jumpCost / 10));
          const jumpHeight = clampRange(jumpDist * 0.00018, .009, .026);
          for (let k = 0; k < steps; k++) {
            const t0 = k / steps;
            const t1 = (k + 1) / steps;
            const startM = totalMotionLen;
            totalMotionLen += jumpCost / steps;
            segs.push({
              x0: mix(prevEnd[0], sx, t0),
              y0: mix(prevEnd[1], sy, t0),
              x1: mix(prevEnd[0], sx, t1),
              y1: mix(prevEnd[1], sy, t1),
              width: 0,
              ink: false,
              hop0: Math.sin(Math.PI * t0) * jumpHeight,
              hop1: Math.sin(Math.PI * t1) * jumpHeight,
              startM,
              endM: totalMotionLen,
              angle: Math.atan2(jdy, jdx),
            });
          }
        }
      }
      for (let i = 1; i < stroke.length; i++) {
        const [x0, y0] = stroke[i - 1];
        const [x1, y1] = stroke[i];
        const dx = x1 - x0;
        const dy = y1 - y0;
        const len = Math.max(.01, Math.hypot(dx, dy));
        const downWeight = Math.max(0, dy / len);
        const startM = totalMotionLen;
        totalMotionLen += len;
        segs.push({
          x0, y0, x1, y1,
          width: 2.7 + downWeight * 3.3,
          ink: true,
          hop0: 0,
          hop1: 0,
          startM,
          endM: totalMotionLen,
          angle: Math.atan2(dy, dx),
        });
      }
      prevEnd = stroke[stroke.length - 1];
    }

    // Main 1024x1024 texture: top 580px holds main cursive reflection, bottom 3 bands hold right-page margin notes
    const W = 1024, H = 1024;
    const noteCanvas = document.createElement('canvas');
    noteCanvas.width = W;
    noteCanvas.height = H;
    const nCtx = noteCanvas.getContext('2d');
    nCtx.strokeStyle = '#24140e';
    nCtx.lineCap = 'round';
    nCtx.lineJoin = 'round';

    const progW = 512, progH = 300;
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
      nCtx.lineWidth = seg.width;
      nCtx.beginPath();
      nCtx.moveTo(seg.x0, seg.y0);
      nCtx.lineTo(seg.x1, seg.y1);
      nCtx.stroke();

      const tVal = seg.endM / Math.max(1, totalMotionLen);
      const vByte = Math.round(10 + 242 * tVal);
      pCtx.strokeStyle = `rgb(${vByte},${vByte},${vByte})`;
      pCtx.lineWidth = seg.width * .5 + 8;
      pCtx.beginPath();
      pCtx.moveTo(seg.x0 * .5, seg.y0 * .5);
      pCtx.lineTo(seg.x1 * .5, seg.y1 * .5);
      pCtx.stroke();
    }

    const noteTex = new THREE.CanvasTexture(noteCanvas);
    noteTex.colorSpace = THREE.SRGBColorSpace;
    noteTex.minFilter = THREE.LinearFilter;
    noteTex.magFilter = THREE.LinearFilter;
    noteTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const progTex = new THREE.CanvasTexture(progCanvas);
    progTex.minFilter = THREE.LinearFilter;
    progTex.magFilter = THREE.LinearFilter;
    progTex.generateMipmaps = false;
    progTex.needsUpdate = true;

    function paintMarginBands() {
      const bandTops = [580, 728, 876];
      const cues = [
        ['• jedno zdanie', '  na podobną chwilę'],
        ['• „Dziś mogę', '  przez kwadrans”'],
        ['• konkretna prośba', '  ułatwia odpowiedź'],
      ];
      nCtx.clearRect(0, 580, W, H - 580);
      nCtx.save();
      nCtx.fillStyle = '#1f100a';
      nCtx.strokeStyle = '#24130c';
      nCtx.lineWidth = 1.1;
      nCtx.font = 'italic 46px "Instrument Serif", Georgia, serif';
      nCtx.textAlign = 'left';
      nCtx.textBaseline = 'middle';
      cues.forEach(([l1, l2], idx) => {
        const y0 = bandTops[idx];
        nCtx.fillText(l1, 18, y0 + 44);
        nCtx.strokeText(l1, 18, y0 + 44);
        nCtx.fillText(l2, 18, y0 + 96);
        nCtx.strokeText(l2, 18, y0 + 96);
        nCtx.strokeStyle = 'rgba(42, 22, 14, 0.65)';
        nCtx.lineWidth = 2.8;
        nCtx.beginPath();
        nCtx.moveTo(14, y0 + 125);
        nCtx.quadraticCurveTo(220, y0 + 116, 450, y0 + 126);
        nCtx.stroke();
        nCtx.strokeStyle = '#24130c';
        nCtx.lineWidth = 1.1;
      });

      // Right half (x: 520..1000, y: 590..1010) holds delicate pre-printed workshop workbook header & botanical sprig
      nCtx.fillStyle = 'rgba(42, 24, 14, 0.82)';
      nCtx.font = 'italic 38px "Instrument Serif", Georgia, serif';
      nCtx.fillText('Notatki z kręgu', 536, 622);
      nCtx.strokeStyle = 'rgba(54, 32, 18, 0.42)';
      nCtx.lineWidth = 2.4;
      nCtx.beginPath();
      nCtx.moveTo(536, 652);
      nCtx.lineTo(968, 652);
      nCtx.stroke();

      nCtx.strokeStyle = 'rgba(54, 32, 18, 0.22)';
      nCtx.lineWidth = 1.8;
      for (const ry of [712, 770, 828, 886, 944]) {
        nCtx.beginPath();
        nCtx.moveTo(536, ry);
        nCtx.lineTo(968, ry);
        nCtx.stroke();
      }

      // Delicate botanical eucalyptus sprig line drawing in lower right margin
      nCtx.strokeStyle = 'rgba(38, 22, 14, 0.72)';
      nCtx.lineWidth = 2.6;
      nCtx.beginPath();
      nCtx.moveTo(926, 998);
      nCtx.quadraticCurveTo(896, 922, 858, 856);
      nCtx.stroke();
      for (const [lx, ly, ang, rx, ry] of [
        [900, 952, -.65, 20, 8.5],
        [922, 928, .48, 19, 8.0],
        [878, 904, -.58, 21, 8.5],
        [902, 882, .52, 17, 7.5],
        [858, 856, -.35, 16, 7.0],
      ]) {
        nCtx.beginPath();
        nCtx.ellipse(lx, ly, rx, ry, ang, 0, Math.PI * 2);
        nCtx.stroke();
      }
      nCtx.restore();
      noteTex.needsUpdate = true;
    }
    paintMarginBands();
    document.fonts?.ready.then(paintMarginBands);

    // Precompute 220-entry LUT so pen nib glides smoothly through strokes AND inter-stroke air hops
    const lutCount = 220;
    const lut = Array.from({ length: lutCount }, (_, i) => {
      const dTarget = (i / (lutCount - 1)) * totalMotionLen;
      const seg = segs.find(s => dTarget <= s.endM) || segs[segs.length - 1];
      const localT = clamp((dTarget - seg.startM) / Math.max(.001, seg.endM - seg.startM));
      const px = mix(seg.x0, seg.x1, localT);
      const py = mix(seg.y0, seg.y1, localT);
      const hop = mix(seg.hop0, seg.hop1, localT);
      return {
        tu: px / 1024,
        tv: 1 - py / 580,
        hop,
        slope: Math.sin(seg.angle) * .05,
      };
    });

    function penSample(progress) {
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

    return { noteTex, progTex, penSample };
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
    renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;

    const floorClipPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.002);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, .1, 60);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#211513');
    const skyPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 10),
      new THREE.MeshBasicMaterial({ color: '#e4ecf4', side: THREE.DoubleSide })
    );
    skyPanel.position.set(0, 7.2, 0);
    skyPanel.lookAt(0, 1, 0);
    for (const [wx, wy, wz, w, h, col] of [
      [5.4, 3.8, 2.0, 3.6, 5.8, '#fff2db'],
      [5.4, 3.8, -2.0, 3.2, 5.8, '#ffe6c2'],
      [-5.4, 2.8, 1.5, 5.0, 4.5, '#684534'],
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
      new THREE.MeshBasicMaterial({ color: '#5c3622', side: THREE.DoubleSide })
    );
    warmBounce.position.set(-2.5, -2.4, -1.5);
    warmBounce.lookAt(0, 1, 0);
    envScene.add(skyPanel, warmBounce);
    scene.environment = pmrem.fromScene(envScene, .035).texture;
    pmrem.dispose();

    const key = new THREE.DirectionalLight('#ffedd4', 2.55);
    key.position.set(3.4, 5.2, 3.2);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 1.0;
    key.shadow.camera.far = 13.5;
    key.shadow.camera.left = -3.2;
    key.shadow.camera.right = 3.2;
    key.shadow.camera.top = 3.2;
    key.shadow.camera.bottom = -3.2;
    key.shadow.bias = -0.00018;
    key.shadow.normalBias = 0.0045;
    key.target.position.set(0, .9, -.19);
    const fill = new THREE.DirectionalLight('#d7e0eb', .56);
    fill.position.set(-4.0, 4.2, 3.0);
    const rim = new THREE.DirectionalLight('#ffe4bd', 1.85);
    rim.position.set(-5.0, 2.8, -3.2);
    scene.add(new THREE.HemisphereLight('#fff2e2', '#472a1d', 1.18), key, key.target, fill, rim);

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
    const linenTex = texture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#4d4139';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 3) {
        ctx.fillStyle = x % 6 === 0 ? 'rgba(255,244,228,0.07)' : 'rgba(22,16,12,0.16)';
        ctx.fillRect(x, 0, 1.5, h);
      }
      for (let y = 0; y < h; y += 3) {
        ctx.fillStyle = y % 6 === 0 ? 'rgba(255,244,228,0.07)' : 'rgba(22,16,12,0.16)';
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

    const walnut = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#62321d', roughness: .42, envMapIntensity: .84,
      map: grain, bumpMap: woodBump, bumpScale: .018, roughnessMap: woodRough,
    }));
    const edge = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#795138', roughness: .48, envMapIntensity: .76,
      map: grain, bumpMap: woodBump, bumpScale: .014, roughnessMap: woodRough,
    }));
    const wicker = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#d1b18b', roughness: .78, envMapIntensity: .56,
      map: canvasWeave, bumpMap: weaveBump, bumpScale: .022, side: THREE.DoubleSide,
    }));
    const rivetMat = new THREE.MeshStandardMaterial({
      color: '#9c7852', metalness: .65, roughness: .35, envMapIntensity: .9,
    });
    const front = new THREE.Group();
    scene.add(front);

    // Architectural studio floor: grounded parquet plane with sunlit window gobo, dappled tree shadows, and chair/table contact AO
    const floorUniforms = {
      uTime: { value: 0 },
      uChairs: { value: [new THREE.Vector4(0, 0, 1, 1), new THREE.Vector4(-2, -1, 0, 0), new THREE.Vector4(2, -1, 0, 0)] },
      uTableAo: { value: new THREE.Vector2(1, 0) },
      uRingRadius: { value: 1.70 },
      uRingOpacity: { value: 0 },
      uSunStrength: { value: 1 },
      uFade: { value: 1 },
      uRoomReveal: { value: 0 },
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
        uniform vec4 uChairs[3];
        uniform vec2 uTableAo;
        uniform float uRingRadius;
        uniform float uRingOpacity;
        uniform float uSunStrength;
        uniform float uFade;
        uniform float uRoomReveal;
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
          float radial = length(p * vec2(0.88, 1.0));
          float edgeMask = 1.0 - smoothstep(1.9, mix(6.2, 10.8, uRoomReveal), radial);
          float roomSide = smoothstep(-2.60, -2.55, p.y);
          float roomMask = mix(1.0, roomSide, uRoomReveal);
          if (edgeMask * roomMask <= 0.001) discard;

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

          vec3 col = woodBase + vec3(0.34, 0.21, 0.11) * sunMask * 0.58 * uMoodTint;

          float ringDist = abs(length(p - vec2(0.0, -0.19)) - uRingRadius);
          float ringGlow = smoothstep(0.45, 0.0, ringDist) * uRingOpacity;
          float centerWell = (1.0 - smoothstep(0.18, 0.74, length(p - vec2(0.0, -0.19)))) * clamp(uRingOpacity * 1.4, 0.0, 1.0);
          col += vec3(0.42, 0.27, 0.12) * (ringGlow * 0.48 + centerWell * 0.34);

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
          if (uTableAo.y > 0.01) {
            vec2 dt = (p - vec2(0.0, -0.19)) / max(0.35, uTableAo.x);
            float tDist = length(dt);
            float tShadow = 1.0 - smoothstep(0.10, 0.72, tDist);
            ao *= mix(1.0, 0.26, tShadow * uTableAo.y * 0.90);
          }
          col *= ao;

          float alphaBase = edgeMask * clamp(0.46 + sunMask * 0.42 + (1.0 - ao) * 0.48 + ringGlow * 0.3, 0.0, 0.92);
          float alpha = mix(alphaBase, max(alphaBase, 0.995 * roomSide), uRoomReveal) * roomMask * uFade;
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

    const rivetGeo = new THREE.SphereGeometry(.016, 10, 8);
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
        // Brass bentwood bracket rivets
        mesh(item, rivetGeo, rivetMat, sign * .405, 1.365, -.382);
        mesh(item, rivetGeo, rivetMat, sign * .426, 1.16, -.198);
        mesh(item, rivetGeo, rivetMat, sign * .486, 1.02, .035);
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
    }), 0, .018, -.19, false);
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

    // 3D Round Thonet Workshop Table + Sculptural Under-Apron Joinery + Ceramic Coffee Service + Fountain Pen
    const TABLE_X = 0;
    const TABLE_Z = -.19;
    const TABLE_Y = 1.18;
    const TABLE_R = .64;

    const tableWoodMat = applyChairWindowLight(new THREE.MeshPhysicalMaterial({
      color: '#e5d1be',
      roughness: .56,
      metalness: .02,
      clearcoat: .34,
      clearcoatRoughness: .36,
      envMapIntensity: .88,
      map: tableWoodColor,
      bumpMap: tableWoodBump,
      bumpScale: .011,
      roughnessMap: tableWoodRough,
      clippingPlanes: [floorClipPlane],
    }), 'table-wood-clipped-phys', true);

    const tablePedestalMat = applyChairWindowLight(new THREE.MeshPhysicalMaterial({
      color: '#5a301c',
      roughness: .44,
      clearcoat: .26,
      clearcoatRoughness: .38,
      envMapIntensity: .84,
      map: grain,
      bumpMap: woodBump,
      bumpScale: .014,
      roughnessMap: woodRough,
      clippingPlanes: [floorClipPlane],
    }), 'table-pedestal-clipped');

    const tableBrassMat = new THREE.MeshStandardMaterial({
      color: '#c29954',
      metalness: .88,
      roughness: .28,
      envMapIntensity: 1.05,
      clippingPlanes: [floorClipPlane],
    });

    // Subtle sunlit studio architectural wall glow behind table in macro Psychoedukacja so table sits in an inhabited room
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
            vec3 plaster = mix(vec3(0.085, 0.056, 0.048), vec3(0.26, 0.17, 0.11), beam * vert * leaf);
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

    // Turned baluster pedestal column + sculpted collars + 4 steam-bent structural under-apron brackets
    const pedPoints = [
      new THREE.Vector2(.001, .28),
      new THREE.Vector2(.058, .28),
      new THREE.Vector2(.084, .34),
      new THREE.Vector2(.062, .48),
      new THREE.Vector2(.048, .72),
      new THREE.Vector2(.068, .92),
      new THREE.Vector2(.094, 1.02),
      new THREE.Vector2(.108, 1.08),
      new THREE.Vector2(.172, TABLE_Y - .044),
    ];
    const tablePedestal = new THREE.Mesh(new THREE.LatheGeometry(pedPoints, 36), tablePedestalMat);
    tablePedestal.castShadow = true;
    tablePedestal.receiveShadow = true;
    workshopTable.add(tablePedestal);

    const colRing = new THREE.Mesh(new THREE.TorusGeometry(.082, .007, 10, 32), tableBrassMat);
    colRing.rotation.x = Math.PI / 2;
    colRing.position.y = .34;
    workshopTable.add(colRing);

    oval(workshopTable, 36, a => [.245 * Math.cos(a), .185, .245 * Math.sin(a)], .019, tablePedestalMat);
    for (let k = 0; k < 3; k++) {
      const ang = k * (Math.PI * 2 / 3) + .52;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      tube(workshopTable, [
        [ca * .068, .35, sa * .068],
        [ca * .185, .28, sa * .185],
        [ca * .325, .145, sa * .325],
        [ca * .435, .024, sa * .435],
      ], .028, tablePedestalMat);
      mesh(workshopTable, rivetGeo, tableBrassMat, ca * .245, .185, sa * .245);
      const ferrule = mesh(workshopTable, new THREE.CylinderGeometry(.024, .026, .032, 16), tableBrassMat, ca * .435, .016, sa * .435);
      ferrule.rotation.set(sa * .42, 0, -ca * .42);
    }

    // Four steam-bent wood scroll brackets supporting underside of tabletop
    for (let b = 0; b < 4; b++) {
      const ang = b * (Math.PI * .5) + Math.PI * .25;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      tube(workshopTable, [
        [ca * .088, TABLE_Y - .29, sa * .088],
        [ca * .20, TABLE_Y - .14, sa * .20],
        [ca * .36, TABLE_Y - .048, sa * .36],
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
      clippingPlanes: [floorClipPlane],
    });
    function addTableContactAo(x, z, w, d, rotY = 0, op = .88) {
      const m = contactAoMat.clone();
      m.opacity = op;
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
      clippingPlanes: [floorClipPlane],
    }), 'linen-coaster-clipped', true);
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
      clippingPlanes: [floorClipPlane],
    }), 'ceramic-cup-phys-clipped', true);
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
      clippingPlanes: [floorClipPlane],
    }), 'ceramic-saucer-phys-clipped', true);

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
      color: '#ba9254', metalness: .86, roughness: .28, envMapIntensity: 1.08, side: THREE.DoubleSide, clippingPlanes: [floorClipPlane],
    });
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
      clippingPlanes: [floorClipPlane],
    });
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
    notebookGroup.position.set(-.078, TABLE_Y + .0004, .052);
    notebookGroup.rotation.y = .14;
    tablePropsGroup.add(notebookGroup);
    addTableContactAo(-.078, .054, .60, .46, .14, .84);
    addTableContactAo(.275, .048, .085, .28, .35, .64);

    const coverMat = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#4e423a', map: linenTex, roughness: .88, metalness: .02, envMapIntensity: .36,
      clippingPlanes: [floorClipPlane],
    }), 'book-cover-clipped-2', true);
    const pageEdgeMat = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#e0d2bc', map: pageEdgeTex, roughness: .86, metalness: 0, envMapIntensity: .32,
      clippingPlanes: [floorClipPlane],
    }), 'book-edge-clipped-2', true);
    const ribbonMat = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#7a3326', roughness: .72, metalness: .04, envMapIntensity: .45,
      clippingPlanes: [floorClipPlane],
    }), 'book-ribbon-clipped', true);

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
      uStudy: { value: 0 },
      uStudyFocus: { value: 0 },
      uNoteTex: { value: calligraphy.noteTex },
      uNoteProgTex: { value: calligraphy.progTex },
    };

    function createBookPageMaterial(isRight) {
      const mat = new THREE.MeshStandardMaterial({
        color: '#f7efe0',
        map: paperTex,
        roughness: .90,
        metalness: 0,
        envMapIntensity: .32,
        clippingPlanes: [floorClipPlane],
      });
      mat.customProgramCacheKey = () => (isRight ? 'book-page-right-clipped' : 'book-page-left-clipped');
      mat.onBeforeCompile = shader => {
        shader.uniforms.uChairTime = chairShaderShared.uTime;
        shader.uniforms.uChairSun = chairShaderShared.uSunStrength;
        shader.uniforms.uChairMood = chairShaderShared.uMoodTint;
        shader.uniforms.uInkWrite = bookShaderUniforms.uInkWrite;
        shader.uniforms.uStudy = bookShaderUniforms.uStudy;
        shader.uniforms.uStudyFocus = bookShaderUniforms.uStudyFocus;
        shader.uniforms.uNoteTex = bookShaderUniforms.uNoteTex;
        shader.uniforms.uNoteProgTex = bookShaderUniforms.uNoteProgTex;

        shader.vertexShader = 'varying vec2 vBookUv;\nvarying vec3 vChairWorldPos;\n' + shader.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\n  vBookUv = uv;\n  vChairWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
        );

        const inkLogic = isRight
          ? `
            float spineCrease = smoothstep(0.20, 0.0, vBookUv.x) * 0.28;
            gl_FragColor.rgb *= (1.0 - spineCrease);
            if (vBookUv.x >= 0.08 && vBookUv.x <= 0.94 && vBookUv.y >= 0.14 && vBookUv.y <= 0.90) {
              vec2 guideUv = vec2(0.5 + (vBookUv.x - 0.08) / 0.86 * 0.48, (vBookUv.y - 0.14) / 0.76 * 0.42);
              vec4 guide = texture2D(uNoteTex, guideUv);
              float focusFade = (uStudy > 0.20 && uStudyFocus > 0.02 && vBookUv.y > 0.36 && vBookUv.y < 0.72) ? 0.24 : 0.86;
              gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.24, 0.15, 0.10), guide.a * focusFade);
            }
            if (uStudy > 0.20 && uStudyFocus > 0.02) {
              float rtu = (vBookUv.x - 0.08) / 0.84;
              float rtv = (vBookUv.y - 0.44) / 0.20;
              if (rtu >= 0.0 && rtu <= 1.0 && rtv >= 0.0 && rtv <= 1.0) {
                float slot = clamp(floor(uStudyFocus - 0.5), 0.0, 2.0);
                float bandTop = mix(0.4336, 0.1445, slot * 0.5);
                float bandBot = bandTop - 0.1445;
                float mV = mix(bandBot, bandTop, rtv);
                vec4 mInk = texture2D(uNoteTex, vec2(rtu * 0.48, mV));
                float mStrength = (1.0 - abs(uStudyFocus - 1.0 - slot)) * smoothstep(0.20, 0.58, uStudy);
                gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.15, 0.08, 0.05), mInk.a * clamp(mStrength, 0.0, 1.0) * 0.96);
              }
            }
          `
          : `
            float spineCrease = smoothstep(0.80, 1.0, vBookUv.x) * 0.28;
            gl_FragColor.rgb *= (1.0 - spineCrease);
            if (uInkWrite > 0.005) {
              float spineBend = 0.055 * pow(max(0.0, vBookUv.x - 0.55), 1.8);
              float tvB = clamp(vBookUv.y + spineBend, 0.0, 1.0);
              float texV = mix(0.4336, 1.0, tvB);
              vec4 ink = texture2D(uNoteTex, vec2(vBookUv.x, texV));
              float traceT = texture2D(uNoteProgTex, vec2(vBookUv.x, tvB)).r;
              float strokeReveal = smoothstep(traceT - 0.022, traceT + 0.008, uInkWrite) * step(0.01, traceT);
              gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.17, 0.10, 0.07), ink.a * strokeReveal * 0.96);
            }
          `;

        shader.fragmentShader =
          'uniform float uChairTime;\nuniform float uChairSun;\nuniform vec3 uChairMood;\n' +
          'uniform float uInkWrite;\nuniform float uStudy;\nuniform float uStudyFocus;\n' +
          'uniform sampler2D uNoteTex;\nuniform sampler2D uNoteProgTex;\n' +
          'varying vec2 vBookUv;\nvarying vec3 vChairWorldPos;\n' +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `#include <opaque_fragment>
            vec2 tw = vChairWorldPos.xz - vec2(0.02, -0.20);
            float beamBand = smoothstep(-0.34, 0.04, tw.x * 0.78 + tw.y * 0.62) * (1.0 - smoothstep(0.28, 0.62, tw.x * 0.78 + tw.y * 0.62));
            float leaf1 = sin(tw.x * 16.5 + tw.y * 12.0 + uChairTime * 0.42) * cos(tw.y * 14.5 - tw.x * 11.0 - uChairTime * 0.28);
            float leaf2 = sin(tw.x * 29.0 - tw.y * 23.0 - uChairTime * 0.35);
            float canopyGap = smoothstep(-0.22, 0.56, leaf1 * 0.65 + leaf2 * 0.35);
            float sunShaft = beamBand * mix(0.72, 1.18, canopyGap) + (1.0 - beamBand) * mix(0.84, 0.96, canopyGap);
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
    notebookGroup.add(leftPageMesh, rightPageMesh);

    // Sculpted 3D Espresso Lacquer & Brushed-Brass Fountain Pen (origin (0,0,0) = exact gold nib tip)
    function createFountainPen() {
      const pen = new THREE.Group();
      const espressoMat = new THREE.MeshPhysicalMaterial({
        color: '#1b110d', roughness: .18, clearcoat: .92, clearcoatRoughness: .08, metalness: .06, envMapIntensity: 1.15, clippingPlanes: [floorClipPlane],
      });
      const brassMat = new THREE.MeshStandardMaterial({
        color: '#cfa45a', roughness: .24, metalness: .90, envMapIntensity: 1.18, clippingPlanes: [floorClipPlane],
      });
      const eboniteMat = new THREE.MeshStandardMaterial({
        color: '#140d0a', roughness: .65, metalness: .04, clippingPlanes: [floorClipPlane],
      });
      const nibMat = new THREE.MeshStandardMaterial({
        color: '#ebca86', map: nibTex, roughness: .18, metalness: .90, envMapIntensity: 1.25, side: THREE.DoubleSide, clippingPlanes: [floorClipPlane],
      });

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

    // Architectural Studio Exit Doors & Sunlit Forest Aperture (Point 7: exit room into Act 08 woods)
    const studioRoom = new THREE.Group();
    studioRoom.position.set(0, 0, -2.58);
    studioRoom.visible = false;
    front.add(studioRoom);

    const wallMat = new THREE.MeshStandardMaterial({
      color: '#221815', roughness: .92, metalness: .02, envMapIntensity: .25, transparent: true, opacity: 0,
    });
    const doorWoodMat = applyChairWindowLight(new THREE.MeshStandardMaterial({
      color: '#63331d', roughness: .42, envMapIntensity: .85,
      map: grain, bumpMap: woodBump, bumpScale: .015, roughnessMap: woodRough,
      transparent: true, opacity: 0,
    }), 'door-walnut');
    const doorBrassMat = new THREE.MeshStandardMaterial({
      color: '#cfa45e', metalness: .86, roughness: .24, envMapIntensity: 1.15, transparent: true, opacity: 0,
    });
    const doorGlassMat = new THREE.MeshStandardMaterial({
      color: '#ffe8c6', roughness: .10, metalness: .08, transparent: true, opacity: 0, side: THREE.DoubleSide,
    });

    // Studio walls cleanly surrounding 1.64m x 2.56m doorway aperture
    const wLeft = mesh(studioRoom, new THREE.BoxGeometry(10, 8.2, .18), wallMat, -5.82, 3.1, 0, false);
    const wRight = mesh(studioRoom, new THREE.BoxGeometry(10, 8.2, .18), wallMat, 5.82, 3.1, 0, false);
    const wTop = mesh(studioRoom, new THREE.BoxGeometry(1.64, 4.64, .18), wallMat, 0, 2.56 + 2.32, 0, false);
    wLeft.receiveShadow = wRight.receiveShadow = wTop.receiveShadow = true;

    // Carved walnut door casing & slim architectural floor saddle threshold
    mesh(studioRoom, new THREE.BoxGeometry(.09, 2.60, .24), doorWoodMat, -.865, 1.30, 0);
    mesh(studioRoom, new THREE.BoxGeometry(.09, 2.60, .24), doorWoodMat, .865, 1.30, 0);
    mesh(studioRoom, new THREE.BoxGeometry(1.86, .10, .25), doorWoodMat, 0, 2.61, 0);
    mesh(studioRoom, new THREE.BoxGeometry(1.66, .012, .17), doorWoodMat, 0, .006, 0, false);

    function createDoorWing(sideSign) {
      const pivot = new THREE.Group();
      pivot.position.set(sideSign * .82, 0, 0);
      const wingW = .81;
      const center = -sideSign * (wingW * .5);

      // Vertical outer stiles, bottom kick plate & top rail
      mesh(pivot, new THREE.BoxGeometry(.095, 2.54, .052), doorWoodMat, -sideSign * .048, 1.27, 0);
      mesh(pivot, new THREE.BoxGeometry(.095, 2.54, .052), doorWoodMat, -sideSign * (wingW - .048), 1.27, 0);
      mesh(pivot, new THREE.BoxGeometry(wingW, .72, .052), doorWoodMat, center, .36, 0);
      mesh(pivot, new THREE.BoxGeometry(wingW, .12, .052), doorWoodMat, center, 2.48, 0);
      // Horizontal glazing muntin bars for architectural French panes
      for (const gy of [1.28, 1.88]) {
        mesh(pivot, new THREE.BoxGeometry(wingW - .14, .04, .042), doorWoodMat, center, gy, 0);
      }
      mesh(pivot, new THREE.BoxGeometry(.036, 1.70, .040), doorWoodMat, center, 1.56, 0);
      // Warm frosted-sunlit glass insert + brushed brass lever handle
      mesh(pivot, new THREE.PlaneGeometry(wingW - .16, 1.68), doorGlassMat, center, 1.56, 0, false);
      const handleBase = -sideSign * (wingW - .07);
      mesh(pivot, new THREE.BoxGeometry(.028, .12, .062), doorBrassMat, handleBase, 1.02, 0);
      mesh(pivot, new THREE.BoxGeometry(.10, .022, .085), doorBrassMat, handleBase + sideSign * .045, 1.04, 0);

      studioRoom.add(pivot);
      return pivot;
    }
    const leftDoorPivot = createDoorWing(-1);
    const rightDoorPivot = createDoorWing(1);

    // 3D Forest View plane glowing behind the open French doorway at z = -3.38
    const forestDoorUniforms = {
      uTrailTex: { value: null },
      uTime: chairShaderShared.uTime,
      uOpacity: { value: 0 },
    };
    const forestDoorMat = new THREE.ShaderMaterial({
      uniforms: forestDoorUniforms,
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
        uniform sampler2D uTrailTex;
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          if (uOpacity <= 0.004) discard;
          vec2 uv = clamp(vUv + vec2(sin(uTime * 0.8 + vUv.y * 5.0) * 0.0018, 0.0), 0.005, 0.995);
          vec3 col = texture2D(uTrailTex, uv).rgb;
          float glow = 1.0 + 0.14 * exp(-dot(vUv - vec2(0.55, 0.65), vUv - vec2(0.55, 0.65)) * 4.0);
          gl_FragColor = vec4(col * glow, uOpacity);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    const forestDoorBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(2.70, 2.75), forestDoorMat);
    forestDoorBackdrop.position.set(0, 1.34, -2.96);
    forestDoorBackdrop.visible = false;
    front.add(forestDoorBackdrop);

    const restPenPos = new THREE.Vector3(.252, TABLE_Y + .00725, -.034);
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
        uniform sampler2D uTrailTex;
        uniform sampler2D uTrailDepth;
        uniform vec2 uResolution;
        uniform vec2 uPointer;
        uniform float uTrailAspect;
        uniform float uTime;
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
        vec3 sampleWoodland(float screenAspect) {
          vec2 focus = mix(vec2(0.50, 0.48), vec2(0.54, 0.47), uMobile);
          vec2 baseUv = coverUv(vUv, screenAspect, uTrailAspect, focus);

          float walkScale = 1.00 + uWalk * 0.08;
          vec2 walkPivot = mix(vec2(0.54, 0.46), vec2(0.53, 0.46), uMobile);
          baseUv = (baseUv - walkPivot) / walkScale + walkPivot;

          vec4 mapData = texture2D(uTrailDepth, clamp(baseUv, 0.008, 0.992));
          float depth = mapData.r;
          float foliage = mapData.g;

          vec2 parallax = (uPointer * vec2(0.016, 0.011)) * (depth - 0.34);
          vec2 walkExpand = (baseUv - walkPivot) * depth * uWalk * 0.045;
          float breeze = sin(uTime * 1.15 + baseUv.x * 8.5 + baseUv.y * 3.5) * 0.0032 * foliage;
          breeze += sin(uTime * 2.05 + baseUv.x * 14.5) * 0.0012 * foliage;
          vec2 sampleUv = clamp(baseUv - parallax - walkExpand + vec2(breeze, breeze * 0.22), 0.004, 0.996);

          vec3 col = texture2D(uTrailTex, sampleUv).rgb;

          vec2 sunPos = mix(vec2(0.56, 0.78), vec2(0.54, 0.80), uMobile);
          vec2 toSun = vUv - sunPos;
          float angle = atan(toSun.y, toSun.x);
          float distSun = length(toSun);
          float w1 = max(0.0001, 0.5 + 0.5 * sin(angle * 4.0 + uTime * 0.22));
          float w2 = max(0.0001, 0.5 + 0.5 * sin(angle * 8.0 - uTime * 0.15));
          float ray = pow(w1, 2.0) * 0.60 + pow(w2, 2.6) * 0.40;
          float beamFalloff = smoothstep(1.15, 0.06, distSun) * (1.0 - depth * 0.42);
          vec3 godRays = vec3(1.0, 0.80, 0.50) * ray * beamFalloff * (0.065 + 0.020 * sin(uTime * 0.45));

          float leftVignette = smoothstep(0.50, 0.08, vUv.x) * (1.0 - uMobile);
          float mobileBottom = smoothstep(0.68, 0.16, vUv.y) * uMobile;
          float mobileTop = smoothstep(0.36, 0.96, vUv.y) * mix(0.46, 0.84, uWalk) * uMobile;
          float scrim = max(leftVignette * 0.68, max(mobileBottom * 0.94, mobileTop));

          col += godRays * (1.0 - scrim * 0.85);
          return mix(col, vec3(0.018, 0.011, 0.009), scrim);
        }
        void main() {
          float screenAspect = uResolution.x / max(1.0, uResolution.y);
          float fSmooth = smoothstep(0.0, 1.0, clamp((uForestReveal - 0.84) / 0.14, 0.0, 1.0));
          float n = fbm(vUv * 4.2 + vec2(uTime * 0.025, -uTime * 0.018));
          float fMix = smoothstep(0.0, 1.0, fSmooth + (n - 0.5) * 0.05 * sin(3.14159 * fSmooth));
          if (fMix <= 0.001) discard;

          vec3 forest = sampleWoodland(screenAspect);
          float grain = (hash(vUv * uResolution + fract(uTime * 17.0) * 100.0) - 0.5) * 0.006;
          forest = max(vec3(0.0), forest + grain);

          gl_FragColor = vec4(forest, fMix);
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

          const groundDepth = clamp((ny - .38) / .62);
          const leftPine = clamp((.46 - nx) / .38) * clamp(1 - lum * .7);
          const rightBirch = clamp((nx - .70) / .28) * clamp((.85 - Math.abs(ny - .48)) * 1.4);
          const depth = clamp(Math.max(groundDepth * .88, leftPine * .94, rightBirch * .82));
          const trailGap = 1 - clamp(1 - Math.abs(nx - (.66 - (ny - .65) * .22)) / .14) * clamp((ny - .5) * 2.5);
          const canopy = clamp((.44 - ny) / .38) * clamp((1 - lum) * 1.1 + (r - b) * .45);
          const foliage = clamp(Math.max(groundDepth * trailGap * .92, canopy * .88));
          const sun = clamp(lum * 1.15 + (r - b) * .5);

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
        forestDoorUniforms.uTrailTex.value = tTex;

        editorialReady = true;
        journey.classList.add('has-editorial');
        schedule(true);
      } catch {
        // Keeps CSS trail fallback active
      }
    }

    async function decodeWoodPhoto(woodSrc) {
      try {
        const wImg = await loadSingleImage(woodSrc);
        const wSize = 1024;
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
          const bVal = clampRange(Math.round(80 + lum * 175), 0, 255);
          const rVal = clampRange(Math.round(184 - lum * 92), 68, 210);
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
        schedule(true);
      } catch {
        // Keeps natural organic walnut fallback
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
          if (data?.trail) decodeTrailPhoto(data.trail);
          if (data?.wood) decodeWoodPhoto(data.wood);
        };
        document.head.append(script);
        return;
      }
      const data = window.DALEJ_SCENE_DATA;
      decodeTrailPhoto(data?.trail || 'assets/wyjazd.webp');
      decodeWoodPhoto(data?.wood || 'assets/drewno.webp');
    }

    if ('requestIdleCallback' in window) requestIdleCallback(loadEditorialPhotos, { timeout: 1000 });
    else setTimeout(loadEditorialPhotos, 250);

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
      const tablePresence = smoothSmoother(((pose.tableIn ?? 0) * handoff - .04) / .54);
      const introDecay = 1 - ease(progress * 4);
      const introZoomOffset = mix(.22, 0, introEase) * introDecay;
      const introHeightOffset = mix(.08, 0, introEase) * introDecay;

      // Exit choreography (06 -> 07): unhurried stand-up behind table edge -> chairs arranged cleanly on flanks -> open French doors -> walk past table edge out doors
      const pullBack = smoothSmoother(travel / .44);
      const doorReveal = smoothSmoother((travel - .02) / .24);
      const doorOpen = smoothSmoother((travel - .16) / .44);
      const walkOut = smoothSmoother((travel - .36) / .52);

      const chairPart = mix(chairPartBase, .04, pullBack);
      const spacing = mix(spacingBase, 1.18, pullBack);
      const chairsFade = Math.max(1 - ease((chairPartBase - .65) / .35), ease((pullBack - .10) / .52));
      const exitFadeOut = 1 - smoothSmoother((travel - .78) / .20);

      const moodW = pose.moodWeight ?? 0;
      const moodMulR = calendarMood === 'trip' ? .88 : (calendarMood === 'workshop' ? 1.09 : 1.0);
      const moodMulG = calendarMood === 'trip' ? 1.04 : (calendarMood === 'workshop' ? .98 : 1.0);
      const moodMulB = calendarMood === 'trip' ? .94 : (calendarMood === 'workshop' ? .86 : 1.0);
      floorUniforms.uMoodTint.value.set(mix(1, moodMulR, moodW), mix(1, moodMulG, moodW), mix(1, moodMulB, moodW));
      chairShaderShared.uMoodTint.value.copy(floorUniforms.uMoodTint.value);
      chairShaderShared.uTime.value = now * .001;
      chairShaderShared.uSunStrength.value = mix(.82, 1.12, ease(progress + handoff * .4));

      // Tightly track shadow frustum onto central round table in macro, then widen smoothly during room exit
      const tightShadow = ease(atelier) * (1 - pullBack);
      const shadowHalf = mix(3.2, .56, tightShadow);
      if (Math.abs(shadowHalf - prevShadowHalf) > .01) {
        key.shadow.camera.left = -shadowHalf;
        key.shadow.camera.right = shadowHalf;
        key.shadow.camera.top = shadowHalf;
        key.shadow.camera.bottom = -shadowHalf;
        key.shadow.camera.updateProjectionMatrix();
        prevShadowHalf = shadowHalf;
      }
      key.target.position.set(0, mix(.82, TABLE_Y, tightShadow), TABLE_Z);

      const render3D = !(editorialReady && travel >= .985);
      if (render3D) {
        front.rotation.y = mix(pose.orbit * handoff, 0, pullBack) + pointerX * mix(.024, .042, depthWeight) * (mobile ? 0 : 1) + breath * .012 * depthWeight;

        // Chairs gather into circle, pause at 04 with center table, part for 05-06, then wait calmly around table flanks (keeping front-right exit corridor clear!)
        const leadFade = Math.max(chairsFade * (1 - ease((chairPartBase - .12) / .34)), ease((pullBack - .14) / .52));
        lead.visible = leadFade > .01;
        const baseLeadX = mix(.13, -.15, group) + chairPart * .95;
        const baseLeadZ = mix(0, .91 * spacing, group) + chairPart * .85;
        lead.position.set(
          mix(baseLeadX, -1.04, pullBack),
          0,
          mix(baseLeadZ, .46, pullBack)
        );
        lead.rotation.y = mix(
          mix(mix(-.56, 2.02, turn), Math.atan2(-baseLeadX, -baseLeadZ + TABLE_Z), inward) - chairPart * .28,
          Math.atan2(-lead.position.x, -lead.position.z + TABLE_Z),
          pullBack
        );

        const sides = [left, right];
        const sideProgress = [ease(group / .94), ease((group - .05) / .95)];
        for (let i = 0; i < sides.length; i++) {
          const sign = i === 0 ? -1 : 1;
          const item = sides[i];
          const g = sideProgress[i];
          item.visible = g > .015 && chairsFade > .01;
          const baseX = mix(3.8, 1.14 * spacing, g);
          const partX = i === 0
            ? mix(baseX, .92, ease(chairPart))
            : baseX + chairPart * .32;
          const baseZ = mix(-2.2, -.71 * spacing, g);
          const partZ = i === 0
            ? baseZ - chairPart * .62
            : baseZ - chairPart * .42;
          item.position.set(mix(sign * partX, i === 0 ? -1.08 : 1.26, pullBack), 0, mix(partZ, i === 0 ? -.76 : -.68, pullBack));
          item.rotation.y = mix(sign * mix(.25, .92, g), Math.atan2(-item.position.x, -item.position.z + TABLE_Z), inward);
          item.scale.setScalar(mix(.58, .86, g));
        }

        const ringDraw = Math.round(ease((group - .04) / .88) * circleSegments) * 6;
        circle.visible = ringDraw > 0 && chairsFade > .01;
        circle.geometry.setDrawRange(0, ringDraw);
        circle.scale.setScalar(spacing);
        const entryPulse = 1 + Math.sin(Math.PI * tablePresence) * .55 * (1 - pullBack);
        const ringAlpha = group * mix(.30, .54, handoff) * Math.max(chairsFade, .45 * (1 - pullBack)) * entryPulse * exitFadeOut;
        circle.material.opacity = ringAlpha;

        // Round Workshop Table rises smoothly out of the golden aperture (clipped cleanly at floor y=0) + staggered prop settle
        workshopTable.visible = tablePresence > .004;
        if (workshopTable.visible) {
          const tableRiseEase = easeOutExpo(tablePresence);
          workshopTable.position.y = mix(-1.26, 0, tableRiseEase);
          workshopTable.rotation.y = mix(-.34, 0, smoothSmoother(tablePresence));
          const propSettle = smoothSmoother((tablePresence - .58) / .42);
          tablePropsGroup.position.y = (1 - propSettle) * .026;
          steamUniforms.uOpacity.value = ease((tablePresence - .66) / .34) * exitFadeOut;
        }

        const wallHazeOpacity = ease(atelier) * (1 - doorReveal) * .72;
        atelierWallHaze.visible = wallHazeOpacity > .004;
        if (atelierWallHaze.visible) {
          atelierHazeUniforms.uOpacity.value = wallHazeOpacity;
        }

        // Studio walls & hinged French walnut doors open onto forest trail
        studioRoom.visible = doorReveal > .01;
        if (studioRoom.visible) {
          wallMat.opacity = doorReveal;
          doorWoodMat.opacity = doorReveal;
          doorBrassMat.opacity = doorReveal;
          doorGlassMat.opacity = doorReveal * .18;
          leftDoorPivot.rotation.y = doorOpen * 1.48;
          rightDoorPivot.rotation.y = -doorOpen * 1.48;
        }
        forestDoorBackdrop.visible = editorialReady && doorReveal > .02;
        if (forestDoorBackdrop.visible) {
          forestDoorUniforms.uOpacity.value = ease((doorReveal - .08) / .60);
        }

        // Fountain pen choreography: resting flush horizontally on walnut -> lift & write ink on curved 3D page -> return & rest flush
        const write = clamp((pose.writePhase ?? 0) * handoff);
        const inkWrite = smoothSmoother((write - .08) / .68);
        bookShaderUniforms.uInkWrite.value = inkWrite;
        bookShaderUniforms.uStudy.value = study;
        bookShaderUniforms.uStudyFocus.value = studyFocus;

        if (workshopTable.visible) {
          const nibSample = calligraphy.penSample(inkWrite);
          tmpNibBook.copy(bookPageLocalPos('left', nibSample.tu, nibSample.tv));
          tmpNibBook.y += .0008 + nibSample.hop;
          // Transform point from notebookGroup local space to tablePropsGroup local space
          notebookGroup.updateMatrix();
          tmpNibTable.copy(tmpNibBook).applyMatrix4(notebookGroup.matrix);

          if (write <= .005) {
            fountainPen.position.copy(restPenPos);
            orientPen(fountainPen, restPenDir, worldUpVec);
          } else if (write < .08) {
            const pick = ease((write - .005) / .075);
            const arcLift = Math.sin(Math.PI * pick) * .085;
            fountainPen.position.lerpVectors(restPenPos, tmpNibTable, pick);
            fountainPen.position.y += arcLift;
            tmpDir.lerpVectors(restPenDir, writePenDir, pick).normalize();
            tmpRef.lerpVectors(worldUpVec, writeRefUp, pick).normalize();
            orientPen(fountainPen, tmpDir, tmpRef);
          } else if (inkWrite < 1) {
            fountainPen.position.copy(tmpNibTable);
            tmpDir.copy(writePenDir);
            tmpDir.x += nibSample.slope * .45;
            tmpDir.z -= nibSample.slope * .25;
            tmpDir.normalize();
            orientPen(fountainPen, tmpDir, writeRefUp);
          } else {
            const settle = smoothSmoother((write - .76) / .22);
            const arcLift = Math.sin(Math.PI * settle) * .078;
            fountainPen.position.lerpVectors(tmpNibTable, restPenPos, settle);
            fountainPen.position.y += arcLift;
            tmpDir.lerpVectors(writePenDir, restPenDir, settle).normalize();
            tmpRef.lerpVectors(writeRefUp, worldUpVec, settle).normalize();
            orientPen(fountainPen, tmpDir, tmpRef);
          }
        }

        floorUniforms.uTime.value = now * .001;
        floorUniforms.uRingRadius.value = 1.70 * spacing;
        floorUniforms.uRingOpacity.value = ringAlpha;
        floorUniforms.uSunStrength.value = chairShaderShared.uSunStrength.value;
        floorUniforms.uFade.value = mix(mix(1, .35, ease(atelier)), 1, pullBack) * exitFadeOut;
        floorUniforms.uRoomReveal.value = doorReveal;
        floorUniforms.uTableAo.value.set(mix(.78, 1, tablePresence), tablePresence * exitFadeOut);
        [lead, left, right].forEach((item, index) => {
          floorUniforms.uChairs.value[index].set(item.position.x, item.position.z, item.scale.x, item.visible ? 1 : 0);
        });

        beamUniforms.uTime.value = now * .001;
        beamUniforms.uOpacity.value = mix(.22, .14, group) * exitFadeOut * (mobile ? .7 : 1);
        sunBeam.visible = beamUniforms.uOpacity.value > .004;

        const moteOpacity = .38 * exitFadeOut * (1 - reading * .25);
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

        if (mobile && atelier > .01) {
          baseZoom += ease(atelier) * 1.15;
          heightAt += ease(atelier) * .56;
        }

        if (group > .01 && chairPart < .85) {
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
          const fitWeight = group * (1 - ease(chairPart / .72));
          baseZoom = Math.max(baseZoom, mix(baseZoom, targetZoom, fitWeight));
        }

        // Compose normal Act 01-07 camera vs Act 08 pull-back & doorway walk-out
        let camX = pointerX * mix(.028, .045, depthWeight) * (mobile ? 0 : 1);
        let camY = heightAt + introHeightOffset - pointerY * mix(.020, .032, depthWeight) * (mobile ? 0 : 1) + breath * .014 * depthWeight;
        let camZ = baseZoom + introZoomOffset;

        const lookFocusShift = studyFocus > .02 ? (studyFocus - 1) * .025 * study : 0;
        let lookX = (mobile ? mix(0, .055, ease(atelier)) : mix(-.08, .03, ease(atelier))) + lookFocusShift;
        let lookY = mix(mix(1.11, .96, group), TABLE_Y + .04, ease(atelier + chairPartBase * .5));
        let lookZ = mix(-.08, TABLE_Z + .02, ease(atelier + chairPartBase * .5));

        if (travel > .001) {
          const roomCamZ = mobile ? 3.55 : 2.95;
          const roomCamY = mobile ? 2.15 : 1.88;
          const pbX = mix(camX, mobile ? .34 : .46, pullBack);
          const pbY = mix(camY, roomCamY, pullBack);
          const pbZ = mix(camZ, roomCamZ, pullBack);

          camX = mix(pbX, 0, walkOut) + Math.sin(Math.PI * walkOut) * .22;
          camY = mix(pbY, 1.48, walkOut);
          camZ = mix(pbZ, -2.52, walkOut);

          const rLookX = mix(lookX, 0, pullBack);
          const rLookY = mix(lookY, 1.32, pullBack);
          const rLookZ = mix(lookZ, -1.55, pullBack);

          lookX = mix(rLookX, 0, walkOut);
          lookY = mix(rLookY, 1.46, walkOut);
          lookZ = mix(rLookZ, -4.80, walkOut);
        }

        camera.position.set(camX, camY, camZ);
        camera.lookAt(lookX, lookY, lookZ);
        camera.setViewOffset(width, height, -(targetX - width * .5), -(targetY - height * .5), width, height);

        renderer.clear();
        renderer.render(scene, camera);
      } else {
        renderer.clear();
      }

      if (editorialReady && travel > .82) {
        editorialUniforms.uTime.value = now * .001;
        editorialUniforms.uForestReveal.value = travel;
        editorialUniforms.uWalk.value = walk;
        editorialUniforms.uMobile.value = mobile ? 1 : 0;
        editorialUniforms.uPointer.value.set(pointerX, pointerY);

        pollenMat.opacity = .36 * ease((travel - .84) / .14);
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
