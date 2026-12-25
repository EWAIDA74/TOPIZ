/* 3D ring gallery built from the existing .work-card items */
(() => {
  const grid = document.querySelector('.work-grid');
  if (!grid) return;

  const projects = [...grid.querySelectorAll('.work-card')];
  if (!projects.length || projects.some((card) => !card.querySelector('img'))) return;

  const colors = ['#ff1414', '#ffc400', '#22c7e8', '#ff4fa3', '#7b5cff', '#3ddc84'];
  const total = Math.max(12, projects.length);
  const step = (Math.PI * 2) / total;
  const focusAngle = Math.PI * 1.22;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const createElement = (tag, className, parent) => {
    const element = parent.appendChild(document.createElement(tag));
    element.className = className;
    return element;
  };

  const readProject = (index) => {
    const card = projects[index % projects.length];
    const text = (selector) => card.querySelector(selector)?.textContent.trim() || '';

    return {
      title: text('.work-meta h3'),
      category: text('.work-meta p'),
      year: text('.work-meta > span'),
      result: text('.work-result'),
      image: card.querySelector('img'),
      color: colors[(index % projects.length) % colors.length],
    };
  };

  const stage = document.createElement('div');
  stage.className = 'ring';
  stage.dir = 'ltr';

  createElement('div', 'ring-glow', stage);
  const world = createElement('div', 'ring-world', stage);
  const label = createElement('div', 'ring-label', stage);
  label.dir = 'auto';
  const nav = createElement('div', 'ring-nav', stage);
  const panel = createElement('div', 'ring-panel', stage);

  let target = 0;
  let current = 0;
  let active = 0;
  let open = -1;
  let frame = 0;
  let drag = null;
  let moved = false;

  const cards = Array.from({ length: total }, (_, index) => {
    const button = createElement('button', 'ring-card', world);
    const data = readProject(index);
    const image = createElement('img', '', button);

    button.type = 'button';
    button.style.setProperty('--c', data.color);
    image.src = data.image.src;
    image.alt = '';
    image.draggable = false;
    createElement('span', 'ring-tag', button);
    button.addEventListener('click', () => {
      if (moved) return;
      show(index);
    });

    return button;
  });

  function placeCards() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const isSmall = width < 700;
    let bestDepth = -1;

    cards.forEach((card, index) => {
      const angle = focusAngle + index * step + current;
      const depth = (1 + Math.cos(angle - focusAngle)) / 2;

      if (depth > bestDepth) {
        bestDepth = depth;
        active = index;
      }

      if (index === open) {
        const scale = isSmall
          ? Math.min((width * 0.9) / card.offsetWidth, (height * 0.4) / card.offsetHeight)
          : Math.min((width * 0.5) / card.offsetWidth, (height * 0.7) / card.offsetHeight);
        const x = isSmall ? 0 : -width * 0.2;
        const y = isSmall ? -height * 0.23 : 0;

        card.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0) rotateY(8deg) scale(${scale})`;
        card.style.opacity = '1';
        card.style.zIndex = '500';
        return;
      }

      const x = Math.cos(angle) * width * (isSmall ? 0.27 : 0.34);
      const y = Math.sin(angle) * height * 0.36;
      const z = -650 + 800 * depth * depth;

      card.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateY(${-Math.cos(angle) * 32}deg) rotateZ(${Math.cos(angle) * 7}deg)`;
      card.style.opacity = String(open < 0 ? 0.3 + 0.7 * depth : 0.07);
      card.style.zIndex = String(Math.round(depth * 100));
    });

    cards.forEach((card, index) => {
      card.tabIndex = index === active && open < 0 ? 0 : -1;
    });
  }

  function updateText() {
    cards.forEach((card, index) => {
      const data = readProject(index);
      card.setAttribute('aria-label', data.title);
      card.querySelector('.ring-tag').textContent = data.title;
    });

    const data = readProject(open < 0 ? active : open);
    const isEnglish = document.documentElement.lang === 'en';
    label.style.setProperty('--c', data.color);
    label.innerHTML = '<strong></strong><small></small>';
    label.firstChild.textContent = data.title;
    label.lastChild.textContent = data.category;

    nav.replaceChildren();
    [['‹', isEnglish ? 'Previous' : 'السابق', -1], ['›', isEnglish ? 'Next' : 'التالي', 1]]
      .forEach(([icon, name, direction]) => {
        const button = createElement('button', '', nav);
        button.type = 'button';
        button.textContent = icon;
        button.setAttribute('aria-label', name);
        button.addEventListener('click', () => turn(direction));
      });

    if (open < 0) return;

    panel.dir = document.documentElement.dir;
    panel.style.setProperty('--c', data.color);
    panel.innerHTML = '<button type="button" class="ring-close">×</button><small></small><h3></h3><p></p><b></b><a href="#contact"></a>';

    const [close, year, title, category, result, cta] = panel.children;
    close.setAttribute('aria-label', isEnglish ? 'Close' : 'إغلاق');
    close.addEventListener('click', hide);
    year.textContent = data.year;
    title.textContent = data.title;
    category.textContent = data.category;
    result.textContent = data.result;
    cta.textContent = isEnglish ? 'Start your project' : 'ابدأ مشروعك';
    cta.addEventListener('click', hide);
  }

  function tick() {
    current += (target - current) * (reducedMotion.matches ? 1 : 0.09);
    const previousActive = active;
    placeCards();

    if (previousActive !== active && open < 0) updateText();
    frame = Math.abs(target - current) > 0.001 ? requestAnimationFrame(tick) : 0;
  }

  function run() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function turn(direction) {
    if (open < 0) {
      target -= direction * step;
      run();
      return;
    }

    show((open + direction + total) % total);
  }

  function show(index) {
    open = index;
    target = -index * step + Math.round((current + index * step) / (Math.PI * 2)) * Math.PI * 2;
    stage.classList.add('is-open');
    updateText();
    placeCards();
    run();
    panel.querySelector('.ring-close').focus({ preventScroll: true });
  }

  function hide() {
    if (open < 0) return;

    const card = cards[open];
    open = -1;
    stage.classList.remove('is-open');
    stage.classList.add('closing');
    window.setTimeout(() => stage.classList.remove('closing'), 700);
    placeCards();
    updateText();
    card.focus({ preventScroll: true });
  }

  function releaseDrag() {
    if (drag && moved) {
      target = Math.round(target / step) * step;
      run();
    }

    drag = null;
  }

  stage.addEventListener('pointerdown', (event) => {
    drag = { x: event.clientX, start: target };
    moved = false;
  });

  window.addEventListener('pointermove', (event) => {
    if (!drag || open >= 0) return;

    const deltaX = event.clientX - drag.x;
    if (Math.abs(deltaX) > 6) moved = true;
    if (!moved) return;

    target = drag.start + deltaX * 0.006;
    run();
  });

  window.addEventListener('pointerup', releaseDrag);
  window.addEventListener('pointercancel', releaseDrag);
  stage.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hide();
    if (event.key === 'ArrowRight') turn(1);
    if (event.key === 'ArrowLeft') turn(-1);
  });

  let lastScrollY = window.scrollY;
  window.addEventListener('scroll', () => {
    const deltaY = window.scrollY - lastScrollY;
    lastScrollY = window.scrollY;

    const bounds = stage.getBoundingClientRect();
    if (open < 0 && bounds.bottom > 0 && bounds.top < window.innerHeight) {
      target -= deltaY * 0.004;
      run();
    }
  }, { passive: true });

  window.addEventListener('resize', placeCards);
  new MutationObserver(updateText).observe(document.documentElement, {
    attributeFilter: ['lang'],
  });

  grid.before(stage);
  grid.hidden = true;
  placeCards();
  updateText();
})();
