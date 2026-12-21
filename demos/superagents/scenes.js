// Watermelon UI patterns: Fluid Tabs, Continuous Tabs, Card Split Accordion and Inline Toast.
const sceneLabels = {
  pl: {
    hero: ["Trudne rozmowy.", "Mocny zespół."], client: "Klient", employee: "Konsultant", leader: "Team leader",
    coaching: "Co ćwiczymy", copied: "Adres skopiowany", copyError: "Zaznacz adres i skopiuj go ręcznie."
  },
  en: {
    hero: ["Tough calls.", "Strong teams."],
    sceneNav: "Scenarios", descriptor: "Training for call centre teams", start: "See the scenario",
    sceneTitle: "Calls under pressure", sceneIntro: "Choose a situation and see what an adviser or team leader could say.",
    topicLabel: "Scenario", topicService: "Complaint", topicSales: "Sales", topicLeaders: "Coaching",
    client: "Customer", employee: "Adviser", leader: "Team leader", coaching: "What we practise",
    copied: "Email address copied", copyError: "Select the address and copy it manually.", copyEmail: "Copy",
    sceneTraining: "See the training for this scenario", top: "Back to top"
  },
  it: {
    hero: ["Chiamate difficili.", "Squadre forti."],
    sceneNav: "Scenari", descriptor: "Formazione per i team dei call center", start: "Guarda lo scenario",
    sceneTitle: "Chiamate sotto pressione", sceneIntro: "Scegli una situazione e scopri cosa può dire un operatore o un responsabile.",
    topicLabel: "Scenario", topicService: "Reclamo", topicSales: "Vendita", topicLeaders: "Coaching",
    client: "Cliente", employee: "Operatore", leader: "Team leader", coaching: "Su cosa ci esercitiamo",
    copied: "Indirizzo copiato", copyError: "Seleziona l’indirizzo e copialo manualmente.", copyEmail: "Copia",
    sceneTraining: "Scopri il corso per questo scenario", top: "Torna su"
  }
};

const lang = () => document.documentElement.lang;
const sceneText = (key) => sceneLabels[lang()][key] ?? sceneLabels.pl[key];
const sourceLabels = Array.from(document.querySelectorAll("[data-design], [data-design-label]"), (element) => {
  const {design, designLabel} = element.dataset;
  return {element, key: design || designLabel, original: design ? element.textContent : element.getAttribute("aria-label"), attribute: design ? null : "aria-label"};
});

const topics = Array.from(document.querySelectorAll("[data-topic]"));
const scenePanel = document.querySelector("#scene-panel");
const comic = document.querySelector(".comic-strip");
const trainingLink = document.querySelector(".scene-training");
let topic = "service";

function moveIndicator(group) {
  const active = group.querySelector("[aria-selected=true], [aria-current]");
  for (const [property, value] of Object.entries({
    x: active?.offsetLeft || 0,
    y: active?.offsetTop || 0,
    height: active?.offsetHeight || 0,
    width: active?.offsetWidth || 0
  })) group.style.setProperty(`--tab-${property}`, `${value}px`);
}

const indicatorGroups = Array.from(document.querySelectorAll(".scene-tabs, .navigation"));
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

function renderScenario() {
  const script = trainingScenarios[lang()][topic];
  const roles = topic === "leaders" ? ["employee", "leader", "coaching"] : ["client", "employee", "coaching"];
  scenePanel.setAttribute("aria-labelledby", `topic-${topic}`);
  comic.dataset.scene = topic;
  trainingLink.href = `#training-${topic}`;

  comic.querySelectorAll(".speech").forEach((bubble, index) => {
    const title = document.createElement("strong");
    title.textContent = sceneText(roles[index]);
    bubble.replaceChildren(title, document.createTextNode(script[index]));
  });
}

trainingLink.addEventListener("click", (event) => {
  event.preventDefault();
  const card = document.querySelector(trainingLink.hash);
  card.open = true;
  if (location.protocol !== "file:" && location.hash !== trainingLink.hash) {
    history.pushState(null, "", trainingLink.hash);
  }
  card.querySelector("summary").focus({preventScroll: true});
  card.scrollIntoView({block: "start"});
});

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

if ("IntersectionObserver" in window) {
  const loadArt = new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    comic.removeAttribute('data-waiting');
    observer.disconnect();
  }, {rootMargin: "240px"});
  comic.setAttribute('data-waiting', '');
  loadArt.observe(comic);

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
  const [first, second] = sceneText("hero");
  const emphasis = document.createElement("em");
  emphasis.textContent = second;
  heading.replaceChildren(first, document.createElement("br"), emphasis);
  copyStatus.textContent = "";
  indicatorGroups.forEach(moveIndicator);
  renderScenario();
  indicateSection();
}

document.querySelector("#language").addEventListener("change", setVariantLanguage);
document.fonts.ready.then(() => indicatorGroups.forEach(moveIndicator));
setVariantLanguage();
