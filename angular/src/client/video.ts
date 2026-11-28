/** YouTube click-to-load facade, same script as src/components/ui/Video.astro. Inlined where the page has [data-video…]. */
document.querySelectorAll<HTMLElement>('[data-video]').forEach((box) => {
  const play = box.querySelector<HTMLAnchorElement>('[data-video-play]');
  const src = box.dataset['embed'];
  if (!play || !src) return;
  play.addEventListener('click', (event) => {
    event.preventDefault();
    const frame = document.createElement('iframe');
    frame.src = src;
    frame.title = box.dataset['frameTitle'] ?? '';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.className = 'video__frame';
    box.replaceChildren(frame);
    box.classList.add('video--playing');
    frame.focus();
  });
});
