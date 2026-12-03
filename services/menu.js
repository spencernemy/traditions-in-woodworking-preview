const explore = document.querySelector('.explore');
const summary = explore.querySelector('summary');

document.addEventListener('pointerdown', (event) => {
  if (!explore.contains(event.target)) explore.open = false;
});

document.addEventListener('focusin', (event) => {
  if (!explore.contains(event.target)) explore.open = false;
});

explore.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && explore.open) {
    explore.open = false;
    summary.focus();
  }
});
