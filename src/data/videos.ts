/**
 * ============================================================================
 *  VİDEO BAZASI  —  YENİ VİDEO ƏLAVƏ ETMƏK ÜÇÜN YALNIZ BU FAYLI DƏYİŞDİRİN
 * ============================================================================
 *
 *  Yeni video əlavə etmək üçün:
 *   1) Video faylını  public/static/videos/  qovluğuna atın
 *   2) Poster (şəkil) faylını  public/static/thumbs/  qovluğuna atın
 *   3) Hover/swipe üçün qısa önizləməni  public/static/previews/  qovluğuna atın
 *   4) Aşağıdakı massivə bir obyekt əlavə edin (slug unikal olmalıdır)
 *
 *  Qiymətlər:
 *   slug        → linkdə görünən ad:  /v/<slug>   (yalnız a-z, 0-9 və -)
 *   tags        → TAGS siyahısındakı açarlar (aşağıda). Yeni teq üçün əvvəl
 *                 TAGS obyektinə əlavə edin, sonra videoya yazın.
 *   trending    → "Trendlər" bölməsində göstərilsin?
 *   vip         → "VIP" bölməsində göstərilsin?
 *   featured    → Ana səhifənin böyük (hero) kartı olsun?
 *   views       → Başlanğıc izlənmə sayı (canlı sayğac üzərinə gəlir)
 * ============================================================================
 */

export type Video = {
  slug: string
  title: string
  description: string
  src: string
  poster: string
  preview: string
  /** saniyə ilə */
  duration: number
  /** ISO tarix — yükləmə tarixi */
  uploadedAt: string
  views: number
  tags: string[]
  category: string
  trending: boolean
  vip: boolean
  featured?: boolean
}

/** Teqlər: açar (linkdə) → görünən ad */
export const TAGS: Record<string, string> = {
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
export const CATEGORIES: Record<string, string> = {
  tebiet: 'Təbiət',
  seyahet: 'Səyahət'
}

export const VIDEOS: Video[] = [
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
  locale: 'az_AZ'
}
