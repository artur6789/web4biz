(() => {
  const dayMs = 86_400_000;
  const zone = 'Europe/Warsaw';
  const kinds = Object.freeze({ meeting: 'Spotkanie', workshop: 'Warsztat', trip: 'Wyjazd' });
  const dateFormat = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const monthFormat = new Intl.DateTimeFormat('pl-PL', { month: 'long', year: 'numeric', timeZone: 'UTC' });

  function dayNumber(iso) {
    return Date.parse(iso + 'T00:00:00Z') / dayMs;
  }

  function dateAt(day) {
    return new Date(day * dayMs).toISOString().slice(0, 10);
  }

  function today() {
    const parts = new Intl.DateTimeFormat('en-GB', {
      year: 'numeric', month: '2-digit', day: '2-digit', timeZone: zone,
    }).formatToParts(new Date());
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    return [values.year, values.month, values.day].join('-');
  }

  function shiftMonth(month, offset) {
    const [year, part] = month.split('-').map(Number);
    return new Date(Date.UTC(year, part - 1 + offset, 1)).toISOString().slice(0, 7);
  }

  function isOccurrence(event, date) {
    const gap = dayNumber(date) - dayNumber(event.date);
    const step = event.repeat * 7;
    return gap >= 0 && (event.until === '' || date <= event.until) && (step ? gap % step === 0 : gap === 0);
  }

  function occurrences(events, month) {
    const result = [];
    const first = dayNumber(month + '-01');
    const end = dayNumber(shiftMonth(month, 1) + '-01');

    for (const event of events) {
      const start = dayNumber(event.date);
      const step = event.repeat * 7;
      const changes = new Map(event.changes.map(change => [change.from, change]));
      const add = (from, date, time) => {
        if (dayNumber(date) < end && dayNumber(date) + event.days >= first) {
          result.push({ ...event, key: event.id + '-' + from, date, time, endDate: dateAt(dayNumber(date) + event.days) });
        }
      };
      if (step) {
        const earliest = Math.max(start, first - event.days);
        const firstOccurrence = start + Math.ceil((earliest - start) / step) * step;
        for (let day = firstOccurrence; day < end; day += step) {
          const date = dateAt(day);
          if (!isOccurrence(event, date)) break;
          if (!changes.has(date)) add(date, date, event.time);
        }
      } else if (!changes.has(event.date)) {
        add(event.date, event.date, event.time);
      }
      for (const change of changes.values()) {
        if (!change.cancelled) add(change.from, change.date, change.time || event.time);
      }
    }
    return result.sort((left, right) => (left.date + left.time).localeCompare(right.date + right.time, 'en'));
  }

  function escapeText(text) {
    return text.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, '\\$&');
  }

  function fold(line) {
    const bytes = new TextEncoder();
    const parts = [];
    let part = '';
    let width = 0;
    for (const char of line) {
      const size = bytes.encode(char).length;
      if (width + size > 75) {
        parts.push(part);
        part = ' ';
        width = 1;
      }
      part += char;
      width += size;
    }
    return [...parts, part].join('\r\n');
  }

  function toIcs(event) {
    const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
    const localDate = (date, time) => date.replaceAll('-', '') + 'T' + time.replace(':', '') + '00';
    return [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dalej Razem//Kalendarz//PL', 'CALSCALE:GREGORIAN',
      'BEGIN:VTIMEZONE', 'TZID:Europe/Warsaw',
      'BEGIN:DAYLIGHT', 'DTSTART:19960331T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
      'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'END:DAYLIGHT',
      'BEGIN:STANDARD', 'DTSTART:19961027T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
      'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'END:STANDARD',
      'END:VTIMEZONE', 'BEGIN:VEVENT', 'UID:' + event.key + '@dalej-razem.invalid', 'DTSTAMP:' + stamp,
      'DTSTART;TZID=' + zone + ':' + localDate(event.date, event.time),
      'DTEND;TZID=' + zone + ':' + localDate(event.endDate, event.end),
      'SUMMARY:' + escapeText(event.title),
      ...(event.description ? ['DESCRIPTION:' + escapeText(event.description)] : []),
      ...(event.place ? ['LOCATION:' + escapeText(event.place)] : []),
      'END:VEVENT', 'END:VCALENDAR', '',
    ].map(fold).join('\r\n');
  }

  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  window.DalejCalendar = { kinds, dayNumber, dateFormat, monthFormat, today, shiftMonth, isOccurrence, occurrences, toIcs, download };
})();
