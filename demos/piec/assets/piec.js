const mobileNav = document.querySelector('.mobile-nav');
mobileNav.addEventListener('click', event => {
  if (event.target.closest('a')) mobileNav.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobileNav.open) {
    mobileNav.open = false;
    mobileNav.querySelector('summary').focus();
  }
});
window.matchMedia('(min-width: 761px)').addEventListener('change', event => {
  if (event.matches) mobileNav.open = false;
});

const progress = document.querySelector('.page-progress');
const stage = document.querySelector('[data-stage]');
const steps = Array.from(document.querySelectorAll('[data-step]'));
const stickyPhoto = window.matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const steamToggle = document.querySelector('.steam-toggle');
if (steamToggle) {
  const hero = steamToggle.closest('.hero');
  const syncSteam = () => {
    hero.toggleAttribute('data-steam', !reducedMotion.matches);
    steamToggle.hidden = reducedMotion.matches;
  };
  steamToggle.addEventListener('click', () => {
    const paused = hero.toggleAttribute('data-steam-paused');
    steamToggle.textContent = paused ? 'Wznów parę' : 'Wstrzymaj parę';
  });
  reducedMotion.addEventListener('change', syncSteam);
  syncSteam();
}

let activeStep = -1;
let shownPhoto;
let nextPhoto;
let frame = 0;

function showStep(index) {
  if (index === activeStep) return;
  activeStep = index;
  steps.forEach((step, position) => step.toggleAttribute('data-active', position === index));
  nextPhoto?.remove();
  const photo = steps[index].querySelector('img').cloneNode();
  photo.alt = '';
  photo.loading = 'eager';
  photo.classList.add('pending-photo');
  nextPhoto = photo;
  function show() {
    if (nextPhoto !== photo) return;
    shownPhoto?.remove();
    photo.className = 'fresh';
    shownPhoto = photo;
    nextPhoto = null;
  }
  photo.addEventListener('load', show, { once: true });
  stage.append(photo);
  if (photo.complete && photo.naturalWidth) show();
}

function updateWhileScrolling() {
  frame = 0;
  const pageLength = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.setProperty('--page-progress', String(pageLength > 0 ? Math.min(1, Math.max(0, window.scrollY / pageLength)) : 0));
  if (!stage || !stickyPhoto.matches) return;
  const threshold = window.innerHeight * .54;
  let index = 0;
  for (const [position, step] of steps.entries()) {
    if (step.getBoundingClientRect().top <= threshold) index = position;
  }
  showStep(index);
}

function scheduleScrollUpdate() {
  if (!frame) frame = requestAnimationFrame(updateWhileScrolling);
}

function setProcessLayout() {
  if (!stage) return;
  stage.parentElement.classList.toggle('process-ready', stickyPhoto.matches);
  if (stickyPhoto.matches) scheduleScrollUpdate();
}

setProcessLayout();
stickyPhoto.addEventListener('change', setProcessLayout);
window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
window.addEventListener('resize', scheduleScrollUpdate, { passive: true });
scheduleScrollUpdate();

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const metrics = document.querySelector('.metrics-grid');
  if (metrics) {
    const counters = Array.from(metrics.querySelectorAll('[data-count]'), (element, index) => {
      const final = element.textContent;
      return { element, tile: element.closest('.metrics-grid > div'), final, amount: Number(final), delay: index * 100 };
    });
    function finishCounters() {
      for (const { element, final, tile } of counters) {
        element.textContent = final;
        tile.style.setProperty('--count-progress', '1');
      }
    }

    let start;
    function tick(now) {
      if (reducedMotion.matches) {
        finishCounters();
        return;
      }
      start ??= now;
      let allFinished = true;
      for (const { element, amount, delay, final, tile } of counters) {
        const progress = Math.min(1, Math.max(0, (now - start - delay) / 1100));
        const eased = 1 - (1 - progress) ** 3;
        const next = String(Math.floor(amount * eased)).padStart(final.length, '0');
        if (element.textContent !== next) element.textContent = next;
        tile.style.setProperty('--count-progress', String(eased));
        if (progress < 1) allFinished = false;
      }
      if (!allFinished) requestAnimationFrame(tick);
      else finishCounters();
    }

    const enter = new IntersectionObserver((entries, observer) => {
      if (!entries.some(entry => entry.intersectionRatio >= .25)) return;
      observer.disconnect();
      requestAnimationFrame(tick);
    }, { threshold: .25 });
    counters.forEach(({ element, final }) => { element.textContent = '0'.repeat(final.length); });
    enter.observe(metrics);
    reducedMotion.addEventListener('change', event => {
      if (event.matches) {
        enter.disconnect();
        finishCounters();
      }
    });
  }
}
