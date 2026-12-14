(() => {
  const root = document.documentElement;
  const header = document.querySelector('header');
  const story = document.querySelector('.story');
  const stage = story.querySelector('.story-stage');
  const chapters = [...story.querySelectorAll('.story-chapter')];
  const toggle = document.querySelector('.motion-switch');
  const preferences = matchMedia('(prefers-reduced-motion: reduce)');
  const links = [...header.querySelectorAll('nav a')].map(link => [link, document.querySelector(link.hash)]);
  let renderModel;
  let triedModel = false;
  let active = false;
  let enabled = true;
  let frame = null;

  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (a, b, t) => a + (b - a) * t;
  function ease(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  }

  function draw() {
    frame = null;
    const headerHeight = header.offsetHeight;
    const storyBounds = story.getBoundingClientRect();
    const screenWidth = root.clientWidth;
    const screenHeight = root.clientHeight;
    const past = headerHeight - storyBounds.top;
    const last = chapters.at(-1).offsetTop;
    const progress = clamp(past / Math.max(1, last));
    const turn = ease(progress / .63);
    const group = ease((progress - .45) / .55);
    const light = ease(progress / .46);
    const tint = ease((progress - .45) / .40);
    const room = 1 - ease(progress / .45);
    const current = links.filter(([, target]) => target.getBoundingClientRect().top <= headerHeight + screenHeight * .3).at(-1)?.[0];
    root.style.setProperty('--nav-height', headerHeight + 'px');
    for (const [link] of links) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    if (!active || storyBounds.bottom < headerHeight || storyBounds.top > screenHeight) return;
    const color = [mix(mix(53, 141, light), 52, tint), mix(mix(36, 87, light), 78, tint), mix(mix(32, 54, light), 62, tint)];
    story.style.setProperty('--story-color', 'rgb(' + color.map(Math.round).join(' ') + ')');
    story.style.setProperty('--paper-scene', String(room * .35));
    story.style.setProperty('--turn', String(turn));
    story.style.setProperty('--group', String(group));
    if (renderModel) renderModel(turn, group, screenWidth <= 760);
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
    story.classList.toggle('rendered', active && Boolean(renderModel));
    if (!active) {
      for (const name of ['--story-color', '--paper-scene', '--turn', '--group']) story.style.removeProperty(name);
    }
    schedule();
  }

  function initModel() {
    const THREE = window.THREE;
    if (!THREE) return;
    const canvas = story.querySelector('#chair-model');
    const object = canvas.parentElement;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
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

    let previousWidth = 0;
    let previousHeight = 0;
    renderModel = (turn, group, mobile) => {
      const width = Math.max(1, object.clientWidth);
      const height = Math.max(1, object.clientHeight);
      if (width !== previousWidth || height !== previousHeight) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        previousWidth = width;
        previousHeight = height;
      }
      const zoom = mix(mobile ? 5.35 : 5.2, mobile ? 6.35 : 6.0, group);
      camera.position.set(0, mix(1.48, 2.98, group), zoom);
      camera.lookAt(mobile ? 0 : -.12, mix(1.11, .96, group), -.10);
      lead.rotation.y = mix(-.56, 2.02, turn);
      lead.position.set(mix(.13, -.15, group), 0, mix(0, .65, group));
      const sides = [left, right];
      for (let i = 0; i < sides.length; i++) {
        const sign = i === 0 ? -1 : 1;
        const item = sides[i];
        item.visible = group > .015;
        item.position.set(sign * mix(3.8, 1.14, group), 0, mix(-2.2, -.79, group));
        item.rotation.y = sign * mix(.25, .92, group);
        item.scale.setScalar(mix(.58, .86, group));
      }
      [lead, left, right].forEach((item, index) => {
        const shadow = shadows[index];
        shadow.visible = item.visible;
        shadow.position.x = item.position.x;
        shadow.position.z = item.position.z;
        shadow.scale.setScalar(item.scale.x);
      });
      circle.material.opacity = group * .28;
      renderer.render(scene, camera);
    };

    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      renderModel = null;
      story.classList.remove('rendered');
    });
  }

  root.classList.add('js');
  toggle.addEventListener('click', () => {
    enabled = !enabled;
    syncMotion();
  });
  preferences.addEventListener('change', syncMotion);
  window.addEventListener('scroll', schedule, { passive: true });
  new ResizeObserver(schedule).observe(header);
  window.addEventListener('resize', schedule);
  draw();
  syncMotion();
})();
