const {
  kinds, dateFormat, monthFormat, today, shiftMonth, occurrences, toIcs, download,
} = window.DalejCalendar;
const calendarData = window.DALEJ_EVENTS;
const calendarBox = document.querySelector('.calendar');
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

function itemElement(event, index) {
  const item = document.createElement('li');
  item.className = 'calendar-item';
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
  button.textContent = 'Dodaj do kalendarza';
  button.setAttribute('aria-label', 'Dodaj do kalendarza: ' + event.title + ', ' + dateFormat.format(new Date(event.date)));
  button.addEventListener('click', () => download(event.key + '.ics', toIcs(event), 'text/calendar;charset=utf-8'));
  content.append(button);
  item.append(date, content);
  return item;
}

function renderCalendar() {
  const content = window.DALEJ_EVENTS ? occurrences(calendarData.events, month) : [];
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
  empty.textContent = calendarData ? 'W tym miesiącu nie ma wydarzeń w tej kategorii.' : 'Nie udało się wczytać wydarzeń.';
  calendarStatus.textContent = monthLabel.textContent + '. Liczba wydarzeń: ' + visible.length + '.';
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
}

function updateCalendar() {
  const motionOn = document.documentElement.classList.contains('has-motion')
    && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!motionOn) {
    renderCalendar();
    return;
  }
  if ('startViewTransition' in Element.prototype && calendarBox) {
    calendarBox.startViewTransition(renderCalendar).ready.catch(() => {});
    return;
  }
  if (document.startViewTransition) {
    document.startViewTransition(renderCalendar).ready.catch(() => {});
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
if (calendarData?.demo === false) document.querySelector('#calendar-note').hidden = true;
renderCalendar();
