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
      const baseNext = views[scene];
      const calActive = scene === 'calendar';
      const targetTone = calActive ? moodTone : baseNext.tone;
      const targetOrbit = calActive ? baseNext.orbit + moodOrbit : baseNext.orbit;
      pose = {
        orbit: mix(pose.orbit, targetOrbit, progress),
        height: mix(pose.height, baseNext.height, progress),
        zoom: mix(pose.zoom, baseNext.zoom, progress),
        spacing: mix(pose.spacing, baseNext.spacing, progress),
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

    const segs = [];
    let totalLen = 0;
    for (const stroke of strokes) {
      for (let i = 1; i < stroke.length; i++) {
        const [x0, y0] = stroke[i - 1];
        const [x1, y1] = stroke[i];
        const dx = x1 - x0;
        const dy = y1 - y0;
        const len = Math.max(.01, Math.hypot(dx, dy));
        const downWeight = Math.max(0, dy / len);
        const startLen = totalLen;
        totalLen += len;
        segs.push({ x0, y0, x1, y1, width: 2.7 + downWeight * 3.3, startLen, endLen: totalLen, angle: Math.atan2(dy, dx) });
      }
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
      nCtx.lineWidth = seg.width;
      nCtx.beginPath();
      nCtx.moveTo(seg.x0, seg.y0);
      nCtx.lineTo(seg.x1, seg.y1);
      nCtx.stroke();

      const tVal = seg.endLen / Math.max(1, totalLen);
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
      nCtx.fillStyle = '#2b1912';
      nCtx.font = 'italic 40px "Instrument Serif", Georgia, serif';
      nCtx.textAlign = 'left';
      nCtx.textBaseline = 'middle';
      cues.forEach(([l1, l2], idx) => {
        const y0 = bandTops[idx];
        nCtx.fillText(l1, 20, y0 + 44);
        nCtx.fillText(l2, 20, y0 + 96);
        nCtx.strokeStyle = 'rgba(54, 32, 22, 0.45)';
        nCtx.lineWidth = 2;
        nCtx.beginPath();
        nCtx.moveTo(16, y0 + 124);
        nCtx.quadraticCurveTo(200, y0 + 116, 380, y0 + 126);
        nCtx.stroke();
      });
      nCtx.restore();
      noteTex.needsUpdate = true;
    }
    paintMarginBands();
    document.fonts?.ready.then(paintMarginBands);

    // Precompute 160-entry LUT so pen nib glides accurately along every handwritten segment
    const lutCount = 160;
    const lut = Array.from({ length: lutCount }, (_, i) => {
      const dTarget = (i / (lutCount - 1)) * totalLen;
      const seg = segs.find(s => dTarget <= s.endLen) || segs[segs.length - 1];
      const localT = clamp((dTarget - seg.startLen) / Math.max(.001, seg.endLen - seg.startLen));
      const px = mix(seg.x0, seg.x1, localT);
      const py = mix(seg.y0, seg.y1, localT);
      return {
        tu: px / 1024,
        tv: 1 - py / 580,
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

    // Unifies chair wood & rattan with projected window tree-leaf dapple shadows matching the floor
    const chairShaderShared = {
      uTime: { value: 0 },
      uSunStrength: { value: 1 },
      uMoodTint: { value: new THREE.Vector3(1, 1, 1) },
    };
    function applyChairWindowLight(mat) {
      mat.onBeforeCompile = shader => {
        shader.uniforms.uChairTime = chairShaderShared.uTime;
        shader.uniforms.uChairSun = chairShaderShared.uSunStrength;
        shader.uniforms.uChairMood = chairShaderShared.uMoodTint;
        shader.vertexShader = 'varying vec3 vChairWorldPos;\n' + shader.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\n  vChairWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
        );
        shader.fragmentShader = 'uniform float uChairTime;\nuniform float uChairSun;\nuniform vec3 uChairMood;\nvarying vec3 vChairWorldPos;\n' + shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `#include <opaque_fragment>
          vec2 cw = vec2(vChairWorldPos.x * 0.88 - vChairWorldPos.z * 0.40, vChairWorldPos.y * 0.95 - vChairWorldPos.x * 0.25);
          float cLeaf = 0.5 + 0.5 * sin(cw.x * 3.4 + uChairTime * 0.35) * cos(cw.y * 3.1 - uChairTime * 0.24);
          float dappleMod = mix(0.84, 1.14, smoothstep(0.28, 0.78, cLeaf) * clamp(uChairSun, 0.5, 1.2));
          gl_FragColor.rgb *= dappleMod * uChairMood;`
        );
      };
      return mat;
    }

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

    // Architectural studio floor: grounded parquet plane with sunlit window gobo, dappled tree shadows, and chair contact AO
    const floorUniforms = {
      uTime: { value: 0 },
      uChairs: { value: [new THREE.Vector4(0, 0, 1, 1), new THREE.Vector4(-2, -1, 0, 0), new THREE.Vector4(2, -1, 0, 0)] },
      uRingRadius: { value: 1.70 },
      uRingOpacity: { value: 0 },
      uSunStrength: { value: 1 },
      uFade: { value: 1 },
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
        uniform float uRingRadius;
        uniform float uRingOpacity;
        uniform float uSunStrength;
        uniform float uFade;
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

          vec3 col = woodBase + vec3(0.34, 0.21, 0.11) * sunMask * 0.58 * uMoodTint;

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

    const calligraphy = buildCalligraphyAssets(renderer);

    const editorialScene = new THREE.Scene();
    const orthoCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const editorialUniforms = {
      uWorkshopTex: { value: null },
      uWorkshopDepth: { value: null },
      uNoteTex: { value: calligraphy.noteTex },
      uNoteProgTex: { value: calligraphy.progTex },
      uPenTex: { value: null },
      uTrailTex: { value: null },
      uTrailDepth: { value: null },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPenUv: { value: new THREE.Vector2(.80, .20) },
      uPenAngle: { value: 0 },
      uPenAlpha: { value: 0 },
      uPenLift: { value: 0 },
      uInkWrite: { value: 0 },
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
        uniform sampler2D uNoteProgTex;
        uniform sampler2D uPenTex;
        uniform sampler2D uTrailTex;
        uniform sampler2D uTrailDepth;
        uniform vec2 uResolution;
        uniform vec2 uPointer;
        uniform vec2 uPenUv;
        uniform float uPenAngle;
        uniform float uPenAlpha;
        uniform float uPenLift;
        uniform float uInkWrite;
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

        vec3 sampleWorkshopDefocus(vec2 uv, float defocus) {
          vec3 c = texture2D(uWorkshopTex, uv).rgb;
          if (defocus <= 0.001) return c;
          float r = defocus * 0.014;
          vec3 s1 = texture2D(uWorkshopTex, clamp(uv + vec2(r, 0.0), 0.006, 0.994)).rgb;
          vec3 s2 = texture2D(uWorkshopTex, clamp(uv + vec2(-r, 0.0), 0.006, 0.994)).rgb;
          vec3 s3 = texture2D(uWorkshopTex, clamp(uv + vec2(0.0, r * 1.4), 0.006, 0.994)).rgb;
          vec3 s4 = texture2D(uWorkshopTex, clamp(uv + vec2(0.0, -r * 1.4), 0.006, 0.994)).rgb;
          return mix(c, (c + s1 + s2 + s3 + s4) * 0.2, clamp(defocus * 0.95, 0.0, 1.0));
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

          // Optical rack-focus blur as camera arrives from 3D chairs onto the tabletop
          float focusDefocus = 1.0 - smoothstep(0.28, 0.86, uAtelierReveal);
          vec3 col = sampleWorkshopDefocus(sampleUv, focusDefocus);

          // Handwritten vector stroke calligraphy on left page ("Co chcę zabrać / ze sobą?")
          if (uInkWrite > 0.005) {
            vec2 pBL = vec2(0.494, 0.278);
            vec2 uVec = vec2(0.132, 0.068);
            vec2 vUp = vec2(-0.058, 0.160);
            float det = 0.025064;
            vec2 d = sampleUv - pBL;
            float tu = (d.x * vUp.y - d.y * vUp.x) / det;
            float tv = (-d.x * uVec.y + d.y * uVec.x) / det;
            if (tu >= 0.0 && tu <= 1.0 && tv >= 0.0 && tv <= 1.0) {
              float spineBend = 0.055 * pow(max(0.0, tu - 0.55), 1.8);
              float tvB = clamp(tv + spineBend, 0.0, 1.0);
              float texV = mix(0.4336, 1.0, tvB);
              vec4 ink = texture2D(uNoteTex, vec2(tu, texV));
              float traceT = texture2D(uNoteProgTex, vec2(tu, tvB)).r;
              float strokeReveal = smoothstep(traceT - 0.022, traceT + 0.008, uInkWrite) * step(0.01, traceT);
              float inkAlpha = ink.a * strokeReveal * (1.0 - smoothstep(0.42, 0.88, uForestReveal));
              col = mix(col, col * vec3(0.20, 0.13, 0.09), inkAlpha * 0.96);
            }
          }

          // Right-page handwritten margin annotation synced to active accordion in Do poczytania
          if (uStudy > 0.25 && uStudyFocus > 0.02) {
            vec2 rBL = vec2(0.648, 0.356);
            vec2 rU = vec2(0.160, 0.051);
            vec2 rV = vec2(-0.036, 0.098);
            float rDet = 0.017516;
            vec2 rd = sampleUv - rBL;
            float rtu = (rd.x * rV.y - rd.y * rV.x) / rDet;
            float rtv = (-rd.x * rU.y + rd.y * rU.x) / rDet;
            if (rtu >= 0.0 && rtu <= 1.0 && rtv >= 0.0 && rtv <= 1.0) {
              float slot = clamp(floor(uStudyFocus - 0.5), 0.0, 2.0);
              float bandTop = mix(0.4336, 0.1445, slot * 0.5);
              float bandBot = bandTop - 0.1445;
              float mV = mix(bandBot, bandTop, rtv);
              vec4 mInk = texture2D(uNoteTex, vec2(rtu * 0.42, mV));
              float mStrength = (1.0 - abs(uStudyFocus - 1.0 - slot)) * smoothstep(0.25, 0.65, uStudy) * (1.0 - smoothstep(0.35, 0.78, uForestReveal));
              col = mix(col, col * vec3(0.24, 0.16, 0.12), mInk.a * clamp(mStrength, 0.0, 1.0) * 0.90);
            }
          }

          float leafShift = fbm(sampleUv * 4.5 + vec2(uTime * 0.08, -uTime * 0.05));
          float dappleWave = 0.5 + 0.5 * sin(uTime * 0.65 + sampleUv.x * 7.0 - sampleUv.y * 5.0 + leafShift * 2.2);
          col += vec3(0.095, 0.064, 0.028) * sunMask * dappleWave * (0.42 + 0.58 * uStudy);

          // Cast shadow + photorealistic brass-nib fountain pen integrated in table photo space
          if (uPenAlpha > 0.01) {
            float penScale = mix(0.29, 0.26, uStudy);
            float ca = cos(uPenAngle);
            float sa = sin(uPenAngle);

            vec2 shOffset = vec2(-0.014, -0.012) * mix(0.55, 1.45, uPenLift);
            vec2 sRel = (sampleUv - (uPenUv + shOffset)) * vec2(uWorkshopAspect, 1.0);
            vec2 sRot = vec2(ca * sRel.x - sa * sRel.y, sa * sRel.x + ca * sRel.y);
            vec2 sUv = sRot / penScale + vec2(0.1992, 0.1016);
            if (sUv.x >= 0.0 && sUv.x <= 1.0 && sUv.y >= 0.0 && sUv.y <= 1.0) {
              float sAlpha = texture2D(uPenTex, sUv).a;
              col *= 1.0 - sAlpha * uPenAlpha * mix(0.46, 0.28, uPenLift);
            }

            vec2 pRel = (sampleUv - uPenUv) * vec2(uWorkshopAspect, 1.0);
            vec2 pRot = vec2(ca * pRel.x - sa * pRel.y, sa * pRel.x + ca * pRel.y);
            vec2 pUv = pRot / penScale + vec2(0.1992, 0.1016);
            if (pUv.x >= 0.0 && pUv.x <= 1.0 && pUv.y >= 0.0 && pUv.y <= 1.0) {
              vec4 pen = texture2D(uPenTex, pUv);
              vec3 litPen = pen.rgb * (0.86 + 0.18 * sunMask * dappleWave);
              col = mix(col, litPen, pen.a * uPenAlpha);
            }
          }

          if (uStudyFocus > 0.02) {
            float pageOffset = (uStudyFocus - 1.0) * 0.08;
            vec2 bookSpot = mix(vec2(0.64 + pageOffset * 0.4, 0.39), vec2(0.58, 0.66), uMobile);
            float bookAura = exp(-dot(vUv - bookSpot, vUv - bookSpot) * 14.0) * uStudy;
            col += vec3(0.10, 0.068, 0.028) * bookAura;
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

    async function decodePhotos(workshopSrc, trailSrc, penSrc) {
      try {
        const [wImg, tImg, pImg] = await Promise.all([
          loadSingleImage(workshopSrc),
          loadSingleImage(trailSrc),
          loadSingleImage(penSrc),
        ]);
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

        const pTex = new THREE.Texture(pImg);
        pTex.colorSpace = THREE.SRGBColorSpace;
        pTex.minFilter = THREE.LinearFilter;
        pTex.magFilter = THREE.LinearFilter;
        pTex.needsUpdate = true;

        editorialUniforms.uWorkshopTex.value = wTex;
        editorialUniforms.uWorkshopDepth.value = wDepth;
        editorialUniforms.uWorkshopAspect.value = (wImg.naturalWidth || wImg.width || 16) / Math.max(1, wImg.naturalHeight || wImg.height || 9);

        editorialUniforms.uTrailTex.value = tTex;
        editorialUniforms.uTrailDepth.value = tDepth;
        editorialUniforms.uTrailAspect.value = (tImg.naturalWidth || tImg.width || 16) / Math.max(1, tImg.naturalHeight || tImg.height || 9);

        editorialUniforms.uPenTex.value = pTex;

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
          if (data?.workshop && data?.trail) {
            decodePhotos(data.workshop, data.trail, data.pen || 'assets/pioro.webp');
          }
        };
        document.head.append(script);
        return;
      }
      const data = window.DALEJ_SCENE_DATA;
      decodePhotos(data?.workshop || 'assets/warsztat.webp', data?.trail || 'assets/wyjazd.webp', data?.pen || 'assets/pioro.webp');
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

      const chairWalkAway = ease(atelier / .52);
      const chairsFade = 1 - ease(atelier / .46);

      const moodW = pose.moodWeight ?? 0;
      const moodMulR = calendarMood === 'trip' ? .88 : (calendarMood === 'workshop' ? 1.09 : 1.0);
      const moodMulG = calendarMood === 'trip' ? 1.04 : (calendarMood === 'workshop' ? .98 : 1.0);
      const moodMulB = calendarMood === 'trip' ? .94 : (calendarMood === 'workshop' ? .86 : 1.0);
      floorUniforms.uMoodTint.value.set(mix(1, moodMulR, moodW), mix(1, moodMulG, moodW), mix(1, moodMulB, moodW));
      chairShaderShared.uMoodTint.value.copy(floorUniforms.uMoodTint.value);
      chairShaderShared.uTime.value = now * .001;
      chairShaderShared.uSunStrength.value = mix(.82, 1.12, ease(progress + handoff * .4));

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
        floorUniforms.uSunStrength.value = chairShaderShared.uSunStrength.value;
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
        const inkWrite = smoothSmoother((study - .06) / .68);
        const startUv = [.74, .32];
        const endUv = [.78, .21];
        const nibSample = calligraphy.penSample(inkWrite);
        const pageUvX = .494 + nibSample.tu * .132 + nibSample.tv * -.058;
        const pageUvY = .278 + nibSample.tu * .068 + nibSample.tv * .160;

        let penU = endUv[0];
        let penV = endUv[1];
        let penLift = 0;
        let penAngle = -.26;

        if (study < .06) {
          const enterArch = ease(study / .06);
          penU = mix(startUv[0], pageUvX, enterArch);
          penV = mix(startUv[1], pageUvY + .035 * Math.sin(Math.PI * enterArch), enterArch);
          penLift = 1 - .75 * enterArch;
          penAngle = mix(-.34, .06, enterArch);
        } else if (inkWrite < 1) {
          penU = pageUvX;
          penV = pageUvY;
          penLift = .25;
          penAngle = .06 + nibSample.slope;
        } else {
          const settle = smoothSmoother((study - .74) / .24);
          penU = mix(pageUvX, endUv[0], settle);
          penV = mix(pageUvY, endUv[1], settle) + Math.sin(Math.PI * settle) * .038;
          penLift = mix(.25, 0, settle) + Math.sin(Math.PI * settle) * .7;
          penAngle = mix(.06, -.28, settle);
        }

        const penVis = smoothSmoother((atelier - .42) / .40) * (1 - ease((travel - .12) / .42));

        editorialUniforms.uTime.value = now * .001;
        editorialUniforms.uAtelierReveal.value = atelier;
        editorialUniforms.uStudy.value = study;
        editorialUniforms.uStudyFocus.value = studyFocus;
        editorialUniforms.uForestReveal.value = travel;
        editorialUniforms.uWalk.value = walk;
        editorialUniforms.uMobile.value = mobile ? 1 : 0;
        editorialUniforms.uPointer.value.set(pointerX, pointerY);
        editorialUniforms.uInkWrite.value = inkWrite;
        editorialUniforms.uPenUv.value.set(penU, penV);
        editorialUniforms.uPenAngle.value = penAngle;
        editorialUniforms.uPenAlpha.value = penVis;
        editorialUniforms.uPenLift.value = clamp(penLift);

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
