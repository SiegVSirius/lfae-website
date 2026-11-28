/**
 * Desktop disclosure submenus and the header language menu (same script as
 * src/components/global/Header.astro): click/Enter/Space toggles, Esc closes and returns focus,
 * clicking outside or tabbing away closes. Inlined where the page has [data-nav-group].
 */
const groups = document.querySelectorAll<HTMLElement>('[data-nav-group]');
const close = (group: HTMLElement, focusToggle = false) => {
  const toggle = group.querySelector<HTMLButtonElement>('[data-nav-toggle]');
  const panel = toggle && document.getElementById(toggle.getAttribute('aria-controls') ?? '');
  if (!toggle || !panel) return;
  toggle.setAttribute('aria-expanded', 'false');
  panel.hidden = true;
  if (focusToggle) toggle.focus();
};
groups.forEach((group) => {
  const toggle = group.querySelector<HTMLButtonElement>('[data-nav-toggle]');
  const panel = toggle && document.getElementById(toggle.getAttribute('aria-controls') ?? '');
  if (!toggle || !panel) return;
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    groups.forEach((g) => g !== group && close(g));
    toggle.setAttribute('aria-expanded', String(!open));
    panel.hidden = open;
  });
  group.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      event.preventDefault();
      close(group, true);
    }
  });
  group.addEventListener('focusout', (event) => {
    const next = event.relatedTarget;
    if (next instanceof Node && !group.contains(next)) close(group);
  });
});
document.addEventListener('click', (event) => {
  groups.forEach((g) => {
    if (event.target instanceof Node && !g.contains(event.target)) close(g);
  });
});
