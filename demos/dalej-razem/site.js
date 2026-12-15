const {
  kinds, dateFormat, monthFormat, today, shiftMonth, occurrences, toIcs, download,
} = window.DalejCalendar;
const calendarData = window.DALEJ_EVENTS;
const calendarBox = document.querySelector('.calendar');
const filtersBox = calendarBox.querySelector('.filters');
const filterSlider = filtersBox.querySelector('.filter-slider');
const list = document.querySelector('#event-list');
const monthLabel = document.querySelector('#month-label');
const empty = document.querySelector('#calendar-empty');
const calendarStatus = document.querySelector('#calendar-status');
const filters = [...document.querySelectorAll('[data-category]')];
const dateNow = today();
const supportsViewTransition = Boolean(
  ('startViewTransition' in Element.prototype) || document.startViewTransition
);
let month = dateNow.slice(0, 7);
let category = 'all';
let hasRendered = false;

function calendarIcon() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  rect.setAttribute('x', '3');
  rect.setAttribute('y', '4');
  rect.setAttribute('width', '18');
  rect.setAttribute('height', '18');
  rect.setAttribute('rx', '2');
  const p1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p1.setAttribute('d', 'M16 2v4M8 2v4M3 10h18M12 14v4M10 16h4');
  svg.append(rect, p1);
  return svg;
}

function syncFilterSlider() {
  if (!filterSlider) return;
  const activeButton = filters.find(btn => btn.dataset.category === category);
  if (!activeButton || activeButton.offsetWidth === 0) return;
  filterSlider.style.transform = `translate3d(${activeButton.offsetLeft}px, ${activeButton.offsetTop}px, 0)`;
  filterSlider.style.width = `${activeButton.offsetWidth}px`;
  filterSlider.style.height = `${activeButton.offsetHeight}px`;
  filtersBox.classList.add('has-slider');
}

function itemElement(event, index) {
  const item = document.createElement('li');
  item.className = 'calendar-item';
  item.dataset.kind = event.kind;
  item.style.setProperty('--i', String(index));
  item.style.viewTransitionName = 'cal-' + event.key.replace(/[^a-zA-Z0-9_-]/g, '_');

  const date = document.createElement('div');
  const start = document.createElement('time');
  start.dateTime = event.date + 'T' + event.time;
  start.className = 'event-date';
  start.textContent = dateFormat.format(new Date(event.date));
  date.append(start);
  const when = document.createElement('p');
  if (event.days) {
    start.textContent += ' – ' + dateFormat.format(new Date(event.endDate));
    when.textContent = 'od ' + event.time + ' do ' + event.end;
  } else {
    when.textContent = event.time + '–' + event.end;
  }
  date.append(when);

  const content = document.createElement('div');
  const kind = document.createElement('p');
  kind.className = 'event-kind';
  kind.textContent = kinds[event.kind];
  const title = document.createElement('h3');
  title.textContent = event.title;
  content.append(kind, title);
  for (const value of [event.description, event.place]) {
    if (!value) continue;
    const desc = document.createElement('p');
    desc.className = 'event-description';
    desc.textContent = value;
    content.append(desc);
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'calendar-download';
  button.setAttribute('aria-label', 'Dodaj do kalendarza: ' + event.title + ', ' + dateFormat.format(new Date(event.date)));
  const btnText = document.createElement('span');
  btnText.textContent = 'Dodaj do kalendarza';
  button.append(calendarIcon(), btnText);
  button.addEventListener('click', () => download(event.key + '.ics', toIcs(event), 'text/calendar;charset=utf-8'));
  content.append(button);
  item.append(date, content);
  return item;
}

function renderCalendar() {
  const content = window.DALEJ_EVENTS ? occurrences(calendarData.events, month) : [];
  const counts = { all: content.length, meeting: 0, workshop: 0, trip: 0 };
  for (const event of content) {
    if (Object.hasOwn(counts, event.kind)) counts[event.kind] += 1;
  }
  const visible = category === 'all' ? content : content.filter(event => event.kind === category);

  monthLabel.textContent = monthFormat.format(new Date(month + '-01'));
  if (hasRendered && !supportsViewTransition) {
    monthLabel.classList.add('is-switching');
    requestAnimationFrame(() => monthLabel.classList.remove('is-switching'));
  }
  list.classList.remove('is-updating');
  list.replaceChildren(...visible.map((event, index) => itemElement(event, index)));
  if (hasRendered && visible.length > 0 && !supportsViewTransition) {
    void list.offsetWidth;
    list.classList.add('is-updating');
  }
  hasRendered = true;
  empty.hidden = visible.length > 0;
  empty.replaceChildren();
  if (visible.length === 0) {
    const msg = document.createElement('span');
    msg.textContent = calendarData ? 'W tym miesiącu nie ma wydarzeń w tej kategorii.' : 'Nie udało się wczytać wydarzeń.';
    empty.append(msg);
    if (calendarData && category !== 'all') {
      let nextMatchMonth = null;
      for (let offset = 1; offset <= 12; offset++) {
        const candidate = shiftMonth(month, offset);
        if (occurrences(calendarData.events, candidate).some(ev => ev.kind === category)) {
          nextMatchMonth = candidate;
          break;
        }
      }
      if (!nextMatchMonth) {
        for (let offset = 1; offset <= 12; offset++) {
          const candidate = shiftMonth(month, -offset);
          if (occurrences(calendarData.events, candidate).some(ev => ev.kind === category)) {
            nextMatchMonth = candidate;
            break;
          }
        }
      }
      if (nextMatchMonth) {
        const jumpLabels = {
          trip: 'Pokaż najbliższy wyjazd →',
          workshop: 'Pokaż najbliższe warsztaty →',
          meeting: 'Pokaż najbliższe spotkanie →',
        };
        const jumpBtn = document.createElement('button');
        jumpBtn.type = 'button';
        jumpBtn.className = 'calendar-jump';
        jumpBtn.textContent = jumpLabels[category] || 'Pokaż najbliższy termin →';
        jumpBtn.addEventListener('click', () => {
          month = nextMatchMonth;
          updateCalendar();
          monthLabel.focus?.();
        });
        empty.append(jumpBtn);
      }
    }
  }
  calendarStatus.textContent = monthLabel.textContent + '. Liczba wydarzeń: ' + visible.length + '.';

  filters.forEach(button => {
    const key = button.dataset.category;
    button.setAttribute('aria-pressed', String(key === category));
    const badge = button.querySelector('.filter-count');
    if (badge) badge.textContent = String(counts[key] ?? 0);
  });
  document.documentElement.dataset.calendarKind = category;
  window.dispatchEvent(new CustomEvent('dalej:calendar', { detail: { category } }));
  requestAnimationFrame(syncFilterSlider);
}

function updateCalendar() {
  const motionOn = document.documentElement.classList.contains('has-motion')
    && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!motionOn) {
    renderCalendar();
    return;
  }
  if ('startViewTransition' in Element.prototype && calendarBox) {
    const t = calendarBox.startViewTransition(renderCalendar);
    t.ready.catch(() => {});
    t.finished.then(syncFilterSlider).catch(() => {});
    return;
  }
  if (document.startViewTransition) {
    const t = document.startViewTransition(renderCalendar);
    t.ready.catch(() => {});
    t.finished.then(syncFilterSlider).catch(() => {});
    return;
  }
  renderCalendar();
}

filters.forEach(button => button.addEventListener('click', () => {
  category = button.dataset.category;
  updateCalendar();
}));
document.querySelector('#prev-month').addEventListener('click', () => {
  month = shiftMonth(month, -1);
  updateCalendar();
});
document.querySelector('#next-month').addEventListener('click', () => {
  month = shiftMonth(month, 1);
  updateCalendar();
});
document.querySelectorAll('[data-jump]').forEach(link => link.addEventListener('click', () => {
  category = link.dataset.jump;
  month = dateNow.slice(0, 7);
  if (calendarData) {
    for (let offset = 0; offset < 12; offset++) {
      const candidate = shiftMonth(month, offset);
      if (occurrences(calendarData.events, candidate).some(event => event.kind === category && event.endDate >= dateNow)) {
        month = candidate;
        break;
      }
    }
  }
  updateCalendar();
}));
if ('ResizeObserver' in window && filtersBox) {
  let rf = 0;
  new ResizeObserver(() => {
    if (rf) return;
    rf = requestAnimationFrame(() => {
      rf = 0;
      syncFilterSlider();
    });
  }).observe(filtersBox);
}
if (calendarData?.demo === false) document.querySelector('#calendar-note').hidden = true;
renderCalendar();
