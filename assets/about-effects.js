(() => {
  const group = document.querySelector('.w4-scenarios');
  if (!group) return;

  const scenarios = Array.from(group.querySelectorAll('.w4-scenario'), item => {
    const heading = item.querySelector('.w4-scenario-heading');
    const panel = item.querySelector('.w4-scenario-panel');
    const button = document.createElement('button');
    const mark = document.createElement('span');
    button.type = 'button';
    button.className = 'w4-scenario-button';
    button.setAttribute('aria-controls', panel.id);
    mark.setAttribute('aria-hidden', 'true');
    button.append(...heading.childNodes, mark);
    heading.append(button);
    return { button, panel, mark };
  });

  function activate(selected, animate) {
    for (const scenario of scenarios) {
      const open = scenario === selected;
      scenario.button.setAttribute('aria-expanded', String(open));
      scenario.mark.textContent = open ? '✓' : '+';
      scenario.panel.hidden = !open;
      scenario.panel.classList.toggle('is-opening', open && animate);
    }
  }

  for (const scenario of scenarios) {
    scenario.button.addEventListener('click', () => {
      if (scenario.panel.hidden) activate(scenario, true);
    });
  }
  activate(scenarios[0], false);
  group.dataset.enhanced = '';
})();
