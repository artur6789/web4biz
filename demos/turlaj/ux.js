"use strict";
// Editorial categories complement, and never override, the hard filters.
const moods = {
  laugh: {
    label: "Pośmiać się",
    ids: "qu camel-up magic-maze space ca six just-one dixit skull lane hun bear laser rpg2",
    art: '<path fill="#ffce55" d="M37 9C19 1 4 15 6 29s21 22 33 12C51 32 49 14 37 9Z"/><path d="m13 23 5-4 4 4m7-3 4-5 5 3"/><path fill="#18372e" d="M15 30q14 1 23-6-2 17-13 15-7-1-10-9Z"/><path fill="#f57b54" d="M21 37q4-6 11-2-3 7-11 2Z"/>',
  },
  think: {
    label: "Pokombinować",
    ids: "cascadia azul sky-team carcassonne kingdomino brass forest sta ti az sm dorfromantik-the-board-game mic z pandemic space capt aaa 7-wonders 7-wonders-duel splendor cr hanabi sea-salt-paper scout love bard codenames lead bl spe kt2 cp whu moon aa ot quest sq",
    art: '<path fill="#99d5ef" d="m6 11 13-2q-5-8 3-8t5 8l13-2 2 13q10-6 9 2t-8 5l2 13-14 3q4-11-4-10t-3 11l-14 2-2-14q9 3 8-4t-9-3Z"/><path d="m11 15 7-1" stroke="white"/>',
  },
  together: {
    label: "Współpracować",
    ids: "sky-team dorfromantik-the-board-game mic z pandemic magic-maze space capt cr hanabi the-mind just-one codenames lead lane hun bl quest sq dn whfr bear laser q ir star pa",
    art: '<path d="M6 17q-2-7 6-7l29-2q8 0 6 8l-1 18q-1 7-8 7l-21 1-9 7 1-10q-3-1-3-7Z" fill="#9ad7b2"/><path fill="#f97053" d="M26 34C8 23 20 11 26 20c7-10 18 2 0 14Z"/>',
  },
  duel: {
    label: "Poprzeszkadzać sobie",
    ids: "azul carcassonne forest ti az ca capt 7-wonders-duel scout six love skull hun bl spe kt2 cp whu moon aa ot",
    art: '<path fill="#f58460" d="M5 5 18 8l25 29-5 6L8 16Z"/><path d="m30 43 13-12m0 12 4 4" stroke-width="4"/><path fill="#fed76a" d="m46 4-2 13-29 26-6-6L33 8Z"/><path d="m8 31 13 13m-11-2-5 5" stroke-width="4"/>',
  },
  easy: {
    label: "Odpocząć przy grze",
    ids: "cascadia kingdomino dra sta ti camel-up dorfromantik-the-board-game ca splendor the-mind six love bard just-one dixit lead lane",
    art: '<path fill="#c6aff9" d="M22 5A21 21 0 1 0 46 32Q18 36 22 5Z"/><path fill="#ffce55" d="m36 4 3 8 8 3-8 2-3 9-3-8-7-3 7-3Z"/><path d="M11 27q2 5 7 7" stroke="white"/>',
  },
  quest: {
    label: "Przeżyć przygodę",
    ids: "sky-team forest ti mic z pandemic magic-maze space capt cr lane bl spe kt2 cp whu moon aa ot quest sq dn whfr bear laser rpg2 q ir star pa",
    art: '<circle cx="26" cy="27" r="20" fill="#edb24c"/><circle cx="26" cy="27" r="16" fill="#fff3cd"/><path fill="#f38464" d="M37 13 29 30 16 41 22 25Z"/><path fill="#61b792" d="m22 25 7 5-13 11Z"/><path d="M24 7q-2-7 4-5 3 0 1 5"/>',
  },
};
for (const m of Object.values(moods)) m.games = new Set(m.ids.split(" "));
function suitsMood(g, key, n) {
  return (n !== 1 || !["together", "duel"].includes(key)) && !!moods[key]?.games.has(g.id);
}
const gameCount = (s) => games.filter((g) => fits(g, s)).length;
const gamesN = (n) => (n === 1 ? "1 gra" : matchesN(n).includes("pasujące ") ? n + " gry" : n + " gier");
function kindState(s, kind) {
  return s.kind === kind ? s : { ...s, kind, gm: "", setting: "", scale: "" };
}
function changeNumber(el, value) {
  const next = String(value);
  if (el.textContent === next) return;
  el.textContent = next;
  if (reduced.matches || !el.offsetWidth) return;
  el.getAnimations?.().forEach((a) => a.cancel());
  el.animate?.(
    [
      { opacity: 0.4, transform: "translateY(4px)" },
      { opacity: 1, transform: "none" },
    ],
    { duration: 165, easing: "ease-out" },
  );
}
function updateFilterCounts(source) {
  for (const el of $$("#more select,#extra select")) {
    const key = el.dataset.key;
    for (const opt of el.options) {
      const base = (opt.dataset.base ||= opt.textContent);
      const value = opt.value;
      const n = gameCount({ ...source, [key]: value });
      opt.textContent = value ? base + " (" + n + ")" : base;
    }
  }
}
const moodDialog = $("#moodDialog");
$("#openMood").onclick = () => {
  $("#moodOptions").innerHTML = Object.entries(moods)
    .map(([key, m]) => {
      const hits = gameCount({ ...state, mood: key });
      return `<button type="button" class="mood-choice" aria-pressed="${key === state.mood}" data-mood="${key}"><svg aria-hidden="true" viewBox="0 0 52 52">${m.art}</svg><strong>${m.label}</strong><small>${gamesN(hits)}</small></button>`;
    })
    .join("");
  moodDialog.querySelector(".clear-mood").textContent = state.mood ? "Usuń nastrój" : "Dowolny nastrój";
  moodDialog.showModal();
};
moodDialog.addEventListener("click", (e) => {
  const choice = e.target.closest("[data-mood]");
  if (choice) {
    state.mood = choice.dataset.mood === state.mood ? "" : choice.dataset.mood;
    moodDialog.close();
    update();
  } else if (e.target === moodDialog) {
    const b = moodDialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      moodDialog.close();
  }
});
function updateAvailability(ok, hits) {
  $("#openMood").disabled = !ok;
  $("#openMood").classList.toggle("chosen", !!state.mood);
  changeNumber($("#matches"), ok ? matchesN(hits) : "");
  for (const button of $$("#cats button")) {
    const n = ok ? gameCount(kindState(state, button.dataset.kind)) : 0;
    changeNumber(button.querySelector("small"), ok ? gamesN(n) : "–");
    button.classList.toggle("none-left", ok && !n);
  }
  if (ok) updateFilterCounts(state);
  const hint = $("#advice");
  hint.hidden = true;
  if (!ok) return;
  let suggestion = null;
  if (state.time) {
    for (const time of times.filter((t) => t > state.time)) {
      const more = gameCount({ ...state, time }) - hits;
      if (more > 0) {
        suggestion = { time, label: "Dodaj " + (time - state.time) + " min", note: "+" + gamesN(more) };
        break;
      }
    }
    if (!suggestion && !hits) {
      const n = gameCount({ ...state, time: 0 });
      if (n) suggestion = { time: 0, label: "Zdejmij limit czasu", note: gamesN(n) };
    }
  }
  // Only show actionable, relevant changes when results are scarce.
  if (!hits && !suggestion) {
    for (const [key, label] of [
      ["mood", "Usuń nastrój"],
      ["kind", "Sprawdź wszystkie rodzaje"],
      ["shelf", "Szukaj w katalogu"],
      ["weight", "Pomiń trudność"],
      ["world", "Pomiń klimat"],
      ["mode", "Pomiń tryb gry"],
      ["mechanic", "Pomiń mechanikę"],
    ]) {
      if (state[key] === initial[key]) continue;
      const revised = key === "kind" ? kindState(state, "a") : { ...state, [key]: initial[key] };
      const n = gameCount(revised);
      if (n) {
        suggestion = { revised, label, note: gamesN(n) };
        break;
      }
    }
  }
  if (!suggestion) return;
  hint.hidden = false;
  hint.innerHTML = `<span>${hits ? "Macie więcej czasu?" : "Brak gier z tym wyborem."}</span><button type="button">${suggestion.label} <b>${suggestion.note}</b> ${icon("arrow", "small")}</button>`;
  hint.querySelector("button").onclick = () => {
    state = suggestion.revised || { ...state, time: suggestion.time };
    sync();
    $("#submit").focus({ preventScroll: true });
  };
}
const themeButton = $("#theme");
function setNight(night) {
  document.documentElement.dataset.theme = night ? "night" : "day";
  themeButton.setAttribute("aria-pressed", night);
  themeButton.title = night ? "Włącz jasny motyw" : "Włącz tryb wieczoru";
  $('meta[name="theme-color"]').content = night ? "#0e2d25" : "#faf5e7";
  try {
    localStorage.setItem("turlaj.theme", night ? "night" : "day");
  } catch {}
}
setNight(document.documentElement.dataset.theme === "night");
themeButton.onclick = () => setNight(themeButton.getAttribute("aria-pressed") !== "true");

let dealing = false;
function dealMotion(change) {
  if (reduced.matches || !document.startViewTransition || !find().length) return change();
  if (dealing) return;
  dealing = true;
  const root = document.documentElement;
  root.classList.add("dealing");
  const t = document.startViewTransition(() => {
    change();
    $$("#hand .option").forEach((el, i) => (el.style.viewTransitionName = "deal-" + i));
    dealing = false;
  });
  t.finished.finally(() => {
    dealing = false;
    root.classList.remove("dealing");
    $$("#hand .option").forEach((el) => el.style.removeProperty("view-transition-name"));
  });
}
function detailMotion(source, change, closing = false) {
  const art = source?.closest("article")?.querySelector(".paint");
  const dialogArt = () => $("#dialog .paint");
  if (!art || !art.offsetWidth || reduced.matches || !document.startViewTransition) return change();
  const before = closing ? dialogArt() : art;
  if (!before) return change();
  let after;
  before.style.viewTransitionName = "game-art";
  const t = document.startViewTransition(() => {
    before.style.removeProperty("view-transition-name");
    change();
    after = closing ? art : dialogArt();
    if (after) after.style.viewTransitionName = "game-art";
  });
  t.finished.finally(() => {
    before.style.removeProperty("view-transition-name");
    after?.style.removeProperty("view-transition-name");
  });
}
function pulseHeart(button) {
  if (reduced.matches || saved.has(button.dataset.save)) return;
  button.animate?.(
    [
      { transform: "scale(1)" },
      { transform: "scale(.83)" },
      { transform: "scale(1.19) rotate(-8deg)" },
      { transform: "none" },
    ],
    { duration: 320, easing: "ease-out" },
  );
}
let lastUnsave = null;
const notice = $("#message");
function clearNotice() {
  clearTimeout(toastTimer);
  notice.classList.remove("show");
  notice.replaceChildren();
  lastUnsave = null;
}
function notify(text, removedId) {
  clearNotice();
  const parent = modal.open ? modal : document.body;
  parent.append(notice);
  notice.append(document.createTextNode(text));
  if (removedId) {
    const undo = document.createElement("button");
    undo.type = "button";
    undo.textContent = "Cofnij";
    notice.append(undo);
    lastUnsave = removedId;
    undo.onclick = () => {
      if (lastUnsave !== removedId || saved.has(removedId)) return clearNotice();
      toggleSaved(removedId);
      if (modal.open) $("#dialog [data-save]")?.focus({ preventScroll: true });
      else
        document
          .querySelector('[data-save="' + removedId + '"]:not([hidden])')
          ?.focus({ preventScroll: true });
    };
  }
  notice.classList.add("show");
  toastTimer = setTimeout(
    () => {
      if (!notice.matches(":focus-within,:hover")) clearNotice();
    },
    removedId ? 8500 : 2000,
  );
}
notice.addEventListener("pointerleave", () => {
  if (notice.classList.contains("show") && !notice.matches(":focus-within")) {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(clearNotice, 3000);
  }
});
notice.addEventListener("focusout", () => {
  if (notice.classList.contains("show")) {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(clearNotice, 3000);
  }
});
const canShare = canRoute && typeof navigator.share === "function";
function shareButton(id) {
  return canShare
    ? `<button class="share-native" type="button" aria-label="Udostępnij" title="Udostępnij" data-share="${id}"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 15V3m-5 5 5-5 5 5M6 11H4v10h16V11h-2"/></svg></button>`
    : "";
}
document.addEventListener("click", async (e) => {
  const button = e.target.closest("[data-share]");
  if (!button) return;
  const ids = button.dataset.share ? [button.dataset.share] : currentHand().ids;
  const url = location.href.split("#")[0] + "#gra/" + ids.join("+");
  try {
    await navigator.share({ title: "Turlaj!", text: ids.map((id) => byId(id).name).join(" · "), url });
  } catch (err) {
    if (err.name !== "AbortError" && button.isConnected)
      button.parentElement.querySelector("[data-copy],#copyHand")?.click();
  }
});
let oldPeople = people.value;
people.addEventListener("input", () => {
  oldPeople = people.value;
});
function rollPlayers() {
  const ghost = $("#rollingPeople");
  if (!reduced.matches && ghost.animate && oldPeople !== people.value) {
    const direction = Number(oldPeople) < Number(people.value) ? 1 : -1;
    ghost.textContent = oldPeople;
    const opts = { duration: 185, easing: "cubic-bezier(.15,.7,.25,1)" };
    for (const el of [ghost, people]) el.getAnimations().forEach((a) => a.cancel());
    ghost.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "translateY(" + -18 * direction + "px)" },
      ],
      opts,
    );
    people.animate(
      [
        { opacity: 0, transform: "translateY(" + 18 * direction + "px)" },
        { opacity: 1, transform: "none" },
      ],
      opts,
    );
  }
  oldPeople = people.value;
}
if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
  let latest = null;
  const reset = () => {
    if (!latest) return;
    latest.style.removeProperty("transform");
    latest = null;
  };
  document.addEventListener("pointermove", (e) => {
    if (reduced.matches || e.pointerType !== "mouse") return reset();
    const zone = e.target.closest(".option,.game");
    const art = zone?.querySelector(".paint svg");
    if (latest !== art) reset();
    if (!art) return;
    latest = art;
    const r = zone.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5,
      y = (e.clientY - r.top) / r.height - 0.5;
    art.style.transform = `perspective(520px) rotateY(${x * 16}deg) rotateX(${-y * 14}deg) rotate(${x * 5}deg) scale(1.04)`;
  });
  document.documentElement.addEventListener("pointerleave", reset);
  reduced.addEventListener?.("change", reset);
}
