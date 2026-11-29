import { Hono } from 'hono'
import { secureHeaders } from 'hono/secure-headers'
import { SITE, VIDEOS, TAGS, CATEGORIES } from './data/videos'
import type { Video } from './data/videos'
import { layout } from './views/layout'
import {
  homePage,
  watchPage,
  searchPage,
  rulesPage,
  aboutPage,
  notFoundPage
} from './views/pages'
import { videoCard, sectionHead, emptyState } from './views/cards'
import { getViewsMap, addView, getBaseViewsMap } from './lib/views'
import { formatViews } from './lib/format'

type Bindings = { DB?: unknown; ASSETS?: unknown }
type Env = { Bindings: Bindings }

const app = new Hono<Env>()

/* -------------------------------------------------------- security / perf */
app.use(
  '*',
  secureHeaders({
    contentSecurityPolicy: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      mediaSrc: ["'self'", 'https:', 'blob:', 'data:'],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      fontSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'self'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: []
    },
    crossOriginResourcePolicy: 'cross-origin',
    xFrameOptions: 'SAMEORIGIN',
    referrerPolicy: 'strict-origin-when-cross-origin'
  })
)

/* --------------------------------------------------------------- helpers */
/** Sorğunun real domeni (paylaşma/meta üçün mütləq URL lazımdır) */
function originOf(c: { req: { url: string } }): string {
  try {
    return new URL(c.req.url).origin
  } catch {
    return 'https://demosayt.pages.dev'
  }
}

function absolute(origin: string, path: string): string {
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`
}

/** Cari sorğunun domeni ilə mütləq URL */
function abs(c: { req: { url: string } }, path: string): string {
  return absolute(originOf(c), path)
}

const baseViews = (): Record<string, number> =>
  Object.fromEntries(VIDEOS.map((v) => [v.slug, v.views]))

async function viewsMap(c: { env: Bindings }): Promise<Record<string, number>> {
  const db = c.env?.DB as Parameters<typeof getViewsMap>[0]
  if (!db) return getBaseViewsMap(baseViews())
  return getViewsMap(db, baseViews())
}

function findBySlug(slug: string): Video | undefined {
  return VIDEOS.find((v) => v.slug === slug)
}

function nextOf(v: Video): Video {
  const i = VIDEOS.findIndex((x) => x.slug === v.slug)
  return VIDEOS[(i + 1 + VIDEOS.length) % VIDEOS.length]
}

function rank(list: Video[], q: string): Video[] {
  const ql = q.toLowerCase()
  const score = (v: Video) => {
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

/* ----------------------------------------------------------------- pages */
app.get('/', async (c) => {
  const views = await viewsMap(c)
  return c.html(
    layout({
      title: `${SITE.name} — ${SITE.tagline}`,
      description: SITE.description,
      canonical: abs(c, '/'),
      active: '/',
      body: homePage(views)
    })
  )
})

app.get('/trendler', async (c) => {
  const views = await viewsMap(c)
  const list = [...VIDEOS]
    .filter((v) => v.trending)
    .sort((a, b) => (views[b.slug] ?? b.views) - (views[a.slug] ?? a.views))
  return c.html(
    layout({
      title: 'Trendlər',
      description: 'Bu həftə ən çox izlənən tropik videolar.',
      canonical: abs(c, '/trendler'),
      active: '/trendler',
      body: list.length
        ? `<section class="page-head"><h1 class="page-title">Trendlər</h1><p class="page-sub">Bu həftə ən çox izlənən videolar</p></section>
${sectionHead('Bu həftə trenddə', '/trendler')}
<div class="video-grid" role="list">${list
            .map(
              (v) =>
                `<div role="listitem">${videoCard(v, { views: views[v.slug] ?? v.views })}</div>`
            )
            .join('')}</div>`
        : emptyState('Hələ trend videosu yoxdur.')
    })
  )
})

app.get('/yeni', async (c) => {
  const views = await viewsMap(c)
  const list = [...VIDEOS].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  )
  return c.html(
    layout({
      title: 'Ən yenilər',
      description: 'Təzəcə yüklənmiş tropik videolar.',
      canonical: abs(c, '/yeni'),
      active: '/yeni',
      body: `<section class="page-head"><h1 class="page-title">Ən yenilər</h1><p class="page-sub">Yüklənmə tarixinə görə sıralanıb</p></section>
${sectionHead('Təzə videolar', '/yeni')}
<div class="video-grid" role="list">${list
        .map(
          (v) => `<div role="listitem">${videoCard(v, { views: views[v.slug] ?? v.views })}</div>`
        )
        .join('')}</div>`
    })
  )
})

app.get('/vip', async (c) => {
  const views = await viewsMap(c)
  const list = VIDEOS.filter((v) => v.vip)
  return c.html(
    layout({
      title: 'VIP videolar',
      description: 'Seçilmiş, yüksək keyfiyyətli tropik videolar.',
      canonical: abs(c, '/vip'),
      active: '/vip',
      body: `<section class="page-head"><h1 class="page-title"><span class="pill pill-vip">VIP</span> Seçilmiş videolar</h1><p class="page-sub">Yalnız ən yaxşı materiallar</p></section>
${
  list.length
    ? `<div class="video-grid" role="list">${list
        .map(
          (v) => `<div role="listitem">${videoCard(v, { views: views[v.slug] ?? v.views })}</div>`
        )
        .join('')}</div>`
    : emptyState('Hələ VIP video yoxdur.')
}`
    })
  )
})

app.get('/v/:slug', async (c) => {
  const slug = c.req.param('slug')
  const v = findBySlug(slug)
  if (!v) return notFound(c)

  const views = await viewsMap(c)
  const next = nextOf(v)
  const { body, head } = watchPage(v, next, views[v.slug] ?? v.views, originOf(c))

  return c.html(
    layout({
      title: `${v.title} — ${SITE.name}`,
      description: v.description.slice(0, 165),
      canonical: abs(c, `/v/${v.slug}`),
      active: '/',
      head,
      ogType: 'video.other',
      bodyClass: 'is-watch',
      body
    })
  )
})

app.get('/axtaris', async (c) => {
  const q = (c.req.query('q') ?? '').trim()
  const views = await viewsMap(c)
  const list = q ? rank(VIDEOS, q) : VIDEOS
  return c.html(
    layout({
      title: q ? `Axtarış: ${q}` : 'Axtarış',
      description: q ? `"${q}" üçün axtarış nəticələri.` : 'Bütün videolar.',
      canonical: abs(c, q ? `/axtaris?q=${encodeURIComponent(q)}` : '/axtaris'),
      query: q,
      body: searchPage(q, list, views)
    })
  )
})

app.get('/teq/:tag', async (c) => {
  const tag = c.req.param('tag')
  const views = await viewsMap(c)
  if (!(tag in TAGS)) return notFound(c)
  const list = VIDEOS.filter((v) => v.tags.includes(tag))
  return c.html(
    layout({
      title: `#${TAGS[tag]}`,
      description: `"${TAGS[tag]}" teqi ilə videolar.`,
      canonical: abs(c, `/teq/${tag}`),
      body: `<section class="page-head"><h1 class="page-title">#${TAGS[tag]}</h1><p class="page-sub">${list.length} video</p></section>
${
  list.length
    ? `<div class="video-grid" role="list">${list
        .map(
          (v) => `<div role="listitem">${videoCard(v, { views: views[v.slug] ?? v.views })}</div>`
        )
        .join('')}</div>`
    : emptyState(`"${TAGS[tag]}" teqi ilə video tapılmadı.`)
}`
    })
  )
})

app.get('/kateqoriya/:cat', async (c) => {
  const cat = c.req.param('cat')
  const views = await viewsMap(c)
  if (!(cat in CATEGORIES)) return notFound(c)
  const list = VIDEOS.filter((v) => v.category === cat)
  return c.html(
    layout({
      title: CATEGORIES[cat],
      description: `"${CATEGORIES[cat]}" kateqoriyasında videolar.`,
      canonical: abs(c, `/kateqoriya/${cat}`),
      body: `<section class="page-head"><h1 class="page-title">${CATEGORIES[cat]}</h1><p class="page-sub">${list.length} video</p></section>
<div class="video-grid" role="list">${list
        .map(
          (v) => `<div role="listitem">${videoCard(v, { views: views[v.slug] ?? v.views })}</div>`
        )
        .join('')}</div>`
    })
  )
})

app.get('/qaydalar', (c) =>
  c.html(
    layout({
      title: 'Qaydalar',
      description: 'İstifadə qaydaları, məxfilik siyasəti, müəllif hüquqları.',
      canonical: abs(c, '/qaydalar'),
      body: rulesPage()
    })
  )
)

app.get('/haqqimizda', (c) =>
  c.html(
    layout({
      title: 'Haqqımızda',
      description: 'PalmaPlay haqqında məlumat və əlaqə.',
      canonical: abs(c, '/haqqimizda'),
      body: aboutPage()
    })
  )
)

/* -------------------------------------------------------------------- API */
app.get('/api/videos', async (c) => {
  const views = await viewsMap(c)
  return c.json({
    site: SITE.name,
    count: VIDEOS.length,
    videos: VIDEOS.map((v) => ({
      slug: v.slug,
      title: v.title,
      url: abs(c, `/v/${v.slug}`),
      src: v.src,
      poster: v.poster,
      preview: v.preview,
      duration: v.duration,
      uploadedAt: v.uploadedAt,
      views: views[v.slug] ?? v.views,
      viewsFormatted: formatViews(views[v.slug] ?? v.views),
      tags: v.tags,
      category: v.category,
      trending: v.trending,
      vip: v.vip
    }))
  })
})

app.get('/api/videos/:slug', async (c) => {
  const v = findBySlug(c.req.param('slug'))
  if (!v) return c.json({ error: 'not_found' }, 404)
  const views = await viewsMap(c)
  return c.json({
    ...v,
    url: abs(c, `/v/${v.slug}`),
    views: views[v.slug] ?? v.views,
    next: nextOf(v).slug
  })
})

app.post('/api/views/:slug', async (c) => {
  const v = findBySlug(c.req.param('slug'))
  if (!v) return c.json({ error: 'not_found' }, 404)
  const db = c.env?.DB as Parameters<typeof addView>[0]
  const { views, counted } = await addView(db, v.slug, v.views)
  return c.json({ slug: v.slug, views, viewsFormatted: formatViews(views), counted })
})

app.get('/api/search', async (c) => {
  const q = (c.req.query('q') ?? '').trim()
  const pic = (v: Video) => ({
    slug: v.slug,
    title: v.title,
    poster: v.poster,
    duration: v.duration,
    viewsFormatted: formatViews(v.views),
    uploadedAt: v.uploadedAt
  })
  const list = q ? rank(VIDEOS, q) : VIDEOS
  return c.json({ q, count: list.length, results: list.slice(0, 8).map(pic) })
})

app.get('/api/health', (c) =>
  c.json({ ok: true, site: SITE.name, videos: VIDEOS.length, d1: Boolean(c.env?.DB) })
)

/* ---------------------------------------------------------------- 404/robots */
app.get('/robots.txt', (c) =>
  c.text(`User-agent: *
Allow: /
Sitemap: ${originOf(c)}/sitemap.xml
`)
)

app.get('/sitemap.xml', (c) => {
  const urls = [
    '/',
    '/trendler',
    '/yeni',
    '/vip',
    '/axtaris',
    '/qaydalar',
    '/haqqimizda',
    ...VIDEOS.map((v) => `/v/${v.slug}`),
    ...Object.keys(TAGS).map((t) => `/teq/${t}`),
    ...Object.keys(CATEGORIES).map((k) => `/kateqoriya/${k}`)
  ]
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${abs(c, u)}</loc></url>`).join('\n')}
</urlset>`
  return c.body(body, 200, { 'Content-Type': 'application/xml; charset=utf-8' })
})

type NotFoundCtx = {
  req: { url: string }
  html: (s: string, status?: number) => Response
}

function notFound(c: NotFoundCtx) {
  return c.html(
    layout({
      title: 'Səhifə tapılmadı',
      description: 'Axtardığınız səhifə mövcud deyil.',
      canonical: abs(c, '/404'),
      body: notFoundPage()
    }),
    404
  )
}

/* Catch-all 404 — mütləq bütün route-lardan SONRA */
app.all('*', (c) => notFound(c))

export default app
