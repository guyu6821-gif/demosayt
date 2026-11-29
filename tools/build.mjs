#!/usr/bin/env node
/**
 * ============================================================================
 *  STATİK SAYT GENERATORU  —  tools/build.mjs
 * ============================================================================
 *
 *  Bu skript bütün səhifələri əvvəlcədən HTML kimi yazır (pre-render).
 *  Nəticə: public/ qovluğu — tam statik sayt. Heç bir server, backend,
 *  API və ya verilənlər bazası yoxdur.
 *
 *  İşlətmək:  npm run build
 *
 *  Render.com üçün:
 *    Build Command:      npm run build   (və ya boş buraxsanız da işləyir)
 *    Publish Directory:  public
 *
 *  Mütləq URL-lər (canonical, Open Graph, sitemap) üçün Render avtomatik
 *  RENDER_EXTERNAL_URL mühit dəyişənini verir. Lokal build üçün BASE_URL
 *  istifadə edə bilərsiniz:  BASE_URL=https://example.com npm run build
 * ============================================================================
 */
import { mkdir, writeFile, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  SITE,
  TAGS,
  CATEGORIES,
  VIDEOS,
  allRoutes,
  findBySlug,
  nextOf,
  rank
} from '../src/site.mjs'
import { layout } from '../src/views.mjs'
import {
  homePage,
  watchPage,
  listingPage,
  searchPage,
  rulesPage,
  aboutPage,
  notFoundPage
} from '../src/pages.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'public')

/** Saytın mütləq ünvanı (varsa). Render build zamanı avtomatik verilir. */
const BASE = String(process.env.BASE_URL || process.env.RENDER_EXTERNAL_URL || '')
  .trim()
  .replace(/\/+$/, '')

const url = (path) => (BASE ? `${BASE}${path}` : path)

/** base views map — videos.ts-dəki başlanğıc sayğaclar */
const views = Object.fromEntries(VIDEOS.map((v) => [v.slug, v.views]))

let written = 0
async function write(relPath, content) {
  const full = join(OUT, relPath)
  await mkdir(dirname(full), { recursive: true })
  await writeFile(full, content, 'utf8')
  written++
}

/**
 * Bir səhifəni iki formada yazır:
 *   /trendler/  →  trendler/index.html      (qovluq indeksi)
 *   /trendler   →  trendler.html            (uzantısız URL)
 * Beləliklə istənilən statik host (Render, GitHub Pages, Netlify, S3…)
 * hər iki URL formasını problemsiz açır.
 */
async function page(relDir, html) {
  await write(join(relDir, 'index.html'), html)
  if (relDir) await write(`${relDir}.html`, html)
}

/* ------------------------------------------------------------------ build */
async function main() {
  const started = Date.now()

  // köhnə HTML səhifələri təmizlə (static/ qovluğuna toxunmuruq)
  for (const dir of ['v', 'teq', 'kateqoriya', 'trendler', 'yeni', 'vip', 'axtaris', 'qaydalar', 'haqqimizda']) {
    await rm(join(OUT, dir), { recursive: true, force: true })
    await rm(join(OUT, `${dir}.html`), { force: true })
  }
  await rm(join(OUT, 'index.html'), { force: true })

  /* ------------------------------------------------------------ ana səhifə */
  await page(
    '',
    layout({
      title: `${SITE.name} — ${SITE.tagline}`,
      description: SITE.description,
      canonical: url('/'),
      active: '/',
      body: homePage(views)
    })
  )

  /* -------------------------------------------------------------- trendlər */
  const trending = [...VIDEOS]
    .filter((v) => v.trending)
    .sort((a, b) => b.views - a.views)
  await page(
    'trendler',
    layout({
      title: 'Trendlər',
      description: 'Bu həftə ən çox izlənən tropik videolar.',
      canonical: url('/trendler/'),
      active: '/trendler',
      body: listingPage({
        title: 'Trendlər',
        subtitle: 'Bu həftə ən çox izlənən videolar',
        list: trending,
        views,
        emptyText: 'Hələ trend videosu yoxdur.'
      })
    })
  )

  /* ------------------------------------------------------------- ən yenilər */
  const fresh = [...VIDEOS].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  )
  await page(
    'yeni',
    layout({
      title: 'Ən yenilər',
      description: 'Təzəcə yüklənmiş tropik videolar.',
      canonical: url('/yeni/'),
      active: '/yeni',
      body: listingPage({
        title: 'Ən yenilər',
        subtitle: 'Yüklənmə tarixinə görə sıralanıb',
        list: fresh,
        views
      })
    })
  )

  /* ------------------------------------------------------------------ vip */
  const vip = VIDEOS.filter((v) => v.vip)
  await page(
    'vip',
    layout({
      title: 'VIP videolar',
      description: 'Seçilmiş, yüksək keyfiyyətli tropik videolar.',
      canonical: url('/vip/'),
      active: '/vip',
      body: listingPage({
        title: 'Seçilmiş videolar',
        titleHtml: '<span class="pill pill-vip">VIP</span> Seçilmiş videolar',
        subtitle: 'Yalnız ən yaxşı materiallar',
        list: vip,
        views,
        emptyText: 'Hələ VIP video yoxdur.'
      })
    })
  )

  /* ------------------------------------------------------- video səhifələri */
  for (const v of VIDEOS) {
    const next = nextOf(v)
    const { body, head } = watchPage(v, next, views[v.slug] ?? v.views, BASE)
    await page(
      join('v', v.slug),
      layout({
        title: `${v.title} — ${SITE.name}`,
        description: v.description.slice(0, 165),
        canonical: url(`/v/${v.slug}/`),
        active: '/',
        head,
        ogType: 'video.other',
        bodyClass: 'is-watch',
        body
      })
    )
  }

  /* -------------------------------------------------------- axtarış (JS ilə) */
  await page(
    'axtaris',
    layout({
      title: 'Axtarış',
      description: 'Video adı, teq və ya kateqoriya üzrə axtarış.',
      canonical: url('/axtaris/'),
      body: searchPage('', VIDEOS, views)
    })
  )

  /* -------------------------------------------------------- teq səhifələri */
  for (const tag of Object.keys(TAGS)) {
    const list = VIDEOS.filter((v) => v.tags.includes(tag))
    await page(
      join('teq', tag),
      layout({
        title: `#${TAGS[tag]}`,
        description: `"${TAGS[tag]}" teqi ilə videolar.`,
        canonical: url(`/teq/${tag}/`),
        body: listingPage({
          title: `#${TAGS[tag]}`,
          titleHtml: `#${TAGS[tag]}`,
          subtitle: `${list.length} video`,
          list,
          views,
          emptyText: `"${TAGS[tag]}" teqi ilə video tapılmadı.`
        })
      })
    )
  }

  /* ------------------------------------------------- kateqoriya səhifələri */
  for (const cat of Object.keys(CATEGORIES)) {
    const list = VIDEOS.filter((v) => v.category === cat)
    await page(
      join('kateqoriya', cat),
      layout({
        title: CATEGORIES[cat],
        description: `"${CATEGORIES[cat]}" kateqoriyasında videolar.`,
        canonical: url(`/kateqoriya/${cat}/`),
        body: listingPage({
          title: CATEGORIES[cat],
          subtitle: `${list.length} video`,
          list,
          views
        })
      })
    )
  }

  /* ---------------------------------------------------------------- statik */
  await page(
    'qaydalar',
    layout({
      title: 'Qaydalar',
      description: 'İstifadə qaydaları, məxfilik siyasəti, müəllif hüquqları.',
      canonical: url('/qaydalar/'),
      body: rulesPage()
    })
  )

  await page(
    'haqqimizda',
    layout({
      title: 'Haqqımızda',
      description: 'PalmaPlay haqqında məlumat və əlaqə.',
      canonical: url('/haqqimizda/'),
      body: aboutPage()
    })
  )

  /* ------------------------------------------------------------------- 404 */
  await write(
    '404.html',
    layout({
      title: 'Səhifə tapılmadı',
      description: 'Axtardığınız səhifə mövcud deyil.',
      canonical: url('/404.html'),
      body: notFoundPage()
    })
  )

  /* --------------------------------------------------------------- videos.json
     Statik fayl: axtarış təklifləri və /axtaris səhifəsi bunu oxuyur.
     Heç bir API yoxdur — sadəcə bir JSON faylı. */
  await write(
    'videos.json',
    JSON.stringify(
      {
        site: SITE.name,
        updatedAt: new Date().toISOString(),
        tags: TAGS,
        categories: CATEGORIES,
        videos: VIDEOS.map((v) => ({
          slug: v.slug,
          title: v.title,
          description: v.description,
          url: `/v/${v.slug}`,
          src: v.src,
          poster: v.poster,
          preview: v.preview,
          duration: v.duration,
          uploadedAt: v.uploadedAt,
          views: views[v.slug] ?? v.views,
          tags: v.tags,
          category: v.category,
          trending: v.trending,
          vip: v.vip
        }))
      },
      null,
      2
    )
  )

  /* --------------------------------------------------------------- sitemap */
  const routes = allRoutes()
  await write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${url(r)}</loc></url>`).join('\n')}
</urlset>
`
  )

  await write(
    'robots.txt',
    `User-agent: *
Allow: /

Sitemap: ${url('/sitemap.xml')}
`
  )

  const ms = Date.now() - started
  console.log(`✓ ${written} fayl yazıldı → public/  (${ms} ms)`)
  console.log(`  ${VIDEOS.length} video · ${routes.length} route`)
  if (!BASE) {
    console.log('  ℹ  BASE_URL təyin edilməyib — canonical/sitemap nisbi yazıldı.')
    console.log('    Render build zamanı RENDER_EXTERNAL_URL avtomatik istifadə olunur.')
  } else {
    console.log(`  ℹ  Sayt ünvanı: ${BASE}`)
  }
}

main().catch((err) => {
  console.error('✗ Build xətası:', err)
  process.exit(1)
})
