const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const observedRevealItems = new WeakSet();
let revealObserver;

export function observeRevealElements(root = document) {
  const revealItems = root.querySelectorAll('[data-reveal],.reveal-words');
  root.querySelectorAll('.reveal-words').forEach((item) => {
    if (item.querySelector('.word-reveal')) return;
    const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    let wordIndex = 0;
    textNodes.forEach((node) => {
      if (!node.textContent.trim()) return;
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) fragment.append(document.createTextNode(part));
        else {
          const word = document.createElement('span');
          word.className = 'word-reveal';
          word.style.setProperty('--word-index', wordIndex++);
          word.textContent = part;
          fragment.append(word);
        }
      });
      node.replaceWith(fragment);
    });
  });
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  }
  revealItems.forEach((item) => {
    if (observedRevealItems.has(item)) return;
    observedRevealItems.add(item);
    revealObserver.observe(item);
  });
}

export function initMotion() {
  observeRevealElements();

  document.querySelectorAll('[data-count]').forEach((counter) => {
    const target = Number(counter.dataset.count);
    const decimals = Number(counter.dataset.decimal || 0);
    const locale = document.documentElement.lang === 'en' ? 'en' : 'ar-EG';
    const renderValue = (value) => new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
    const animate = () => {
      if (reduceMotion) { counter.textContent = renderValue(target); return; }
      const start = performance.now();
      const duration = 1500;
      const frame = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - (1 - progress) ** 4;
        counter.textContent = renderValue(target * eased);
        if (progress < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    if ('IntersectionObserver' in window && !reduceMotion) {
      const counterObserver = new IntersectionObserver((entries, currentObserver) => {
        if (!entries[0].isIntersecting) return;
        animate(); currentObserver.disconnect();
      }, { threshold: 0.7 });
      counterObserver.observe(counter);
    } else animate();
  });

  const hero = document.querySelector('.hero');
  const heroVisual = document.querySelector('.hero-visual');
  if (!reduceMotion && hero && heroVisual && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.gsap.to(heroVisual, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  }
}

export function updateCounterLocale(lang) {
  document.querySelectorAll('[data-count]').forEach((counter) => {
    const target = Number(counter.dataset.count);
    const decimals = Number(counter.dataset.decimal || 0);
    counter.textContent = new Intl.NumberFormat(lang === 'en' ? 'en' : 'ar-EG', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(target);
  });
}
