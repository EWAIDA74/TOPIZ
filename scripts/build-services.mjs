import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDirectory, '..');
const templatePath = path.join(root, 'assets/templates/service-page.html');
const dataPath = path.join(root, 'assets/js/site-data.js');
const template = fs.readFileSync(templatePath, 'utf8');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(dataPath, 'utf8'), context, { filename: dataPath });
const siteData = context.window.TOPIZ_SITE_DATA;

if (!siteData || !Array.isArray(siteData.services)) throw new Error('Could not load TOPIZ service data.');

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (character) => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[character]));

const renderDeliverables = (items) => items.map(([title, description], index) => `
        <article class="detail-deliverable"><span>0${index + 1}</span><h3>${escapeHtml(title)}</h3><p>${escapeHtml(description)}</p></article>`).join('');

const renderBenefits = (items) => items.map(([title, description]) => `
        <article class="detail-benefit"><h3>${escapeHtml(title)}</h3><p>${escapeHtml(description)}</p></article>`).join('');

function renderService(service) {
  const title = escapeHtml(service.title);
  const description = escapeHtml(service.intro);
  const category = escapeHtml(service.category);
  const whatsappText = encodeURIComponent(`مرحبًا، عايز أطلب خدمة ${service.title}`);
  const packages = service.packages.map((plan) => `<article class="package-card ${plan.featured ? 'is-featured' : ''}">${plan.featured ? '<span class="package-badge">الأكثر طلبًا</span>' : ''}<h3>${escapeHtml(plan.name)}</h3><p class="package-price">${escapeHtml(plan.price)}</p><p class="package-label">تشمل</p><ul>${plan.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul><a class="button ${plan.featured ? 'button-dark' : 'button-outline'}" href="https://wa.me/${siteData.whatsappNumber}?text=${whatsappText}" target="_blank" rel="noopener noreferrer">ناقش الباقة <span aria-hidden="true">↗</span></a></article>`).join('');

  return `
    <div class="detail-hero">
      <nav class="service-breadcrumb" aria-label="مسار التنقل" data-i18n-aria="breadcrumbLabel"><a href="../index.html">الرئيسية</a> / ${title}</nav>
      <div class="detail-hero-copy"><p class="eyebrow"><span class="status-dot"></span>TOPIZ · ${category}</p><h1>${title}</h1><p>${description}</p><a class="button button-light" href="#pricing">استكشف الباقات <span aria-hidden="true">↓</span></a></div>
      <div class="detail-hero-image"><img src="${escapeHtml(service.image)}" alt="${title} — ${category}" fetchpriority="high"></div>
    </div>
    <section class="detail-section section-light"><div class="detail-section-heading"><p class="eyebrow">01 / ما هي الخدمة؟</p><h2>ما هي الخدمة؟</h2><p>${escapeHtml(service.about)}</p></div><div class="detail-deliverables">${renderDeliverables(service.deliverables)}</div></section>
    <section class="detail-section detail-dark"><div class="detail-section-heading"><p class="eyebrow">02 / ماذا نقدم؟</p><h2>ماذا نقدم؟</h2><p>نطاق واضح، تنفيذ متقن، وخطوات تبقي أهداف مشروعك في قلب كل قرار.</p></div><div class="detail-benefits">${renderBenefits(service.features)}</div><div class="detail-section-heading" style="margin-block-start:4rem"><p class="eyebrow">03 / كيف تفيد مشروعك؟</p><h2>كيف تفيد مشروعك؟</h2></div><ul class="benefit-list">${service.benefits.map((benefit) => `<li>${escapeHtml(benefit)}</li>`).join('')}</ul></section>
    <section class="detail-section section-light" id="pricing"><div class="detail-section-heading"><p class="eyebrow">04 / الباقات والأسعار المبدئية</p><h2>الباقات والأسعار المبدئية</h2><p>أسعار استرشادية أولية للعرض بالجنيه المصري، تُراجع وتُعتمد قبل النشر. السعر النهائي يتحدد بعد فهم نطاق المشروع.</p></div><div class="package-grid">${packages}</div><p class="delivery-time"><strong>مدة التنفيذ التقديرية:</strong> ${escapeHtml(service.delivery)}</p></section>
    <section class="detail-section section-light" style="padding-block-start:0"><div class="detail-section-heading"><p class="eyebrow">05 / أسئلة متكررة</p><h2>أسئلة متكررة</h2></div><div class="faq-list">${service.faq.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('')}</div></section>
    <a class="sticky-service-cta" data-service-cta href="https://wa.me/${siteData.whatsappNumber}?text=${encodeURIComponent(`مرحبًا، عايز أطلب خدمة ${service.title} — ساعدوني أختار الأنسب`)}" target="_blank" rel="noopener noreferrer">اطلب الخدمة على واتساب <span aria-hidden="true">↗</span></a>`;
}

function renderJsonLd(service) {
  return JSON.stringify({
    '@context':'https://schema.org',
    '@type':'Service',
    name:service.title,
    description:service.intro,
    url:`https://YOUR-DOMAIN.com/services/${service.slug}.html`,
    image:'https://YOUR-DOMAIN.com/assets/images/og-cover.jpg',
    provider:{
      '@type':'ProfessionalService',
      name:'TOPIZ',
      url:'https://YOUR-DOMAIN.com/',
      logo:'https://YOUR-DOMAIN.com/assets/images/logo-static.png',
      image:'https://YOUR-DOMAIN.com/assets/images/og-cover.jpg',
      sameAs:siteData.sameAs,
      telephone:'TODO: replace with the published phone',
      address:{
        '@type':'PostalAddress',
        streetAddress:'TODO: add published street address',
        addressLocality:'Faiyum',
        addressCountry:'EG',
      },
    },
    areaServed:{'@type':'City',name:'Faiyum'},
  }).replaceAll('<', '\\u003c');
}

for (const service of siteData.services) {
  if (!service.english) throw new Error(`Missing English content for ${service.slug}.`);
  const values = {
    '%%TITLE%%':`${service.title} — TOPIZ | الفيوم`,
    '%%DESCRIPTION%%':service.intro,
    '%%CANONICAL%%':`https://YOUR-DOMAIN.com/services/${service.slug}.html`,
    '%%OG_URL%%':`https://YOUR-DOMAIN.com/services/${service.slug}.html`,
    '%%SLUG%%':service.slug,
    '%%SERVICE_CONTENT%%':renderService(service),
    '%%SERVICE_JSON_LD%%':renderJsonLd(service),
  };
  let output = template;
  for (const [token, value] of Object.entries(values)) output = output.replaceAll(token, value);
  if (output.includes('%%')) throw new Error(`Unfilled template token in ${service.slug}.html.`);
  const pagePath = path.join(root, 'services', `${service.slug}.html`);
  fs.writeFileSync(pagePath, output.replace(/\r\n?/g, '\n'), 'utf8');
  console.log(`Built services/${service.slug}.html`);
}
