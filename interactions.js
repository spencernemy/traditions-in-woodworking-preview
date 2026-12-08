// Review choices change individual components on the same page.
const options = new URLSearchParams(location.search);
if (options.get('copy') === 'original') document.documentElement.dataset.copy = 'original';
const heroHeadlines = new Map([
  ['b', 'Custom Cabinets for Columbia Kitchens and Baths'],
  ['c', 'Kitchen & Bath Remodeling and Custom Cabinets'],
]);
const alternateHeadline = heroHeadlines.get(options.get('hero'));
if (alternateHeadline) document.querySelector('#hero-title').textContent = alternateHeadline;
if (options.get('cta') === 'estimate') {
  document.querySelector('#hero-inquiry').textContent = 'Request an Estimate';
}
if (options.get('type') === 'sans') document.documentElement.dataset.type = 'sans';
if (options.get('services') === 'compact') document.documentElement.dataset.services = 'compact';

const explore = document.querySelector('.explore');
const exploreControl = explore.querySelector('summary');
if (options.get('menu') === 'explore') explore.open = true;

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
const rotationButton = document.querySelector('.photo-rotation');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let selected = 0;
let displayed = 0;
let settleTimer;
let rotationTimer;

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

const hero = document.querySelector('.home-hero');
const manualMode = options.get('motion') === 'manual';
let hovering = false;

function pauseRotation() {
  clearInterval(rotationTimer);
  rotationTimer = undefined;
  rotationButton.removeAttribute('data-playing');
  rotationButton.setAttribute('aria-label', 'Play slideshow');
  status.setAttribute('aria-live', 'polite');
}

function startRotation() {
  if (manualMode || reduceMotion.matches || rotationTimer) return;

  rotationButton.setAttribute('data-playing', '');
  rotationButton.setAttribute('aria-label', 'Pause slideshow');
  status.setAttribute('aria-live', 'off');
  rotationTimer = setInterval(() => {
    if (!hovering && !document.hidden) selectPhoto(selected + 1);
  }, 5000);
}

function syncMotionPreference() {
  rotationButton.hidden = manualMode || reduceMotion.matches;
  if (rotationButton.hidden) pauseRotation();
}

function selectManually(index) {
  pauseRotation();
  selectPhoto(index);
}

if (!manualMode) {
  syncMotionPreference();
  startRotation();
  reduceMotion.addEventListener('change', syncMotionPreference);
  rotationButton.addEventListener('click', () => {
    if (rotationTimer) pauseRotation();
    else startRotation();
  });
  hero.addEventListener('focusin', (event) => {
    if (event.target !== rotationButton) pauseRotation();
  });
  hero.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'touch') hovering = true;
  });
  hero.addEventListener('pointerleave', () => { hovering = false; });
  track.addEventListener('pointerdown', pauseRotation);
}
controls.querySelector('[data-photo-prev]').addEventListener('click', () => selectManually(selected - 1));
controls.querySelector('[data-photo-next]').addEventListener('click', () => selectManually(selected + 1));
dots.forEach((dot, index) => dot.addEventListener('click', () => selectManually(index)));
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
