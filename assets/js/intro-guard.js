(() => {
  const seenKey = 'topiz-intro-video-seen';
  const skipKey = 'topiz-intro-skip';
  const current = new URL(window.location.href);

  if (current.searchParams.has(skipKey)) {
    current.searchParams.delete(skipKey);
    try {
      window.history.replaceState(window.history.state, '', `${current.pathname}${current.search}${current.hash}`);
    } catch {
      // A failed history update must not prevent the page from loading.
    }
    try { window.sessionStorage.setItem(seenKey, '1'); } catch {
      // The skip query still prevents a redirect loop when storage is blocked.
    }
    return;
  }

  try {
    if (window.sessionStorage.getItem(seenKey) === '1') return;
  } catch {
    // Continue to the intro screen; it carries the destination in its URL.
  }

  const parts = window.location.pathname.split('/').filter(Boolean);
  const serviceIndex = parts.lastIndexOf('services');
  const rootPath = serviceIndex >= 0
    ? `/${parts.slice(0, serviceIndex).join('/')}${serviceIndex ? '/' : ''}`
    : window.location.pathname.slice(0, window.location.pathname.lastIndexOf('/') + 1);
  const intro = new URL(`${rootPath}intro.html`, window.location.href);
  intro.searchParams.set('next', window.location.href);
  window.location.replace(intro.href);
})();
