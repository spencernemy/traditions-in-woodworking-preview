const gallery = document.querySelector('main');

gallery.addEventListener('click', (event) => {
  const opener = event.target.closest('.gallery-grid a');
  if (!opener || event.defaultPrevented || event.button !== 0 ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

  // Keep the opener on this history entry so it survives a fresh load on Back.
  history.replaceState({ ...history.state, galleryOpener: opener.getAttribute('href') }, '');
});

window.addEventListener('pageshow', () => {
  const { galleryOpener, ...state } = history.state ?? {};
  if (!galleryOpener) return;

  history.replaceState(state, '');
  const opener = [...gallery.querySelectorAll('.gallery-grid a')]
    .find((link) => link.getAttribute('href') === galleryOpener);
  if (opener) requestAnimationFrame(() => opener.focus({ preventScroll: true }));
});
