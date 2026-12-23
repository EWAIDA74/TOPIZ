/* Direct-file fallback for browsers that block JavaScript modules on file://. */
(function () {
  const siteData = window.TOPIZ_SITE_DATA;
  if (!siteData) return;

  const storageKey = 'topiz-language';
  const legacyStorageKey = 'pulse-pixel-language';
  const safeGet = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const safeSet = (key, value) => { try { localStorage.setItem(key, value); } catch { /* The current page still works. */ } };
  let language = safeGet(storageKey);
  if (language !== 'ar' && language !== 'en') {
    language = safeGet(legacyStorageKey) === 'en' ? 'en' : 'ar';
    safeSet(storageKey, language);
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

  function renderCards(lang) {
    const grid = document.querySelector('[data-services-grid]');
    if (grid) {
      grid.innerHTML = siteData.services.map((service, index) => {
        const content = lang === 'en' ? { ...service, ...(service.english || {}) } : service;
        const title = lang === 'en' ? service.titleEn : service.title;
        const short = lang === 'en' ? service.shortEn : service.short;
        return `
          <article class="service-card" data-reveal>
            <a class="service-card-link" href="services/${service.slug}.html" aria-label="${lang === 'en' ? 'Explore' : 'استكشف'} ${title}">
              <span class="service-card-inner"><span class="service-card-face service-card-front"><img loading="lazy" src="${service.image}" alt="${title} — ${content.category}"><span class="service-card-front-content"><span class="service-number">0${index + 1} / 08</span><h3>${title}</h3><span class="service-arrow" aria-hidden="true">↙</span></span></span><span class="service-card-face service-card-back"><span class="service-card-back-content"><strong>${short}</strong><small>${lang === 'en' ? 'Explore service' : 'اكتشف الخدمة'} ↙</small></span></span></span>
            </a>
          </article>`;
      }).join('');
      const cards = grid.querySelectorAll('.service-card');
      if (window.matchMedia('(hover: none)').matches) {
        bindTouchFlip();
      } else {
        cards.forEach((card) => {
          if (card.dataset.hoverFlipInitialized === 'true') return;
          card.dataset.hoverFlipInitialized = 'true';
          ['mouseenter', 'focusin'].forEach((type) => card.addEventListener(type, () => card.classList.add('is-flipped')));
          ['mouseleave', 'focusout'].forEach((type) => card.addEventListener(type, () => card.classList.remove('is-flipped')));
        });
      }
    }
    const select = document.querySelector('[data-service-select]');
    if (select) {
      const prompt = select.querySelector('option[value=""]');
      select.innerHTML = '';
      if (prompt) select.append(prompt);
      siteData.services.forEach((service) => {
        const option = document.createElement('option');
        option.value = service.slug;
        option.textContent = lang === 'en' ? service.titleEn : service.title;
        select.append(option);
      });
    }
  }

  function applyLanguage(lang) {
    language = lang === 'en' ? 'en' : 'ar';
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'en' ? 'ltr' : 'rtl';
    document.body.setAttribute('dir', document.documentElement.dir);
    safeSet(storageKey, language);
    const translation = siteData.translations[language];
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const value = translation[element.dataset.i18n];
      if (value !== undefined) element.innerHTML = value;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
      const value = translation[element.dataset.i18nAria];
      if (value !== undefined) element.setAttribute('aria-label', value);
    });
    document.querySelectorAll('[data-i18n-aria-open]').forEach((element) => {
      const state = element.getAttribute('aria-expanded') === 'true' ? 'close' : 'open';
      const key = state === 'close' ? element.dataset.i18nAriaClose : element.dataset.i18nAriaOpen;
      if (translation[key]) element.setAttribute('aria-label', translation[key]);
    });
    document.querySelectorAll('[data-i18n-alt]').forEach((element) => {
      const value = translation[element.dataset.i18nAlt];
      if (value !== undefined) element.alt = value;
    });
    document.querySelectorAll('[data-placeholder]').forEach((element) => {
      const key = `${element.dataset.placeholder}Placeholder`;
      if (translation[key]) element.placeholder = translation[key];
    });
    document.querySelectorAll('[data-language-toggle]').forEach((button) => {
      button.innerHTML = `${language === 'en' ? 'عربي' : 'EN'} <span aria-hidden="true">↗</span>`;
      button.setAttribute('aria-label', translation.languageToggleLabel);
    });
    document.querySelectorAll('[data-phone-display]').forEach((element) => { element.textContent = siteData.phoneDisplay; });

    if (!document.querySelector('[data-service-page]')) {
      document.title = translation.documentTitle;
      const description = document.querySelector('meta[name="description"]');
      if (description) description.content = translation.metaDescription;
      for (const selector of ['meta[property="og:title"]','meta[name="twitter:title"]']) {
        const meta = document.querySelector(selector); if (meta) meta.content = translation.documentTitle;
      }
      for (const selector of ['meta[property="og:description"]','meta[name="twitter:description"]']) {
        const meta = document.querySelector(selector); if (meta) meta.content = translation.metaDescription;
      }
      const locale = document.querySelector('meta[property="og:locale"]');
      if (locale) locale.content = language === 'en' ? 'en_US' : 'ar_EG';
    }
    renderCards(language);
    document.querySelectorAll('[data-whatsapp]').forEach((link) => {
      const message = language === 'en' ? 'Hello, I would like to discuss a project with TOPIZ.' : 'مرحبًا، حابب أتكلم عن مشروع مع TOPIZ.';
      link.href = `https://wa.me/${siteData.whatsappNumber}?text=${encodeURIComponent(message)}`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    });
  }

  applyLanguage(language);
  document.querySelectorAll('[data-language-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      if (window.TOPIZ_MODULES_READY) return;
      applyLanguage(language === 'ar' ? 'en' : 'ar');
    });
  });

  const menuButton = document.querySelector('.nav-toggle');
  const primaryNav = document.querySelector('.primary-nav');
  if (menuButton && primaryNav) {
    const closeMenu = () => {
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', siteData.translations[language].navToggleOpen);
      primaryNav.classList.remove('is-open');
    };
    menuButton.addEventListener('click', () => {
      if (window.TOPIZ_MODULES_READY) return;
      const isOpen = menuButton.getAttribute('aria-expanded') !== 'true';
      menuButton.setAttribute('aria-expanded', String(isOpen));
      const key = isOpen ? 'navToggleClose' : 'navToggleOpen';
      menuButton.setAttribute('aria-label', siteData.translations[language][key]);
      primaryNav.classList.toggle('is-open', isOpen);
    });
    primaryNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
  }
})();
