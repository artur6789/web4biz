/* The curtain edge, cord and badge use the same pivot and angle. */
function createHomepageHero(stage, onSelect, onCommit) {
  const layers = [...stage.querySelectorAll('[data-hero-layer]')];
  const badge = stage.querySelector('.pendulum-grip');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const quiet = () => reducedMotion.matches;
  let current = layers[0];
  let wanted = current;
  let incoming;
  let restSide = 1;
  let angle = 0;
  let frame = 0;
  let drag;
  let width;
  let height;
  let pivot;
  let cordLength;
  let rest;
  let far;

  const ease = time => 0.5 - Math.cos(Math.PI * time) / 2;
  const between = (from, to, progress) => from + (to - from) * progress;

  function measure() {
    ({ width, height } = stage.getBoundingClientRect());
    if (!width || !height) return;
    pivot = Math.max(width * 0.75, height * 0.76);
    rest = Math.atan((width * 0.34) / (pivot + height * 0.69));
    far = Math.atan((width / 2 + 30) / pivot);
    cordLength = (pivot + height * 0.69) / Math.cos(rest);
    draw(frame || drag ? angle : rest * restSide);
  }

  function draw(value, side = restSide) {
    angle = value;
    if (!width || !height || quiet()) return;
    const top = width / 2 + pivot * Math.tan(angle);
    const bottom = width / 2 + (pivot + height) * Math.tan(angle);
    const x = width / 2 + cordLength * Math.sin(angle);
    const y = cordLength * Math.cos(angle) - pivot;
    stage.style.setProperty('--pendulum-top', `${top}px`);
    stage.style.setProperty('--pendulum-x', `${x}px`);
    stage.style.setProperty('--pendulum-y', `${y}px`);
    stage.style.setProperty('--pendulum-angle', `${-angle}rad`);
    stage.style.setProperty('--pendulum-cord-length', `${Math.max(0, y / Math.cos(angle))}px`);
    if (incoming) {
      const edge = side === 1 ? '100%' : '0';
      incoming.style.clipPath = `polygon(${top}px 0, ${edge} 0, ${edge} 100%, ${bottom}px 100%)`;
    }
  }

  function commit(layer) {
    current.classList.remove('is-current');
    current = layer;
    current.classList.add('is-current');
    stage.dataset.activeHero = current.dataset.heroLayer;
    current.classList.remove('is-incoming');
    current.style.removeProperty('clip-path');
    incoming = undefined;
    onCommit(current.dataset.heroLayer);
  }

  function finishImmediately() {
    cancelAnimationFrame(frame);
    frame = 0;
    drag = undefined;
    if (incoming && incoming !== wanted) {
      incoming.classList.remove('is-incoming');
      incoming.style.removeProperty('clip-path');
      incoming = undefined;
    }
    commit(wanted);
    draw(rest * restSide);
  }

  function swing() {
    if (current === wanted) return;
    if (quiet() || !width || !height) {
      finishImmediately();
      return;
    }
    const side = restSide;
    const start = angle;
    const next = wanted;
    let first;
    const windUp = 170;
    const wipe = 645;
    const rebound = 395;
    function tick(time) {
      first ??= time;
      const elapsed = time - first;
      if (elapsed < windUp) {
        draw(between(start, far * side, ease(elapsed / windUp)), side);
      } else if (elapsed < windUp + wipe) {
        if (!incoming) {
          incoming = next;
          incoming.classList.add('is-incoming');
        }
        const progress = (elapsed - windUp) / wipe;
        draw(between(far * side, -far * side, ease(progress)), side);
      } else {
        if (current !== next) commit(next);
        const progress = Math.min((elapsed - windUp - wipe) / rebound, 1);
        const settle = 1 - Math.cos(progress * Math.PI * 1.25) * (1 - progress) ** 3;
        draw(between(-far * side, -rest * side, settle), side);
        if (progress === 1) {
          restSide = -side;
          frame = 0;
          swing();
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  function select(id) {
    const layer = layers.find(item => item.dataset.heroLayer === id);
    if (!layer || layer === wanted) return;
    wanted = layer;
    onSelect(id);
    if (!frame) swing();
  }

  function release(event, cancelled = false) {
    if (drag?.id !== event.pointerId) return;
    const movement = event.clientX - drag.start;
    drag = undefined;
    if (!cancelled && Math.abs(movement) >= 34) {
      const offset = movement < 0 ? 1 : -1;
      const next = (layers.indexOf(current) + offset + layers.length) % layers.length;
      select(layers[next].dataset.heroLayer);
    } else {
      draw(rest * restSide);
    }
  }

  badge.addEventListener('pointerdown', event => {
    if (event.button !== 0 || frame || quiet()) return;
    drag = { id: event.pointerId, start: event.clientX, angle };
    badge.setPointerCapture(event.pointerId);
  });
  badge.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const next = drag.angle + (event.clientX - drag.start) / cordLength;
    draw(Math.max(-far, Math.min(far, next)));
  });
  badge.addEventListener('pointerup', release);
  badge.addEventListener('pointercancel', event => release(event, true));
  reducedMotion.addEventListener('change', () => quiet() ? finishImmediately() : measure());
  new ResizeObserver(measure).observe(stage);
  measure();
  return { select };
}
