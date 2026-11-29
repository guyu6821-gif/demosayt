/**
 * HTML şablonları — tamamilə asılılıqsız (framework yoxdur).
 * Bu modul yalnız build zamanı işləyir; saytın özündə JS backend yoxdur.
 */
import {
  SITE,
  TAGS,
  CATEGORIES,
  VIDEOS,
  esc,
  tagLabel,
  categoryLabel,
  formatDate,
  formatDateTime,
  formatDuration,
  formatViews,
  isFresh
} from './site.mjs'

export const NAV = [
  { href: '/', label: 'Ana səhifə' },
  { href: '/trendler/', label: 'Trendlər' },
  { href: '/yeni/', label: 'Ən yenilər' },
  { href: '/vip/', label: 'VIP' }
]

export const ICONS = {
  logo: `<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2ee6c5"/><stop offset="1" stop-color="#1a9fd6"/></linearGradient></defs><rect x="1" y="1" width="38" height="38" rx="12" fill="url(#lg)"/><path d="M12 29c0-6 3-10 9-12" stroke="#04231f" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M21 17c-1-4 1-7 4-8 0 3-1 6-4 8Zm0 0c4-2 7-1 9 1-3 1-6 1-9-1Zm0 0c-3-3-3-6-2-9 3 2 4 5 2 9Zm0 0c-2 4-5 5-8 4 1-3 4-5 8-4Z" fill="#04231f"/><circle cx="29" cy="12" r="3" fill="#fff8d6"/></svg>`,
  search: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.4" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="m16 16 4.2 4.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
  close: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
  play: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/></svg>`,
  replay: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5a7 7 0 1 1-6.7 9" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M12 2.2 8.2 5 12 7.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  next: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5.5v13l9.5-6.5L5 5.5Z" fill="currentColor"/><path d="M18 5v14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  link: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M10 13.5a4 4 0 0 0 5.6 0l2.9-2.9a4 4 0 1 0-5.6-5.6l-1.3 1.3M14 10.5a4 4 0 0 0-5.6 0l-2.9 2.9a4 4 0 1 0 5.6 5.6l1.3-1.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  share: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 15V4m0 0L8 8m4-4 4 4M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="2.7" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 10h17M8 3.5V7m8-3.5V7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
  whatsapp: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 11.8A8 8 0 0 1 8.1 19l-4 1.1 1.1-3.9A8 8 0 1 1 20 11.8Z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M9.3 8.2c.3-.6 1.1-.6 1.4 0l.5 1.1c.1.3 0 .6-.2.9l-.5.6c.5 1 1.3 1.8 2.3 2.3l.6-.5c.3-.3.6-.3.9-.2l1.1.5c.6.3.6 1.1 0 1.4-1 .6-2.1.6-3.2.1-1.6-.7-3-2.1-3.7-3.7-.5-1.1-.4-2.2.2-3.2Z" fill="currentColor"/></svg>`,
  telegram: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M21 4.5 2.9 11.2c-.9.3-.9 1.4 0 1.7l4.4 1.4 1.7 5.2c.2.7 1.1.9 1.6.3l2.4-2.6 4.5 3.3c.6.4 1.4.1 1.6-.6L22.6 5.6c.2-.8-.6-1.4-1.6-1.1Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m7.3 14.3 10.4-7-7.7 8.3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 21v-7h2.6l.5-3.2h-3.1V8.7c0-.9.3-1.5 1.6-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.6H8.9V14h2.6v7h3Z" fill="currentColor"/></svg>`,
  x: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 4h4.2l4.4 6 5-6H20l-6.6 7.9L20.5 20h-4.2l-4.8-6.5L6.3 20H4.1l7-8.3L4 4Z" fill="currentColor"/></svg>`,
  instagram: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="17" cy="7" r="1.2" fill="currentColor"/></svg>`,
  youtube: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="2.5" y="6" width="19" height="12" rx="3.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M10.5 9.3v5.4l4.6-2.7-4.6-2.7Z" fill="currentColor"/></svg>`,
  arrowUp: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V6m0 0-5.5 5.5M12 6l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}

function navLinks(active) {
  return NAV.map((item) => {
    const isActive = active === item.href || active + '/' === item.href || active === item.href.replace(/\/$/, '')
    return `<a class="nav-link${isActive ? ' is-active' : ''}" href="${item.href}"${
      isActive ? ' aria-current="page"' : ''
    }>${esc(item.label)}</a>`
  }).join('')
}

/**
 * @param {object} opts
 * @param {string} opts.title
 * @param {string} opts.description
 * @param {string} opts.canonical  mütləq URL
 * @param {string} opts.body
 * @param {string} [opts.active]
 * @param {string} [opts.query]
 * @param {string} [opts.head]
 * @param {string} [opts.ogType]
 * @param {string} [opts.bodyClass]
 */
export function layout(opts) {
  const q = opts.query ?? ''
  const title = opts.title.includes(SITE.name) ? opts.title : `${opts.title} — ${SITE.name}`

  return `<!DOCTYPE html>
<html lang="az">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(opts.description)}">
<link rel="canonical" href="${esc(opts.canonical)}">
<meta name="theme-color" content="#080b10">
<meta name="color-scheme" content="dark">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:type" content="${esc(opts.ogType ?? 'website')}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(opts.description)}">
<meta property="og:url" content="${esc(opts.canonical)}">
<meta property="og:locale" content="az_AZ">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(opts.description)}">
<link rel="icon" href="/static/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/static/favicon.svg">
<link rel="stylesheet" href="/static/styles.css">
${opts.head ?? ''}
</head>
<body class="${esc(opts.bodyClass ?? '')}">
<a class="skip-link" href="#main">Əsas məzmuna keç</a>

<header class="site-header" id="site-header">
  <div class="header-inner">
    <button class="icon-btn menu-btn" id="menuBtn" type="button" aria-label="Menyunu aç" aria-expanded="false" aria-controls="mobileMenu">
      <span class="icon-btn-glyph">${ICONS.menu}</span>
    </button>

    <a class="brand" href="/" aria-label="${esc(SITE.name)} — ana səhifə">
      <span class="brand-mark">${ICONS.logo}</span>
      <span class="brand-name">${esc(SITE.name)}</span>
    </a>

    <nav class="main-nav" aria-label="Əsas naviqasiya">
      ${navLinks(opts.active ?? '/')}
    </nav>

    <form class="search-form" action="/axtaris/" method="get" role="search" id="searchForm">
      <label class="sr-only" for="searchInput">Video axtar</label>
      <span class="search-icon">${ICONS.search}</span>
      <input id="searchInput" class="search-input" type="search" name="q" value="${esc(q)}"
             placeholder="Video axtar..." autocomplete="off" enterkeyhint="search"
             aria-autocomplete="list" aria-controls="searchSuggest">
      <button class="search-submit" type="submit" aria-label="Axtar">Axtar</button>
      <div class="search-suggest" id="searchSuggest" role="listbox" hidden></div>
    </form>

    <a class="header-cta" href="/vip/">
      <span class="header-cta-dot" aria-hidden="true"></span>VIP
    </a>
  </div>
</header>

<div class="mobile-menu" id="mobileMenu" hidden>
  <div class="mobile-menu-panel" role="dialog" aria-modal="true" aria-label="Menyu">
    <div class="mobile-menu-head">
      <span class="brand-name">${esc(SITE.name)}</span>
      <button class="icon-btn" id="menuClose" type="button" aria-label="Menyunu bağla">${ICONS.close}</button>
    </div>
    <form class="mobile-search" action="/axtaris/" method="get" role="search">
      <label class="sr-only" for="mobileSearchInput">Video axtar</label>
      <input id="mobileSearchInput" class="search-input" type="search" name="q" value="${esc(q)}" placeholder="Video axtar..." autocomplete="off">
      <button class="search-submit" type="submit" aria-label="Axtar">${ICONS.search}</button>
    </form>
    <nav class="mobile-nav" aria-label="Mobil naviqasiya">
      ${NAV.map(
        (i) =>
          `<a class="mobile-nav-link${opts.active === i.href || opts.active + '/' === i.href || opts.active === i.href.replace(/\/$/, '') ? ' is-active' : ''}" href="${i.href}">${esc(i.label)}</a>`
      ).join('')}
      <span class="mobile-nav-sep" aria-hidden="true"></span>
      ${Object.entries(CATEGORIES)
        .map(([k, v]) => `<a class="mobile-nav-link" href="/kateqoriya/${esc(k)}/">${esc(v)}</a>`)
        .join('')}
      ${Object.entries(TAGS)
        .map(([k, v]) => `<a class="mobile-nav-link" href="/teq/${esc(k)}/">#${esc(v)}</a>`)
        .join('')}
    </nav>
  </div>
</div>

<main id="main" class="site-main">
${opts.body}
</main>

<footer class="site-footer" id="site-footer">
  <div class="footer-inner">
    <div class="footer-brand">
      <a class="brand" href="/">
        <span class="brand-mark">${ICONS.logo}</span>
        <span class="brand-name">${esc(SITE.name)}</span>
      </a>
      <p class="footer-text">${esc(SITE.description)}</p>
    </div>

    <nav class="footer-col" aria-label="Tez keçidlər">
      <h2 class="footer-title">Tez keçidlər</h2>
      <ul class="footer-list">
        <li><a href="/">Ana səhifə</a></li>
        <li><a href="/trendler/">Trendlər</a></li>
        <li><a href="/yeni/">Ən yenilər</a></li>
        <li><a href="/vip/">VIP</a></li>
        <li><a href="/axtaris/">Axtarış</a></li>
      </ul>
    </nav>

    <nav class="footer-col" aria-label="Qaydalar">
      <h2 class="footer-title">Qaydalar</h2>
      <ul class="footer-list">
        <li><a href="/qaydalar/">İstifadə qaydaları</a></li>
        <li><a href="/qaydalar/#mexfilik">Məxfilik siyasəti</a></li>
        <li><a href="/qaydalar/#muellif">Müəllif hüquqları</a></li>
        <li><a href="/qaydalar/#reklam">Reklam və əməkdaşlıq</a></li>
        <li><a href="/haqqimizda/">Haqqımızda</a></li>
      </ul>
    </nav>

    <div class="footer-col footer-social">
      <h2 class="footer-title">Bizi izləyin</h2>
      <ul class="social-list">
        <li><a class="social-btn" href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube">${ICONS.youtube}<span>YouTube</span></a></li>
        <li><a class="social-btn" href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">${ICONS.instagram}<span>Instagram</span></a></li>
        <li><a class="social-btn" href="https://t.me/" target="_blank" rel="noopener noreferrer" aria-label="Telegram">${ICONS.telegram}<span>Telegram</span></a></li>
        <li><a class="social-btn" href="https://x.com/" target="_blank" rel="noopener noreferrer" aria-label="X">${ICONS.x}<span>X</span></a></li>
      </ul>
    </div>
  </div>

  <div class="footer-bottom">
    <p>© ${new Date().getUTCFullYear()} ${esc(SITE.name)}. Bütün hüquqlar qorunur.</p>
    <p class="footer-note">Videolar nümunə məqsədilə təqdim olunur.</p>
  </div>
</footer>

<button class="to-top" id="toTop" type="button" aria-label="Yuxarı qalx">${ICONS.arrowUp}</button>
<script src="/static/app.js" defer></script>
</body>
</html>`
}

/* ------------------------------------------------------------------- cards */

/** Kiçik (grid) video kartı — hover/swipe ilə intro oynayır */
export function videoCard(v, views) {
  const n = views ?? v.views
  return `<article class="vcard" data-slug="${esc(v.slug)}">
  <a class="vcard-media" href="/v/${esc(v.slug)}/" data-preview="${esc(v.preview)}" aria-label="${esc(v.title)}">
    <img class="vcard-poster" src="${esc(v.poster)}" alt="${esc(v.title)}" width="768" height="432" loading="lazy" decoding="async">
    <video class="vcard-video" muted playsinline loop preload="none" webkit-playsinline disablepictureinpicture aria-hidden="true" tabindex="-1"></video>
    <span class="vcard-shade" aria-hidden="true"></span>
    <span class="vcard-play" aria-hidden="true">${ICONS.play}</span>
    <span class="vcard-duration">${formatDuration(v.duration)}</span>
    ${isFresh(v.uploadedAt) ? '<span class="vcard-badge-new">YENİ</span>' : ''}
    ${v.vip ? '<span class="vcard-badge-vip">VIP</span>' : ''}
    <span class="vcard-swipe-hint" aria-hidden="true">Sürüşdür →</span>
  </a>
  <div class="vcard-body">
    <h3 class="vcard-title"><a href="/v/${esc(v.slug)}/">${esc(v.title)}</a></h3>
    <p class="vcard-meta">
      <span class="meta-views">${ICONS.eye}<span data-views-for="${esc(v.slug)}">${formatViews(n)}</span> izlənmə</span>
      <span class="meta-dot" aria-hidden="true">•</span>
      <span class="meta-date">${ICONS.calendar}${formatDate(v.uploadedAt)}</span>
    </p>
    <ul class="vcard-tags">
      ${v.tags
        .slice(0, 3)
        .map((t) => `<li><a href="/teq/${esc(t)}/">#${esc(tagLabel(t))}</a></li>`)
        .join('')}
    </ul>
  </div>
</article>`
}

/** Bölmə başlığı + "hamısı" linki */
export function sectionHead(title, href, subtitle) {
  return `<div class="section-head">
  <div class="section-head-text">
    <h2 class="section-title">${esc(title)}</h2>
    ${subtitle ? `<p class="section-sub">${esc(subtitle)}</p>` : ''}
  </div>
  <a class="section-more" href="${esc(href)}">Hamısına bax <span aria-hidden="true">→</span></a>
</div>`
}

export function emptyState(text, cta = true) {
  return `<div class="empty-state">
  <span class="empty-icon" aria-hidden="true">${ICONS.search}</span>
  <p class="empty-text">${esc(text)}</p>
  ${cta ? '<a class="btn btn-primary" href="/">Ana səhifəyə qayıt</a>' : ''}
</div>`
}

export function videoGrid(list, viewsMap) {
  return `<div class="video-grid" role="list">${list
    .map(
      (v) =>
        `<div role="listitem">${videoCard(v, viewsMap?.[v.slug] ?? v.views)}</div>`
    )
    .join('\n')}</div>`
}
