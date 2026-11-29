import type { Video } from '../data/videos'
import { SITE, TAGS, CATEGORIES, VIDEOS } from '../data/videos'
import { formatDate, formatDuration, formatViews, formatDateTime, isFresh } from '../lib/format'
import { esc, ICONS } from './layout'
import { videoCard, sectionHead, tagLabel, categoryLabel, emptyState } from './cards'

type ViewsMap = Record<string, number>

/* ------------------------------------------------------------------ HERO */
function heroCard(v: Video, views: number): string {
  return `<section class="hero" aria-labelledby="heroTitle">
  <a class="hero-card" href="/v/${esc(v.slug)}" data-preview="${esc(v.preview)}">
    <img class="hero-poster" src="${esc(v.poster)}" alt="${esc(v.title)}" width="1280" height="720" fetchpriority="high" decoding="async">
    <video class="hero-video" muted playsinline loop preload="none" webkit-playsinline disablepictureinpicture aria-hidden="true" tabindex="-1"></video>
    <span class="hero-shade" aria-hidden="true"></span>
    <div class="hero-content">
      <span class="hero-kicker">${isFresh(v.uploadedAt) ? 'YENİ' : 'SEÇİLMİŞ'} · ${esc(categoryLabel(v.category))}</span>
      <h1 class="hero-title" id="heroTitle">${esc(v.title)}</h1>
      <p class="hero-desc">${esc(v.description)}</p>
      <p class="hero-meta">
        <span>${ICONS.eye}${formatViews(views)} izlənmə</span>
        <span>${ICONS.calendar}${formatDate(v.uploadedAt)}</span>
        <span class="hero-dur">${formatDuration(v.duration)}</span>
      </p>
      <span class="hero-cta">${ICONS.play}<span>İndi izlə</span></span>
    </div>
    <span class="hero-play" aria-hidden="true">${ICONS.play}</span>
  </a>
</section>`
}

/* ------------------------------------------------------------------ CHIPS */
function tagChips(activeTag?: string): string {
  const all = Object.entries(TAGS)
  return `<nav class="chip-row" aria-label="Teqlər">
  <a class="chip${!activeTag ? ' is-active' : ''}" href="/">Hamısı</a>
  ${all
    .map(
      ([k, v]) =>
        `<a class="chip${activeTag === k ? ' is-active' : ''}" href="/teq/${esc(k)}">${esc(v)}</a>`
    )
    .join('')}
  ${Object.entries(CATEGORIES)
    .map(([k, v]) => `<a class="chip chip-alt" href="/kateqoriya/${esc(k)}">${esc(v)}</a>`)
    .join('')}
</nav>`
}

/* ------------------------------------------------------------------ HOME */
export function homePage(views: ViewsMap): string {
  const featured = VIDEOS.find((v) => v.featured) ?? VIDEOS[0]
  const trending = [...VIDEOS].filter((v) => v.trending).sort((a, b) => b.views - a.views)
  const fresh = [...VIDEOS].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  )
  const vip = VIDEOS.filter((v) => v.vip)
  const others = VIDEOS.filter((v) => v.slug !== featured.slug)

  const grid = (list: Video[]) =>
    `<div class="video-grid" role="list">${list
      .map(
        (v) =>
          `<div role="listitem">${videoCard(v, { views: views[v.slug] ?? v.views })}</div>`
      )
      .join('\n')}</div>`

  return `${heroCard(featured, views[featured.slug] ?? featured.views)}

<div class="home-chips">${tagChips()}</div>

<section class="section" aria-labelledby="secTrend">
  ${sectionHead('Trendlər', '/trendler', 'Bu həftə ən çox izlənənlər')}
  ${grid(trending)}
</section>

<section class="section" aria-labelledby="secNew">
  ${sectionHead('Ən yenilər', '/yeni', 'Təzəcə yüklənmiş videolar')}
  ${grid(fresh)}
</section>

<section class="section" aria-labelledby="secVip">
  ${sectionHead('VIP', '/vip', 'Seçilmiş, yüksək keyfiyyətli videolar')}
  ${grid(vip)}
</section>

${others.length > 1 ? `<section class="section" aria-labelledby="secAll">
  ${sectionHead('Bütün videolar', '/yeni', `${VIDEOS.length} video`)}
  ${grid(others)}
</section>` : ''}
`
}

/* ------------------------------------------------------------------ WATCH */
export function watchPage(
  v: Video,
  next: Video,
  views: number,
  baseUrl = ''
): { body: string; head: string } {
  /* Sosial şəbəkələr nisbi yolu qəbul etmir → mütləq URL */
  const absPoster = `${baseUrl}${v.poster}`
  const absSrc = `${baseUrl}${v.src}`
  const absPage = `${baseUrl}/v/${v.slug}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: v.title,
    description: v.description,
    thumbnailUrl: [absPoster],
    uploadDate: v.uploadedAt,
    duration: `PT${Math.max(1, Math.round(v.duration))}S`,
    contentUrl: absSrc,
    embedUrl: absPage,
    interactionStatistic: {
      '@type': 'InteractionCounter',
      interactionType: { '@type': 'WatchAction' },
      userInteractionCount: views
    }
  }

  const head = `<meta property="og:image" content="${esc(absPoster)}">
<meta property="og:image:secure_url" content="${esc(absPoster)}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="768">
<meta property="og:image:height" content="432">
<meta property="og:image:alt" content="${esc(v.title)}">
<meta property="og:video:url" content="${esc(absSrc)}">
<meta property="og:video:secure_url" content="${esc(absSrc)}">
<meta property="og:video:type" content="video/mp4">
<meta property="og:video:width" content="768">
<meta property="og:video:height" content="432">
<meta property="og:video:duration" content="${Math.round(v.duration)}">
<meta name="twitter:card" content="player">
<meta name="twitter:image" content="${esc(absPoster)}">
<meta name="twitter:image:alt" content="${esc(v.title)}">
<meta name="twitter:player" content="${esc(absPage)}">
<meta property="video:duration" content="${Math.round(v.duration)}">
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`

  const related = VIDEOS.filter((x) => x.slug !== v.slug)

  const body = `<div class="watch-shell" data-slug="${esc(v.slug)}">
  <nav class="breadcrumb" aria-label="Naviqasiya yolu">
    <a href="/">Ana səhifə</a>
    <span aria-hidden="true">/</span>
    <a href="/kateqoriya/${esc(v.category)}">${esc(categoryLabel(v.category))}</a>
    <span aria-hidden="true">/</span>
    <span aria-current="page">${esc(v.title)}</span>
  </nav>

  <div class="watch-grid">
    <section class="watch-main" aria-labelledby="videoTitle">
      <div class="player" id="player">
        <video id="mainVideo"
               class="player-video"
               poster="${esc(v.poster)}"
               preload="metadata"
               playsinline
               webkit-playsinline
               controls
               controlslist="nodownload noplaybackrate"
               crossorigin="anonymous"
               data-src="${esc(v.src)}"
               data-slug="${esc(v.slug)}"
               data-next-slug="${esc(next.slug)}"
               data-duration="${Math.round(v.duration)}">
          <source src="${esc(v.src)}" type="video/mp4">
          Brauzeriniz video elementini dəstəkləmir.
        </video>

        <div class="player-end" id="playerEnd" hidden>
          <div class="player-end-box">
            <p class="player-end-kicker">Video bitdi</p>
            <h2 class="player-end-title">${esc(v.title)}</h2>
            <div class="player-end-actions">
              <button class="btn btn-primary btn-lg" id="replayBtn" type="button">
                <span class="btn-ic">${ICONS.replay}</span>Yenidən izlə
              </button>
              <a class="btn btn-ghost btn-lg" id="nextBtn" href="/v/${esc(next.slug)}" data-next>
                <span class="btn-ic">${ICONS.next}</span>Növbəti video
              </a>
            </div>
            <p class="player-end-next">Növbəti: <a href="/v/${esc(next.slug)}">${esc(next.title)}</a></p>
          </div>
        </div>
      </div>

      <div class="watch-head">
        <h1 class="watch-title" id="videoTitle">${esc(v.title)}</h1>
        <div class="watch-meta">
          <span class="watch-views">${ICONS.eye}<strong data-views-for="${esc(v.slug)}">${formatViews(views)}</strong> izlənmə</span>
          <span class="meta-dot" aria-hidden="true">•</span>
          <span class="watch-date">${ICONS.calendar}Yüklənmə: ${formatDateTime(v.uploadedAt)}</span>
          <span class="meta-dot" aria-hidden="true">•</span>
          <span class="watch-dur">${formatDuration(v.duration)}</span>
          ${v.vip ? '<span class="pill pill-vip">VIP</span>' : ''}
        </div>

        <div class="watch-actions">
          <button class="btn btn-soft" id="copyBtn" type="button" data-slug="${esc(v.slug)}">
            <span class="btn-ic">${ICONS.link}</span><span class="btn-label">Linki kopyala</span>
          </button>
          <button class="btn btn-soft" id="shareBtn" type="button" data-slug="${esc(v.slug)}" data-title="${esc(v.title)}">
            <span class="btn-ic">${ICONS.share}</span><span class="btn-label">Paylaş</span>
          </button>
          <a class="btn btn-soft" href="/v/${esc(next.slug)}">
            <span class="btn-ic">${ICONS.next}</span><span class="btn-label">Növbəti</span>
          </a>
          <div class="share-menu" id="shareMenu" hidden>
            <a class="share-item" data-share="whatsapp" href="#" target="_blank" rel="noopener noreferrer">${ICONS.whatsapp}<span>WhatsApp</span></a>
            <a class="share-item" data-share="telegram" href="#" target="_blank" rel="noopener noreferrer">${ICONS.telegram}<span>Telegram</span></a>
            <a class="share-item" data-share="facebook" href="#" target="_blank" rel="noopener noreferrer">${ICONS.facebook}<span>Facebook</span></a>
            <a class="share-item" data-share="x" href="#" target="_blank" rel="noopener noreferrer">${ICONS.x}<span>X</span></a>
            <a class="share-item" data-share="email" href="#">${ICONS.link}<span>E-poçt</span></a>
          </div>
        </div>

        <div class="watch-desc">
          <p>${esc(v.description)}</p>
        </div>

        <ul class="watch-tags">
          ${v.tags
            .map((t) => `<li><a class="chip chip-sm" href="/teq/${esc(t)}">#${esc(tagLabel(t))}</a></li>`)
            .join('')}
        </ul>
      </div>
    </section>

    <aside class="watch-side" aria-label="Digər videolar">
      <h2 class="side-title">Növbəti videolar</h2>
      <ol class="side-list">
        ${related
          .map(
            (r) => `<li>
          <a class="side-card${r.slug === next.slug ? ' is-next' : ''}" href="/v/${esc(r.slug)}" data-preview="${esc(r.preview)}">
            <span class="side-media">
              <img src="${esc(r.poster)}" alt="${esc(r.title)}" width="320" height="180" loading="lazy" decoding="async">
              <video class="side-video" muted playsinline loop preload="none" webkit-playsinline disablepictureinpicture aria-hidden="true" tabindex="-1"></video>
              <span class="side-dur">${formatDuration(r.duration)}</span>
            </span>
            <span class="side-body">
              <span class="side-name">${esc(r.title)}</span>
              <span class="side-meta">${formatViews(r.views)} izlənmə · ${formatDate(r.uploadedAt)}</span>
              ${r.slug === next.slug ? '<span class="side-tag">Növbəti</span>' : ''}
            </span>
          </a>
        </li>`
          )
          .join('')}
      </ol>
    </aside>
  </div>
</div>`

  return { body, head }
}

/* ------------------------------------------------------------------ SEARCH */
export function searchPage(q: string, list: Video[], views: ViewsMap): string {
  return `<section class="page-head">
  <h1 class="page-title">Axtarış</h1>
  <p class="page-sub">${q ? `"<strong>${esc(q)}</strong>" üçün ${list.length} nəticə` : 'Bütün videolar'}</p>
</section>
<div class="search-bar-inline">
  <form action="/axtaris" method="get" role="search" class="inline-form">
    <label class="sr-only" for="q2">Video axtar</label>
    <input class="search-input" id="q2" type="search" name="q" value="${esc(q)}" placeholder="Video adı, teq və ya kateqoriya..." autocomplete="off">
    <button class="btn btn-primary" type="submit">${ICONS.search}<span>Axtar</span></button>
  </form>
</div>
${
  list.length
    ? `<div class="video-grid" role="list">${list
        .map(
          (v) =>
            `<div role="listitem">${videoCard(v, { views: views[v.slug] ?? v.views })}</div>`
        )
        .join('\n')}</div>`
    : emptyState(q ? `"${q}" üçün heç bir video tapılmadı.` : 'Hələ video yoxdur.')
}`
}

/* ------------------------------------------------------------------ RULES / ABOUT */
export function rulesPage(): string {
  return `<section class="page-head">
  <h1 class="page-title">Qaydalar və siyasətlər</h1>
  <p class="page-sub">${esc(SITE.name)} platformasından istifadə qaydaları.</p>
</section>
<article class="prose">
  <h2 id="umumi">Ümumi qaydalar</h2>
  <p>Bu sayt tropik təbiət videolarının rahat izlənməsi üçün yaradılmış nümunə platformadır. Saytdan istifadə edərkən qanunvericiliyə və aşağıdakı qaydalara əməl edin.</p>
  <ul>
    <li>Videoları yalnız şəxsi, qeyri-kommersiya məqsədlə izləyin.</li>
    <li>Saytın işinə mane olan avtomatlaşdırılmış sorğular (scraping, DDoS) qadağandır.</li>
    <li>Videoların yenidən satışı və ya kommersiya yayımı icazəsizdir.</li>
  </ul>

  <h2 id="mexfilik">Məxfilik siyasəti</h2>
  <p>Sayt sizi şəxsən müəyyən edən məlumat toplamır. İzlənmə sayğacları anonim şəkildə saxlanılır, heç bir şəxsi məlumat üçüncü tərəflərlə paylaşılmır.</p>
  <ul>
    <li>Cookie-lər yalnız interfeys rahatlığı üçün istifadə olunur.</li>
    <li>Paylaşma düymələri yalnız sizin seçdiyiniz platformaya keçid açır.</li>
  </ul>

  <h2 id="muellif">Müəllif hüquqları</h2>
  <p>Bütün video materiallar müvafiq hüquq sahiblərinə aiddir və nümunə (demo) məqsədilə təqdim olunur. Hər hansı materialın hüquqlarını pozduğunu düşünürsünüzsə, bizimlə əlaqə saxlayın — müvafiq material dərhal yayımdan çıxarılacaq.</p>

  <h2 id="reklam">Reklam və əməkdaşlıq</h2>
  <p>Reklam və əməkdaşlıq təklifləri üçün <a href="/haqqimizda">əlaqə</a> bölməsindən istifadə edin. Sayt hazırda reklam yerləşdirmir.</p>

  <h2 id="deyisiklik">Dəyişikliklər</h2>
  <p>Bu qaydalar vaxtaşırı yenilənə bilər. Son yenilənmə: ${formatDate(new Date().toISOString())}.</p>
</article>`
}

export function aboutPage(): string {
  return `<section class="page-head">
  <h1 class="page-title">Haqqımızda</h1>
  <p class="page-sub">${esc(SITE.tagline)}</p>
</section>
<article class="prose">
  <p>${esc(SITE.name)} — tropik təbiətin ən sakit anlarını bir araya gətirən yüngül və sürətli video platformasıdır. Məqsədimiz YouTube səviyyəsində rahat interfeys, sürətli yüklənmə və hər cihazda qüsursuz təcrübə təqdim etməkdir.</p>
  <h2>Nə təqdim edirik?</h2>
  <ul>
    <li><strong>Trendlər</strong> — bu həftə ən çox izlənən videolar.</li>
    <li><strong>Ən yenilər</strong> — təzəcə yüklənmiş materiallar.</li>
    <li><strong>VIP</strong> — seçilmiş, yüksək keyfiyyətli videolar.</li>
    <li><strong>Axtarış</strong> — ad, teq və kateqoriya üzrə ani axtarış.</li>
  </ul>
  <h2>Texnologiya</h2>
  <p>Sayt Cloudflare edge şəbəkəsində Hono framework ilə işləyir. Videolar H.264 (baseline) formatında, bütün müasir brauzərlərdə problemsiz açılır.</p>
  <h2 id="elaqe">Əlaqə</h2>
  <p>Suallar və təkliflər üçün: <a href="mailto:info@palmaplay.example">info@palmaplay.example</a></p>
</article>`
}

export function notFoundPage(): string {
  return `<section class="page-head">
  <h1 class="page-title">Səhifə tapılmadı</h1>
  <p class="page-sub">Axtardığınız səhifə və ya video mövcud deyil (404).</p>
</section>
${emptyState('Bu linkə uyğun video tapılmadı.')}`
}
