const dialog = document.querySelector('.toy-photo-dialog');

if (dialog?.showModal) {
  const image = dialog.querySelector('img');
  let opener;
  dialog.querySelector('button').addEventListener('click', () => dialog.close());

  document.querySelector('main').addEventListener('click', (event) => {
    const link = event.target.closest('.toy-photo-link');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const thumbnail = link.querySelector('img');
    if (!thumbnail) return;
    event.preventDefault();
    opener = link;
    image.src = link.href;
    image.alt = thumbnail.alt;
    dialog.showModal();
  });

  dialog.addEventListener('close', () => {
    image.removeAttribute('src');
    opener?.focus();
  });
}
