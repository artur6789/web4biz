(() => {
  const root = document.documentElement;
  const header = document.querySelector('header');
  const nav = header.querySelector('.nav-capsule');
  const links = [...nav.querySelectorAll('a')];
  const slider = nav.querySelector('.nav-slider');
  const badge = header.querySelector('.chapter-badge-num');
  const rail = [...document.querySelectorAll('.story-rail a')];
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const toggle = header.querySelector('.motion-switch');
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 1024px) and (min-height: 560px) and (hover: hover) and (pointer: fine)');
  const gecko = /Firefox\/|FxiOS\//.test(navigator.userAgent);
  const notebook = document.querySelector('.notebook');
  const details = [...document.querySelectorAll('[data-study-index]')];
  const replay = document.querySelector('[data-study-replay]');
  const ink = window.DalejInk;
  let motion = true;
  let selected = -1;
  let hovered;
  let pending = false;
  let height = 0;
  let tops = [];
  let scrollRange;
  const moving = () => motion && !prefersStill.matches;

  function slideTo(link) {
    nav.classList.toggle('has-slider', Boolean(link));
    if (!link) return;
    slider.style.transform = 'translateX(' + link.offsetLeft + 'px)';
    slider.style.width = link.offsetWidth + 'px';
  }

  function update() {
    pending = false;
    const y = window.scrollY;
    if (moving()) root.style.setProperty('--scroll-progress', Math.min(1, y / scrollRange));
    header.classList.toggle('is-scrolled', y > 28);
    let next = 0;
    for (let i = 1; i < tops.length; i++) {
      if (tops[i] <= y + height + innerHeight * .32) next = i;
    }
    if (next === selected) return;
    selected = next;
    badge.textContent = chapters[next].dataset.chapter;
    rail.forEach((item, index) => {
      if (index === next) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    const target = next > 0 && next < 4 ? 'pierwsze-spotkanie' : chapters[next].id;
    const current = links.find(link => link.hash === '#' + target);
    links.forEach(link => {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    slideTo(hovered || current);
  }

  function measure() {
    height = header.offsetHeight;
    tops = chapters.map(section => section.getBoundingClientRect().top + scrollY);
    scrollRange = Math.max(1, root.scrollHeight - innerHeight);
    root.style.setProperty('--nav-height', height + 'px');
    selected = -1;
    update();
  }

  // The text and controls work independently of the optional WebGL renderer.
  function syncMotion() {
    const on = moving();
    toggle.setAttribute('aria-pressed', String(on));
    toggle.querySelector('.motion-state').textContent = on ? 'wł.' : 'wył.';
    root.classList.toggle('has-motion', on);
    root.classList.toggle('can-render', on && desktop.matches && !gecko);
    window.dispatchEvent(new Event('dalej:motion'));
    measure();
  }
  toggle.addEventListener('click', () => {
    const current = chapters[selected];
    const top = current.getBoundingClientRect().top;
    motion = !motion;
    syncMotion();
    window.scrollBy({top: current.getBoundingClientRect().top - top, behavior: 'instant'});
  });
  prefersStill.addEventListener('change', syncMotion);
  desktop.addEventListener('change', syncMotion);
  links.forEach(link => link.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = link;
    slideTo(link);
  }));
  nav.addEventListener('pointerleave', () => {
    hovered = null;
    slideTo(nav.querySelector('[aria-current]'));
  });
  window.addEventListener('scroll', () => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  }, {passive: true});
  window.addEventListener('resize', measure);
  document.fonts?.ready.then(measure);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    [header, ...chapters].forEach(el => observer.observe(el));
  }

  // Project the same Bézier strokes as the 3D pen onto the two photographed pages.
  function letter(page, lines) {
    page.replaceChildren();
    if (!ink || !lines) return;
    const strokes = [];
    let length = 0;
    for (const {text, x, y, scale} of lines) {
      let left = x;
      for (const char of text) {
        const glyph = ink.glyphs[char] || ink.glyphs[' '];
        for (const [start, ...curves] of glyph.strokes) {
          const points = ([u, v]) => [Math.round(left + (u + v * .21) * scale), Math.round(y - v * scale)];
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          const coords = curves.flatMap(c => [points(c), points(c.slice(2)), points(c.slice(4))]);
          path.setAttribute('d', 'M' + points(start) + ' C' + coords.join(' '));
          path.setAttribute('pathLength', '1');
          page.append(path);
          const weight = curves.length;
          strokes.push({path, offset: length, weight});
          length += weight;
        }
        left += glyph.adv * scale;
      }
    }
    for (const {path, offset, weight} of strokes) {
      path.style.animationDelay = (offset / length * 1750) + 'ms';
      path.style.animationDuration = (weight / length * 1750) + 'ms';
    }
  }

  const question = notebook.querySelector('.question');
  const answer = notebook.querySelector('.answer');
  const photo = notebook.querySelector('img');
  function writeQuestion() {
    if (!question.childElementCount) letter(question, ink?.mainScript);
  }
  function showAnswer() {
    const open = details.find(item => item.open);
    letter(answer, open && ink?.studyScripts[open.dataset.studyIndex]);
  }
  details.forEach(item => item.addEventListener('toggle', () => {
    if (item.open) {
      details.forEach(other => { if (other !== item) other.open = false; });
    } else if (details.some(other => other.open)) return;
    showAnswer();
  }));
  replay.addEventListener('click', () => {
    if (root.classList.contains('has-journey')) return;
    if (notebook.getBoundingClientRect().top < height - 12) {
      notebook.scrollIntoView({block: 'center', behavior: 'instant'});
    }
    if (details.some(item => item.open)) showAnswer();
    else letter(question, ink?.mainScript);
  });
  if (ink) {
    const ready = () => root.classList.toggle('has-notebook', photo.naturalWidth > 0);
    photo.addEventListener('load', ready);
    photo.addEventListener('error', ready);
    if (photo.complete) ready();
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting || entries[0].intersectionRatio < .55) return;
        observer.disconnect();
        if (photo.complete) writeQuestion();
        else photo.addEventListener('load', writeQuestion, {once: true});
      }, {threshold: .55});
      observer.observe(notebook);
    } else writeQuestion();
  }

  root.classList.add('js');
  syncMotion();
  if ('IntersectionObserver' in window) {
    const visible = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        visible.unobserve(entry.target);
      }
    });
    document.querySelectorAll('.story-copy, .reading, .agenda-intro, .still').forEach(el => visible.observe(el));
  }

  // Never wait for 3D to show the page. Skip large downloads on touch, Gecko,
  // constrained connections and devices without a performant WebGL2 context.
  function enhance() {
    const network = navigator.connection;
    if (!root.classList.contains('can-render') || !ink || !window.ResizeObserver ||
        network?.saveData ||
        ['slow-2g', '2g', '3g'].includes(network?.effectiveType) ||
        navigator.deviceMemory < 4 || navigator.hardwareConcurrency < 4 ||
        window.scrollY > 40 || location.hash) return;
    const canvas = document.getElementById('chair-model');
    try {
      const gl = canvas.getContext('webgl2', {alpha: true, antialias: true,
        powerPreference: 'low-power', failIfMajorPerformanceCaveat: true});
      if (!gl) return;
    } catch {
      return;
    }
    for (const url of ['assets/three-0.159.0.min.js', 'assets/GLTFLoader.js', 'krag.js?v=291b883c38c2']) {
      const script = document.createElement('script');
      script.async = false;
      script.src = url;
      document.head.append(script);
    }
  }
  window.addEventListener('load', () => requestAnimationFrame(enhance), {once: true});
})();
