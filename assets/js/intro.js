(() => {
  const skipKey = 'topiz-intro-skip';
  const params = new URLSearchParams(window.location.search);
  const requestedDestination = params.get('next');
  let destination = new URL('./index.html', window.location.href);

  if (requestedDestination) {
    try {
      const candidate = new URL(requestedDestination, window.location.href);
      if (candidate.origin === window.location.origin) destination = candidate;
    } catch {
      // Keep the homepage as the destination if the URL is malformed.
    }
  }

  destination.searchParams.set(skipKey, '1');

  const screen = document.querySelector('.intro-screen');
  const video = document.querySelector('#intro-video');
  const skipButton = document.querySelector('[data-intro-skip]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  try {
    if (window.localStorage.getItem('topiz-language') === 'en') {
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
      if (skipButton) {
        skipButton.textContent = 'Skip video';
        skipButton.setAttribute('aria-label', 'Skip the TOPIZ video');
      }
    }
  } catch {
    // Arabic remains the default when language storage is unavailable.
  }

  let entered = false;
  const enterSite = () => {
    if (entered) return;
    entered = true;
    video?.pause();
    screen?.classList.add('is-leaving');
    window.setTimeout(() => window.location.replace(destination.href), reducedMotion ? 0 : 200);
  };

  window.setTimeout(enterSite, 12000);

  skipButton?.addEventListener('click', enterSite);
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') enterSite();
  });

  if (reducedMotion) {
    video?.pause();
    screen?.classList.add('is-reduced-motion');
    enterSite();
    return;
  }

  if (video) {
    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;
    video.addEventListener('ended', enterSite, { once: true });
    video.addEventListener('error', () => screen?.classList.add('is-video-error'), { once: true });
    video.addEventListener('timeupdate', () => {
      if (video.currentTime >= 3.8) screen?.classList.add('is-logo');
    });
  }

  const interactionEvents = ['pointerdown', 'touchstart', 'keydown'];
  const retryPlayback = () => {
    interactionEvents.forEach((eventName) => window.removeEventListener(eventName, retryPlayback));
    const playRequest = video?.play();
    if (playRequest && typeof playRequest.catch === 'function') playRequest.catch(() => {});
  };

  video?.addEventListener('playing', () => {
    interactionEvents.forEach((eventName) => window.removeEventListener(eventName, retryPlayback));
  }, { once: true });

  interactionEvents.forEach((eventName) => {
    window.addEventListener(eventName, retryPlayback, { once: true, passive: eventName !== 'keydown' });
  });

  const playRequest = video?.play();
  if (playRequest && typeof playRequest.catch === 'function') playRequest.catch(() => {});
})();
