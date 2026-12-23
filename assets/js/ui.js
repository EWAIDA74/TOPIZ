import { siteData } from './site-data-module.js';
import { renderServiceCards, renderServiceDetail } from './content.js?v=20261223-card-arrows-removed';
import { observeRevealElements, updateCounterLocale } from './motion.js';

const languageKey = 'topiz-language';
const legacyLanguageKey = 'pulse-pixel-language';
let currentLanguage = readInitialLanguage();
let stickyServiceCtaScrollAttached = false;

function safeStorageGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function safeStorageSet(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Language switching still works without storage. */ }
}

function readInitialLanguage() {
  const saved = safeStorageGet(languageKey);
  if (saved === 'ar' || saved === 'en') return saved;
  const legacy = safeStorageGet(legacyLanguageKey);
  if (legacy === 'ar' || legacy === 'en') {
    safeStorageSet(languageKey, legacy);
    return legacy;
  }
  return 'ar';
}

export function getLanguage() { return currentLanguage; }

function setMeta(selector, value) {
  const node = document.querySelector(selector);
  if (node && value) node.setAttribute('content', value);
}

function updateHomeMetadata(translation) {
  if (document.querySelector('[data-service-page]')) return;
  document.title = translation.documentTitle;
  setMeta('meta[name="description"]', translation.metaDescription);
  setMeta('meta[property="og:title"]', translation.documentTitle);
  setMeta('meta[property="og:description"]', translation.metaDescription);
  setMeta('meta[name="twitter:title"]', translation.documentTitle);
  setMeta('meta[name="twitter:description"]', translation.metaDescription);
  setMeta('meta[property="og:locale"]', currentLanguage === 'en' ? 'en_US' : 'ar_EG');
}

function applyLanguage(lang) {
  currentLanguage = lang === 'en' ? 'en' : 'ar';
  document.documentElement.lang = currentLanguage;
  document.documentElement.dir = currentLanguage === 'en' ? 'ltr' : 'rtl';
  document.body.setAttribute('dir', document.documentElement.dir);
  safeStorageSet(languageKey, currentLanguage);
  const translation = siteData.translations[currentLanguage];

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const value = translation[node.dataset.i18n];
    if (value !== undefined) node.innerHTML = value;
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((node) => {
    const value = translation[node.dataset.i18nAria];
    if (value !== undefined) node.setAttribute('aria-label', value);
  });
  document.querySelectorAll('[data-i18n-aria-open]').forEach((node) => {
    const state = node.getAttribute('aria-expanded') === 'true' ? 'close' : 'open';
    const value = translation[node.dataset[`i18nAria${state[0].toUpperCase()}${state.slice(1)}`]];
    if (value !== undefined) node.setAttribute('aria-label', value);
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((node) => {
    const value = translation[node.dataset.i18nAlt];
    if (value !== undefined) node.alt = value;
  });
  document.querySelectorAll('[data-placeholder]').forEach((node) => {
    const key = `${node.dataset.placeholder}Placeholder`;
    if (translation[key]) node.placeholder = translation[key];
  });
  document.querySelectorAll('[data-language-toggle]').forEach((button) => {
    button.innerHTML = `${currentLanguage === 'en' ? 'عربي' : 'EN'} <span aria-hidden="true">↗</span>`;
  });
  document.querySelectorAll('[data-phone-display]').forEach((node) => { node.textContent = siteData.phoneDisplay; });

  updateHomeMetadata(translation);
  renderServiceCards(currentLanguage);
  renderServiceDetail(currentLanguage);
  observeRevealElements();
  initCardFlip();
  initStickyServiceCTA();
  updateCounterLocale(currentLanguage);
}

function whatsappLink(message) {
  return `https://wa.me/${siteData.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function initWhatsApp() {
  const message = currentLanguage === 'en'
    ? 'Hello, I would like to discuss a project with TOPIZ.'
    : 'مرحبًا، حابب أتكلم عن مشروع مع TOPIZ.';
  document.querySelectorAll('[data-whatsapp]').forEach((link) => {
    link.href = whatsappLink(message);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });
}

function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const serviceSlug = values.get('service');
    const service = siteData.services.find((item) => item.slug === serviceSlug);
    const serviceName = service ? (currentLanguage === 'en' ? service.titleEn : service.title) : '';
    const message = currentLanguage === 'en'
      ? `Hello TOPIZ, my name is ${values.get('name')}. I'm interested in ${serviceName}. ${values.get('message') || ''}`
      : `مرحبًا TOPIZ، اسمي ${values.get('name')}. مهتم بخدمة ${serviceName}. ${values.get('message') || ''}`;
    window.open(whatsappLink(message), '_blank', 'noopener,noreferrer');
  });
}

function initVideo() {
  const url = siteData.VIDEO_URL;
  const base = document.querySelector('[data-service-page]') ? '../' : './';
  const videoSrc = url ? new URL(url, new URL(base, location.href)).href : '';
  const preview = document.querySelector('.film-preview');
  const fullVideo = document.querySelector('[data-full-video]');
  const dialog = document.querySelector('[data-video-dialog]');
  const trigger = document.querySelector('[data-video-open]');
  if (videoSrc && preview && fullVideo && dialog) {
    preview.src = videoSrc;
    preview.muted = true;
    preview.play().catch(() => {});
    fullVideo.src = videoSrc;
  } else if (dialog && fullVideo) {
    const placeholder = document.createElement('div');
    placeholder.className = 'video-placeholder';
    const poster = document.createElement('img');
    poster.src = new URL('../images/brand-film-poster.svg', import.meta.url).href;
    poster.alt = '';
    const message = document.createElement('p');
    message.dataset.i18n = 'videoPlaceholder';
    message.textContent = siteData.translations[currentLanguage].videoPlaceholder;
    placeholder.append(poster, message);
    fullVideo.replaceWith(placeholder);
  }
  trigger?.addEventListener('click', () => {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    if (videoSrc) fullVideo?.play().catch(() => {});
  });
  document.querySelector('[data-video-close]')?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog?.addEventListener('close', () => fullVideo?.pause());
}

function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.primary-nav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    const key = open ? 'navToggleClose' : 'navToggleOpen';
    toggle.setAttribute('aria-label', siteData.translations[currentLanguage][key]);
    nav.classList.toggle('is-open', open);
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', siteData.translations[currentLanguage].navToggleOpen);
    nav.classList.remove('is-open');
  }));
}

function initSlider() {
  const container = document.querySelector('[data-slider]');
  const slides = [...(container?.querySelectorAll('.testimonial-slide') || [])];
  if (!container || !slides.length) return;
  let active = Math.max(0, slides.findIndex((slide) => slide.classList.contains('is-active')));
  container.setAttribute('aria-live', 'polite');
  const count = document.querySelector('[data-slide-count]');
  const show = (index) => {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const isActive = i === active;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
    });
    if (count) count.textContent = `${String(active + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  };
  show(active);
  document.querySelector('[data-slide-prev]')?.addEventListener('click', () => show(active - 1));
  document.querySelector('[data-slide-next]')?.addEventListener('click', () => show(active + 1));
  container.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(active - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); show(active + 1); }
  });
}

// Touch screens: the finger acts like the mouse pointer
function bindTouchFlip() {
  if (window.topizTouchFlip) return;
  window.topizTouchFlip = true;
  let wasFlipped = false;
  const flipOnly = (card) => document.querySelectorAll('.service-card').forEach((item) => {
    item.classList.toggle('is-flipped', item === card);
  });

  document.addEventListener('touchstart', (event) => {
    const card = event.target.closest?.('.service-card') || null;
    wasFlipped = Boolean(card?.classList.contains('is-flipped'));
    flipOnly(card);
  }, { passive: true });

  document.addEventListener('click', (event) => {
    if (!event.target.closest?.('.service-card-link')) return;
    if (event.detail !== 0 && !wasFlipped) event.preventDefault();
  }, true);

  window.addEventListener('scroll', () => {
    document.querySelectorAll('.service-card.is-flipped').forEach((card) => {
      const box = card.getBoundingClientRect();
      if (box.bottom < 80 || box.top > window.innerHeight - 40) card.classList.remove('is-flipped');
    });
  }, { passive: true });

  window.addEventListener('pageshow', () => flipOnly(null));
}

function initCardFlip() {
  if (window.matchMedia('(hover: none)').matches) {
    bindTouchFlip();
    return;
  }

  const cards = document.querySelectorAll('.service-card');
  cards.forEach((card) => {
    if (card.dataset.hoverFlipInitialized === 'true') return;
    card.dataset.hoverFlipInitialized = 'true';
    ['mouseenter', 'focusin'].forEach((type) => card.addEventListener(type, () => card.classList.add('is-flipped')));
    ['mouseleave', 'focusout'].forEach((type) => card.addEventListener(type, () => card.classList.remove('is-flipped')));
  });
}

function initImageTilt() {
  if (window.matchMedia('(hover: none)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.work-image').forEach((image) => {
    image.addEventListener('mousemove', (event) => {
      const box = image.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      image.style.transform = `perspective(1100px) rotateX(${y * -5}deg) rotateY(${x * 6}deg) scale(1.015)`;
    });
    image.addEventListener('mouseleave', () => { image.style.transform = ''; });
  });
}

function initPageTransitions() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let overlay = document.querySelector('.page-transition');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'page-transition';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.append(overlay);
  }
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    const destination = new URL(href, location.href);
    if (destination.origin !== location.origin || destination.href === location.href) return;
    if (destination.pathname === location.pathname && destination.hash) return;
    event.preventDefault();
    overlay.classList.add('is-active');
    setTimeout(() => { location.href = destination.href; }, 380);
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) overlay.classList.remove('is-active', 'is-entering');
  });
}

function initCursor() {
  if (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cursor = document.querySelector('.custom-cursor');
  if (!cursor) return;
  window.addEventListener('mousemove', (event) => {
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
    cursor.classList.add('is-visible');
  }, { passive:true });
  document.querySelectorAll('.service-card,.work-image,.play-button').forEach((element) => {
    element.addEventListener('mouseenter', () => cursor.classList.add('is-large'));
    element.addEventListener('mouseleave', () => cursor.classList.remove('is-large'));
  });
  document.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));
}

function initStickyServiceCTA() {
  if (!stickyServiceCtaScrollAttached) {
    window.addEventListener('scroll', () => {
      const cta = document.querySelector('[data-service-cta]');
      if (cta) cta.classList.toggle('is-visible', window.scrollY > 500);
    }, { passive:true });
    stickyServiceCtaScrollAttached = true;
  }
  const cta = document.querySelector('[data-service-cta]');
  if (cta) cta.classList.toggle('is-visible', window.scrollY > 500);
}

function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 50);
  window.addEventListener('scroll', update, { passive:true });
  update();
}

function initSmoothScroll() {
  const root = document.documentElement;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.Lenis) {
    root.classList.add('native-smooth');
    return;
  }
  try {
    const lenis = new window.Lenis({ duration:1.05, smoothWheel:true, wheelMultiplier:.9 });
    root.classList.remove('native-smooth');
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    window.addEventListener('load', () => lenis.resize(), { once:true });
  } catch (error) {
    console.error('Lenis initialization failed; using native scrolling.', error);
    root.classList.add('native-smooth');
  }
}

export function initUI() {
  applyLanguage(currentLanguage);
  document.querySelectorAll('[data-language-toggle]').forEach((button) => button.addEventListener('click', () => {
    applyLanguage(currentLanguage === 'ar' ? 'en' : 'ar');
    initWhatsApp();
  }));
  initWhatsApp();
  initContactForm();
  initVideo();
  initMobileNav();
  initSlider();
  initImageTilt();
  initPageTransitions();
  initCursor();
  initHeader();
  initSmoothScroll();
  document.querySelectorAll('[data-year]').forEach((node) => { node.textContent = new Date().getFullYear(); });
}
