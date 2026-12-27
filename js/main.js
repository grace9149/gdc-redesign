/* ============================================
   GDC Redesign — Shared JS
   Scroll fade-ins, nav scroll state, mobile menu, parallax, lazy map
   ============================================ */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- SCROLL FADE-IN ----
// Content is visible by default (CSS). Only once this script runs do we opt
// elements into the hidden-then-reveal state, and never under reduced motion.
const fadeEls = document.querySelectorAll('.fade-in');
if (fadeEls.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-fade');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const siblings = Array.from(entry.target.parentElement.querySelectorAll('.fade-in'));
        const index = siblings.indexOf(entry.target);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, index * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  fadeEls.forEach(el => observer.observe(el));
}

// ---- NAV SCROLL STATE ----
const nav = document.getElementById('nav');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
}

// ---- MOBILE MENU ----
const toggle = document.getElementById('navToggle');
const links  = document.getElementById('navLinks');

if (toggle && links) {
  const setMenu = (open, returnFocus) => {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (!open && returnFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => setMenu(false));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && links.classList.contains('open')) setMenu(false, true);
  });
}

// ---- TOOLS TICKER PAUSE / PLAY ----
const tickerBtn = document.getElementById('tickerToggle');
const ticker = document.querySelector('.tools-ticker');
if (tickerBtn && ticker) {
  const label = tickerBtn.querySelector('.tools-ticker__toggle-text');
  tickerBtn.addEventListener('click', () => {
    const paused = ticker.classList.toggle('is-paused');
    tickerBtn.setAttribute('aria-pressed', String(paused));
    if (label) label.textContent = paused ? 'Play' : 'Pause';
  });
}

// ---- PARALLAX CARDS ----
const parallaxCards = document.querySelectorAll('.parallax-card');

if (parallaxCards.length && window.innerWidth > 768 && !prefersReducedMotion) {
  // Set initial staggered offsets
  parallaxCards.forEach((card, i) => {
    const speed = parseFloat(card.dataset.speed) || 0;
    card.style.transform = `translateY(${i % 2 === 0 ? 0 : 40}px)`;
  });

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        parallaxCards.forEach((card) => {
          const speed = parseFloat(card.dataset.speed) || 0;
          const rect = card.closest('section').getBoundingClientRect();
          const sectionTop = rect.top + scrollY;
          const relativeScroll = scrollY - sectionTop + window.innerHeight;
          const offset = relativeScroll * speed;
          card.style.transform = `translateY(${offset}px)`;
        });
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

// ---- LOCATIONS MAP (Leaflet is self-hosted and loaded only near the viewport) ----
function loadLeaflet() {
  return new Promise((resolve, reject) => {
    if (typeof L !== 'undefined') return resolve();
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/vendor/leaflet/leaflet.css';
    document.head.appendChild(css);
    const s = document.createElement('script');
    s.src = '/vendor/leaflet/leaflet.js';
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

function initLocationsMap() {
  const locations = [
    { city: "Greensboro",       state: "NC", lat: 36.0726, lng: -79.7920 },
    { city: "New Windsor",      state: "NY", lat: 41.4751, lng: -74.0096 },
    { city: "Napa",             state: "CA", lat: 38.2975, lng: -122.2869 },
    { city: "Southfield",       state: "MI", lat: 42.4734, lng: -83.2219 },
    { city: "Van Nuys",         state: "CA", lat: 34.1897, lng: -118.4490 },
    { city: "Novato",           state: "CA", lat: 38.1074, lng: -122.5697 },
    { city: "Gilroy",           state: "CA", lat: 37.0058, lng: -121.5683 },
    { city: "Niverville",       state: "NY", lat: 42.4398, lng: -73.6582 },
    { city: "Rio Rancho",       state: "NM", lat: 35.2328, lng: -106.6630 },
    { city: "Sacramento",       state: "CA", lat: 38.5816, lng: -121.4944 },
    { city: "Star",             state: "ID", lat: 43.6924, lng: -116.4897 },
    { city: "Beloit",           state: "WI", lat: 42.5083, lng: -89.0318 },
    { city: "Rancho Cucamonga", state: "CA", lat: 34.1064, lng: -117.5931 },
    { city: "Ft. Wright",       state: "KY", lat: 39.0514, lng: -84.5313 },
    { city: "Pine Bush",        state: "NY", lat: 41.6076, lng: -74.2907 },
    { city: "Walnut Creek",     state: "CA", lat: 37.9101, lng: -122.0652 },
    { city: "Portland",         state: "OR", lat: 45.4871, lng: -122.6008 },
    { city: "Youngstown",       state: "OH", lat: 41.0998, lng: -80.6495 },
    { city: "Wallkill",         state: "NY", lat: 41.6012, lng: -74.1657 },
    { city: "Casa Grande",      state: "AZ", lat: 32.8795, lng: -111.7574 },
    { city: "North Liberty",    state: "IA", lat: 41.7494, lng: -91.5988 },
    { city: "Laurelville",      state: "OH", lat: 39.4748, lng: -82.7374 },
    { city: "Baltimore",        state: "MD", lat: 39.2784, lng: -76.7074 },
    { city: "Cincinnati",       state: "OH", lat: 39.2128, lng: -84.6202 },
    { city: "Asheville",        state: "NC", lat: 35.5951, lng: -82.5515 },
    { city: "Heber Springs",    state: "AR", lat: 35.4912, lng: -92.0296 },
    { city: "Show Low",         state: "AZ", lat: 34.2542, lng: -110.0298 },
    { city: "Naugatuck",        state: "CT", lat: 41.4865, lng: -73.0507 },
    { city: "Pewaukee",         state: "WI", lat: 43.0808, lng: -88.2526 },
  ];

  const locMap = L.map('map', {
    center: [39.5, -98.35],
    zoom: 4,
    zoomControl: true,
    scrollWheelZoom: false,
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(locMap);

  const goldIcon = L.divIcon({
    className: '',
    html: `<svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path d="M14 0C6.268 0 0 6.268 0 14c0 9.625 14 22 14 22S28 23.625 28 14C28 6.268 21.732 0 14 0z" fill="#B8975A"/>
      <circle cx="14" cy="14" r="5.5" fill="white"/>
    </svg>`,
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -38],
  });

  locations.forEach((loc) => {
    const marker = L.marker([loc.lat, loc.lng], { icon: goldIcon })
      .addTo(locMap)
      .bindPopup(`
        <div class="popup-city">${loc.city}</div>
        <div class="popup-state">${loc.state}</div>
      `)
      .bindTooltip(`${loc.city}, ${loc.state}`, { direction: 'top', offset: [0, -28] });
    marker.getElement()?.setAttribute('aria-label', `${loc.city}, ${loc.state}`);
  });
}

const mapEl = document.getElementById('map');
if (mapEl) {
  const start = () => loadLeaflet().then(initLocationsMap).catch(() => {
    // Map is an enhancement; the page works without it.
    mapEl.setAttribute('hidden', '');
  });
  if ('IntersectionObserver' in window) {
    const mapObserver = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) { mapObserver.disconnect(); start(); }
    }, { rootMargin: '400px 0px' });
    mapObserver.observe(mapEl);
  } else {
    start();
  }
}
