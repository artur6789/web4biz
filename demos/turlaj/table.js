"use strict";
// One table per browser tab. Save the clock origin, not one tick per second.
(() => {
  const dialog = $("#table"),
    key = "turlaj.table.v1";
  const inside = (sel) => dialog.querySelector(sel);
  const dice = [4, 6, 8, 10, 12, 20];
  const fresh = (id, n, names = []) => ({
    id,
    n,
    names: names.slice(0, n),
    points: Array(n).fill(0),
    start: 0,
    ms: 0,
    teams: [],
    first: null,
    side: 6,
    rolls: [],
    tab: "points",
  });
  function restoreSession() {
    try {
      const a = JSON.parse(sessionStorage.getItem(key));
      if (
        a &&
        (!a.id || byId(a.id)) &&
        a.n >= 1 &&
        a.n <= 30 &&
        a.points.length === a.n &&
        Array.isArray(a.names) &&
        dice.includes(a.side)
      )
        return a;
    } catch {}
    return null;
  }
  let session = restoreSession(),
    ticker,
    proposed = null,
    previousScores;
  function remember() {
    try {
      sessionStorage.setItem(key, JSON.stringify(session));
    } catch {}
  }
  const name = (i) => String(session.names[i] || "").trim() || "Gracz " + (i + 1);
  const title = (id) => (id ? byId(id).name : "Przy stole");
  const elapsed = () => Math.max(0, session.ms + (session.start ? Date.now() - session.start : 0));
  const format = (ms) =>
    [Math.floor(ms / 3600000), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60]
      .map((n) => String(n).padStart(2, "0"))
      .join(":");
  const x = `<button type="button" class="table-close" data-t="exit" aria-label="Zamknij panel">${icon("x")}</button>`;
  const num = (n, a, b) => Math.max(a, Math.min(b, Math.trunc(Number(n)) || 0));
  function setup(id) {
    const game = byId(id);
    const min = game?.min || 1,
      max = game?.max || 30;
    const n = num(state.people || 4, min, max);
    return fresh(id, n, session?.names);
  }
  function tick() {
    const clock = inside("time");
    if (clock) clock.textContent = format(elapsed());
  }
  function clockControls() {
    const play = inside('[data-t="time"]');
    play.textContent = session.start ? "Pauza" : session.ms ? "Wznów" : "Start";
    play.classList.toggle("running", !!session.start);
    inside('[data-t="zero"]').disabled = !(session.start || session.ms);
    tick();
    clearInterval(ticker);
    if (session.start && dialog.open) ticker = setInterval(tick, 400);
  }
  function openTable(id) {
    const next = setup(id);
    if (!session) session = next;
    if (!dialog.open) dialog.showModal();
    if (id && id !== session.id) {
      if (
        elapsed() ||
        session.points.some(Boolean) ||
        session.rolls.length ||
        session.teams.length ||
        session.first !== null
      ) {
        configure(next);
        return;
      }
      previousScores = null;
      session = next;
    }
    render();
  }
  function configure(next) {
    proposed = next;
    clearInterval(ticker);
    dialog.scrollTop = 0;
    const game = byId(next.id);
    dialog.innerHTML = `<div class="table-head"><h2 id="tableTitle">Nowa partia</h2>${x}</div>
 <div class="table-config">
 <h3>${escapeHtml(title(next.id))}</h3>
 <label>Liczba osób<input type="number" inputmode="numeric" id="partySize" value="${next.n}" min="${game?.min || 1}" max="${game?.max || 30}" required></label>
 <p>${game ? "Skład w tej grze: " + range(game.min, game.max) + " os. " : ""}Nowa partia wyzeruje stoper i wyniki. Imiona zostaną.</p>
 <div class="table-controls"><button data-t="cancel">Wróć</button><button class="amber" data-t="new">Rozpocznij partię</button></div></div>`;
    inside("#partySize").focus({ preventScroll: true });
  }
  function render() {
    proposed = null;
    const a = session;
    const tabs = { points: "Punkty", teams: "Losowanie", dice: "Kostki" };
    dialog.innerHTML = `<div class="table-head"><div><span>${a.id ? "Przy stole · " : ""}${count(a.n)}</span><h2 id="tableTitle">${escapeHtml(title(a.id))}</h2></div>${x}</div>
 <div class="table-clock">
 <time aria-label="Stoper" role="timer">${format(elapsed())}</time>
 <button class="amber" data-t="time">Start</button><button data-t="zero" aria-label="Wyzeruj stoper" title="Wyzeruj stoper"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg></button></div>
 <div class="table-switch" role="group" aria-label="Narzędzia">${Object.entries(tabs)
   .map(([v, label]) => `<button data-tab="${v}" aria-pressed="${v === a.tab}">${label}</button>`)
   .join("")}</div>
 <div id="tool"></div>
 <div class="table-tail"><button data-t="configure">Nowa partia</button><button data-t="exit">Zwiń panel ${icon("down", "small")}</button></div>`;
    clockControls();
    renderTool();
    remember();
    dialog.scrollTop = 0;
    inside(".table-close").focus({ preventScroll: true });
  }
  function renderTool() {
    const a = session;
    const body = inside("#tool");
    if (a.tab === "points")
      body.innerHTML = `<div class="points-head"><span>Gracze</span><button data-t="undo" ${previousScores ? "" : "disabled"}>Cofnij wynik</button></div>
 <div class="people-list">${a.points
   .map(
     (score, i) => `<div class="score-row">
 <b aria-hidden="true">${i + 1}</b>
 <input data-person="${i}" maxlength="32" aria-label="Imię gracza ${i + 1}" placeholder="Gracz ${i + 1}" value="${escapeHtml(a.names[i] || "")}">
 <button data-score="${i}" data-amount="-1" aria-label="Odejmij punkt, gracz ${i + 1}">−</button>
 <input data-points="${i}" type="number" inputmode="decimal" min="-99999" max="99999" aria-label="Punkty gracza ${i + 1}" value="${score}">
 <button data-score="${i}" data-amount="1" aria-label="Dodaj punkt, gracz ${i + 1}">+</button></div>`,
   )
   .join("")}</div>
 <span class="sr" id="scoreStatus" role="status"></span>`;
    if (a.tab === "teams")
      body.innerHTML = `<div class="team-tools">
 <div><h3>Kto zaczyna?</h3><button data-t="first" class="amber">Losuj gracza</button></div>
 <p class="first-result" role="status">${a.first === null ? "" : escapeHtml(name(a.first))}</p>
 ${
   a.n < 2
     ? ""
     : `<div><label for="teamCount">Drużyny</label><select id="teamCount">${Array.from({ length: a.n - 1 }, (_, i) => `<option value="${i + 2}" ${a.teams.length === i + 2 ? "selected" : ""}>${i + 2}</option>`).join("")}</select><button data-t="teams">Podziel</button></div>
 <div id="teamResults" aria-live="polite"></div>`
 }</div>`;
    if (a.tab === "teams") renderTeams();
    if (a.tab === "dice")
      body.innerHTML = `<div class="dice-pick" role="group" aria-label="Liczba ścian kostki">${dice.map((n) => `<button data-sides="${n}" aria-pressed="${a.side === n}">D${n}</button>`).join("")}</div>
 <div class="dice-zone"><div id="die" aria-live="polite"></div>
 <div><button class="amber" data-t="roll">Rzuć D${a.side}</button><p id="lastRolls"></p></div></div>`;
    if (a.tab === "dice") paintDie();
  }
  function renderTeams() {
    const result = inside("#teamResults");
    if (result)
      result.innerHTML = session.teams
        .map(
          (team, i) => `<p><b>Drużyna ${i + 1}</b> ${team.map((p) => escapeHtml(name(p))).join(" · ")}</p>`,
        )
        .join("");
  }
  const shapes = {
    4: "50,3 97,89 3,89",
    6: "50,3 92,25 92,75 50,97 8,75 8,25",
    8: "50,3 95,50 50,97 5,50",
    10: "50,2 91,32 85,69 50,98 15,69 9,32",
    12: "50,3 80,13 96,42 89,71 67,94 33,94 11,71 4,42 20,13",
    20: "50,2 92,25 92,75 50,98 8,75 8,25",
  };
  function paintDie(animate = false) {
    const { side, rolls } = session;
    const val = rolls[0]?.side === side ? rolls[0].value : "–";
    const result = inside("#die");
    result.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${shapes[side]}" fill="#ffcf50" stroke="#0c251e" stroke-width="2.5" stroke-linejoin="round"/><polygon points="${shapes[side]}" transform="translate(7 7) scale(.86)" stroke="#ad7120" fill="none" stroke-width="1.2"/></svg><strong>${val}</strong>`;
    if (animate && !reduced.matches)
      result.animate?.(
        [
          { transform: "rotate(-48deg) scale(.65)" },
          { transform: "rotate(9deg) scale(1.05)" },
          { transform: "none" },
        ],
        { duration: 280, easing: "ease-out" },
      );
    inside("#lastRolls").textContent = rolls.length
      ? "Ostatnie rzuty · " + rolls.map((r) => "D" + r.side + " = " + r.value).join(", ")
      : "Wybierz kostkę i rzuć.";
  }
  dialog.addEventListener("input", (e) => {
    const i = e.target.dataset.person;
    if (i !== undefined) {
      session.names[+i] = e.target.value;
      remember();
    }
  });
  function updateScore(i, n) {
    if (n === session.points[i]) return;
    previousScores = session.points.slice();
    session.points[i] = n;
    const input = inside('[data-points="' + i + '"]');
    input.value = n;
    inside('[data-t="undo"]').disabled = false;
    inside("#scoreStatus").textContent = name(i) + ", " + n + " pkt";
    remember();
  }
  dialog.addEventListener("change", (e) => {
    const i = e.target.dataset.points;
    if (i !== undefined) {
      const n = num(e.target.value, -99999, 99999);
      e.target.value = n;
      updateScore(+i, n);
    }
    if (e.target.id === "teamCount") {
      session.teams = [];
      renderTeams();
      remember();
    }
  });
  dialog.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset,
      a = session;
    if (d.tab) {
      a.tab = d.tab;
      dialog.querySelectorAll("[data-tab]").forEach((t) => t.setAttribute("aria-pressed", t === b));
      renderTool();
      remember();
      return;
    }
    if (d.sides) {
      a.side = +d.sides;
      dialog.querySelectorAll("[data-sides]").forEach((t) => t.setAttribute("aria-pressed", t === b));
      inside('[data-t="roll"]').textContent = "Rzuć D" + a.side;
      paintDie();
      remember();
      return;
    }
    if (d.score !== undefined) {
      const i = +d.score;
      updateScore(i, num(a.points[i] + Number(d.amount), -99999, 99999));
      return;
    }
    switch (d.t) {
      case "exit":
        dialog.close();
        return;
      case "configure":
        configure(fresh(a.id, a.n, a.names));
        return;
      case "cancel":
        render();
        return;
      case "new": {
        const field = inside("#partySize");
        if (!field.reportValidity()) return;
        session = fresh(proposed.id, field.valueAsNumber, proposed.names);
        previousScores = null;
        render();
        return;
      }
      case "time":
        if (a.start) {
          a.ms = elapsed();
          a.start = 0;
        } else a.start = Date.now();
        clockControls();
        break;
      case "zero":
        a.start = 0;
        a.ms = 0;
        clockControls();
        break;
      case "undo":
        if (previousScores) {
          a.points = previousScores;
          previousScores = null;
          renderTool();
          inside("[data-tab=points]").focus({ preventScroll: true });
          inside("#scoreStatus").textContent = "Przywrócono wynik";
        }
        break;
      case "first":
        a.first = Math.floor(Math.random() * a.n);
        inside(".first-result").textContent = name(a.first);
        break;
      case "teams": {
        const n = +inside("#teamCount").value;
        const order = Array.from({ length: a.n }, (_, i) => i);
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [order[i], order[j]] = [order[j], order[i]];
        }
        a.teams = Array.from({ length: n }, () => []);
        order.forEach((v, i) => a.teams[i % n].push(v));
        renderTeams();
        break;
      }
      case "roll":
        a.rolls.unshift({ side: a.side, value: 1 + Math.floor(Math.random() * a.side) });
        a.rolls.length = Math.min(5, a.rolls.length);
        paintDie(true);
        break;
    }
    remember();
  });
  dialog.addEventListener("cancel", (e) => {
    if (proposed) {
      e.preventDefault();
      render();
    }
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    clearInterval(ticker);
    proposed = null;
    if (!modal.open && document.activeElement === document.body && $(".menu").offsetWidth)
      $(".menu").focus({ preventScroll: true });
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-table]");
    if (!b) return;
    openTable(b.dataset.table);
  });
})();
