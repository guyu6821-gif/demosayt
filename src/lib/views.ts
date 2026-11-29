/**
 * İzlənmə sayğacı.
 *  - env.DB (Cloudflare D1) varsa → real, daimi sayğac
 *  - yoxdursa → videos.ts-dəki `views` + worker yaddaşında sessiya sayğacı
 * Heç bir halda xəta qaytarmır — sayt həmişə işləyir.
 */

type D1Stmt = {
  bind: (...args: unknown[]) => D1Stmt
  first: <T = unknown>() => Promise<T | null>
  run: () => Promise<unknown>
  all: <T = unknown>() => Promise<{ results?: T[] }>
}
type D1Like = { prepare: (q: string) => D1Stmt }

let tableReady = false
const memory = new Map<string, number>()

async function ensureTable(db: D1Like): Promise<boolean> {
  if (tableReady) return true
  try {
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS video_views (
           slug TEXT PRIMARY KEY,
           views INTEGER NOT NULL DEFAULT 0
         )`
      )
      .run()
    tableReady = true
    return true
  } catch {
    return false
  }
}

/** Bütün videoların sayğacını bir sorğu ilə qaytarır */
export async function getViewsMap(
  db: D1Like | undefined,
  base: Record<string, number>
): Promise<Record<string, number>> {
  const out: Record<string, number> = { ...base }
  for (const [slug, n] of memory) out[slug] = (out[slug] ?? 0) + n
  if (!db) return out
  try {
    if (!(await ensureTable(db))) return out
    const res = await db
      .prepare('SELECT slug, views FROM video_views')
      .all<{ slug: string; views: number }>()
    for (const row of res.results ?? []) {
      if (row && typeof row.slug === 'string' && typeof row.views === 'number') {
        out[row.slug] = (base[row.slug] ?? 0) + row.views
      }
    }
  } catch {
    /* susqun keç */
  }
  return out
}

export async function addView(
  db: D1Like | undefined,
  slug: string,
  base: number
): Promise<{ views: number; counted: boolean }> {
  const bump = () => {
    memory.set(slug, (memory.get(slug) ?? 0) + 1)
    return base + (memory.get(slug) ?? 0)
  }
  if (!db) return { views: bump(), counted: true }
  try {
    if (!(await ensureTable(db))) return { views: bump(), counted: true }
    await db
      .prepare(
        `INSERT INTO video_views (slug, views) VALUES (?, 1)
         ON CONFLICT(slug) DO UPDATE SET views = views + 1`
      )
      .bind(slug)
      .run()
    const row = await db
      .prepare('SELECT views FROM video_views WHERE slug = ?')
      .bind(slug)
      .first<{ views: number }>()
    return { views: base + (row?.views ?? 1), counted: true }
  } catch {
    return { views: bump(), counted: true }
  }
}

export function getBaseViewsMap(base: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = { ...base }
  for (const [slug, n] of memory) out[slug] = (out[slug] ?? 0) + n
  return out
}
