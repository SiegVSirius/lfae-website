/** Filter result count (aria-live), same script as src/components/ui/FilterGroup.astro. Inlined where the page has [data-filter-group]. */
// Progressive enhancement: announce how many items are visible after a change.
document.querySelectorAll<HTMLFieldSetElement>('[data-filter-group]').forEach((group) => {
  const scope = group.closest<HTMLElement>('[data-filter-scope]');
  const status = group.querySelector<HTMLElement>('[data-filter-status]');
  const template = scope?.dataset['filterCountTemplate'] ?? '{count}';
  if (!scope || !status) return;
  group.addEventListener('change', () => {
    requestAnimationFrame(() => {
      const visible = [...scope.querySelectorAll<HTMLElement>('[data-filter-item]')].filter(
        (el) => getComputedStyle(el).display !== 'none',
      ).length;
      status.textContent = template.replace('{count}', String(visible));
    });
  });
});
