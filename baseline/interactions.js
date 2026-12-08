const explore = document.querySelector('.explore');
const exploreControl = explore.querySelector('summary');

document.addEventListener('pointerdown', (event) => {
  if (!explore.contains(event.target)) explore.open = false;
});

document.addEventListener('focusin', (event) => {
  if (!explore.contains(event.target)) explore.open = false;
});

explore.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && explore.open) {
    explore.open = false;
    exploreControl.focus();
  }
});

const track = document.querySelector('.photo-track');
const slides = [...track.querySelectorAll('.slide')];
const controls = document.querySelector('.photo-controls');
const dots = [...controls.querySelectorAll('.photo-dots button')];
const status = document.querySelector('.photo-status');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let selected = 0;
let displayed = 0;
let settleTimer;

function selectPhoto(index) {
  const target = (index + slides.length) % slides.length;
  const wraps = index !== target;
  selected = target;
  track.scrollTo({
    left: target * track.clientWidth,
    behavior: reduceMotion.matches || wraps ? 'instant' : 'smooth',
  });
}

function updatePhoto() {
  const index = Math.min(slides.length - 1, Math.max(0, Math.round(track.scrollLeft / track.clientWidth)));
  selected = index;
  if (index === displayed) return;

  displayed = index;
  slides.forEach((slide, slideIndex) => {
    if (slideIndex === index) slide.removeAttribute('aria-hidden');
    else slide.setAttribute('aria-hidden', 'true');
  });
  dots.forEach((dot, dotIndex) => dot.setAttribute('aria-pressed', String(dotIndex === index)));
  status.textContent = `Photo ${index + 1} of ${slides.length}. ${slides[index].querySelector('img').alt}.`;
}

controls.querySelector('[data-photo-prev]').addEventListener('click', () => selectPhoto(selected - 1));
controls.querySelector('[data-photo-next]').addEventListener('click', () => selectPhoto(selected + 1));
dots.forEach((dot, index) => dot.addEventListener('click', () => selectPhoto(index)));
track.addEventListener('scroll', () => {
  clearTimeout(settleTimer);
  settleTimer = setTimeout(updatePhoto, 150);
});
track.addEventListener('scrollend', () => {
  clearTimeout(settleTimer);
  updatePhoto();
});

let previousWidth = track.clientWidth;
new ResizeObserver(() => {
  if (track.clientWidth === previousWidth) return;
  previousWidth = track.clientWidth;
  // Keep the requested photo if the width changes during a transition.
  const left = selected * previousWidth;
  if (Math.abs(track.scrollLeft - left) > 1) {
    track.scrollTo({ left, behavior: 'instant' });
  }
}).observe(track);

controls.hidden = false;
