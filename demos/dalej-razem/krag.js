(() => {
  const root = document.documentElement;
  const header = document.querySelector('header');
  const journey = document.querySelector('.journey');
  const story = journey.querySelector('.story');
  const stage = journey.querySelector('.story-stage');
  const glow = stage.querySelector('.stage-glow');
  const trailView = stage.querySelector('.trail-view');
  const object = stage.querySelector('.story-object');
  const chapters = [...story.querySelectorAll('.story-chapter')];
  const closing = story.querySelector('.closing');
  const closingHeading = closing.querySelector('h2');
  const sections = [...journey.querySelectorAll('[data-scene]')];
  const calendar = sections[0];
  const calendarCard = calendar.querySelector('.calendar');
  const trip = journey.querySelector('#wyjazdy');
  const readingContent = journey.querySelector('#materialy .reading');
  const toggle = document.querySelector('.motion-switch');
  const preferences = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(pointer: fine)');
  const links = [...header.querySelectorAll('nav a')].map(link => [link, document.querySelector(link.hash)]);
  const revealTargets = [
    ...story.querySelectorAll('.story-chapter:not(.opening) .story-copy'),
    ...calendar.querySelectorAll('.content-grid > *'),
    ...journey.querySelectorAll('.editorial-scene .reading'),
    journey.querySelector('.journey-footer .footer'),
  ].filter(Boolean);
  let pendingReveals = [...revealTargets];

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
  let introStart = targetScroll > 40 ? -1 : 0;
  const introDuration = 1150;
  let layout = null;
  let revealObserver = null;

  const gather = { orbit: 0, height: 2.98, zoom: 5.9, spacing: 1, x: .735, y: .49, tone: [52, 78, 62] };
  const workshopView = { orbit: .35, height: 3.55, zoom: 6.45, spacing: 1.18, x: .73, y: .49, tone: [40, 28, 25], atelier: 1 };
  const readingView = { ...workshopView, tone: [36, 25, 22], study: 1 };
  const tripView = { ...readingView, tone: [30, 23, 20], travel: 1 };
  const footerTone = [24, 18, 16];
  const views = {
    calendar: { orbit: .30, height: 3.95, zoom: 6.1, spacing: 1.04, x: .735, y: .50, tone: [92, 67, 52] },
    meeting: { orbit: -.18, height: 2.85, zoom: 5.95, spacing: .92, x: .735, y: .52, tone: [94, 68, 54] },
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

  function measureLayout() {
    const scrollY = window.scrollY;
    const headerHeight = header.offsetHeight;
    const screenWidth = root.clientWidth;
    const screenHeight = root.clientHeight;
    const stageWidth = stage.clientWidth || screenWidth;
    const stageHeight = stage.clientHeight || Math.max(490, screenHeight - headerHeight);
    const scrollMax = Math.max(0, root.scrollHeight - screenHeight);
    const storyTop = story.getBoundingClientRect().top + scrollY;
    const closingOffset = closing.offsetTop;
    const tripRect = trip.getBoundingClientRect();
    const readingRect = readingContent.getBoundingClientRect();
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
    const linkTargets = links.map(([link, target]) => [
      link,
      target,
      target ? target.getBoundingClientRect().top + scrollY : 0,
    ]);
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
      linkTargets,
    };

    const navHeight = headerHeight + 'px';
    if (root.style.getPropertyValue('--nav-height') !== navHeight) {
      root.style.setProperty('--nav-height', navHeight);
    }
    revealVisibleTargets(scrollY);
  }

  function revealVisibleTargets(scrollY) {
    if (!active || pendingReveals.length === 0) return;
    const cutoff = scrollY + (layout ? layout.screenHeight : root.clientHeight) * .94;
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
    }, { rootMargin: '0px 0px -6% 0px', threshold: .05 });

    root.classList.add('has-reveal');
    for (const el of revealTargets) {
      if (!el.classList.contains('is-revealed')) revealObserver.observe(el);
    }
    revealVisibleTargets(window.scrollY);
  }

  function viewAt(scrollY, m) {
    const { screenHeight, headerHeight, scrollMax, sectionMetrics } = m;
    let pose = gather;
    const focus = headerHeight + (screenHeight - headerHeight) * .30;
    const transition = Math.min(280, screenHeight * .28);
    const remaining = scrollMax - scrollY;

    for (const { scene, docTop } of sectionMetrics) {
      if (scene === 'footer') continue;
      const top = docTop - scrollY;
      const progress = scene === 'trip'
        ? ease((screenHeight * .78 - top) / (screenHeight * .62))
        : ease((focus + transition - top) / (transition * 2));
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
    const { headerHeight, screenHeight, sectionMetrics, linkTargets } = m;
    const readingLine = headerHeight + screenHeight * .3;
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
    for (const [link] of links) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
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
      clearChapterMotion();
      frame = null;
      return;
    }

    if (introStart === 0) introStart = now;
    const introProgress = introStart < 0 ? 1 : clamp((now - introStart) / introDuration);
    const introEase = easeOutExpo(introProgress);

    let dt = 1 / 60;
    if (instant) {
      smoothScroll = targetScroll;
      pointerX = targetPointerX;
      pointerY = targetPointerY;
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
    }

    const scrollY = smoothScroll;
    const {
      headerHeight, screenWidth, screenHeight, stageWidth, stageHeight,
      scrollMax, storyTop, closingOffset,
    } = m;
    const mobile = screenWidth <= 760;

    root.style.setProperty('--scroll-progress', String(scrollMax > 0 ? clamp(scrollY / scrollMax) : 0));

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
    const room = 1 - ease(progress / .45);

    const introTone = colorAt(colorAt([53, 36, 32], [141, 87, 54], light), gather.tone, tint);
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
    const walk = ease(clamp((stageHeight * .22 - (m.tripTopDoc - scrollY) + headerHeight) / Math.max(1, m.tripHeight + stageHeight * .35)));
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
    stage.style.setProperty('--paper-scene', String(room * .35));
    stage.style.setProperty('--shade-right', String(group * (1 - handoff)));
    stage.style.setProperty('--turn', String(turn));
    stage.style.setProperty('--object-opacity', String(canvasOpacity));
    stage.style.setProperty('--reading-shade', String(handoff * (1 - ease(atelier * 1.1)) * (mobile ? mix(.69, .96, reading) : .88)));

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
    const liveScene = active && !document.hidden && Boolean(renderModel);

    if (settlingScroll || settlingIntro || settlingPointer || liveScene) {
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
    toggle.querySelector('span').textContent = enabled ? 'wł.' : 'wył.';
    if (active && !triedModel) {
      triedModel = true;
      initModel();
    }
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
    if (!THREE) return;
    const canvas = stage.querySelector('#chair-model');
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0, 0);
    renderer.autoClear = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.03;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, .1, 50);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#2a1c18');
    const winPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 6),
      new THREE.MeshBasicMaterial({ color: '#ffecd0', side: THREE.DoubleSide })
    );
    winPanel.position.set(5.5, 3.2, 2.5);
    winPanel.lookAt(0, 1, 0);
    const warmBounce = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 12),
      new THREE.MeshBasicMaterial({ color: '#7a4b32', side: THREE.DoubleSide })
    );
    warmBounce.position.set(-4, -1.5, -3);
    warmBounce.lookAt(0, 1, 0);
    envScene.add(winPanel, warmBounce);
    scene.environment = pmrem.fromScene(envScene, .04).texture;
    pmrem.dispose();

    const key = new THREE.DirectionalLight('#fff0d8', 2.45);
    key.position.set(3.2, 5.8, 4.2);
    const rim = new THREE.DirectionalLight('#ffe9cf', 2.05);
    rim.position.set(-5.2, 3.2, -3);
    scene.add(new THREE.HemisphereLight('#fff0dd', '#5a3223', 1.35), key, rim);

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
    const shadowMap = texture(128, 128, (ctx, size) => {
      const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, '#170c08df');
      gradient.addColorStop(.38, '#1d110a95');
      gradient.addColorStop(1, '#1d110a00');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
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

    const walnut = new THREE.MeshStandardMaterial({ color: '#62321d', roughness: .42, envMapIntensity: .78, map: grain });
    const edge = new THREE.MeshStandardMaterial({ color: '#795138', roughness: .48, envMapIntensity: .72, map: grain });
    const wicker = new THREE.MeshStandardMaterial({ color: '#d1b18b', roughness: .79, envMapIntensity: .55, map: canvasWeave, side: THREE.DoubleSide });
    const front = new THREE.Group();
    scene.add(front);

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
    const left = lead.clone();
    const right = lead.clone();
    front.add(lead, left, right);
    const shadows = [lead, left, right].map(() => {
      const material = new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false, opacity: .8 });
      const shadow = mesh(front, new THREE.PlaneGeometry(1.94, 1.65), material, 0, .009, 0);
      shadow.rotation.x = -Math.PI / 2;
      return shadow;
    });
    const circleSegments = 128;
    const circle = mesh(front, new THREE.RingGeometry(1.688, 1.703, circleSegments, 1, -Math.PI / 2, Math.PI * 2), new THREE.MeshBasicMaterial({
      color: '#ffd58f', transparent: true, opacity: 0, depthWrite: false,
    }), 0, .018, -.19);
    circle.rotation.x = -Math.PI / 2;

    const moteCount = 34;
    const motePositions = new Float32Array(moteCount * 3);
    const moteSeeds = Array.from({ length: moteCount }, (_, i) => {
      const angle = i * 2.39996;
      const radius = .45 + ((i * 37) % 100) / 100 * 2.1;
      const baseX = Math.cos(angle) * radius;
      const baseY = .35 + ((i * 53) % 100) / 100 * 2.15;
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
      size: .068,
      transparent: true,
      opacity: .34,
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
      uTrailTex: { value: null },
      uTrailDepth: { value: null },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uPortalCenter: { value: new THREE.Vector2(.72, .50) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uWorkshopAspect: { value: 16 / 9 },
      uTrailAspect: { value: 16 / 9 },
      uTime: { value: 0 },
      uAtelierReveal: { value: 0 },
      uStudy: { value: 0 },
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
        uniform sampler2D uTrailTex;
        uniform sampler2D uTrailDepth;
        uniform vec2 uResolution;
        uniform vec2 uPortalCenter;
        uniform vec2 uPointer;
        uniform float uWorkshopAspect;
        uniform float uTrailAspect;
        uniform float uTime;
        uniform float uAtelierReveal;
        uniform float uStudy;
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
          vec2 focus = mix(vec2(0.47, 0.48), vec2(0.66, 0.34), uMobile);
          vec2 baseUv = coverUv(vUv, screenAspect, uWorkshopAspect, focus);
          if (uMobile > 0.5) {
            baseUv.y = clamp((baseUv.y - 0.64) / 0.88 + 0.44, 0.002, 0.998);
          }

          float zoom = 1.0 + uStudy * 0.11;
          vec2 pivot = mix(vec2(0.56, 0.44), vec2(0.65, 0.42), uMobile);
          baseUv = (baseUv - pivot) / zoom + pivot;

          vec4 mapData = texture2D(uWorkshopDepth, clamp(baseUv, 0.001, 0.999));
          float depth = mapData.r;
          float sunMask = mapData.b;

          vec2 parallax = (uPointer * vec2(0.018, 0.012)) * (depth - 0.36);
          vec2 sampleUv = clamp(baseUv - parallax, 0.002, 0.998);
          vec3 col = texture2D(uWorkshopTex, sampleUv).rgb;

          float dappleWave = 0.5 + 0.5 * sin(uTime * 0.65 + sampleUv.x * 7.0 - sampleUv.y * 5.0);
          col += vec3(0.09, 0.06, 0.025) * sunMask * dappleWave * (0.45 + 0.55 * uStudy);

          float leftVignette = smoothstep(0.56, 0.14, vUv.x) * (1.0 - uMobile);
          float mobileBottom = smoothstep(0.62, 0.22, vUv.y) * uMobile;
          float mobileTop = smoothstep(0.80, 0.99, vUv.y) * 0.35 * uMobile;
          float scrim = max(leftVignette * 0.86, max(mobileBottom * 0.90, mobileTop));
          return mix(col, vec3(0.018, 0.011, 0.010), scrim);
        }

        vec3 sampleWoodland(float screenAspect, float scrimGuard) {
          vec2 focus = mix(vec2(0.52, 0.48), vec2(0.68, 0.48), uMobile);
          vec2 baseUv = coverUv(vUv, screenAspect, uTrailAspect, focus);

          float walkScale = 1.0 + uWalk * 0.14;
          vec2 walkPivot = mix(vec2(0.68, 0.46), vec2(0.64, 0.46), uMobile);
          baseUv = (baseUv - walkPivot) / walkScale + walkPivot;

          vec4 mapData = texture2D(uTrailDepth, clamp(baseUv, 0.001, 0.999));
          float depth = mapData.r;
          float foliage = mapData.g;

          vec2 parallax = (uPointer * vec2(0.022, 0.014)) * (depth - 0.34);
          vec2 walkExpand = (baseUv - walkPivot) * depth * uWalk * 0.075;
          float breeze = sin(uTime * 1.15 + baseUv.x * 8.5 + baseUv.y * 3.5) * 0.0046 * foliage;
          breeze += sin(uTime * 2.05 + baseUv.x * 14.5) * 0.0018 * foliage;
          vec2 sampleUv = clamp(baseUv - parallax - walkExpand + vec2(breeze, breeze * 0.24), 0.002, 0.998);

          vec3 col = texture2D(uTrailTex, sampleUv).rgb;

          vec2 sunPos = mix(vec2(0.56, 0.78), vec2(0.54, 0.80), uMobile);
          vec2 toSun = vUv - sunPos;
          float angle = atan(toSun.y, toSun.x);
          float distSun = length(toSun);
          float ray = pow(0.5 + 0.5 * sin(angle * 4.0 + uTime * 0.22), 2.0) * 0.60
            + pow(0.5 + 0.5 * sin(angle * 8.0 - uTime * 0.15), 2.6) * 0.40;
          float beamFalloff = smoothstep(1.15, 0.06, distSun) * (1.0 - depth * 0.42);
          vec3 godRays = vec3(1.0, 0.80, 0.50) * ray * beamFalloff * (0.068 + 0.022 * sin(uTime * 0.45));

          float leftVignette = smoothstep(0.50, 0.08, vUv.x) * (1.0 - uMobile);
          float mobileBottom = smoothstep(0.62, 0.18, vUv.y) * uMobile;
          float mobileTop = smoothstep(0.32, 0.96, vUv.y) * mix(0.24, 0.78, uWalk) * uMobile;
          float scrim = max(leftVignette * 0.68, max(mobileBottom * 0.90, mobileTop));

          col += godRays * (1.0 - scrim * 0.85) * scrimGuard;
          return mix(col, vec3(0.018, 0.011, 0.009), scrim);
        }

        void main() {
          float screenAspect = uResolution.x / max(1.0, uResolution.y);
          float n = fbm(vUv * 4.8 + vec2(uTime * 0.032, -uTime * 0.024));

          vec3 color = vec3(0.0);
          float alpha = 1.0;

          if (uForestReveal < 0.999) {
            color = sampleWorkshop(screenAspect);
          }
          if (uForestReveal > 0.001) {
            vec3 forest = sampleWoodland(screenAspect, 1.0);
            if (uForestReveal >= 0.999) {
              color = forest;
            } else {
              vec2 forestCenter = mix(vec2(0.68, 0.44), vec2(0.54, 0.48), uMobile);
              vec2 fd = (vUv - forestCenter) * vec2(screenAspect, 1.0);
              float fDist = length(fd);
              float fMax = length(vec2(max(forestCenter.x, 1.0 - forestCenter.x) * screenAspect, max(forestCenter.y, 1.0 - forestCenter.y))) + 0.24;
              float fRad = uForestReveal * fMax;
              float fEdge = fDist + (n - 0.5) * 0.18 * smoothstep(0.0, 0.18, uForestReveal) * (1.0 - smoothstep(0.82, 1.0, uForestReveal));
              float fMix = 1.0 - smoothstep(fRad - 0.14, fRad + 0.02, fEdge);
              float fRim = smoothstep(fRad - 0.16, fRad - 0.03, fEdge) * (1.0 - smoothstep(fRad - 0.03, fRad + 0.06, fEdge));
              color = mix(color, forest, fMix) + vec3(1.0, 0.78, 0.44) * fRim * 0.36 * (1.0 - uForestReveal);
            }
          }

          if (uAtelierReveal < 0.999) {
            vec2 ad = (vUv - uPortalCenter) * vec2(screenAspect, 1.0);
            float aDist = length(ad);
            float aMax = length(vec2(max(uPortalCenter.x, 1.0 - uPortalCenter.x) * screenAspect, max(uPortalCenter.y, 1.0 - uPortalCenter.y))) + 0.24;
            float aRad = uAtelierReveal * aMax;
            float aEdge = aDist + (n - 0.5) * 0.16 * smoothstep(0.0, 0.18, uAtelierReveal) * (1.0 - smoothstep(0.84, 1.0, uAtelierReveal));
            alpha = 1.0 - smoothstep(aRad - 0.14, aRad + 0.02, aEdge);
            float aRim = smoothstep(aRad - 0.16, aRad - 0.03, aEdge) * (1.0 - smoothstep(aRad - 0.03, aRad + 0.06, aEdge));
            color += vec3(1.0, 0.80, 0.46) * aRim * 0.34 * (1.0 - uAtelierReveal);
          }

          float grain = (hash(vUv * uResolution + fract(uTime * 17.0) * 100.0) - 0.5) * 0.014;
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
      const depthWeight = (1 - ease(atelier * 1.2)) * (mobile ? 0 : 1);
      const spacing = mix(1, pose.spacing, handoff);
      const introDecay = 1 - ease(progress * 4);
      const introLeadTurn = mix(-.26, 0, introEase) * introDecay;
      const introZoomOffset = mix(.58, 0, introEase) * introDecay;
      const introHeightOffset = mix(.26, 0, introEase) * introDecay;

      const render3D = !(editorialReady && atelier >= .999);
      if (render3D) {
        front.rotation.y = pose.orbit * handoff + pointerX * .042 * depthWeight + breath * .012 * depthWeight;
        lead.position.set(mix(.13, -.15, group), 0, mix(0, .91 * spacing, group));
        lead.rotation.y = mix(mix(-.56, 2.02, turn) + introLeadTurn, Math.atan2(-lead.position.x, -lead.position.z), inward);

        const sides = [left, right];
        const sideProgress = [ease(group / .94), ease((group - .05) / .95)];
        for (let i = 0; i < sides.length; i++) {
          const sign = i === 0 ? -1 : 1;
          const item = sides[i];
          const g = sideProgress[i];
          item.visible = g > .015;
          item.position.set(sign * mix(3.8, 1.14 * spacing, g), 0, mix(-2.2, -.71 * spacing, g));
          item.rotation.y = mix(sign * mix(.25, .92, g), Math.atan2(-item.position.x, -item.position.z), inward);
          item.scale.setScalar(mix(.58, .86, g));
        }

        [lead, left, right].forEach((item, index) => {
          const shadow = shadows[index];
          shadow.visible = item.visible;
          shadow.position.x = item.position.x;
          shadow.position.z = item.position.z;
          shadow.scale.setScalar(item.scale.x);
        });

        const ringDraw = Math.round(ease((group - .04) / .88) * circleSegments) * 6;
        circle.visible = ringDraw > 0;
        circle.geometry.setDrawRange(0, ringDraw);
        circle.scale.setScalar(spacing);
        circle.material.opacity = group * mix(.28, .54, handoff);

        const moteOpacity = .34 * introEase * (1 - atelier) * (1 - reading * .35);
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
          baseZoom = Math.max(baseZoom, mix(baseZoom, targetZoom, group));
        }

        camera.position.set(
          pointerX * .045 * depthWeight,
          heightAt + introHeightOffset - pointerY * .032 * depthWeight + breath * .014 * depthWeight,
          baseZoom + introZoomOffset
        );
        camera.lookAt(
          mobile ? 0 : -.08,
          mix(1.11, .96, group),
          -.08
        );
        camera.setViewOffset(width, height, -(targetX - width * .5), -(targetY - height * .5), width, height);

        renderer.clear();
        renderer.render(scene, camera);
      } else {
        renderer.clear();
      }

      if (editorialReady && atelier > .001) {
        editorialUniforms.uTime.value = now * .001;
        editorialUniforms.uAtelierReveal.value = atelier;
        editorialUniforms.uStudy.value = study;
        editorialUniforms.uForestReveal.value = travel;
        editorialUniforms.uWalk.value = walk;
        editorialUniforms.uMobile.value = mobile ? 1 : 0;
        editorialUniforms.uPointer.value.set(pointerX, pointerY);
        editorialUniforms.uPortalCenter.value.set(mobile ? .50 : .72, mobile ? .70 : .50);

        pollenMat.opacity = .36 * ease((atelier - .20) / .50);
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
    };

    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      renderModel = null;
      syncMotion();
    });
  }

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
      targetPointerX = clampRange((event.clientX / Math.max(1, layout.screenWidth) - .5) * 2, -1, 1);
      targetPointerY = clampRange((event.clientY / Math.max(1, layout.screenHeight) - .5) * 2, -1, 1);
      schedule(false);
    }, { passive: true });
    document.addEventListener('pointerleave', () => {
      targetPointerX = 0;
      targetPointerY = 0;
      if (active) schedule(false);
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && active) {
      lastTime = performance.now();
      schedule(false);
    }
  });

  const layoutObserver = new ResizeObserver(() => {
    measureLayout();
    schedule(true);
  });
  layoutObserver.observe(header);
  layoutObserver.observe(journey);
  document.addEventListener('toggle', event => {
    if (event.target instanceof HTMLDetailsElement) {
      measureLayout();
      schedule(false);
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
