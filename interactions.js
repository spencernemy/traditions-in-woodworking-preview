// Review choices change individual components on the same page.
const options = new URLSearchParams(location.search);
if (options.get('copy') === 'original') document.documentElement.dataset.copy = 'original';
const heroCopy = new Map([
  ['b', {
    headline: 'Custom Cabinets for Columbia Kitchens and Baths',
    support: 'Established in Columbia in 1995. Explore custom built-ins, furniture, and kitchen and bath remodeling.',
  }],
  ['c', {
    headline: 'Kitchen & Bath Remodeling and Custom Cabinets',
    support: 'Established in Columbia, Missouri, in 1995. Talk with us about cabinetry, built-ins, or a room update.',
  }],
]);

const alternateCopy = heroCopy.get(options.get('hero'));
if (alternateCopy) {
  document.querySelector('#hero-title').textContent = alternateCopy.headline;
  document.querySelector('.hero-since').textContent = alternateCopy.support;
}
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

function pauseRotation() {
  if (!rotationTimer) return;
  clearInterval(rotationTimer);
  rotationTimer = undefined;
  status.setAttribute('aria-live', 'polite');
  rotationButton.textContent = 'Play slideshow';
}

function selectManually(index) {
  pauseRotation();
  selectPhoto(index);
}

if (options.get('motion') === 'rotate') {
  document.documentElement.dataset.motion = 'rotate';
  rotationButton.hidden = false;
  const hero = document.querySelector('.hero');
  const syncMotionPreference = () => {
    if (reduceMotion.matches) pauseRotation();
    rotationButton.disabled = reduceMotion.matches;
    rotationButton.textContent = reduceMotion.matches ? 'Slideshow off for reduced motion' : 'Play slideshow';
  };

  syncMotionPreference();
  reduceMotion.addEventListener('change', syncMotionPreference);
  rotationButton.addEventListener('click', () => {
    if (rotationTimer) {
      pauseRotation();
      return;
    }

    status.setAttribute('aria-live', 'off');
    rotationButton.textContent = 'Pause slideshow';
    rotationTimer = setInterval(() => selectPhoto(selected + 1), 7000);
  });
  hero.addEventListener('focusin', pauseRotation);
  hero.addEventListener('pointerenter', pauseRotation);
  track.addEventListener('pointerdown', pauseRotation);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseRotation();
  });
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
  track.scrollTo({ left: displayed * previousWidth, behavior: 'instant' });
}).observe(track);

controls.hidden = false;
