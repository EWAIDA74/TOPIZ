import { siteData } from './site-data-module.js';

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (character) => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[character]));

export const localized = (value, lang = 'ar') => {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value[lang] ?? value.ar ?? value.en ?? '';
  }
  return value ?? '';
};

const serviceForLanguage = (service, lang) => lang === 'en'
  ? { ...service, ...(service.english || {}) }
  : service;

export function renderServiceCards(lang = 'ar') {
  const grid = document.querySelector('[data-services-grid]');
  if (grid) grid.innerHTML = siteData.services.map((service, index) => {
    const content = serviceForLanguage(service, lang);
    const title = lang === 'en' ? service.titleEn : service.title;
    const short = lang === 'en' ? service.shortEn : service.short;
    const category = content.category;
    return `
      <article class="service-card" data-reveal style="--reveal-delay:${(index % 4) * 80}ms">
        <a class="service-card-link" href="services/${escapeHtml(service.slug)}.html" aria-label="${escapeHtml(lang === 'en' ? 'Explore' : 'استكشف')} ${escapeHtml(title)}">
          <span class="service-card-inner">
            <span class="service-card-face service-card-front"><img loading="lazy" src="${escapeHtml(service.image)}" alt="${escapeHtml(title)} — ${escapeHtml(category)}"><span class="service-card-front-content"><span class="service-number">0${index + 1} / 08</span><h3>${escapeHtml(title)}</h3><span class="service-arrow" aria-hidden="true">↙</span></span></span>
            <span class="service-card-face service-card-back"><span class="service-card-back-content"><strong>${escapeHtml(short)}</strong><small>${escapeHtml(lang === 'en' ? 'Explore service' : 'اكتشف الخدمة')} ↙</small></span></span>
          </span>
        </a>
      </article>`;
  }).join('');
  const select = document.querySelector('[data-service-select]');
  if (select) {
    const first = select.querySelector('option[value=""]');
    select.innerHTML = '';
    if (first) select.append(first);
    siteData.services.forEach((service) => {
      const option = document.createElement('option');
      option.value = service.slug;
      option.textContent = lang === 'en' ? service.titleEn : service.title;
      select.append(option);
    });
  }
}

function setMeta(selector, value) {
  const node = document.querySelector(selector);
  if (node && value) node.setAttribute('content', value);
}

function renderDeliverables(items) {
  return items.map(([heading, copy], index) => `
    <article class="detail-deliverable"><span>0${index + 1}</span><h3>${escapeHtml(heading)}</h3><p>${escapeHtml(copy)}</p></article>`).join('');
}

function renderBenefits(items) {
  return items.map(([heading, copy]) => `
    <article class="detail-benefit"><h3>${escapeHtml(heading)}</h3><p>${escapeHtml(copy)}</p></article>`).join('');
}

export function renderServiceDetail(lang = 'ar') {
  const root = document.querySelector('[data-service-page]');
  if (!root) return;
  const slug = root.dataset.servicePage || location.pathname.split('/').pop().replace('.html', '');
  const service = siteData.services.find((item) => item.slug === slug);
  const translations = siteData.translations[lang];
  if (!service) {
    root.innerHTML = `<div class="not-found"><div><p class="eyebrow">404</p><h1>${escapeHtml(lang === 'en' ? 'Service not found' : 'الخدمة غير موجودة')}</h1><a class="button button-dark" href="../index.html">${escapeHtml(lang === 'en' ? 'Back home' : 'العودة للرئيسية')} ↙</a></div></div>`;
    return;
  }

  const content = serviceForLanguage(service, lang);
  const title = lang === 'en' ? service.titleEn : service.title;
  const description = content.intro;
  const labels = lang === 'en' ? {
    home:'Home', about:'What is this service?', work:'What we do', benefits:'The value to your business', pricing:'Packages & starting prices',
    priceNote:'Sample starting prices in EGP. Confirm or update them before launch; final pricing depends on project scope.',
    delivery:'Estimated delivery', faq:'Frequently asked questions', order:'Request this service on WhatsApp', contact:'Discuss this package', features:'Includes',
    explore:'Explore packages', popular:'Most popular',
  } : {
    home:'الرئيسية', about:'ما هي الخدمة؟', work:'ماذا نقدم؟', benefits:'كيف تفيد مشروعك؟', pricing:'الباقات والأسعار المبدئية',
    priceNote:'أسعار استرشادية أولية للعرض بالجنيه المصري، تُراجع وتُعتمد قبل النشر. السعر النهائي يتحدد بعد فهم نطاق المشروع.',
    delivery:'مدة التنفيذ التقديرية', faq:'أسئلة متكررة', order:'اطلب الخدمة على واتساب', contact:'ناقش الباقة', features:'تشمل',
    explore:'استكشف الباقات', popular:'الأكثر طلبًا',
  };
  const waText = `${lang === 'en' ? 'Hello, I would like to request' : 'مرحبًا، عايز أطلب خدمة'} ${title}`;
  const packages = content.packages.map((plan) => {
    const planTitle = escapeHtml(plan.name);
    const packageMessage = encodeURIComponent(`${waText} — ${lang === 'en' ? 'Package' : 'باقة'} ${plan.name}`);
    return `<article class="package-card ${plan.featured ? 'is-featured' : ''}">${plan.featured ? `<span class="package-badge">${labels.popular}</span>` : ''}<h3>${planTitle}</h3><p class="package-price">${escapeHtml(plan.price)}</p><p class="package-label">${labels.features}</p><ul>${plan.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul><a class="button ${plan.featured ? 'button-dark' : 'button-outline'}" href="https://wa.me/${siteData.whatsappNumber}?text=${packageMessage}" target="_blank" rel="noopener noreferrer">${labels.contact} <span aria-hidden="true">↗</span></a></article>`;
  }).join('');

  root.innerHTML = `
    <div class="detail-hero">
      <nav class="service-breadcrumb" aria-label="${escapeHtml(translations.breadcrumbLabel)}"><a href="../index.html">${labels.home}</a> / ${escapeHtml(title)}</nav>
      <div class="detail-hero-copy"><p class="eyebrow"><span class="status-dot"></span>TOPIZ · ${escapeHtml(content.category)}</p><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p><a class="button button-light" href="#pricing">${labels.explore} <span aria-hidden="true">↓</span></a></div>
      <div class="detail-hero-image"><img src="${escapeHtml(service.image)}" alt="${escapeHtml(`${title} — ${content.category}`)}" fetchpriority="high"></div>
    </div>
    <section class="detail-section section-light"><div class="detail-section-heading"><p class="eyebrow">01 / ${labels.about}</p><h2>${labels.about}</h2><p>${escapeHtml(content.about)}</p></div><div class="detail-deliverables">${renderDeliverables(content.deliverables)}</div></section>
    <section class="detail-section detail-dark"><div class="detail-section-heading"><p class="eyebrow">02 / ${labels.work}</p><h2>${labels.work}</h2><p>${lang === 'en' ? 'A clear scope, thoughtful craft, and a process that keeps your business goals in view.' : 'نطاق واضح، تنفيذ متقن، وخطوات تبقي أهداف مشروعك في قلب كل قرار.'}</p></div><div class="detail-benefits">${renderBenefits(content.features)}</div><div class="detail-section-heading" style="margin-block-start:4rem"><p class="eyebrow">03 / ${labels.benefits}</p><h2>${labels.benefits}</h2></div><ul class="benefit-list">${content.benefits.map((benefit) => `<li>${escapeHtml(benefit)}</li>`).join('')}</ul></section>
    <section class="detail-section section-light" id="pricing"><div class="detail-section-heading"><p class="eyebrow">04 / ${labels.pricing}</p><h2>${labels.pricing}</h2><p>${labels.priceNote}</p></div><div class="package-grid">${packages}</div><p class="delivery-time"><strong>${labels.delivery}:</strong> ${escapeHtml(content.delivery)}</p></section>
    <section class="detail-section section-light" style="padding-block-start:0"><div class="detail-section-heading"><p class="eyebrow">05 / ${labels.faq}</p><h2>${labels.faq}</h2></div><div class="faq-list">${content.faq.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('')}</div></section>
    <a class="sticky-service-cta" data-service-cta href="https://wa.me/${siteData.whatsappNumber}?text=${encodeURIComponent(`${waText} — ${lang === 'en' ? 'Package: help me choose' : 'باقة: ساعدوني أختار الأنسب'}`)}" target="_blank" rel="noopener noreferrer">${labels.order} <span aria-hidden="true">↗</span></a>`;

  const pageTitle = `${title} | ${siteData.company} — ${lang === 'en' ? 'Faiyum' : 'الفيوم'}`;
  document.title = pageTitle;
  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', pageTitle);
  setMeta('meta[property="og:description"]', description);
  setMeta('meta[name="twitter:title"]', pageTitle);
  setMeta('meta[name="twitter:description"]', description);
  setMeta('meta[property="og:locale"]', lang === 'en' ? 'en_US' : 'ar_EG');
}
