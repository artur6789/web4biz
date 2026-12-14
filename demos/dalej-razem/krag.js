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
  const toggle = document.querySelector('.motion-switch');
  const preferences = matchMedia('(prefers-reduced-motion: reduce)');
  const links = [...header.querySelectorAll('nav a')].map(link => [link, document.querySelector(link.hash)]);
  let renderModel;
  let triedModel = false;
  let active = false;
  let enabled = true;
  let frame = null;

  const gather = { orbit: 0, height: 2.98, zoom: 6.0, spacing: 1, table: 0, x: .76, y: .49, tone: [52, 78, 62] };
  const views = {
    calendar: { orbit: .26, height: 5.85, zoom: 6.2, spacing: 1, table: 0, x: .765, y: .49, tone: [105, 75, 58] },
    meeting: { orbit: -.43, height: 3.25, zoom: 5.8, spacing: .92, table: 0, x: .785, y: .53, tone: [109, 81, 69] },
    workshop: { orbit: .68, height: 4.62, zoom: 6.12, spacing: 1.18, table: 1, x: .75, y: .48, tone: [91, 52, 40] },
    trip: { orbit: 1.24, height: 4.14, zoom: 6.84, spacing: 1.46, table: 0, x: .775, y: .52, tone: [58, 81, 64] },
    reading: { orbit: 1.57, height: 6.05, zoom: 6.45, spacing: 1.02, table: .76, x: .755, y: .47, tone: [93, 73, 52] },
    gallery: { orbit: 2.36, height: 4.28, zoom: 6.03, spacing: 1.17, table: 0, x: .783, y: .51, tone: [101, 69, 57] },
    footer: { orbit: 3.10, height: 7.9, zoom: 6.03, spacing: 1, table: 0, x: .715, y: .496, tone: [56, 55, 48] },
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
      const isFooter = section.dataset.scene === 'footer';
      const progress = isFooter
        ? ease(1 - remaining / (screenHeight * .58))
        : ease((focus + transition - top) / (transition * 2));
      if (progress === 0) break;
      const next = views[section.dataset.scene];
      pose = {
        orbit: mix(pose.orbit, next.orbit, progress),
        height: mix(pose.height, next.height, progress),
        zoom: mix(pose.zoom, next.zoom, progress),
        spacing: mix(pose.spacing, next.spacing, progress),
        table: mix(pose.table, next.table, progress),
        x: mix(pose.x, next.x, progress),
        y: mix(pose.y, next.y, progress),
        tone: colorAt(pose.tone, next.tone, progress),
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
    const current = links.filter(([, target]) => target.getBoundingClientRect().top <= headerHeight + screenHeight * .3).at(-1)?.[0];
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
    const opacity = renderModel ? 1 - reading * handoff * .43 : ease(calendarTop / (height * .6));
    const arc = Math.sin(Math.PI * handoff);

    stage.style.setProperty('--story-color', rgb(colorAt(introTone, pose.tone, handoff)));
    stage.style.setProperty('--paper-scene', String(room * .35));
    stage.style.setProperty('--shade-right', String(group * (1 - handoff)));
    stage.style.setProperty('--light-x', mix(70 - group * 28, mobile ? 54 : pose.x * 100, handoff) + '%');
    stage.style.setProperty('--turn', String(turn));
    stage.style.setProperty('--object-x', sceneX + 'px');
    stage.style.setProperty('--object-y', sceneY - arc * height * .11 + 'px');
    stage.style.setProperty('--object-scale', String(mix(1, scale, handoff)));
    stage.style.setProperty('--object-opacity', String(opacity));
    stage.style.setProperty('--reading-shade', String(handoff * (mobile ? mix(.69, 1, reading) : .90)));
    if (renderModel) renderModel(turn, group, inward, handoff, pose, mobile);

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
    const notebook = new THREE.MeshStandardMaterial({ color: '#e7ccab', roughness: .88 });
    const sheet = mesh(table, new THREE.BoxGeometry(.21, .018, .27), notebook, .062, .73, -.045);
    sheet.rotation.y = .34;
    mesh(table, new THREE.BoxGeometry(.014, .014, .19), walnut, -.111, .738, -.015).rotation.y = -.29;

    let previousWidth = 0;
    let previousHeight = 0;
    renderModel = (turn, group, inward, handoff, pose, mobile) => {
      const width = Math.max(1, object.clientWidth);
      const height = Math.max(1, object.clientHeight);
      if (width !== previousWidth || height !== previousHeight) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        previousWidth = width;
        previousHeight = height;
      }
      const zoom = mix(mix(mobile ? 5.35 : 5.2, mobile ? 6.35 : 6.0, group), pose.zoom, handoff);
      camera.position.set(0, mix(mix(1.48, gather.height, group), pose.height, handoff), zoom);
      camera.lookAt(mobile ? 0 : -.12, mix(1.11, .96, group), -.10);
      const spacing = mix(1, pose.spacing, handoff);
      front.rotation.y = pose.orbit * handoff;
      lead.position.set(mix(.13, -.15, group), 0, mix(0, .91 * spacing, group));
      lead.rotation.y = mix(mix(-.56, 2.02, turn), Math.atan2(-lead.position.x, -lead.position.z), inward);
      const sides = [left, right];
      for (let i = 0; i < sides.length; i++) {
        const sign = i === 0 ? -1 : 1;
        const item = sides[i];
        item.visible = group > .015;
        item.position.set(sign * mix(3.8, 1.14 * spacing, group), 0, mix(-2.2, -.71 * spacing, group));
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
      renderer.render(scene, camera);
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
