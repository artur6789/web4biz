const { kinds, isOccurrence, download } = window.DalejCalendar;
const source = window.DALEJ_EVENTS ?? { demo: true, events: [] };
const storageKey = 'dalej-razem-calendar-draft-v1';
const fields = document.querySelector('#event-form').elements;
const eventForm = document.querySelector('#event-form');
const changeForm = document.querySelector('#change-form');
const changeFields = changeForm.elements;
const statusLine = document.querySelector('#editor-status');
const changeList = document.querySelector('#change-list');
const list = document.querySelector('#editor-list');
const demo = document.querySelector('#demo-mode');
let draft = structuredClone(source);
let editingId = null;

try {
  const saved = localStorage.getItem(storageKey);
  if (saved) {
    draft = JSON.parse(saved);
    statusLine.textContent = 'Wczytano szkic z tej przeglądarki.';
  }
} catch {
  statusLine.textContent = 'Szkic można pobrać przyciskiem „Pobierz events.js”.';
}

function store(message) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(draft));
    statusLine.textContent = message;
  } catch {
    statusLine.textContent = message + ' Pobierz plik przed zamknięciem strony.';
  }
}

function button(label, action) {
  const result = document.createElement('button');
  result.type = 'button';
  result.textContent = label;
  result.addEventListener('click', action);
  return result;
}

function renderList() {
  demo.checked = draft.demo;
  list.replaceChildren(...draft.events.map(event => {
    const row = document.createElement('article');
    row.className = 'editor-item';
    const title = document.createElement('h3');
    title.textContent = event.title;
    const meta = document.createElement('p');
    meta.textContent = [kinds[event.kind], event.date, event.time, event.repeat && ('co ' + event.repeat + ' tyg.')].filter(Boolean).join(' · ');
    row.append(title, meta, button('Edytuj', () => selectEvent(event, true)), button('Usuń', () => {
      if (!confirm('Usunąć ze szkicu wydarzenie „' + event.title + '” wraz z jego terminami?')) return;
      draft.events = draft.events.filter(item => item.id !== event.id);
      if (editingId === event.id) selectEvent(null);
      renderList();
      list.querySelector('button')?.focus();
      if (!list.children.length) fields.title.focus();
      store('Wydarzenie usunięto ze szkicu.');
    }));
    return row;
  }));
}

function updateMoveFields() {
  const cancelled = changeFields.cancelled.checked;
  document.querySelector('#move-fields').hidden = cancelled;
  changeFields.date.disabled = cancelled;
  changeFields.time.disabled = cancelled;
}

function selectEvent(event, focus = false) {
  editingId = event?.id ?? null;
  eventForm.reset();
  demo.checked = draft.demo;
  changeForm.reset();
  updateMoveFields();
  changeForm.hidden = !event;
  document.querySelector('#editor-form-title').textContent = event ? 'Edytuj wydarzenie' : 'Nowe wydarzenie';
  document.querySelector('#event-error').textContent = '';
  document.querySelector('#change-error').textContent = '';
  changeList.replaceChildren();
  if (event) {
    for (const [name, value] of Object.entries(event)) {
      if (fields.namedItem(name)) fields.namedItem(name).value = value;
    }
    for (const change of event.changes) {
      const row = document.createElement('li');
      row.textContent = change.from + (change.cancelled ? ' · odwołane ' : ' → ' + change.date + (change.time ? ' ' + change.time : '') + ' ');
      row.append(button('Przywróć', () => {
        event.changes = event.changes.filter(item => item.from !== change.from);
        selectEvent(event);
        changeFields.from.focus();
        store('Przywrócono pierwotny termin.');
      }));
      changeList.append(row);
    }
  }
  if (focus) fields.title.focus();
}

eventForm.addEventListener('submit', formEvent => {
  formEvent.preventDefault();
  const values = Object.fromEntries(new FormData(eventForm));
  const existing = draft.events.find(event => event.id === editingId);
  const event = {
    id: editingId ?? ('wydarzenie-' + crypto.getRandomValues(new Uint32Array(2)).join('-')),
    kind: values.kind,
    title: values.title.trim(),
    date: values.date,
    time: values.time,
    end: values.end,
    days: Number(values.days),
    repeat: Number(values.repeat),
    until: values.repeat === '0' ? '' : values.until,
    place: values.place.trim(),
    description: values.description.trim(),
    changes: existing?.changes ?? [],
  };
  const error = document.querySelector('#event-error');
  if (!event.title || (!event.days && event.end <= event.time) || (event.until && event.until < event.date)) {
    error.textContent = 'Sprawdź tytuł, godziny i datę końca serii.';
    return;
  }
  if (event.changes.some(change => !isOccurrence(event, change.from) || (!change.cancelled && !event.days && (change.time || event.time) >= event.end))) {
    error.textContent = 'Nowy harmonogram koliduje z wyjątkami. Przywróć kolidujące terminy przed zmianą serii.';
    return;
  }
  if (existing) draft.events[draft.events.indexOf(existing)] = event;
  else draft.events.push(event);
  renderList();
  selectEvent(event);
  store('Wydarzenie zapisano w szkicu.');
});

changeFields.cancelled.addEventListener('change', updateMoveFields);
changeForm.addEventListener('submit', formEvent => {
  formEvent.preventDefault();
  const event = draft.events.find(item => item.id === editingId);
  if (!event) return;
  const { from, date, time, cancelled } = Object.fromEntries(new FormData(changeForm));
  const error = document.querySelector('#change-error');
  if (!isOccurrence(event, from)) {
    error.textContent = 'Pierwotna data musi być terminem z harmonogramu tego wydarzenia.';
    return;
  }
  if (!cancelled && !event.days && (time || event.time) >= event.end) {
    error.textContent = 'Godzina rozpoczęcia musi być wcześniejsza niż zakończenie.';
    return;
  }
  const change = cancelled ? { from, cancelled: true } : { from, date, time };
  event.changes = [...event.changes.filter(item => item.from !== from), change];
  selectEvent(event);
  store('Zmieniono pojedynczy termin w szkicu.');
});

demo.addEventListener('change', () => {
  draft.demo = demo.checked;
  store('Ustawienie zapisano w szkicu.');
});
document.querySelector('#new-event').addEventListener('click', () => selectEvent(null, true));
document.querySelector('#export').addEventListener('click', () => {
  download('events.js', 'window.DALEJ_EVENTS = ' + JSON.stringify(draft, null, 2) + ';\n', 'text/javascript;charset=utf-8');
  statusLine.textContent = 'Plik zawiera aktualny szkic kalendarza.';
});
document.querySelector('#restore').addEventListener('click', () => {
  if (!confirm('Wczytać dane ze strony i zastąpić szkic w tej przeglądarce?')) return;
  draft = structuredClone(source);
  renderList();
  selectEvent(null);
  store('Wczytano dane z pliku strony.');
});
renderList();
