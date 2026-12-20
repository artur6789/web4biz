(() => {
  const $ = (selector) => document.querySelector(selector);
  const mobile = matchMedia('(max-width:800px)');
  const menu = $('#menu');
  const toggle = $('#toggle');
  function setMenu(open = false) {
    toggle.hidden = !mobile.matches;
    menu.hidden = mobile.matches && !open;
    toggle.setAttribute('aria-expanded', String(mobile.matches && open));
  }
  setMenu();
  mobile.addEventListener('change', () => setMenu());
  toggle.addEventListener('click', () => {
    setMenu(menu.hidden);
    if (!menu.hidden) menu.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('click', e => {
    if (!menu.hidden && mobile.matches && !toggle.contains(e.target)) setMenu();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobile.matches && !menu.hidden) {
      setMenu();
      toggle.focus();
    }
  });
  document.addEventListener('focusin', e => {
    if (mobile.matches && !menu.hidden && !menu.contains(e.target) && !toggle.contains(e.target)) setMenu();
  });

  const dataset = window.DALEJ_EVENTS;
  const calendar = window.DalejCalendar;
  if (!dataset || !calendar) {
    $('#calendar').hidden = false;
    $('#calendar').textContent = 'Kalendarz jest chwilowo niedostępny. Spróbuj ponownie później.';
    return;
  }
  const { today, shiftMonth, monthFormat, occurrences, toIcs, download } = calendar;
  const dates = options => new Intl.DateTimeFormat('pl-PL', {timeZone:'UTC', ...options});
  const dayMonth = dates({day:'numeric', month:'long'});
  const label = dates({weekday:'long'});
  const dayShort = dates({day:'numeric', month:'short'});
  const clock = new Intl.DateTimeFormat('pl-PL', {timeZone:'Europe/Warsaw',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const now = () => today() + 'T' + clock.format(new Date());
  const currentMonth = () => today().slice(0,7);
  const filters = [...document.querySelectorAll('[data-filter]')];
  let filter = 'all';
  let month = currentMonth();

  function future(which, kind) {
    const time = now();
    return occurrences(dataset.events, which).filter(event =>
      (kind === 'all' || event.kind === kind) && event.endDate + 'T' + event.end > time);
  }
  function nextEvent(kind, startMonth = currentMonth()) {
    for(let i=0; i<24; i++) {
      const match = future(shiftMonth(startMonth, i), kind)[0];
      if (match) return match;
    }
  }
  function range(event, format) {
    if (event.date === event.endDate) return format.format(new Date(event.date));
    const first = event.date.slice(0,7) === event.endDate.slice(0,7)
      ? Number(event.date.slice(8)) : format.format(new Date(event.date));
    return first + '–' + format.format(new Date(event.endDate));
  }
  function timeText(event) {
    return event.date === event.endDate ? event.time + '–' + event.end
      : 'od ' + event.time + ' do ' + event.end + ' ostatniego dnia';
  }
  function introduction() {
    const first = nextEvent('meeting');
    $('#next').hidden = !first;
    if (!first) return;
    const weekday = label.format(new Date(first.date));
    const near = $('#near-date');
    near.dateTime = first.date+'T'+first.time;
    near.textContent = weekday[0].toUpperCase()+weekday.slice(1)+', '+range(first,dayMonth);
    $('#near-hour').textContent = timeText(first);
  }
  function create(tag, text, cls) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function icon(id) {
    const item = document.createElementNS('http://www.w3.org/2000/svg','svg');
    item.setAttribute('aria-hidden','true');
    item.setAttribute('class','icon');
    const use = document.createElementNS(item.namespaceURI,'use');
    use.setAttribute('href','#'+id);
    item.append(use);
    return item;
  }
  function entry(event) {
    const row = create('li');
    const date = create('time', '', 'date-block');
    date.dateTime = event.date+'T'+event.time;
    const weekday = label.format(new Date(event.date));
    date.append(create('b',range(event,dayShort)),create('span',weekday));
    const copy = create('div','','event-copy');
    const time = create('div',timeText(event),'when');
    time.prepend(icon('clock'));
    copy.append(time,create('h3',event.title));
    if(event.place) copy.append(create('p',event.place));
    if(event.description) copy.append(create('p',event.description));
    const save = create('button','Dodaj do kalendarza','save');
    save.type = 'button';
    save.prepend(icon('cal'));
    save.setAttribute('aria-label','Dodaj do kalendarza — '+event.title+', '+range(event,dayMonth));
    save.addEventListener('click', () => download('dalej-razem-'+event.date+'.ics',toIcs(event),'text/calendar;charset=utf-8'));
    row.append(date,copy,save);
    return row;
  }
  function render() {
    const entries = future(month,filter);
    $('#month').textContent = monthFormat.format(new Date(month+'-01'));
    $('#prev').disabled = month <= currentMonth();
    filters.forEach(btn=>btn.setAttribute('aria-pressed',String(filter === btn.dataset.filter)));
    $('#events').replaceChildren(...entries.map(entry));
    $('#status').textContent = $('#month').textContent+'. Liczba wydarzeń w tym miesiącu wynosi '+entries.length+'.';
    $('#empty').hidden = !!entries.length;
    if(!entries.length) {
      const next = nextEvent(filter, shiftMonth(month,1));
      $('#find').hidden = !next;
      $('#find').onclick = () => {
        month=next.date.slice(0,7);
        render();
        $('#following').focus({preventScroll:true});
      };
    }
  }
  function jumpTo(kind) {
    const target = nextEvent(kind);
    month = target ? target.date.slice(0,7) : currentMonth();
    if (month < currentMonth()) month=currentMonth();
    filter = kind;
    render();
  }
  document.querySelectorAll('[data-jump]').forEach(a => a.addEventListener('click',()=>jumpTo(a.dataset.jump)));
  filters.forEach(btn=>btn.addEventListener('click',()=>{ filter = btn.dataset.filter; render(); }));
  $('#prev').addEventListener('click',()=>{month=shiftMonth(month,-1); render();});
  $('#following').addEventListener('click',()=>{month=shiftMonth(month,1); render();});
  document.querySelectorAll('[data-example]').forEach(el => el.hidden=!dataset.demo);
  $('#calendar').hidden=false;
  $('.month-nav').hidden=false;
  introduction();
  jumpTo('all');
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) return;
    if(month<currentMonth()) month=currentMonth();
    introduction();
    render();
  });
})();
