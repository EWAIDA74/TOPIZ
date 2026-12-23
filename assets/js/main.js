import { initMotion } from './motion.js';
import { initUI } from './ui.js?v=20261223-card-arrows-removed';

try {
  initUI();
  initMotion();
  document.documentElement.classList.add('js');
  window.TOPIZ_MODULES_READY = true;
} catch (error) {
  console.error('TOPIZ enhancement initialization failed; keeping all content visible.', error);
  document.querySelectorAll('[data-reveal],.reveal-words').forEach((element) => {
    element.classList.add('is-visible');
  });
}
