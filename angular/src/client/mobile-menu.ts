/**
 * Mobile menu dialog (same script as src/components/global/MobileMenu.astro): showModal(),
 * aria-expanded on the header toggle, explicit focus trap, backdrop click and Esc close, focus
 * returns to the toggle. Inlined where the page has [data-menu-open].
 */
const dialog = document.getElementById('mobile-menu');
const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]');
if (dialog instanceof HTMLDialogElement && openBtn) {
  openBtn.addEventListener('click', () => {
    dialog.showModal();
    openBtn.setAttribute('aria-expanded', 'true');
  });
  dialog.querySelector('[data-menu-close]')?.addEventListener('click', () => dialog.close());
  // Click on the backdrop (outside the panel content) closes the menu.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  // Explicit focus trap: browsers let Tab leave a modal dialog for the browser UI.
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusables = [...dialog.querySelectorAll<HTMLElement>('a[href], button')].filter(
      (el) => el.offsetParent !== null,
    );
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  dialog.addEventListener('close', () => {
    openBtn.setAttribute('aria-expanded', 'false');
    openBtn.focus();
  });
  // Close if the viewport grows to the desktop layout while open.
  window.matchMedia('(min-width: 64rem)').addEventListener('change', (mq) => {
    if (mq.matches && dialog.open) dialog.close();
  });
}
