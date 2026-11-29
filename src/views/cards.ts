import type { Video } from '../data/videos'
import { TAGS, CATEGORIES } from '../data/videos'
import { formatDate, formatDuration, formatViews, isFresh } from '../lib/format'
import { esc, ICONS } from './layout'

export function tagLabel(key: string): string {
  return TAGS[key] ?? key
}
export function categoryLabel(key: string): string {
  return CATEGORIES[key] ?? key
}

/** Kiçik (grid) video kartı — hover/swipe ilə intro oynayır */
export function videoCard(v: Video, opts: { views?: number; size?: 'sm' | 'md' } = {}): string {
  const views = opts.views ?? v.views
  return `<article class="vcard${opts.size === 'sm' ? ' vcard-sm' : ''}" data-slug="${esc(v.slug)}">
  <a class="vcard-media" href="/v/${esc(v.slug)}" data-preview="${esc(v.preview)}" aria-label="${esc(v.title)}">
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
    <h3 class="vcard-title"><a href="/v/${esc(v.slug)}">${esc(v.title)}</a></h3>
    <p class="vcard-meta">
      <span class="meta-views">${ICONS.eye}<span data-views-for="${esc(v.slug)}">${formatViews(views)}</span> izlənmə</span>
      <span class="meta-dot" aria-hidden="true">•</span>
      <span class="meta-date">${ICONS.calendar}${formatDate(v.uploadedAt)}</span>
    </p>
    <ul class="vcard-tags">
      ${v.tags
        .slice(0, 3)
        .map((t) => `<li><a href="/teq/${esc(t)}">#${esc(tagLabel(t))}</a></li>`)
        .join('')}
    </ul>
  </div>
</article>`
}

/** Bölmə başlığı + "hamısı" linki */
export function sectionHead(title: string, href: string, subtitle?: string): string {
  return `<div class="section-head">
  <div class="section-head-text">
    <h2 class="section-title">${esc(title)}</h2>
    ${subtitle ? `<p class="section-sub">${esc(subtitle)}</p>` : ''}
  </div>
  <a class="section-more" href="${esc(href)}">Hamısına bax <span aria-hidden="true">→</span></a>
</div>`
}

export function emptyState(text: string, cta = true): string {
  return `<div class="empty-state">
  <span class="empty-icon" aria-hidden="true">${ICONS.search}</span>
  <p class="empty-text">${esc(text)}</p>
  ${cta ? '<a class="btn btn-primary" href="/">Ana səhifəyə qayıt</a>' : ''}
</div>`
}

/** Bölmə (trendlər / yeni / vip) üçün ümumi grid səhifəsi */
export function listingPage(opts: {
  title: string
  subtitle: string
  list: Video[]
  viewsMap?: Record<string, number>
  href: string
}): string {
  return `${sectionHead(opts.title, opts.href, opts.subtitle)}
<div class="video-grid" role="list">
${opts.list
  .map(
    (v) =>
      `<div role="listitem">${videoCard(v, { views: opts.viewsMap?.[v.slug] ?? v.views })}</div>`
  )
  .join('\n')}
</div>`
}
