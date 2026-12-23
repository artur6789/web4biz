"use strict";
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const icon = (name, cls = "") =>
  `<svg class="icon ${cls}" aria-hidden="true" viewBox="0 0 24 24"><use href="#${name}"/></svg>`;
const escapeHtml = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const labels = { a: "Dowolna", b: "Planszowa", c: "Karciana", i: "Imprezowa", m: "Figurkowa", r: "RPG" };
const symbols = ["spark", "board", "cards", "party", "fig", "role"];
const modes = { coop: "Współpraca", vs: "Rywalizacja", team: "Drużyny", story: "Wspólna opowieść" };
const levels = { 1: "Proste", 2: "Średnio trudne", 3: "Złożone" };
const worlds = {
  fantasy: "Fantasy",
  kosmos: "Science fiction",
  kryminal: "Kryminał",
  historia: "Historia",
  natura: "Przyroda",
  przygoda: "Przygoda",
  abstrakcja: "Abstrakcja",
  zabawa: "Humor i zabawa",
};
const mechanics = {
  puzzle: "Układanie",
  ekonomia: "Budowanie i rozwój",
  taktyka: "Taktyka",
  ryzyko: "Ryzyko",
  slowa: "Skojarzenia",
  blef: "Blef",
  dedukcja: "Dedukcja",
  tempo: "Refleks i czas",
  przygoda: "Wyprawy",
  opowiesc: "Odgrywanie ról",
};
const formats = { j: "Jedno spotkanie", k: "Kampania" };
const squads = { s: "Małe oddziały", a: "Gotowe armie", p: "Drużyna bohaterów" };
const setting = { war: "Warhammer", own: "Własne modele (OPR)" };
const master = { yes: "Jest prowadzący", no: "Bez prowadzącego" };
const times = [30, 60, 90, 120, 180, 0];
const timeLabel = (t) =>
  t ? "Do " + (t === 30 ? "30 min" : String(t / 60).replace(".", ",") + " h") : "Bez limitu";
const count = (n) =>
  n === 1
    ? "1 osoba"
    : n + " " + ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n) ? "osoby" : "osób");
const matchesN = (n) =>
  n === 1
    ? "1 pasująca gra"
    : n +
      " " +
      ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n) ? "pasujące gry" : "pasujących gier");
const range = (min, max) => (min === max ? String(min) : min + "–" + max);
const byId = (id) => games.find((g) => g.id === id);
const initial = {
  people: 4,
  time: 0,
  kind: "a",
  mode: "",
  weight: "",
  world: "",
  mechanic: "",
  format: "",
  shelf: false,
  gm: "",
  scale: "",
  setting: "",
  age: "",
  mood: "",
};
let state = { ...initial },
  current = "home",
  listType = "a",
  query = "",
  displayN = 12,
  previousList = 0,
  dialogFrom,
  toastTimer,
  local = true;
let saved = new Set();
try {
  const stored = JSON.parse(localStorage.getItem("turlaj.saved.v1") || "[]");
  if (Array.isArray(stored)) saved = new Set(stored.filter(byId));
} catch {
  local = false;
}
const categories = $("#cats"),
  timeButtons = $("#times"),
  people = $("#peopleInput"),
  modal = $("#dialog");
const opt = (options, selected, head) =>
  '<option value="">' +
  head +
  "</option>" +
  Object.entries(options)
    .map(([v, label]) => `<option value="${v}" ${String(selected) === v ? "selected" : ""}>${label}</option>`)
    .join("");
const field = (key, label, options, head = "Bez znaczenia", source = state) =>
  `<label class="field">${label}<span class="sel"><select data-key="${key}">${opt(options, source[key], head)}</select>${icon("down")}</span></label>`;
const support = (game, n) => n >= game.min && n <= game.max;
function fits(g, s) {
  return (
    (!s.shelf || saved.has(g.id)) &&
    support(g, s.people) &&
    (!s.mood || suitsMood(g, s.mood, s.people)) &&
    (!s.time || g.end <= s.time) &&
    (s.kind === "a" || g.kind.includes(s.kind)) &&
    (!s.weight || g.weight === s.weight) &&
    (!s.world || g.world === s.world) &&
    (!s.mechanic || g.mechanic === s.mechanic) &&
    (!s.mode || (s.people > 1 && g.mode === s.mode)) &&
    (!s.age || (g.age > 0 && g.age <= Number(s.age))) &&
    (!s.format || g.format.includes(s.format)) &&
    (!s.gm || g.gm === s.gm) &&
    (!s.scale || g.scale === s.scale) &&
    (!s.setting ||
      (s.setting === "war" ? ["kt2", "spe", "cp", "whu"] : ["aa", "ot", "quest", "sq"]).includes(g.id))
  );
}
const ideal = (g, n) => g.ideal.includes(n);
function score(g, s) {
  let v = ideal(g, s.people) ? 24 : 0;
  if (s.people === g.max && s.people === g.min) v += 8;
  if (s.time) v += Math.round((9 * g.end) / s.time);
  else if (g.end >= 30 && g.end <= 90) v += 4;
  if (g.kind[0] === s.kind) v += 4;

  if (!s.weight) v += g.weight === "2" ? 2 : g.weight === "1" ? 1 : 0;
  if (!s.format && g.format === "k") v -= 5;
  return v;
}
function find(s = state) {
  const a = games.filter((g) => fits(g, s)).sort((a, b) => score(b, s) - score(a, s));
  if (a.length < 3) return a;
  const out = [];
  while (a.length) {
    const front = out.slice(-2);
    const x = a.findIndex(
      (g) =>
        !front.some((h) => g.mechanic === h.mechanic || (s.kind === "a" && g.kind[0] === h.kind[0])) &&
        score(g, s) >= score(a[0], s) - 4,
    );
    out.push(a.splice(Math.max(0, x), 1)[0]);
  }
  return out;
}
function extra() {
  const r = state.kind === "r",
    m = state.kind === "m";
  const intro = r
    ? "Wlicz osobę prowadzącą do liczby graczy. Czas dotyczy jednej sesji."
    : m
      ? "Uwzględniamy czas gry z przygotowanymi figurkami. Przy każdej propozycji sprawdzisz, czego potrzebujecie."
      : "";
  $("#extra").innerHTML = !(r || m)
    ? ""
    : `<p class="muted">${intro}</p>` +
      (r
        ? field("gm", "Kto prowadzi sesję?", master)
        : field("setting", "Świat i figurki", setting) + field("scale", "Skala rozgrywki", squads)) +
      field("format", "Jedna gra czy kampania?", formats);
}
// Watermelon UI · Filter Disclosure. Stage changes in a native dialog until confirmed.
const more = $("#filters");
const ages = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 5, i + 5 + " lat"]));
const filterNames = {
  mode: modes,
  weight: levels,
  world: worlds,
  mechanic: mechanics,
  age: ages,
  format: formats,
};
let draft;
function visibleKeys() {
  return Object.keys(filterNames).filter((k) => k !== "format" || !["r", "m"].includes(state.kind));
}
function updateDraft() {
  const hits = games.filter((g) => fits(g, draft)).length;
  $("#draftCount").textContent = matchesN(hits);
  updateFilterCounts(draft);
  $("#resetFilters").disabled = !visibleKeys().some((k) => draft[k]) && !draft.shelf;
}
function drawFilters() {
  const labels = {
    mode: "Tryb gry",
    weight: "Trudność zasad",
    world: "Klimat",
    mechanic: "Co lubicie?",
    age: "Wiek najmłodszej osoby",
    format: "Jedna gra czy kampania?",
  };
  $("#more").innerHTML =
    visibleKeys()
      .map((k) =>
        field(k, labels[k], filterNames[k], k === "age" ? "Bez ograniczeń" : "Bez znaczenia", draft),
      )
      .join("") +
    "<small>Filtr wieku pomija gry bez podanego minimum. Dotyczy to zwłaszcza RPG i gier figurkowych.</small>" +
    '<label class="shelf"><input type="checkbox" ' +
    (draft.shelf ? "checked" : "") +
    (!saved.size && !draft.shelf ? " disabled" : "") +
    ">Tylko zapisane gry (" +
    saved.size +
    ")</label>";
  if (state.people === 1) {
    const select = $("#more [data-key=mode]");
    select.options[0].textContent = "Solo";
    select.disabled = true;
  }
  updateDraft();
}
$("#openMore").onclick = () => {
  draft = { ...state };
  drawFilters();
  more.showModal();
  more.scrollTop = 0;
  $("#more").scrollTop = 0;
};
$("#more").onchange = (e) => {
  if (e.target.type === "checkbox") draft.shelf = e.target.checked;
  else draft[e.target.dataset.key] = e.target.value;
  updateDraft();
};
$("#resetFilters").onclick = () => {
  for (const key of visibleKeys()) draft[key] = "";
  draft.shelf = false;
  drawFilters();
  $("#more select:enabled")?.focus();
};
$("#tune").onsubmit = (e) => {
  e.preventDefault();
  state = draft;
  more.close();
  update();
};
more.addEventListener("click", (e) => {
  if (e.target === more) more.close();
});
function update() {
  const n = people.valueAsNumber,
    ok = Number.isInteger(n) && n >= 1 && n <= 30;
  state.people = ok ? n : null;
  starterReset();
  if (ok && n === 1) state.mode = "";
  $("#warn").textContent = ok ? "" : "Wpisz liczbę całkowitą od 1 do 30.";
  people.setAttribute("aria-invalid", !ok);
  $('[data-delta="-1"]').disabled = ok && n === 1;
  $('[data-delta="1"]').disabled = ok && n === 30;
  $$("[data-time]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.time === state.time));
  $$("[data-kind]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.kind === state.kind));
  const hits = ok ? games.filter((g) => fits(g, state)).length : 0;
  updateAvailability(ok, hits);
  const resume = rounds.length > 0 && roundKey === criteriaKey();
  $("#submit span").textContent = ok && !hits ? "Sprawdź opcje" : resume ? "Wróć do gier" : "Dobierz grę";
  $("#submit").disabled = !ok;
  $("#openMore").disabled = !ok;
  const keys = visibleKeys().filter((k) => state[k]);
  if (state.shelf) keys.unshift("shelf");
  $("#filtersN").textContent = keys.length ? "(" + keys.length + ")" : "";
  if (state.mood) keys.unshift("mood");
  $("#active").innerHTML = keys
    .map((k) => {
      const label =
        k === "mood"
          ? moods[state.mood].label
          : k === "shelf"
            ? "Tylko zapisane (" + saved.size + ")"
            : filterNames[k][state[k]];
      return (
        '<button type="button" class="chip" data-unset="' +
        k +
        '" aria-label="Usuń filtr ' +
        label +
        '">' +
        label +
        icon("x", "small") +
        "</button>"
      );
    })
    .join("");
}
function sync() {
  people.value = state.people ?? "";
  oldPeople = people.value;
  extra();
  update();
}
function reactToKind(kind) {
  const item = $(".art ." + { a: "cube", b: "buddy", c: "fan", m: "fan", i: "cube", r: "violet" }[kind]);
  if (!item?.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  item.getAnimations().forEach((a) => a.cancel());
  item.animate(
    [{ transform: "none" }, { transform: "translateY(-13px) rotate(6deg)" }, { transform: "none" }],
    { duration: 270, easing: "cubic-bezier(.22,1,.36,1)" },
  );
}
timeButtons.innerHTML = times
  .map((t) => `<button type="button" data-time="${t}">${timeLabel(t)}</button>`)
  .join("");
categories.innerHTML = Object.entries(labels)
  .map(
    ([k, label], i) =>
      `<button type="button" data-kind="${k}"><svg aria-hidden="true" viewBox="0 0 40 40"><use href="#${symbols[i]}"/></svg><span>${label}</span><small class="available"></small></button>`,
  )
  .join("");
$("#choose").addEventListener("change", (e) => {
  if (e.target.dataset.key) {
    state[e.target.dataset.key] = e.target.value;
    update();
  }
});
people.oninput = update;
$("#choose").addEventListener("submit", (e) => {
  e.preventDefault();
  update();
  if (state.people) {
    dealMotion(() => view("results"));
  } else people.focus();
});
function savedSync() {
  changeNumber($("#savedN"), saved.size);
  $(".saved").classList.toggle("has", !!saved.size);
  $(".saved").setAttribute("aria-label", "Zapisane gry, " + saved.size);
  $$("[data-save]").forEach((b) => {
    const id = b.dataset.save,
      on = saved.has(id);
    b.setAttribute("aria-pressed", on);
    b.setAttribute("aria-label", (on ? "Usuń z zapisanych, " : "Zapisz grę, ") + byId(id).name);
  });
}
function toggleSaved(id) {
  const on = saved.has(id);
  if (state.shelf && (current !== "results" || !modal.open)) rounds = [];
  if (on) saved.delete(id);
  else saved.add(id);
  if (local) {
    try {
      localStorage.setItem("turlaj.saved.v1", JSON.stringify([...saved]));
    } catch {
      local = false;
    }
  }
  savedSync();
  notify(
    (on ? "Usunięto z zapisanych" : "Zapisano grę") + (local ? "" : " na czas tej sesji"),
    on ? id : null,
  );

  if (current === "results" && state.shelf && modal.open && $("[data-again]")) {
    $("[data-again]").disabled = currentHand().ids.filter((id) => saved.has(id)).length < 2;
  }
  if (current === "results" && state.shelf && !modal.open) {
    renderResults();
    ($("#results .heart") || $("#results .empty button") || $("#main")).focus();
  }
  if (current === "saved" && !modal.open) {
    const buttons = $$("#gameList .heart"),
      pos = buttons.findIndex((b) => b.dataset.save === id);
    if (saved.size && !$("#list .controls").hidden) listItems();
    else renderList();
    const next = $$("#gameList .heart");
    (next[Math.min(pos, next.length - 1)] || $("#list .empty button") || $(".find input"))?.focus({
      preventScroll: true,
    });
  }
}
const heart = (g) => `<button class="heart" data-save="${g.id}">${icon("heart")}</button>`;
const type = (g) =>
  g.kind
    .split("")
    .map((k) => (k === "r" ? "RPG" : labels[k]))
    .join(" · ");
const typeMark = (g) => `<span class="mark">${type(g)}</span>`;
const approx = (g) => (g.estimate ? "ok. " : "");
const facts = (g) =>
  `<div class="facts"><span title="Liczba osób przy stole">${icon("people")}${g.min === g.max ? count(g.min) : range(g.min, g.max) + " os."}</span><span>${icon("clock")}${approx(g)}${range(g.start, g.end)} min</span><span>${icon("level")}<span>${levels[g.weight]} zasady</span></span></div>`;
const stages = {
  b: '<use href="#pawn" transform="translate(145 166) rotate(-13) scale(1.13)"/><use href="#dice" transform="translate(237 216) rotate(14) scale(.8)"/>',
  c: '<use href="#redcard" transform="translate(140 162) rotate(-16) scale(1.08)"/><use href="#card" transform="translate(226 175) rotate(12) scale(1.12)"/>',
  r: '<use href="#card" transform="translate(150 165) rotate(-16) scale(1.1)"/><use href="#poly" transform="translate(219 191) rotate(14) scale(1.3)"/>',
  m: '<use href="#sword" transform="translate(177 183) rotate(-43) scale(2.6)" stroke-width="2"/><use href="#sword" transform="translate(176 183) rotate(43) scale(2.6)" stroke-width="2"/>',
  i: '<use href="#pawn" transform="translate(130 165) rotate(-17) scale(1.12)"/><use href="#pawn" style="--deep:#21634d;--tone:#6dbd94" transform="translate(232 190) rotate(17) scale(1.04)"/>',
};
// Original game motifs, deliberately independent of box art and trademarks.
const covers = {
  nature: `<path fill="#397665" d="M66 109 174 47l113 61v130l-109 59-112-62Z"/><path fill="#a2ddee" d="M66 98 174 36l113 61v130l-109 59-112-62Z"/><circle cx="224" cy="106" r="31" fill="#ffce55"/><path fill="#fffdf3" d="M66 189l77-93 55 68 20-20 69 55v28l-109 59-112-62Z"/><path fill="#6887ad" d="m66 189 44-53 11 8 13-9 10 16 15-12 12 9 10-5 17 21 20-20 69 55v28l-109 59-112-62Z"/><path fill="#378465" d="M66 169Q144 184 182 216q37-39 105-49v60l-109 59-112-62Z"/><path fill="#8fc68c" d="M66 224q94-40 221-2v5l-109 59Z"/><path d="M125 232l-38-2 17-28H92l16-27H97l21-40 24 40h-10l20 30h-12l15 27Z" fill="#1b5445"/><path d="m118 204 1 36M95 114h26m38-31h25m-3 124q69 18 2 47" stroke="#fff9dd" stroke-width="6"/><path d="M229 174v51m-23-12 23-58 24 58Z" fill="#f3b332"/>`,
  flight: `<g transform="rotate(39 180 170)"><path fill="#ed6041" d="m166 213-41 47v18l55-16 55 16v-18l-41-47"/><path d="m165 109-108 80v23l117-37m21-66 108 80v23l-117-37" fill="#fff7df"/><path d="m64 184 11-8v29l-11 4zm232 0-11-8v29l11 4z" fill="#e96040"/><path d="M180 31q-25 16-24 63l12 155q2 16 12 19 10-3 12-19l12-155q1-47-24-63Z" fill="#fffdf3"/><path d="M164 82q16-10 32 0v12q-16-9-32 0Z" fill="#287767"/><path d="M180 264v-49" stroke-width="9" stroke="#ef6041"/><path d="M167 113v37m25-37v37" stroke-dasharray="3 8"/></g><path d="m66 226-17 26m56 9-17 28m-15-16-11 16" stroke="#fffdf3" stroke-width="7"/>`,
  search: `<g transform="rotate(-12 163 166)"><rect x="83" y="52" width="166" height="222" rx="9" fill="#f8a836"/><rect x="78" y="46" width="166" height="222" rx="9" fill="#fff8d9"/><path d="M98 73h71m-71 15h104m-104 18h52m-52 108h77m-77 20h103" stroke-width="6"/></g><g transform="rotate(-37 211 150)"><rect x="198" y="195" width="26" height="114" rx="11" fill="#db5839"/><rect x="196" y="211" width="30" height="17" rx="3" fill="#ffce55"/><circle cx="211" cy="136" r="80" fill="#599787"/><circle cx="211" cy="136" r="66" fill="#bceafa"/><path d="M161 128q8-36 37-41" stroke="white" stroke-width="9"/><path d="M190 125c0-35 47-29 46-5q0 11-20 22v8m0 16v1" stroke-width="12"/></g>`,
  city: `<g transform="rotate(-6 180 180)"><path d="M105 257V107h155v150Z" fill="#ef855b"/><path d="M140 112V74h17v18h44v-18h18v38" fill="#f3ab49"/><path d="M179 86V23l46 14-46 17" fill="#ed6040"/><path d="M69 256V129H53V91h24v17h14V91h22v17h14V91h24v38h-13v127m84 0V129h-13V91h24v17h14V91h22v17h14V91h24v38h-16v127" fill="#fff0b7"/><path d="M154 254v-41a26 26 0 0 1 52 0v41m-112-78v-16a9 9 0 1 1 18 0v16Zm151 0v-16a9 9 0 1 1 18 0v16Z" fill="#263d39"/><path d="M70 129h67m85 0h69M164 146h31m-16-16v34M81 211h14m14 14h12m121-18h20m-10 12h26"/><rect x="54" y="249" width="252" height="19" rx="5" fill="#6ba986"/></g>`,
  space: `<g transform="rotate(31 180 163)"><path d="M134 156q-43 26-28 105l50-37m70-68q43 26 28 105l-50-37" fill="#dd5037"/><path d="M153 233q-8 31 27 68 35-37 27-68" fill="#ffce55"/><path d="M180 280v-34" stroke="#ec623d" stroke-width="10"/><path d="M180 33q-79 70-37 185h74q42-115-37-185Z" fill="#fff9df"/><path d="M180 33q-28 23-39 58h78q-11-35-39-58Z" fill="#ed6645"/><circle cx="180" cy="142" r="31" fill="#5c9488"/><circle cx="180" cy="142" r="22" fill="#a5d6ef"/><rect x="145" y="215" width="70" height="21" rx="8" fill="#52907a"/><path d="m165 143 12-14" stroke="#fff" stroke-width="6"/></g><g transform="rotate(-31 80 82)"><circle cx="81" cy="82" r="29" fill="#f9aa51"/><path d="M60 71Q7 82 80 89q80-2 22-18" stroke-width="6"/></g>`,
  words: `<path d="M46 111q0-49 57-49h89q52 0 52 47v46q0 42-49 42h-70l-45 33 4-36q-38-7-38-39Z" fill="#ff825e"/><path d="M131 164q0-38 49-38h88q43 0 43 41v43q0 30-32 35l5 37-45-34h-69q-39 0-39-40Z" fill="#fff6d8"/><path d="M80 107h89m-89 25h27" stroke-width="9"/><g fill="#367760"><circle cx="177" cy="188" r="10"/><circle cx="220" cy="188" r="10"/><circle cx="263" cy="188" r="10"/></g>`,
  tile: `<g transform="rotate(-12 180 168)"><rect x="85" y="78" rx="12" width="204" height="204" fill="#347578"/><rect x="78" y="67" rx="12" width="204" height="204" fill="#fdf9dd"/><g transform="translate(180 169)">${Array.from({ length: 8 }, (_, i) => `<path d="M0 0Q-40-42 0-88Q40-42 0 0Z" transform="rotate(${i * 45})" fill="${i % 2 ? "#689ece" : "#436898"}"/>`).join("")}<circle r="26" fill="#ffbd36"/><circle r="11" fill="#eb6949"/></g></g>`,
};
function painting(g, small = false) {
  const scene =
    {
      "sky-team": "flight",
      azul: "tile",
      bard: "tile",
      splendor: "tile",
      q: "nature",
      carcassonne: "city",
      kingdomino: "city",
      dra: "city",
      brass: "city",
      ti: "city",
    }[g.id] ||
    { natura: "nature", kosmos: "space", kryminal: "search", historia: "city" }[g.world] ||
    (g.mechanic === "slowa" ? "words" : "");
  const drawing = covers[scene] || stages[g.kind[0]];
  const bg = {
    nature: "#ffda7c",
    flight: "#98d5ef",
    tile: "#f1ab8a",
    words: "#a8d9c0",
    space: "#b4b1f1",
    city: "#9ed0d8",
    search: "#ffba7d",
  }[scene];
  return `<div class="paint t-${g.kind[0]}${small ? " little" : ""}" ${bg ? 'style="--paint:' + bg + '"' : ""}><svg viewBox="0 0 360 328" stroke="#1b2926" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#star" transform="translate(299 61)" fill="#fffdf3"/><use href="#star" transform="translate(48 243) scale(.8)" fill="#fffdf3"/><ellipse cx="180" cy="290" rx="120" ry="15" fill="url(#dot)" stroke="none"/>${drawing}</svg></div>`;
}
function explain(g) {
  const s = state;
  const why = [];
  if (s.people === 1)
    why.push(
      g.kind === "r" ? "Grasz i prowadzisz opowieść samodzielnie." : "Ta gra ma wariant dla jednej osoby.",
    );
  else if (g.id === "cascadia")
    why.push(
      "Przy tym składzie każdy rozwija własny krajobraz, a wspólna pula kafelków sprawia, że warto śledzić ruchy innych osób.",
    );
  else if (g.id === "sky-team")
    why.push("To gra wyłącznie dla dwóch osób. Każde z Was ma inne obowiązki, ale wygrywacie tylko razem.");
  else if (g.id === "spe")
    why.push(
      "Gotowe zestawy pozwalają zacząć pojedynek w świecie Warhammera bez długiego dobierania jednostek.",
    );
  else if (g.id === "kt2")
    why.push("W duecie możecie rozegrać potyczkę w świecie Warhammera bez kompletowania dużych armii.");
  else if (g.id === "just-one" && s.people > 3)
    why.push(
      "Na każde hasło możecie zapisać maksymalnie " +
        (s.people - 1) +
        " podpowiedzi. Trzeba przewidzieć, co napiszą pozostali.",
    );
  else if (g.gm === "yes")
    why.push("Wasz skład to jedna osoba prowadząca i drużyna bohaterów (" + (s.people - 1) + " os.).");
  else if (g.gm === "no") why.push("Cała grupa gra bez prowadzącego.");
  else if (g.id === "bl") why.push("Potrzebujecie prowadzącego i " + (s.people - 1) + " graczy.");
  else if (g.mode === "team")
    why.push(
      "Możecie utworzyć dwa zespoły (" +
        Math.floor(s.people / 2) +
        " i " +
        Math.ceil(s.people / 2) +
        " os.).",
    );
  else if (g.min === 2 && g.max === 2) why.push("Gra zaprojektowana dla dwóch osób.");
  else if (g.mode === "coop") why.push("Wszyscy gracie po jednej stronie.");
  else
    why.push(
      ideal(g, s.people)
        ? "Szczególnie polecamy ten tytuł na Wasz skład."
        : "W tym składzie możecie zagrać w podstawową wersję gry.",
    );
  if (s.time) {
    const spare = s.time - g.end;
    why.push(
      spare > 0
        ? "Zostaje około " + spare + " min na przygotowanie i poznanie zasad."
        : "Na grę warto zarezerwować cały dostępny czas.",
    );
  } else if (s.people > 1 && g.mode === "vs" && g.min !== 2) why.push("Każdy gra na własny wynik.");
  return why.join(" ");
}
const tossIcon = '<svg class="toss" viewBox="0 0 40 40" aria-hidden="true"><use href="#toss"/></svg>';
const drawButton = `<button type="button" class="draw" data-draw aria-haspopup="dialog">${tossIcon}<span>Losuj grę</span></button>`;
const feature = (
  g,
  detail = false,
  dialog = false,
  drawn = false,
) => `${painting(g)}<div class="feature t-${g.kind[0]}"><div class="cardtop">${drawn ? `<button type="button" class="draw" data-again>${tossIcon}Losuj ponownie</button>` : typeMark(g)}${heart(g)}</div>${dialog ? '<h2 id="dialogTitle">' + (drawn ? '<span class="sr">Wylosowana gra, </span>' : "") + g.name + "</h2>" : "<h1>" + g.name + "</h1>"}${facts(g)}<p class="pitch">${g.pitch}</p><div class="bits">${detail ? "" : "<p><b>Dlaczego ta gra?</b> " + explain(g) + "</p>"}<p><b>Warto wiedzieć</b> ${g.note}</p></div>
<p class="quiet">${[drawn ? type(g) : "", g.min === 1 ? "Solo lub " + modes[g.mode].toLowerCase() : modes[g.mode], worlds[g.world], mechanics[g.mechanic], g.age ? g.age + "+" : "", g.gm ? master[g.gm] : "", g.scale ? squads[g.scale] : "", g.format === "k" ? "Kampania" : g.format === "jk" ? "Jedna partia lub kampania" : ""].filter(Boolean).join(" · ")}</p>
${g.estimate ? '<p class="quiet">Czas i skład to nasze wskazówki do zaplanowania spotkania. Zależą od scenariusza i doświadczenia grupy.</p>' : ""}
<div class="actions game-actions"><button class="primary mini" data-table="${g.id}" aria-haspopup="dialog">${tossIcon} Gramy!</button>${shareButton(g.id)}<button class="copy-game" aria-label="Kopiuj propozycję" title="Kopiuj propozycję" data-copy="${g.id}">${icon("copy", "small")}<span>Kopiuj</span></button><a class="source" href="${g.link}" target="_blank" rel="noopener noreferrer" aria-label="Strona gry (nowa karta)" title="Strona gry"><span>Strona gry</span> ${icon("arrow", "small")}</a></div><textarea class="manualCopy" aria-label="Tekst do skopiowania" rows="5" hidden></textarea></div>`;
function card(g) {
  const h = "h2";
  return `<article class="game t-${g.kind[0]}">${painting(g, true)}<div class="info">${typeMark(g)}<${h}><button data-open="${g.id}">${g.name}</button></${h}>${facts(g)}</div><p>${g.pitch}</p>${heart(g)}<span aria-hidden="true">${icon("arrow")}</span></article>`;
}
const resetChoice = '<button class="secondary" data-fresh>Zacznij od nowa</button>';
function solutions() {
  const s = state,
    fix = [];
  function suggest(patch, msg) {
    const n = find({ ...s, ...patch }).length;
    if (n > 0)
      fix.push(
        `<li><button class="secondary" data-patch="${escapeHtml(JSON.stringify(patch))}">${msg} · ${n} ${icon("arrow", "small")}</button></li>`,
      );
    return n;
  }
  const oldest = games.filter((g) => fits(g, { ...s, time: 0 })).sort((a, b) => a.end - b.end)[0]?.end;
  if (s.time && oldest > s.time) {
    const t = times.find((t) => t >= oldest) || 0;
    suggest(
      { time: t },
      t ? "Wydłuż czas do " + t + " min" : "Zdejmij limit czasu (potrzeba " + oldest + " min)",
    );
  }
  for (const [key, text] of Object.entries({
    mood: "Pomiń nastrój",
    weight: "Pomiń trudność",
    mechanic: "Pomiń mechanikę",
    mode: "Pomiń tryb gry",
    world: "Pomiń klimat",
    format: "Pomiń liczbę spotkań",
    gm: "Pomiń prowadzenie",
    scale: "Pomiń skalę",
    setting: "Pomiń świat i figurki",
  }))
    if (s[key]) suggest({ [key]: "" }, text);
  if (s.shelf) suggest({ shelf: false }, "Szukaj w całym katalogu");
  if (s.kind !== "a")
    suggest({ kind: "a", scale: "", gm: "", setting: "" }, "Sprawdź wszystkie rodzaje gier");
  if (!fix.length && !s.shelf)
    suggest({ ...initial, people: s.people, time: s.time, age: s.age }, "Zostaw tylko skład, czas i wiek");
  if (!fix.length && !s.shelf)
    suggest({ ...initial, people: s.people, age: s.age }, "Zostaw skład i wiek bez limitu czasu");
  return `<div class="empty paper"><h1>Brak dokładnego dopasowania</h1><p>${s.shelf ? "Wśród zapisanych gier" : "W katalogu"} nie ma gry, która spełnia wszystkie warunki. ${fix.length ? "Zachowaliśmy liczbę osób. Wybierz, co chcesz zmienić." : "Spróbuj zmienić filtry albo podzielić grupę na mniejsze stoliki."}</p><ul>${fix.slice(0, 4).join("")}</ul><div class="actions"><button data-view="home" class="primary mini">Zmień wybór</button>${resetChoice}</div></div>`;
}
// A hand contains at most three IDs. Keep the order and pins of earlier
// hands so "Previous" can restore the exact comparison, even after unpinning.
const handSize = 3;
let rounds = [];
let roundKey = "";
function criteriaKey() {
  return JSON.stringify(Object.keys(initial).map((k) => state[k]));
}
const currentHand = () => rounds.at(-1);
function deal(pool, prior) {
  const pins = prior?.pins.slice() || [];
  let seen = prior?.seen || 0;
  const ids = [];
  for (let i = 0; i < handSize; i++) {
    const old = prior?.ids[i];
    if (pins.includes(old)) ids.push(old);
    else if (seen < pool.length) ids.push(pool[seen++].id);
  }
  // Keep a pinned third card in its column even if only one new game remains.
  const offset = ids.length === 2 && pins.length === 1 && prior.ids[2] === pins[0] ? 1 : 0;
  return { ids, seen, pins, offset, shelfKey: state.shelf ? pool.map((g) => g.id).join("+") : null };
}

const pinSvg =
  '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><g transform="rotate(35 12 12)"><path d="M7 3h10m-9 0v7l-3 3v2h14v-2l-3-3V3m-4 12v7"/></g></svg>';
function optionCard(g, canPin) {
  const kind = current === "results" && g.kind.includes(state.kind) ? state.kind : g.kind[0];
  const hours = (minutes) => String(minutes / 60).replace(".", ",");
  const duration =
    g.start >= 60 && g.end >= 120
      ? range(hours(g.start), hours(g.end)) + " h"
      : range(g.start, g.end) + " min";
  const level = ["", "Proste", "Średnie", "Złożone"][g.weight];
  return `<article class="option" data-game="${g.id}">
    ${painting(g)}
    <div class="option-text">
      <div class="genre">${labels[kind]}<span aria-hidden="true"> · </span>${current === "results" && state.people === 1 ? "Solo" : modes[g.mode]}</div>
      <h2 class="${g.name.length > 26 ? "long-name" : ""}">${g.name}</h2>
      <div class="specs">
        <span>${icon("people", "small")}${range(g.min, g.max)} os.</span>
        <span>${icon("clock", "small")}${approx(g)}${duration}</span>
        <span title="Trudność zasad">${icon("level", "small")}<span class="sr">Zasady</span>${level}</span>
      </div>
      <p>${g.teaser}</p>
    </div>
    <div class="moves">
      ${canPin ? `<button class="pin" data-pin="${g.id}" aria-pressed="false">${pinSvg}<span>Przypnij</span></button>` : ""}
      <button class="read" data-open="${g.id}" aria-haspopup="dialog" aria-label="Szczegóły gry ${escapeHtml(g.name)}">Szczegóły ${icon("arrow", "small")}</button>
    </div>
    ${heart(g)}
  </article>`;
}

function criteria() {
  const s = state;
  return [
    count(s.people),
    s.time ? timeLabel(s.time).toLowerCase() : s.kind === "a" ? "bez limitu czasu" : "",
    s.kind === "a" ? "" : labels[s.kind],
    modes[s.mode],
    worlds[s.world],
    mechanics[s.mechanic],
    levels[s.weight] ? levels[s.weight] + " zasady" : "",
    formats[s.format],
    master[s.gm],
    setting[s.setting],
    squads[s.scale],
    s.age ? "najmłodszy gracz ma " + s.age + " lat" : "",
    s.shelf ? "Zapisane" : "",
    s.mood ? moods[s.mood].label : "",
  ]
    .filter(Boolean)
    .join(" ·\u00a0");
}

function renderResults() {
  const nextKey = criteriaKey();
  if (nextKey !== roundKey) rounds = [];
  roundKey = nextKey;
  const pool = find();
  const last = currentHand();
  if (
    !last ||
    last.seen > pool.length ||
    last.ids.some((id) => !pool.some((g) => g.id === id)) ||
    (state.shelf && last.shelfKey !== pool.map((g) => g.id).join("+"))
  )
    rounds = [deal(pool)];
  const change = `<button class="back" data-view="home">${icon("arrow")} Zmień wybór</button>`;
  if (pool.length < 2) {
    $("#results").innerHTML =
      `<div class="subhead">${change}<span>${criteria()}</span></div>` +
      (pool.length ? `<article class="winner paper">${feature(pool[0])}</article>` : solutions());
    savedSync();
    return;
  }
  const pager = `<div class="flip" role="group" aria-label="Przeglądanie propozycji">
   <span id="progress"></span>
   <button class="previous" data-prev aria-label="Poprzednie propozycje" title="Poprzednie propozycje">${icon("arrow")}</button>
   <button class="primary mini" data-next><span>Następne</span> ${icon("arrow")}</button></div>`;
  $("#results").innerHTML = `<div class="deck-top">
    <h1>Gry dla <em>${state.people === 1 ? "Ciebie" : "Was"}</em></h1>
    <div class="criteria">${change}<span>${criteria()}</span></div>
    ${pool.length > handSize ? pager : ""}
  </div>
  <div id="hand" class="deck" aria-label="Propozycje gier" role="group"></div>
  <div class="deck-tools">
    <div id="pinHint"></div>
    <div class="hand-actions">${drawButton}${shareButton("")}<button id="copyHand" class="share"></button></div>
  </div>
  <div class="manual" hidden><label>Skopiuj i wyślij grupie<textarea readonly rows="3"></textarea></label></div>
  <div class="sr" id="spoken" role="status" aria-atomic="true"></div>`;
  refreshHand(pool);
}

function updatePins() {
  const { pins } = currentHand();
  const end = $("[data-next]")?.classList.contains("restart");
  for (const btn of $$("#hand [data-pin]")) {
    const keep = pins.includes(btn.dataset.pin);
    const verb = keep ? "Odepnij" : "Przypnij";
    btn.setAttribute("aria-pressed", keep);
    btn.setAttribute("aria-label", verb + " grę " + byId(btn.dataset.pin).name);
    btn.querySelector("span").textContent = verb;
    btn.disabled = !keep && pins.length >= handSize - 1;
    btn.hidden = !keep && end;
    btn.closest(".option").classList.toggle("kept", keep);
  }
  const hint = $("#pinHint");
  if (hint && end) {
    hint.textContent = pins.length
      ? "To już wszystkie gry. Zacznij od nowa, żeby wyczyścić przypięcia."
      : "To już wszystkie pasujące gry.";
  } else if (hint && $("#hand [data-pin]")) {
    hint.textContent =
      pins.length === 2
        ? "Dwie gry zostają. Zmieni się tylko trzecia."
        : pins.length === 1
          ? "Przypięta gra zostaje przy kolejnej zmianie."
          : "Przypnij grę, żeby porównać ją z kolejnymi.";
  } else if (hint) hint.textContent = "";
}

function refreshHand(pool, direction = 1) {
  const hand = currentHand();
  const deck = $("#hand");
  const end = hand.seen === pool.length;
  const next = $("[data-next]");
  if (next) {
    const previous = $("[data-prev]");
    previous.setAttribute("aria-disabled", rounds.length === 1);
    next.querySelector("span").textContent = end ? "Od nowa" : "Następne";
    next.setAttribute("aria-label", end ? "Od nowa, wróć do pierwszych propozycji" : "Następne propozycje");
    next.classList.toggle("restart", end);
    $("#progress").textContent = "Pokazano " + hand.seen + " z " + pool.length;
  }
  const entries = hand.ids.map(byId);
  // Reuse pinned cards and controls. Only new games move.
  const replaced = [];
  for (const node of [...deck.children]) if (!hand.ids.includes(node.dataset.game)) node.remove();
  entries.forEach((g, i) => {
    let row = [...deck.children].find((el) => el.dataset.game === g.id);
    if (!row) {
      const tmp = document.createElement("template");
      tmp.innerHTML = optionCard(g, pool.length > handSize);
      row = tmp.content.firstElementChild;
      replaced.push(row);
    }
    if (deck.children[i] !== row) deck.insertBefore(row, deck.children[i] || null);
    row.style.setProperty("--slot", i + 1 + (hand.offset || 0));
  });
  const draw = $("#hand + .deck-tools [data-draw]");
  draw.hidden = entries.length < 2;
  draw.querySelector("span").textContent = entries.length === 2 ? "Losuj z dwóch" : "Losuj z trzech";
  const button = $("#copyHand");
  clearTimeout(button.revert);
  button.classList.remove("copied");
  button.innerHTML =
    icon("copy", "small") + "<span>" + (canRoute ? "Kopiuj link" : "Kopiuj propozycje") + "</span>";
  button.setAttribute(
    "aria-label",
    canRoute ? (entries.length > 1 ? "Kopiuj link do zestawu" : "Kopiuj link do gry") : "Kopiuj propozycje",
  );
  $(".manual").hidden = true;
  updatePins();
  savedSync();
  $("#spoken").textContent =
    entries.map((g) => g.name).join(", ") + ". Pokazano " + hand.seen + " z " + pool.length + ".";
  if (!reduced.matches && !dealing)
    replaced.forEach((item, i) =>
      item.animate?.(
        [
          {
            opacity: 0.4,
            transform: "translate(" + direction * 14 + "px, 4px) rotate(" + direction * 0.75 + "deg)",
          },
          { opacity: 1, transform: "none" },
        ],
        { duration: 195, delay: i * 28, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" },
      ),
    );
}

function turn(direction) {
  const pool = find();
  if (!currentHand() || !pool.length) return;
  if (direction < 0) {
    if (rounds.length === 1) return;
    rounds.pop();
  } else if (currentHand().seen === pool.length) {
    rounds = [deal(pool)];
  } else rounds.push(deal(pool, currentHand()));
  refreshHand(pool, direction);
  snapshot();
}

function pinGame(id) {
  const hand = currentHand();
  if (hand.pins.includes(id)) hand.pins = hand.pins.filter((x) => x !== id);
  else if (hand.pins.length < handSize - 1) hand.pins.push(id);
  updatePins();
  snapshot();
}
function parseSelection(raw) {
  if (!raw) return [];
  const ids = raw.split("+");
  if (ids.length > handSize || new Set(ids).size !== ids.length || !ids.every(byId)) return [];
  return ids.map(byId);
}
function displayShared() {
  const entries = parseSelection(sharedId);
  const back = `<div class="subhead"><button class="back" data-view="home">${icon("arrow")} Dobierz grę</button></div>`;
  $("#results").innerHTML =
    back +
    (entries.length === 1
      ? `<article class="winner paper">${feature(entries[0], true)}</article>`
      : `<div class="shared-heading"><h1 class="shared-title">Do wyboru</h1>${drawButton}</div><div class="deck">${entries.map((g) => optionCard(g, false)).join("")}</div>`);
}
// A fresh draw starts a small shuffle bag. Exhaust it before repeating any game.
let drawKey = "",
  lastDraw = "",
  remaining = [];
function drawOne(source) {
  if (!source?.isConnected) return;
  const ids =
    current === "direct"
      ? parseSelection(sharedId).map((g) => g.id)
      : currentHand().ids.filter((id) => !state.shelf || saved.has(id));
  if (ids.length < 2) return;
  const key = ids.join("+");
  if (key !== drawKey) {
    drawKey = key;
    lastDraw = "";
    remaining = [];
  }
  if (!remaining.length) remaining = ids.slice();
  const possible = remaining.filter((id) => id !== lastDraw);
  const chosen = possible[Math.floor(Math.random() * possible.length)];
  remaining = remaining.filter((id) => id !== chosen);
  lastDraw = chosen;
  const repeat = modal.open;
  show(feature(byId(chosen), current === "direct", true, true), source);
  if (repeat) $("#dialog [data-again]").focus({ preventScroll: true });
  if (!reduced.matches) {
    $("#dialog .toss").animate?.([{ transform: "rotate(-100deg) scale(.8)" }, { transform: "none" }], {
      duration: 280,
      easing: "cubic-bezier(.22,1,.36,1)",
    });
    $("#dialog .paint svg").animate?.(
      [
        { transform: "scale(.9) rotate(-5deg)", opacity: 0.4 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 220, easing: "ease-out" },
    );
  }
}

async function shareHand(button) {
  const ids = currentHand().ids;
  const txt = canRoute
    ? location.href.split("#")[0] + "#gra/" + ids.join("+")
    : ids.map((id) => invite(byId(id))).join("\n\n");
  try {
    await navigator.clipboard.writeText(txt);
    if (button.isConnected && ids === currentHand()?.ids) {
      copyConfirm(button);
      $("#spoken").textContent = canRoute ? "Skopiowano link." : "Skopiowano propozycje.";
    }
  } catch {
    if (!button.isConnected || ids !== currentHand()?.ids) return;
    const box = $(".manual");
    if (!box) return;
    box.hidden = false;
    const input = box.querySelector("textarea");
    input.value = txt;
    input.focus();
    input.select();
  }
}
document.addEventListener("keydown", (e) => {
  if (
    current !== "results" ||
    !$("#hand") ||
    !$("[data-next]") ||
    $("dialog[open]") ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.shiftKey ||
    e.repeat ||
    e.target.matches("input,select,textarea")
  )
    return;
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  e.preventDefault();
  const dir = e.key === "ArrowRight" ? 1 : -1;
  $(dir === 1 ? "[data-next]" : "[data-prev]").focus({ preventScroll: true });
  turn(dir);
});

function renderList() {
  const on = current === "saved";
  const back =
    previousList === "results"
      ? "Wróć do propozycji"
      : previousList === "direct"
        ? "Wróć do gry"
        : "Wróć do wyboru";
  $("#list").innerHTML =
    `<div class="subhead"><button class="back" data-view="${previousList || "home"}">${icon("arrow")} ${back}</button></div><h1 class="result-title">${on ? "Zapisane gry" : "Katalog gier"}</h1>${on && saved.size ? `<div class="shelf-links"><p class="muted">${local ? "Lista zapisana w tej przeglądarce." : "Lista jest dostępna do odświeżenia strony."}</p><button class="mini primary" data-choose-saved>Dobierz z zapisanych ${icon("arrow", "small")}</button></div>` : ""}` +
    `
 <div class="controls" ${on && !saved.size ? "hidden" : ""}><label class="find">${icon("search")}<input type="search" aria-label="Wyszukaj grę" placeholder="Szukaj po tytule…" enterkeyhint="search" value="${escapeHtml(query)}"></label><label class="field"><span class="sel"><select aria-label="Rodzaj gry" id="listKind">${opt(Object.fromEntries(Object.entries(labels).slice(1)), listType, "Wszystkie rodzaje")}${""}</select>${icon("down")}</span></label></div>
 <div id="gameList"></div>`;
  $(".find input").oninput = (e) => {
    query = e.target.value;
    displayN = 12;
    listItems();
  };
  $("#listKind").onchange = (e) => {
    listType = e.target.value || "a";
    displayN = 12;
    listItems();
  };
  listItems();
}
const norm = (s) =>
  s
    .toLocaleLowerCase("pl")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l")
    .replace(/[^a-z0-9]/g, "");
const aliases = {
  cascadia: "Cascadia",
  sta: "Wingspan",
  ti: "Ticket to Ride USA",
  sm: "Stone Age",
  az: "Settlers of Catan",
  qu: "The Quacks of Quedlinburg",
  z: "Legends of Andor",
  pandemic: "Pandemic Legacy Season 1",
  capt: "Captain Sonar",
  aaa: "Next Station London",
  "7-wonders": "7 Wonders",
  "7-wonders-duel": "7 Wonders Duel",
  cr: "The Crew The Quest for Planet Nine",
  six: "6 nimmt!",
  love: "Love Letter",
  "just-one": "Just One",
  codenames: "Codenames",
  dn: "DND Dungeons and Dragons D&D",
  whfr: "WFRP",
  cp: "Warhammer 40k Combat Patrol",
  kt2: "Warhammer 40k Kill Team",
  spe: "AoS Warhammer Spearhead",
  pa: "Ostrza w mroku",
};
function listItems() {
  const words = query.trim().split(/\s+/).map(norm).filter(Boolean);
  function matchesTitle(g) {
    const spellings = [norm(g.name), norm(aliases[g.id] || "")];
    return words.every((word) => spellings.some((name) => name.includes(word)));
  }
  const a = games
    .filter(
      (g) =>
        (current !== "saved" || saved.has(g.id)) &&
        (listType === "a" || g.kind.includes(listType)) &&
        matchesTitle(g),
    )
    .sort((a, b) => a.name.localeCompare(b.name, "pl", { numeric: true }));
  const target = $("#gameList");
  if (current === "saved" && !saved.size)
    target.innerHTML =
      '<div class="empty paper"><h2>Tu trafią ulubione gry</h2><p>Wybierz serce przy tytule, żeby łatwo znaleźć go na kolejne spotkanie.</p><button class="primary mini" data-view="all">Przejrzyj gry</button></div>';
  else if (!a.length)
    target.innerHTML =
      '<div class="empty paper"><h2>Nie ma takiej gry na liście</h2><p>Sprawdź tytuł lub spróbuj innego rodzaju gry.</p><button class="secondary" data-clear>Wyczyść wyszukiwanie</button></div>';
  else
    target.innerHTML = `<p class="muted" role="status">${matchesN(a.length)}</p><div class="grid">${a.slice(0, displayN).map(card).join("")}</div>${a.length > displayN ? '<button class="secondary center" data-load>Pokaż kolejne ' + Math.min(12, a.length - displayN) + "</button>" : ""}`;
  savedSync();
}
const help = `<article class="help"><h2 id="dialogTitle">Jak dobieramy gry?</h2>
<p>Porównujemy Twój wybór z katalogiem ${games.length} tytułów i formatów gry. Każdą grę opisaliśmy pod kątem tego, jak wygląda rozgrywka przy stole.</p>
<h3>Najpierw warunki przy stole</h3>
<p>Podaj liczbę wszystkich osób, także prowadzącego. Przyjmujemy maksymalny podany czas partii lub sesji. Na naukę zasad, rozłożenie gry i przygotowanie modeli dolicz czas osobno.</p>
<p>Każdy wybrany filtr jest obowiązkowy. Gdy wpiszesz jedną osobę, automatycznie wybierzemy tryb solo. Wiek dotyczy wskazanego wydania.</p>
<h3>Dlaczego akurat ten tytuł?</h3>
<p>Premiujemy gry, które szczególnie polecamy w podanym składzie, w tym tytuły stworzone dla dwóch osób. Potem liczą się dopasowanie czasu, rodzaj gry i próg wejścia. Wśród podobnie ocenionych opcji pokazujemy też inne mechaniki.</p>
<p>Preferowany skład i trudność to nasza ocena. Oznaczenie „ok.” wskazuje szacunkowy czas. Przy RPG i bitewniakach proponujemy konkretny wariant i wielkość grupy. Pojedyncze spotkanie może być przygodą w większej kampanii.</p>
<h3>Nastrój i tryb wieczoru</h3><p>Nastrój to dodatkowy filtr według naszej oceny charakteru gry. Liczby przy rodzajach gier zmieniają się razem z wyborem. Księżyc włącza ciemne tło. Przycisk „Gramy!” otwiera stoper, punktację, losowanie i kostki. Do partii wrócisz przez „Przy stole”. Wyniki zostają w tej karcie przeglądarki do jej zamknięcia.</p>
<h3>Co robi pinezka?</h3>
<p>Gdy pasują więcej niż trzy gry, przypnij do dwóch tytułów. Przycisk „Następne” wymieni pozostałe. Serce zapisuje grę na później. Link do zestawu otwiera widoczne gry w tej samej kolejności. Jeśli trudno Wam się zdecydować, wylosujcie jedną z nich przyciskiem z kostką.</p>
<h3>Skąd pochodzą dane?</h3>
<p>Zakres filtrów opiera się m.in. na <a href="https://boardgamegeek.com/advsearch/boardgame" target="_blank" rel="noopener noreferrer">wyszukiwarce BoardGameGeek</a>. Inspiracją do wyboru tytułów były <a href="https://boardgamegeek.com/browse/boardgame" target="_blank" rel="noopener noreferrer">ranking BGG</a> i <a href="https://www.spiel-des-jahres.de/en/games/" target="_blank" rel="noopener noreferrer">baza Spiel des Jahres</a>. Dla każdego tytułu podajemy link do wydawcy, autora lub opisu jury. Część materiałów jest po angielsku.</p>
<p>Lista zapisanych gier zostaje w tej przeglądarce. Sercem dodasz grę do swojej kolekcji. W dodatkowych filtrach możesz ograniczyć wybór do tej listy.</p></article>`;
function show(body, source) {
  if (canRoute) {
    const gameId = source.dataset.open;
    const overlay = gameId
      ? { gameId }
      : source.hasAttribute("data-draw")
        ? { draw: lastDraw }
        : { help: true };
    if (!history.state?.overlay) {
      snapshot();
      history.pushState({ ...capture(), overlay }, "");
    } else {
      history.replaceState({ ...capture(), overlay }, "");
    }
  }
  dialogFrom = source;
  $("#body").innerHTML = body;
  savedSync();
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $("#dialog .close").focus({ preventScroll: true });
}
modal.onclose = () => {
  if (modal.open) return;
  if (
    current === "results" &&
    state.shelf &&
    dialogFrom?.isConnected &&
    currentHand()?.ids.some((id) => !saved.has(id))
  ) {
    rounds = [];
    renderResults();
    ($("#results .read") || $("#main")).focus({ preventScroll: true });
  } else if (
    current === "saved" &&
    dialogFrom?.isConnected &&
    dialogFrom?.dataset.open &&
    !saved.has(dialogFrom.dataset.open)
  ) {
    renderList();
    ($("#list [data-open]") || $("#list .empty button") || $("#main")).focus({ preventScroll: true });
  } else if (dialogFrom?.isConnected) dialogFrom.focus({ preventScroll: true });
  if (modal.contains($("#message"))) document.body.append($("#message"));
  $("#body").innerHTML = "";
};
function menu(open) {
  $("nav").classList.toggle("open", open);
  $(".menu").setAttribute("aria-expanded", open);
  $(".menu").setAttribute("aria-label", open ? "Zamknij menu" : "Menu");
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("nav").classList.contains("open")) {
    menu(false);
    $(".menu").focus();
  }
});
matchMedia("(max-width: 710px)").addEventListener?.("change", () => menu(false));
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) menu(false);
});
// Navigation stores choices locally. A shared URL only identifies a game.
let sharedId;
const hashes = { home: "wybor", results: "propozycje", all: "katalog", saved: "zapisane" };
function capture() {
  return {
    turlaj: 1,
    current,
    filters: { ...state },
    query,
    listType,
    displayN,
    rounds,
    roundKey,
    previousList,
    sharedId,
    scroll: window.scrollY,
  };
}
function snapshot() {
  if (!canRoute) return;
  history.replaceState({ ...capture(), overlay: modal.open ? history.state?.overlay : null }, "");
}
function pushView() {
  if (!canRoute) return;
  const path = current === "direct" ? "gra/" + sharedId : hashes[current];
  history.pushState(capture(), "", "#" + path);
}
function view(next, patch = null) {
  snapshot();
  if (patch) {
    rounds = [];
    state = { ...state, ...patch };
  }
  if (["saved", "all"].includes(next)) {
    if (["home", "results", "direct"].includes(current)) previousList = current;
    listType = "a";
    query = "";
    displayN = 12;
  }
  if (next === current && ["home", "all", "saved"].includes(next) && !patch) {
    renderView(next);
    snapshot();
    return;
  }
  renderView(next);
  pushView();
}
function renderView(next, scroll = 0, focus = true) {
  clearTimeout(toastTimer);
  clearNotice();
  if (focus) glide($("nav"), "aria-current");
  current = next;
  starterReset();
  const region = next === "saved" || next === "all" ? "list" : next === "direct" ? "results" : next;
  for (const section of ["home", "results", "list"]) $("#" + section).hidden = section !== region;
  $$("nav [data-view],.saved").forEach((b) => {
    if (b.dataset.view === next || (b.dataset.view === "home" && next === "results"))
      b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  if (region === "results") {
    if (next === "direct") displayShared();
    else renderResults();
  }
  if (region === "list") renderList();
  if (next === "home") sync();
  savedSync();
  document.title = {
    home: "Turlaj! — W co dziś gramy?",
    all: "Katalog gier · Turlaj!",
    saved: "Zapisane gry · Turlaj!",
    results: "Propozycje · Turlaj!",
    direct: (byId(sharedId)?.name || "Gry do wyboru") + " · Turlaj!",
  }[next];
  if (focus) $("#main").focus({ preventScroll: true });
  window.scrollTo({ top: scroll, behavior: "instant" });
}
function restore(h, focus = false) {
  menu(false);
  if (modal.open) modal.close();
  if (more.open) more.close();
  for (const popup of $$("#moodDialog[open],#table[open]")) popup.close();
  const route = location.hash.slice(1);
  const valid =
    h?.turlaj === 1 &&
    ((!route && h.current === "home") ||
      route === (h.current === "direct" ? "gra/" + h.sharedId : hashes[h.current]));
  sharedId = route.startsWith("gra/") ? route.slice(4) : valid ? h.sharedId : null;
  state = valid ? { ...initial, ...h.filters } : { ...initial };
  previousList = valid ? h.previousList : "home";
  rounds = valid && Array.isArray(h.rounds) ? h.rounds.map((r) => ({ ...r, pins: [...r.pins] })) : [];
  roundKey = valid ? h.roundKey || criteriaKey() : "";
  query = valid ? h.query : "";
  listType = valid ? h.listType : "a";
  displayN = valid ? h.displayN : 12;
  let dest =
    parseSelection(sharedId).length && route.startsWith("gra/")
      ? "direct"
      : Object.keys(hashes).find((k) => hashes[k] === route) || "home";
  if (dest === "results" && !valid) dest = "home";
  renderView(dest, valid ? h.scroll : 0, focus);
  if (!valid || !h.overlay) return;
  // Forward and reload can restore a detail without drawing again.
  const overlay = h.overlay;
  const game = byId(overlay.gameId || overlay.draw);
  const source = overlay.draw
    ? $("#results [data-draw]")
    : $$("[data-open]").find((el) => el.dataset.open === overlay.gameId && el.offsetWidth);
  if (overlay.help) show(help, $("nav").offsetWidth ? $("nav [data-help]") : $(".menu"));
  else if (game && source?.offsetWidth)
    show(feature(game, current !== "results", true, !!overlay.draw), source);
  else snapshot();
}
const canRoute = location.protocol === "http:" || location.protocol === "https:";
if (canRoute) {
  history.scrollRestoration = "manual";
  window.addEventListener("popstate", (e) => {
    if (modal.open && !e.state?.overlay && e.state?.current === current) {
      if ($("#table").open) $("#table").close();
      detailMotion(dialogFrom, () => modal.close(), true);
      return;
    }
    restore(e.state, true);
  });
  window.addEventListener("pagehide", snapshot);
  modal.addEventListener("cancel", (e) => {
    if (history.state?.overlay) {
      e.preventDefault();
      dismissDetails();
    }
  });
}
function dismissDetails() {
  if (canRoute && history.state?.overlay) history.back();
  else detailMotion(dialogFrom, () => modal.close(), true);
}
$(".skip").addEventListener("click", (e) => {
  e.preventDefault();
  $("#main").focus({ preventScroll: true });
  window.scrollTo(0, 0);
});
function changePlayers(change) {
  const val = Number.isFinite(people.valueAsNumber) ? Math.round(people.valueAsNumber) : 0;
  people.value = Math.min(30, Math.max(1, val + change));
  update();
  rollPlayers();
  const piece = $(".buddy");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && piece.animate) {
    piece.getAnimations().forEach((a) => a.cancel());
    piece.animate(
      [
        { transform: "translate(0)" },
        { transform: "translateY(-13px) rotate(" + change * 4 + "deg)" },
        { transform: "translate(0)" },
      ],
      { duration: 280, easing: "cubic-bezier(.22,1,.36,1)" },
    );
  }
}
function invite(g) {
  return (
    "Może zagramy w „" +
    g.name +
    "”? " +
    range(g.min, g.max) +
    " os. · " +
    approx(g) +
    range(g.start, g.end) +
    " min. " +
    g.pitch +
    "\n" +
    (canRoute ? location.href.split("#")[0] + "#gra/" + g.id : g.link)
  );
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!e.target.closest(".menu")) menu(false);
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dismissDetails();
  }
  if (!b) return;
  const d = b.dataset;
  if (b.matches(".menu")) {
    const open = !$("nav").classList.contains("open");
    menu(open);
    if (open && e.detail === 0) $("nav button").focus();
    return;
  }
  if (b.matches(".close"))
    return b.closest("dialog") === modal ? dismissDetails() : b.closest("dialog").close();
  if (d.view) return view(d.view);
  if ("help" in d)
    return show(help, b.closest("nav") && getComputedStyle($("nav")).display === "none" ? $(".menu") : b);
  if ("draw" in d) return drawOne(b);
  if ("again" in d) return drawOne(dialogFrom);
  if (d.save) {
    pulseHeart(b);
    return toggleSaved(d.save);
  }
  if (d.copy) {
    const txt = invite(byId(d.copy));
    try {
      await navigator.clipboard.writeText(txt);
      copyConfirm(b);
    } catch {
      if (!b.isConnected) return;
      const field = b.closest(".feature").querySelector(".manualCopy");
      field.hidden = false;
      field.value = txt;
      field.focus();
      field.select();
      b.querySelector("span").textContent = "Skopiuj zaznaczony tekst";
    }
    return;
  }
  if (d.open) {
    const g = byId(d.open);
    detailMotion(b, () => show(feature(g, current !== "results", true), b));
    return;
  }
  if (d.delta) return changePlayers(+d.delta);
  if (d.time !== undefined) {
    glide(timeButtons, "aria-pressed");
    state.time = +d.time;
    return update();
  }
  if (d.kind) {
    if (d.kind === state.kind) return;
    state.kind = d.kind;
    state.gm = "";
    state.scale = "";
    state.setting = "";
    extra();
    update();
    reactToKind(d.kind);
    return;
  }

  if (d.unset) {
    state[d.unset] = d.unset === "shelf" ? false : "";
    update();
    $(d.unset === "mood" ? "#openMood" : "#openMore").focus({ preventScroll: true });
    return;
  }
  if ("chooseSaved" in d) {
    view("home", { shelf: true });
    $("#choose").scrollIntoView({ block: "nearest" });
    return;
  }
  if ("fresh" in d) return view("home", initial);
  if ("prev" in d) return turn(-1);
  if ("next" in d) return turn(1);
  if (d.pin) return pinGame(d.pin);
  if (b.id === "copyHand") return shareHand(b);
  if (d.patch) return view("results", JSON.parse(d.patch));
  if ("clear" in d) {
    query = "";
    listType = "a";
    renderList();
    $(".find input").focus();
    return;
  }
  if ("load" in d) {
    const start = displayN;
    displayN += 12;
    listItems();
    const t = $$("#gameList [data-open]")[start];
    t?.focus({ preventScroll: true });
    t?.scrollIntoView({ block: "center" });
  }
});

// Watermelon UI · Continuous Tabs. Transfer the selected surface between buttons.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function glide(container, attr) {
  const prev = container.querySelector("[" + attr + '="true"],[' + attr + '="page"]');
  if (!prev || reduced.matches || !prev.offsetWidth || !prev.animate) return;
  const from = prev.getBoundingClientRect();
  requestAnimationFrame(() => {
    const next = container.querySelector("[" + attr + '="true"],[' + attr + '="page"]');
    if (!next || next === prev || !from.width) return;
    const to = next.getBoundingClientRect();
    if (!to.width || Math.abs(to.y - from.y) > 4) return;
    const panel = document.createElement("span");
    panel.className = "slider";
    panel.ariaHidden = "true";
    next.append(panel);
    const x = from.x - to.x + (from.width - to.width) / 2;
    panel.animate(
      [{ transform: "translateX(" + x + "px) scaleX(" + from.width / to.width + ")" }, { transform: "none" }],
      { duration: 218, easing: "cubic-bezier(.22,1,.36,1)" },
    ).onfinish = () => panel.remove();
  });
}
// Watermelon UI · Copy Confirm. Keep the two labels in the same footprint.
function copyConfirm(button) {
  if (!button.classList.contains("copied"))
    button.dataset.copyLabel = button.querySelector("span").textContent;
  const swap = (done) => {
    button.classList.toggle("copied", done);
    if (button.classList.contains("copy-game"))
      button.setAttribute("aria-label", done ? "Skopiowano" : "Kopiuj propozycję");
    button.innerHTML =
      icon(done ? "check" : "copy", "small") +
      "<span>" +
      (done ? "Skopiowano" : button.dataset.copyLabel) +
      "</span>";
  };
  swap(true);
  clearTimeout(button.revert);
  button.revert = setTimeout(() => swap(false), 1800);
}
$("#toTop").onclick = () => {
  $("#main").focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: reduced.matches ? "instant" : "smooth" });
};
function starterReset() {
  const n = state.people;
  $("#rollLabel").textContent = n === 1 ? "Grasz solo" : "Kto zaczyna?";
  $("#roll").textContent = n > 1 ? "Losuj · " + count(n) : n === 1 ? "Dobierz grę solo" : "Podaj liczbę osób";
}
$("#roll").onclick = () => {
  const n = state.people;
  if (!n) {
    view("home");
    people.focus();
    return;
  }
  if (n === 1) {
    view("results");
    return;
  }
  const winner = 1 + Math.floor(Math.random() * n);
  $("#rollLabel").textContent = "Zaczyna gracz " + winner;
  $("#roll").textContent = "Losuj ponownie";
  if (reduced.matches) return;
  const die = $("#shaker");
  die.getAnimations().forEach((a) => a.cancel());
  die.animate(
    [
      { transform: "none" },
      { transform: "translateY(-13px) rotate(201deg)", offset: 0.53 },
      { transform: "rotate(360deg)" },
    ],
    { duration: 405, easing: "cubic-bezier(.3,.06,.22,1)" },
  );
};
// The board stays still. Only the four foreground pieces follow the pointer.
const scene = $(".artbox");
const layers = [".fan", ".cube", ".buddy", ".violet"].map((s) => scene.querySelector(s));
let frame;
function movePieces(x, y) {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    layers.forEach((piece, i) => {
      const depth = [-5, 6, 9, 13][i];
      piece.style.translate = x * depth + "px " + y * depth * 0.68 + "px";
    });
  });
}
scene.addEventListener("pointermove", (ev) => {
  if (reduced.matches || ev.pointerType !== "mouse") return;
  const box = scene.getBoundingClientRect();
  movePieces(((ev.clientX - box.left) * 2) / box.width - 1, ((ev.clientY - box.top) * 2) / box.height - 1);
});
scene.addEventListener("pointerleave", () => movePieces(0, 0));
reduced.addEventListener?.("change", () => movePieces(0, 0));

$("#total").textContent = games.length;
document.addEventListener("DOMContentLoaded", () => restore(history.state));
