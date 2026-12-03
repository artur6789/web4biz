// Watermelon UI interaction adaptations for static HTML: Fluid Tabs, Continuous Tabs Card Split Accordian, and Inline Toast.
const studio = document.body.classList.contains("dobra-linia");
const sceneLabels = {
  pl: {
    hero: studio ? "Jak brzmi dobra rozmowa?" : ["Trudne rozmowy.", "Mocny zespół."],
    client: "Klient", employee: "Konsultant", leader: "Team leader", coaching: "Co ćwiczymy",
    play: "Odtwórz", pause: "Wstrzymaj", audioError: "Nagranie jest chwilowo niedostępne. Poniżej znajdziesz transkrypcję.",
    copied: "Adres skopiowany", copyError: "Zaznacz adres i skopiuj go ręcznie."
  },
  en: {
    hero: studio ? "What does a good call sound like?" : ["Tough calls.", "Strong teams."],
    sceneNav: "Example", descriptor: "Training for call centre teams", start: studio ? "Listen to an example" : "See the scenario",
    sceneTitle: studio ? "Same situation. Different call." : "A conversation under pressure.",
    sceneIntro: studio ? "Listen to two versions of the same call and hear what makes the difference." : "See how an adviser gets the conversation back on track.",
    topicLabel: "Scenario", topicService: "Complaint", topicSales: "Sales", topicLeaders: "Coaching",
    versionsLabel: "Call version", before: "Before", after: "After", seekLabel: "Position in recording",
    simulation: "Training simulation with synthetic voices", client: "Customer", employee: "Adviser", leader: "Team leader", coaching: "What we practise",
    play: "Play", pause: "Pause", audioError: "Audio is unavailable. You can read the transcript below.",
    copied: "Email address copied", copyError: "Select the address and copy it manually.", copyEmail: "Copy",
    other: "Other version", top: "Back to top"
  },
  it: {
    hero: studio ? "Come suona una buona conversazione?" : ["Chiamate difficili.", "Squadre forti."],
    sceneNav: "Esempio", descriptor: "Formazione per i team dei call center", start: studio ? "Ascolta un esempio" : "Guarda lo scenario",
    sceneTitle: studio ? "Stessa situazione. Due chiamate diverse." : "Una conversazione sotto pressione.",
    sceneIntro: studio ? "Ascolta due versioni della stessa chiamata e scopri cosa fa la differenza." : "Scopri come un operatore riprende il filo della conversazione.",
    topicLabel: "Scenario", topicService: "Reclamo", topicSales: "Vendita", topicLeaders: "Coaching",
    versionsLabel: "Versione della chiamata", before: "Prima", after: "Dopo", seekLabel: "Posizione nella registrazione",
    simulation: "Simulazione con voci sintetiche", client: "Cliente", employee: "Operatore", leader: "Team leader", coaching: "Su cosa ci esercitiamo",
    play: "Riproduci", pause: "Metti in pausa", audioError: "Audio non disponibile. Puoi leggere la trascrizione qui sotto.",
    copied: "Indirizzo copiato", copyError: "Seleziona l’indirizzo e copialo manualmente.", copyEmail: "Copia",
    other: "Altra versione", top: "Torna su"
  }
};

const lang = () => document.documentElement.lang;
const sceneText = (key) => sceneLabels[lang()][key] ?? sceneLabels.pl[key];
const sourceLabels = Array.from(document.querySelectorAll("[data-design], [data-design-label]"), (element) => {
  const {design, designLabel} = element.dataset;
  return {element, key: design || designLabel, original: design ? element.textContent : element.getAttribute("aria-label"), attribute: design ? null : "aria-label"};
});

const topics = Array.from(document.querySelectorAll("[data-topic]"));
const takes = Array.from(document.querySelectorAll("[data-take]"));
const scenePanel = document.querySelector("#scene-panel");
const comic = document.querySelector(".comic-strip");
const lesson = document.querySelector(".lesson");
let topic = "service";
let take = "before";

function moveIndicator(group) {
  const active = group.querySelector("[aria-selected=true], [aria-pressed=true], [aria-current]");
  for (const [property, value] of Object.entries({
    x: active?.offsetLeft || 0,
    y: active?.offsetTop || 0,
    height: active?.offsetHeight || 0,
    width: active?.offsetWidth || 0
  })) group.style.setProperty(`--tab-${property}`, `${value}px`);
}

const indicatorGroups = Array.from(document.querySelectorAll(".scene-tabs, .version-tabs, .navigation"));
const menu = document.querySelector(".navigation");
const indicator = document.createElement("span");
indicator.className = "tab-highlight";
indicator.setAttribute("aria-hidden", "true");
menu.prepend(indicator);
const navTargets = Array.from(menu.querySelectorAll("a[href^='#']"), (link) => ({
  link,
  target: document.querySelector(link.hash)
}));
const navObserver = new ResizeObserver(() => indicatorGroups.forEach(moveIndicator));
for (const group of indicatorGroups) navObserver.observe(group);
let readingFrame;
function indicateSection() {
  cancelAnimationFrame(readingFrame);
  readingFrame = requestAnimationFrame(() => {
    const line = document.querySelector(".masthead").getBoundingClientRect().bottom + 65;
    const current = navTargets.filter(({target}) => target.getBoundingClientRect().top <= line).at(-1)?.link;
    for (const {link} of navTargets) {
      if (link === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    moveIndicator(menu);
  });
}
addEventListener("scroll", indicateSection, {passive: true});

function speechLine(role, text, tag) {
  const element = document.createElement(tag);
  const title = document.createElement("strong");
  title.textContent = role + (tag === "p" ? " · " : "");
  element.append(title, document.createTextNode(text));
  return element;
}

function speakers() {
  return topic === "leaders" ? ["employee", "leader"] : ["client", "employee"];
}

function renderScenario() {
  const [opening, before, after, tip] = trainingScenarios[lang()][topic];
  const [first, second] = speakers().map(sceneText);
  scenePanel.setAttribute("aria-labelledby", `topic-${topic}`);
  lesson.textContent = `${sceneText("coaching")} · ${tip}`;
  if (studio) {
    document.querySelector(".transcript").replaceChildren(speechLine(first, opening, "p"), speechLine(second, take === "before" ? before : after, "p"));
    setTrack();
  } else {
    const lines = [
      speechLine(first, opening, "div"),
      speechLine(second, after, "div"),
      speechLine(sceneText("coaching"), tip, "div")
    ];
    comic.querySelectorAll(".speech").forEach((bubble, index) => bubble.replaceChildren(lines[index]));
    lesson.hidden = true;
  }
}

function switchTopic(tab) {
  topic = tab.dataset.topic;
  for (const button of topics) {
    button.setAttribute("aria-selected", button === tab);
    button.tabIndex = button === tab ? 0 : -1;
  }
  moveIndicator(tab.parentElement);
  renderScenario();
}

for (const tab of topics) {
  tab.addEventListener("click", () => switchTopic(tab));
  tab.addEventListener("keydown", (event) => {
    const index = topics.indexOf(tab);
    const destination = {
      ArrowLeft: (index + topics.length - 1) % topics.length,
      ArrowRight: (index + 1) % topics.length,
      Home: 0,
      End: topics.length - 1
    }[event.key];
    if (destination === undefined) return;
    event.preventDefault();
    topics[destination].focus();
    switchTopic(topics[destination]);
  });
}

const audio = document.querySelector("audio");
const play = document.querySelector("[data-play]");
const seek = document.querySelector(".seek");
const wave = document.querySelector(".hero-wave");
const miniBars = Array.from(document.querySelectorAll(".small-wave i"));
const audioMessage = document.querySelector(".audio-note");
const motionReduced = matchMedia("(prefers-reduced-motion: reduce)");
let audioContext;
let analyser;
let spectrum;
let playingFrame;

function showAudioError() {
  audioMessage.textContent = sceneText("audioError");
}

function setTrack() {
  audio.pause();
  audioMessage.textContent = lang() === "pl" ? "Symulacja szkoleniowa · głosy syntetyczne" : sceneText("simulation");
  audio.src = `recordings/${lang()}-${topic}-${take}.mp3`;
  updatePlayer();
}

function clockText(seconds) {
  const whole = Math.floor(seconds || 0);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function updatePlayer() {
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  play.classList.toggle("is-playing", !audio.paused);
  play.setAttribute("aria-label", sceneText(audio.paused ? "play" : "pause"));
  seek.value = audio.currentTime;
  seek.max = duration || 1;
  seek.disabled = !duration;
  seek.setAttribute("aria-valuetext", `${clockText(audio.currentTime)} / ${clockText(duration)}`);
  document.querySelector(".time").textContent = `${clockText(audio.currentTime)} / ${clockText(duration)}`;
  miniBars.forEach((bar, index) => {
    const elapsed = duration ? audio.currentTime / duration : 0;
    bar.style.setProperty("--progress-color", elapsed * miniBars.length >= index + 1 ? "100%" : "0%");
  });
}

function animateSignal() {
  if (motionReduced.matches || audio.paused || !analyser) {
    wave.style.removeProperty("--wave-gain");
    return;
  }
  analyser.getByteFrequencyData(spectrum);
  const level = spectrum.slice(2, 20).reduce((sum, value) => sum + value, 0) / (18 * 255);
  wave.style.setProperty("--wave-gain", (0.62 + level * 0.62).toFixed(2));
  playingFrame = requestAnimationFrame(animateSignal);
}

if (studio) {
  for (const button of takes) button.addEventListener("click", () => {
    if (take === button.dataset.take) return;
    take = button.dataset.take;
    takes.forEach((item) => item.setAttribute("aria-pressed", item === button));
    moveIndicator(button.parentElement);
    renderScenario();
  });
  play.addEventListener("click", async () => {
    if (!audio.paused) { audio.pause(); return; }
    try {
      if (!audioContext && window.AudioContext && location.protocol !== "file:") {
        audioContext = new AudioContext();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 128;
        spectrum = new Uint8Array(analyser.frequencyBinCount);
        audioContext.createMediaElementSource(audio).connect(analyser).connect(audioContext.destination);
      }
      if (audioContext?.state === "suspended") await audioContext.resume();
      await audio.play();
    } catch { showAudioError(); }
  });
  seek.addEventListener("input", () => { audio.currentTime = Number(seek.value); });
  ["loadedmetadata", "timeupdate", "play", "pause", "ended"].forEach((name) => audio.addEventListener(name, updatePlayer));
  audio.addEventListener("play", animateSignal);
  audio.addEventListener("pause", () => {
    cancelAnimationFrame(playingFrame);
    wave.style.removeProperty("--wave-gain");
  });
  audio.addEventListener("error", showAudioError);
} else if ("IntersectionObserver" in window) {
  const appearance = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      appearance.unobserve(entry.target);
    }
  }, {threshold: .2});
  comic.classList.add("has-reveal");
  comic.querySelectorAll(".comic-panel").forEach((card) => appearance.observe(card));
}

const copyButton = document.querySelector("[data-copy-email]");
const copyStatus = copyButton.parentElement.querySelector("[role=status]");
let copyTimer;
copyButton.addEventListener("click", async () => {
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(copyButton.parentElement.querySelector("a").textContent.trim());
    copyStatus.textContent = sceneText("copied");
    copyButton.parentElement.classList.add("is-copied");
  } catch {
    copyStatus.textContent = sceneText("copyError");
  }
  copyTimer = setTimeout(() => {
    copyStatus.textContent = "";
    copyButton.parentElement.classList.remove("is-copied");
  }, 3000);
});

function setVariantLanguage() {
  for (const {element, key, original, attribute} of sourceLabels) {
    const value = sceneText(key) ?? original;
    if (attribute) element.setAttribute(attribute, value);
    else element.textContent = value;
  }
  const heading = document.querySelector("[data-hero]");
  const text = sceneText("hero");
  if (Array.isArray(text)) {
    const emphasis = document.createElement("em");
    emphasis.textContent = text[1];
    heading.replaceChildren(text[0], document.createElement("br"), emphasis);
  } else {
    heading.textContent = text;
  }
  const peer = document.querySelector(".variant-link");
  const url = new URL(peer.href);
  if (lang() === "pl") url.searchParams.delete("lang");
  else url.searchParams.set("lang", lang());
  peer.href = url.href;
  copyStatus.textContent = "";
  indicatorGroups.forEach(moveIndicator);
  renderScenario();
  indicateSection();
}

document.querySelector("#language").addEventListener("change", setVariantLanguage);
document.fonts.ready.then(() => indicatorGroups.forEach(moveIndicator));
setVariantLanguage();
