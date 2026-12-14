(() => {
  const root = document.documentElement;
  const header = document.querySelector('header');
  const journey = document.querySelector('.journey');
  const story = journey.querySelector('.story');
  const stage = journey.querySelector('.story-stage');
  const object = stage.querySelector('.story-object');
  const closing = story.querySelector('.closing');
  const sections = [...journey.querySelectorAll('[data-scene]')];
  const calendar = sections[0];
  const trip = journey.querySelector('#wyjazdy');
  const readingContent = journey.querySelector('#materialy .reading');
  const toggle = document.querySelector('.motion-switch');
  const preferences = matchMedia('(prefers-reduced-motion: reduce)');
  const links = [...header.querySelectorAll('nav a')].map(link => [link, document.querySelector(link.hash)]);
  let renderModel;
  let triedModel = false;
  let active = false;
  let enabled = true;
  let frame = null;

  const gather = { orbit: 0, height: 2.98, zoom: 6.0, spacing: 1, table: 0, x: .76, y: .49, tone: [52, 78, 62] };
  const readingView = { orbit: .88, height: 2.45, zoom: 1.94, spacing: 1.18, table: 1, x: .758, y: .49, tone: [96, 63, 48], book: 1 };
  const tripView = { ...readingView, tone: [76, 57, 42], travel: 1 };
  const views = {
    calendar: { orbit: .26, height: 5.85, zoom: 6.2, spacing: 1, table: 0, x: .765, y: .49, tone: [105, 75, 58] },
    meeting: { orbit: -.43, height: 3.25, zoom: 5.8, spacing: .92, table: 0, x: .762, y: .53, tone: [109, 81, 69] },
    workshop: { orbit: .68, height: 4.62, zoom: 6.12, spacing: 1.18, table: 1, x: .75, y: .48, tone: [91, 52, 40] },
    reading: readingView,
    trip: tripView,
    footer: { ...tripView, tone: [58, 45, 37] },
  };

  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (a, b, t) => a + (b - a) * t;
  const colorAt = (from, to, t) => from.map((value, i) => mix(value, to[i], t));
  const rgb = color => 'rgb(' + color.map(Math.round).join(' ') + ')';
  function ease(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  }

  function viewAt(screenHeight, headerHeight, remaining) {
    let pose = gather;
    const focus = headerHeight + (screenHeight - headerHeight) * .29;
    const transition = Math.min(140, screenHeight * .15);
    for (const section of sections) {
      const top = section.getBoundingClientRect().top;
      const sceneName = section.dataset.scene;
      const progress = sceneName === 'footer'
        ? ease(1 - remaining / (screenHeight * .58))
        : sceneName === 'trip'
          ? ease((screenHeight * .72 - top) / (screenHeight * .61))
          : ease((focus + transition - top) / (transition * 2));
      if (progress === 0) break;
      const next = views[sceneName];
      pose = {
        orbit: mix(pose.orbit, next.orbit, progress),
        height: mix(pose.height, next.height, progress),
        zoom: mix(pose.zoom, next.zoom, progress),
        spacing: mix(pose.spacing, next.spacing, progress),
        table: mix(pose.table, next.table, progress),
        x: mix(pose.x, next.x, progress),
        y: mix(pose.y, next.y, progress),
        tone: colorAt(pose.tone, next.tone, progress),
        book: mix(pose.book ?? 0, next.book ?? 0, progress),
        travel: mix(pose.travel ?? 0, next.travel ?? 0, progress),
      };
      if (progress < 1) break;
    }
    return pose;
  }

  function draw() {
    frame = null;
    const headerHeight = header.offsetHeight;
    const navHeight = headerHeight + 'px';
    if (root.style.getPropertyValue('--nav-height') !== navHeight) root.style.setProperty('--nav-height', navHeight);
    const screenWidth = root.clientWidth;
    const screenHeight = root.clientHeight;
    const mobile = screenWidth <= 760;
    const storyBounds = story.getBoundingClientRect();
    const past = headerHeight - storyBounds.top;
    const last = closing.offsetTop;
    const progress = clamp(past / Math.max(1, last));
    const turn = ease(progress / .63);
    const group = ease((progress - .45) / .55);
    const inward = ease((past - last + screenHeight * .10) / (screenHeight * .37));
    const light = ease(progress / .46);
    const tint = ease((progress - .45) / .40);
    const room = 1 - ease(progress / .45);
    const readingLine = headerHeight + screenHeight * .3;
    const chapter = sections.findLast(section => section.getBoundingClientRect().top <= readingLine);
    const current = chapter
      ? links.find(([, target]) => target === chapter || (chapter.id === 'zasady' && target.id === 'pierwsze-spotkanie'))?.[0]
      : links.filter(([, target]) => target.getBoundingClientRect().top <= readingLine).at(-1)?.[0];
    for (const [link] of links) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    if (!active) return;

    const introTone = colorAt(colorAt([53, 36, 32], [141, 87, 54], light), gather.tone, tint);
    const startX = mobile ? 0 : -screenWidth * .28 * group;
    const calendarTop = calendar.getBoundingClientRect().top - headerHeight;
    const height = stage.clientHeight;
    const handoff = renderModel ? ease((height * .86 - calendarTop) / (height * .80)) : 0;
    const remaining = root.scrollHeight - screenHeight - window.scrollY;
    const pose = viewAt(screenHeight, headerHeight, remaining);
    const nearHeading = mobile ? Math.min(...sections.map(section =>
      Math.abs(section.getBoundingClientRect().top - headerHeight))) : 0;
    const reading = ease((nearHeading / height - .08) / .56) * (1 - ease(1 - remaining / (height * .44)));
    const centreX = screenWidth * (mobile ? .53 : pose.x);
    const centreY = height * (mobile ? .27 - reading * .09 : pose.y);
    const sceneX = mix(startX, centreX - object.offsetLeft - object.clientWidth / 2, handoff);
    const sceneY = mix(0, centreY - object.offsetTop - object.clientHeight / 2, handoff);
    const scale = mobile ? mix(.96, .79, reading) : Math.min(1.17, screenWidth / (height * 1.08));
    const travel = (pose.travel ?? 0) * handoff;
    const reveal = ease((travel - .35) / .60);
    const opacity = renderModel ? (1 - reading * handoff * .43) * (1 - ease((travel - .55) / .33)) : ease(calendarTop / (height * .6));
    const arc = Math.sin(Math.PI * handoff);
    const objectY = sceneY - arc * height * .11;
    const objectScale = mix(1, scale, handoff);

    stage.style.setProperty('--story-color', rgb(colorAt(introTone, pose.tone, handoff)));
    stage.style.setProperty('--paper-scene', String(room * .35));
    stage.style.setProperty('--shade-right', String(group * (1 - handoff)));
    stage.style.setProperty('--light-x', mix(70 - group * 28, mobile ? 54 : pose.x * 100, handoff) + '%');
    stage.style.setProperty('--turn', String(turn));
    stage.style.setProperty('--object-x', sceneX + 'px');
    stage.style.setProperty('--object-y', objectY + 'px');
    stage.style.setProperty('--object-scale', String(objectScale));
    stage.style.setProperty('--object-opacity', String(opacity));
    stage.style.setProperty('--object-feather', mix(.1, 21, ease((travel - .28) / .48)) + '%');
    stage.style.setProperty('--reading-shade', String(handoff * (mobile ? mix(mix(.69, 1, reading), .3, reveal) : .90)));
    if (mobile) {
      const readingBounds = readingContent.getBoundingClientRect();
      const overlap = ease((height * .38 - readingBounds.top + headerHeight) / (height * .23))
        * ease((readingBounds.bottom - headerHeight) / (height * .23));
      stage.style.setProperty('--top-shade', String(overlap * .8));
    }
    const mapPoint = opacity > 0 ? renderModel?.(turn, group, inward, handoff, pose, mobile, travel) : null;
    stage.style.setProperty('--trail-opacity', String(ease(reveal * 1.65)));
    if (reveal > 0) {
      if (mapPoint) {
        const x = object.offsetLeft + sceneX + object.clientWidth * (.5 + mapPoint.x * objectScale / 2);
        const y = object.offsetTop + objectY + object.clientHeight * (.5 - mapPoint.y * objectScale / 2);
        stage.style.setProperty('--trail-x', x + 'px');
        stage.style.setProperty('--trail-y', y + 'px');
      }
      const walk = clamp((height * .17 - trip.getBoundingClientRect().top + headerHeight) / trip.offsetHeight);
      stage.style.setProperty('--trail-solid', mix(1, 150, reveal) + '%');
      stage.style.setProperty('--trail-edge', mix(10, 178, reveal) + '%');
      stage.style.setProperty('--trail-zoom', String(mix(1.04, 1.24, ease(walk))));
      stage.style.setProperty('--trail-shift', -height * .035 * ease(walk) + 'px');
    }
  }

  function schedule() {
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
    if (!active) stage.removeAttribute('style');
    schedule();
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.setClearColor(0, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.03;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, .1, 50);
    const key = new THREE.DirectionalLight('#fff1db', 2.6);
    key.position.set(3.2, 6, 4.3);
    const rim = new THREE.DirectionalLight('#fff1e0', 2.1);
    rim.position.set(-5.4, 3.2, -3);
    scene.add(new THREE.HemisphereLight('#fff0dd', '#5a3223', 1.4), key, rim);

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
    const grain = texture(128, 512, (ctx, width, height) => {
      ctx.fillStyle = '#d0ab90';
      ctx.fillRect(0, 0, width, height);
      ctx.lineWidth = 1;
      for (let index = 0; index < 140; index++) {
        const x = (index * 47) % width;
        const waviness = 1.1 + (index % 7) * .35;
        ctx.strokeStyle = index % 4 === 0 ? '#f5dac27a' : '#52322240';
        ctx.beginPath();
        for (let y = 0; y <= height; y += 8) {
          ctx.lineTo(x + Math.sin(y / 42 + index) * waviness, y);
        }
        ctx.stroke();
      }
    });
    const walnut = new THREE.MeshStandardMaterial({ color: '#62321d', roughness: .43, map: grain });
    const edge = new THREE.MeshStandardMaterial({ color: '#795138', roughness: .51, map: grain });
    const wicker = new THREE.MeshStandardMaterial({ color: '#d1b18b', roughness: .79, map: canvasWeave, side: THREE.DoubleSide });
    const front = new THREE.Group();
    scene.add(front);

    function tube(group, points, radius, material, closed = false) {
      const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)), closed);
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, closed ? 64 : 32, radius, 10, closed), material);
      group.add(mesh);
      return mesh;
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
      const object = new THREE.Group();
      const seat = mesh(object, new THREE.CylinderGeometry(.56, .55, .096, 56), walnut, 0, 1, .035);
      seat.scale.z = .92;
      const cushion = mesh(object, new THREE.CircleGeometry(.49, 56), wicker, 0, 1.053, .035);
      cushion.rotation.x = -Math.PI / 2;
      cushion.scale.y = .91;
      oval(object, 40, t => [.549 * Math.cos(t), 1.044, .035 + .506 * Math.sin(t)], .024, edge);
      oval(object, 40, t => [.423 * Math.cos(t), .416, .446 * Math.sin(t)], .033, walnut);
      for (const sign of [-1, 1]) {
        tube(object, [[sign * .426, .027, .435], [sign * .405, .45, .405], [sign * .36, 1.004, .36]], .048, walnut);
        tube(object, [[sign * .465, .027, -.458], [sign * .388, .59, -.353], [sign * .37, 1.02, -.34], [sign * .386, 1.43, -.455], [sign * .434, 1.68, -.518]], .052, walnut);
        tube(object, [[sign * .484, 1.02, .014], [sign * .423, 1.16, -.22], [sign * .403, 1.37, -.40]], .028, edge);
      }
      const backCenter = 1.676;
      const backDepth = -.51;
      const bend = .155;
      oval(object, 40, t => {
        const y = .483 * Math.sin(t);
        return [.444 * Math.cos(t), backCenter + y, backDepth - bend * y];
      }, .051, walnut);
      oval(object, 40, t => {
        const y = .447 * Math.sin(t);
        return [.407 * Math.cos(t), backCenter + y, backDepth - bend * y + .014];
      }, .013, edge);
      const back = mesh(object, new THREE.CircleGeometry(1, 56), wicker, 0, backCenter, backDepth);
      back.scale.set(.405, .446, 1);
      back.rotation.x = -Math.atan(bend);
      return object;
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
    const circle = mesh(front, new THREE.RingGeometry(1.69, 1.701, 96), new THREE.MeshBasicMaterial({
      color: '#ffd58f', transparent: true, opacity: 0, depthWrite: false,
    }), 0, .018, -.19);
    circle.rotation.x = -Math.PI / 2;

    const table = new THREE.Group();
    front.add(table);
    mesh(table, new THREE.CylinderGeometry(.42, .42, .062, 48), edge, 0, .69, 0);
    mesh(table, new THREE.CylinderGeometry(.046, .075, .64, 18), walnut, 0, .36, 0);
    mesh(table, new THREE.CylinderGeometry(.22, .24, .04, 32), walnut, 0, .04, 0);
    const book = new THREE.Group();
    table.add(book);
    const paper = new THREE.MeshStandardMaterial({ color: '#e5cbaa', roughness: .88 });
    const binding = new THREE.MeshStandardMaterial({ color: '#7c4935', roughness: .82 });
    const hinge = new THREE.Group();
    const turningPage = new THREE.Group();
    book.add(hinge, turningPage);

    function sheet(parent, material, x, y, side = 1, width = .258, length = .326, z = 0) {
      const leaf = mesh(parent, new THREE.PlaneGeometry(width, length), material, x, y, z);
      leaf.rotation.x = side * -Math.PI / 2;
      return leaf;
    }

    function notesTexture(reverse) {
      return texture(384, 480, (ctx, width, height) => {
        ctx.fillStyle = '#efdbb8';
        ctx.fillRect(0, 0, width, height);
        const fold = ctx.createLinearGradient(0, 0, width, 0);
        fold.addColorStop(reverse ? 1 : 0, '#8059355a');
        fold.addColorStop(reverse ? .78 : .22, '#80593500');
        ctx.fillStyle = fold;
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#8f533a';
        ctx.fillRect(43, 62, reverse ? 122 : 87, 5);
        ctx.fillStyle = '#8b7662';
        for (let i = 0; i < 13; i++) {
          const lineWidth = i % 4 === 3 ? 136 : 270 - (i * 13) % 35;
          ctx.fillRect(43, 101 + i * 22 + Math.floor(i / 4) * 8, lineWidth, 2.3);
        }
      });
    }
    const leftNotes = new THREE.MeshStandardMaterial({ map: notesTexture(true), roughness: .9 });
    const rightNotes = new THREE.MeshStandardMaterial({ map: notesTexture(false), roughness: .9 });

    mesh(book, new THREE.BoxGeometry(.278, .014, .356), binding, .139, .009, 0);
    mesh(book, new THREE.BoxGeometry(.26, .012, .336), paper, .132, .021, 0);
    mesh(hinge, new THREE.BoxGeometry(.278, .014, .356), binding, .139, .002, 0);
    mesh(hinge, new THREE.BoxGeometry(.26, .010, .336), paper, .132, -.009, 0);
    sheet(hinge, leftNotes, .132, -.016, -1);
    const coverLabel = new THREE.MeshStandardMaterial({ color: '#d9bc8b', roughness: .92 });
    sheet(hinge, coverLabel, .139, .01, 1, .083, .05, -.062);

    turningPage.position.y = .030;
    sheet(turningPage, rightNotes, .131, .002);
    sheet(turningPage, leftNotes, .131, -.0005, -1);
    const mapMaterial = new THREE.MeshStandardMaterial({ color: '#e8d2ac', roughness: .89 });
    sheet(book, mapMaterial, .132, .028);
    const mapFocus = new THREE.Vector3(.13, .030, -.013);
    const mapPoint = new THREE.Vector3();
    const face = new Image();
    let mapRequested = false;

    function loadMap() {
      mapRequested = true;
      face.addEventListener('load', () => {
        mapMaterial.map = texture(448, 560, (ctx, width, height) => {
          ctx.fillStyle = '#ecd6ae';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(face, 42, 48, 364, 364);
          ctx.strokeStyle = '#f5daa6';
          ctx.lineWidth = 3.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(310, 409);
          ctx.bezierCurveTo(294, 365, 229, 344, 257, 314);
          ctx.bezierCurveTo(272, 293, 209, 278, 214, 249);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(214, 249, 5, 0, Math.PI * 2);
          ctx.fillStyle = '#f5daa6';
          ctx.fill();
          ctx.fillStyle = '#8f533a';
          ctx.fillRect(42, 449, 135, 4);
          ctx.fillStyle = '#8b7662';
          ctx.fillRect(42, 473, 252, 3);
          ctx.fillRect(42, 487, 190, 3);
        });
        mapMaterial.color.set('#ffffff');
        mapMaterial.needsUpdate = true;
        schedule();
      }, { once: true });
      face.src = 'assets/wyjazd.webp';
    }

    mesh(table, new THREE.BoxGeometry(.013, .013, .204), walnut, -.229, .732, .021).rotation.y = -.34;

    let previousWidth = 0;
    let previousHeight = 0;
    renderModel = (turn, group, inward, handoff, pose, mobile, travel) => {
      const width = Math.max(1, object.clientWidth);
      const height = Math.max(1, object.clientHeight);
      if (width !== previousWidth || height !== previousHeight) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        previousWidth = width;
        previousHeight = height;
      }
      const desk = (pose.book ?? 0) * handoff;
      const opening = ease(desk / .86);
      const spacing = mix(1, pose.spacing, handoff);
      front.rotation.y = pose.orbit * handoff;
      lead.position.set(mix(.13, -.15, group) + desk * 1.30, 0, mix(0, .91 * spacing, group));
      lead.rotation.y = mix(mix(-.56, 2.02, turn), Math.atan2(-lead.position.x, -lead.position.z), inward);
      const sides = [left, right];
      for (let i = 0; i < sides.length; i++) {
        const sign = i === 0 ? -1 : 1;
        const item = sides[i];
        item.visible = group > .015;
        item.position.set(sign * (mix(3.8, 1.14 * spacing, group) + desk * .49), 0, mix(-2.2, -.71 * spacing, group));
        item.rotation.y = mix(sign * mix(.25, .92, group), Math.atan2(-item.position.x, -item.position.z), inward);
        item.scale.setScalar(mix(.58, .86, group));
      }
      [lead, left, right].forEach((item, index) => {
        const shadow = shadows[index];
        shadow.visible = item.visible;
        shadow.position.x = item.position.x;
        shadow.position.z = item.position.z;
        shadow.scale.setScalar(item.scale.x);
      });
      circle.scale.setScalar(spacing);
      circle.material.opacity = group * mix(.28, .54, handoff);
      const tableReveal = pose.table * handoff;
      table.visible = tableReveal > .025;
      table.scale.setScalar(Math.max(.001, tableReveal));

      book.position.set(mix(-.11, 0, opening), .723, .012);
      book.rotation.y = mix(.29, -.54, opening);
      hinge.position.y = mix(.046, .016, opening);
      hinge.rotation.z = Math.PI * opening;
      const pageTurn = ease((travel - .04) / .36);
      turningPage.rotation.z = Math.PI * pageTurn;
      turningPage.position.y = mix(.030, .057, pageTurn);
      if (travel > 0 && !mapRequested) loadMap();

      const approach = ease((travel - .16) / .62);
      const zoom = mix(mix(mobile ? 5.35 : 5.2, mobile ? 6.35 : 6.0, group), pose.zoom, handoff);
      const heightAt = mix(mix(1.48, gather.height, group), pose.height, handoff);
      book.localToWorld(mapPoint.copy(mapFocus));
      camera.position.set(mix(0, mapPoint.x, approach), mix(heightAt, 1.20, approach), mix(zoom, mapPoint.z + .45, approach));
      camera.lookAt(
        mix(mobile ? 0 : -.12 * (1 - desk), mapPoint.x, approach),
        mix(mix(mix(1.11, .96, group), .73, desk), mapPoint.y, approach),
        mix(mix(-.1, 0, desk), mapPoint.z, approach)
      );
      renderer.render(scene, camera);
      return travel > 0 ? mapPoint.project(camera) : null;
    };

    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      renderModel = null;
      syncMotion();
    });
  }

  root.classList.add('js');
  toggle.addEventListener('click', () => {
    const readingLine = header.offsetHeight + root.clientHeight * .3;
    const current = sections.findLast(section => section.getBoundingClientRect().top <= readingLine);
    const top = current?.getBoundingClientRect().top;
    enabled = !enabled;
    syncMotion();
    if (current) window.scrollBy(0, current.getBoundingClientRect().top - top);
  });
  preferences.addEventListener('change', syncMotion);
  window.addEventListener('scroll', schedule, { passive: true });
  const layout = new ResizeObserver(schedule);
  layout.observe(header);
  layout.observe(journey);
  window.addEventListener('resize', schedule);
  draw();
  syncMotion();
})();
