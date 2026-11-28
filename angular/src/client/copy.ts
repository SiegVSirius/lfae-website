/**
 * Copy buttons (same behaviour as src/components/ui/CopyButton.astro). Framework-free: bundled by
 * esbuild and inlined by scripts/ng-postbuild.mjs only in pages that contain [data-copy].
 */
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
  if (!navigator.clipboard) return;
  btn.hidden = false;
  const status = btn.parentElement?.querySelector<HTMLElement>('.copy__status');
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset['copy'] ?? '');
      if (status) status.textContent = btn.dataset['copied'] ?? '';
    } catch {
      if (status) status.textContent = btn.dataset['failed'] ?? '';
    }
  });
});
