/**
 * ============================================================================
 *  SAYT MƏLUMATLARI  —  YENİ VİDEO ƏLAVƏ ETMƏK ÜÇÜN YALNIZ BU FAYLI DƏYİŞDİRİN
 * ============================================================================
 *
 *  Yeni video əlavə etmək üçün:
 *   1) Video faylını  public/static/videos/  qovluğuna atın
 *   2) Poster (şəkil) faylını  public/static/thumbs/  qovluğuna atın
 *   3) Hover/swipe üçün qısa önizləməni  public/static/previews/  qovluğuna atın
 *   4) Aşağıdakı VIDEOS massivinə bir obyekt əlavə edin (slug unikal olmalıdır)
 *   5) `npm run build` işlədin (və ya dəyişiklikləri push edin — Render özü build edir)
 *
 *  Qiymətlər:
 *   slug        → linkdə görünən ad:  /v/<slug>   (yalnız a-z, 0-9 və -)
 *   tags        → TAGS siyahısındakı açarlar (aşağıda). Yeni teq üçün əvvəl
 *                 TAGS obyektinə əlavə edin, sonra videoya yazın.
 *   trending    → "Trendlər" bölməsində göstərilsin?
 *   vip         → "VIP" bölməsində göstərilsin?
 *   featured    → Ana səhifənin böyük (hero) kartı olsun?
 *   views       → Başlanğıc izlənmə sayı
 * ============================================================================
 */

/** Teqlər: açar (linkdə) → görünən ad */
export const TAGS = {
  tropik: 'Tropik',
  cimerlik: 'Çimərlik',
  okean: 'Okean',
  palma: 'Palma',
  seyahet: 'Səyahət',
  dincelme: 'Dincəlmə',
  tebiet: 'Təbiət',
  gunes: 'Günəş'
}

/** Kateqoriyalar: açar (linkdə) → görünən ad */
export const CATEGORIES = {
  tebiet: 'Təbiət',
  seyahet: 'Səyahət'
}

export const VIDEOS = [
  {
    slug: 'tropik-cimerlik-cenneti',
    title: 'Tropik Çimərlik Cənnəti',
    description:
      'Mavi səma, sakit firuzəyi dalğalar və suya doğru əyilmiş tək bir palma ağacı. Günəşli tropik çimərlikdə tam dinclik anı — təbiətin ən sakit səsini dinləyin.',
    src: '/static/videos/tropik-cimerlik-cenneti.mp4',
    poster: '/static/thumbs/tropik-cimerlik-cenneti.jpg',
    preview: '/static/previews/tropik-cimerlik-cenneti.mp4',
    duration: 11,
    uploadedAt: '2026-11-27T10:24:00.000Z',
    views: 18942,
    tags: ['tropik', 'cimerlik', 'okean', 'palma', 'dincelme'],
    category: 'tebiet',
    trending: true,
    vip: true,
    featured: true
  },
  {
    slug: 'palma-agaci-sahili',
    title: 'Palma Ağacı Sahili',
    description:
      'Ağappaq qum, kristal kimi təmiz su və üfüqdə yavaş-yavaş hərəkət edən kiçik bir qayıq. Sahildə dayanan palma ağacının kölgəsi günəşlə birlikdə dəyişir.',
    src: '/static/videos/palma-agaci-sahili.mp4',
    poster: '/static/thumbs/palma-agaci-sahili.jpg',
    preview: '/static/previews/palma-agaci-sahili.mp4',
    duration: 23,
    uploadedAt: '2026-11-24T16:40:00.000Z',
    views: 11305,
    tags: ['cimerlik', 'palma', 'okean', 'seyahet', 'gunes'],
    category: 'tebiet',
    trending: true,
    vip: false
  },
  {
    slug: 'maili-palmalar-sahili',
    title: 'Maili Palmalar Sahili',
    description:
      'Sol tərəfdə bir-birinə söykənən palma ağacları, qum üzərində səpələnmiş yarpaqlar və üfüqdə itən sakit okean. Tropik sahil səhərinin ən rahat anı.',
    src: '/static/videos/maili-palmalar-sahili.mp4',
    poster: '/static/thumbs/maili-palmalar-sahili.jpg',
    preview: '/static/previews/maili-palmalar-sahili.mp4',
    duration: 14,
    uploadedAt: '2026-11-21T09:12:00.000Z',
    views: 7486,
    tags: ['tropik', 'palma', 'cimerlik', 'tebiet', 'dincelme'],
    category: 'tebiet',
    trending: false,
    vip: true
  }
]

export const SITE = {
  name: 'PalmaPlay',
  tagline: 'Tropik videolar, trendlər və VIP seçimlər',
  description:
    'Tropik çimərlik videoları — trendlər, ən yenilər və VIP bölməsi. YouTube keyfiyyətində, sürətli və reklamsız video platforması.',
  locale: 'az_AZ',
  email: 'info@palmaplay.example'
}

/* ---------------------------------------------------------------- formatters */

const AZ_MONTHS = [
  'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
  'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'
]

/** ISO tarix → "27 noyabr 2026" */
export function formatDate(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getUTCDate()} ${AZ_MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

/** ISO tarix → "27 noyabr 2026, 10:24" */
export function formatDateTime(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const hh = String(d.getUTCHours()).padStart(2, '0')
  const mm = String(d.getUTCMinutes()).padStart(2, '0')
  return `${formatDate(iso)}, ${hh}:${mm}`
}

/** 18942 → "18 942" */
export function formatViews(n) {
  const safe = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
  return String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

/** 11 → "0:11", 83 → "1:23" */
export function formatDuration(sec) {
  const s = Math.max(0, Math.round(sec || 0))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${String(r).padStart(2, '0')}`
}

/** Video bu yaxınlarda (7 gün) yüklənibsə true */
export function isFresh(iso, days = 7) {
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return false
  return Date.now() - t < days * 24 * 60 * 60 * 1000
}

/* ------------------------------------------------------------------- helpers */

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function tagLabel(key) {
  return TAGS[key] ?? key
}

export function categoryLabel(key) {
  return CATEGORIES[key] ?? key
}

export function findBySlug(slug) {
  return VIDEOS.find((v) => v.slug === slug)
}

export function nextOf(video) {
  const i = VIDEOS.findIndex((x) => x.slug === video.slug)
  if (i === -1) return VIDEOS[0]
  return VIDEOS[(i + 1) % VIDEOS.length]
}

/** Axtarış nəticələrini bal ilə sıralayır */
export function rank(list, q) {
  const ql = String(q || '').toLowerCase().trim()
  if (!ql) return list
  const score = (v) => {
    let s = 0
    if (v.title.toLowerCase() === ql) s += 100
    if (v.title.toLowerCase().startsWith(ql)) s += 60
    if (v.title.toLowerCase().includes(ql)) s += 40
    if (v.description.toLowerCase().includes(ql)) s += 15
    for (const t of v.tags) {
      const label = (TAGS[t] ?? t).toLowerCase()
      if (label.includes(ql) || t.includes(ql)) s += 25
    }
    if ((CATEGORIES[v.category] ?? v.category).toLowerCase().includes(ql)) s += 20
    return s
  }
  return list
    .map((v) => ({ v, s: score(v) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || b.v.views - a.v.views)
    .map((x) => x.v)
}

/** Bütün statik səhifələrin siyahısı (sitemap və build üçün) */
export function allRoutes() {
  return [
    '/',
    '/trendler/',
    '/yeni/',
    '/vip/',
    '/axtaris/',
    '/qaydalar/',
    '/haqqimizda/',
    ...VIDEOS.map((v) => `/v/${v.slug}/`),
    ...Object.keys(TAGS).map((t) => `/teq/${t}/`),
    ...Object.keys(CATEGORIES).map((k) => `/kateqoriya/${k}/`)
  ]
}
