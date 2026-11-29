# PalmaPlay — Tropik Video Platforması

YouTube üslubunda, Cloudflare edge üzərində işləyən yüngül video platforması (Hono + TypeScript).

## Layihə haqqında

- **Ad**: PalmaPlay
- **Məqsəd**: Tropik təbiət videolarını sürətli, responsive və qüsursuz təcrübə ilə təqdim etmək
- **Texnologiya**: Hono 4 + TypeScript + Vite + Cloudflare Pages (SSR Worker)
- **Dizayn**: Tünd tema, tam responsive, xarici CSS/JS asılılığı yoxdur

## Tamamlanmış funksiyalar

| # | Funksiya | Status |
|---|----------|--------|
| 1 | 3 video sayta yüklənib, hər birinə unikal ad və unikal link (`/v/<slug>`) verilib | ✅ |
| 2 | Link paylaşıldıqda həmin videoya açılır (Open Graph + Twitter Card, mütləq URL) | ✅ |
| 3 | Video bitdikdə **"Yenidən izlə"** və **"Növbəti video"** seçimləri | ✅ |
| 4 | "Yenidən izlə" videonu başdan oynadır, "Növbəti" növbəti videoya keçid edir | ✅ |
| 5 | Bütün brauzerlərdə dəstək (H.264 Baseline, `+faststart`, `yuv420p`) | ✅ |
| 6 | Yükləmə tarixi + izlənmə sayı hər kartda və video səhifəsində | ✅ |
| 7 | Kiçik kartda **hover → intro** oynayır; telefonda **soldan sağa sürüşdürmə → intro** | ✅ |
| 8 | Ana səhifədə **Trendlər / Ən yenilər / VIP** bölmələri | ✅ |
| 9 | Teq və kateqoriya sistemi — `videos.ts`-dən rahat idarə olunur | ✅ |
| 10 | Tam responsive (telefon, planşet, masaüstü — üfüqi sürüşmə yoxdur) | ✅ |
| 11 | Footer: Tez keçidlər, Qaydalar, Bizi izləyin | ✅ |
| 12 | Axtarış: canlı təkliflər (API) + nəticə səhifəsi + boş nəticə halı | ✅ |
| 13 | Linki kopyala / Paylaş (WhatsApp, Telegram, Facebook, X, E-poçt, native share) | ✅ |
| 14 | SEO: canonical, Open Graph, JSON-LD `VideoObject`, `sitemap.xml`, `robots.txt` | ✅ |
| 15 | 404 səhifəsi, klaviatura naviqasiyası, `prefers-reduced-motion` dəstəyi | ✅ |

## URL-lər (route-lar)

### Səhifələr
| Yol | Təsvir |
|-----|--------|
| `/` | Ana səhifə — hero + Trendlər + Ən yenilər + VIP + bütün videolar |
| `/trendler` | Trend videolar (izlənmə sayına görə) |
| `/yeni` | Ən yenilər (yükləmə tarixinə görə) |
| `/vip` | VIP seçilmiş videolar |
| `/v/:slug` | **Video səhifəsi** — pleyer, sonluq ekranı, paylaşma, yan panel |
| `/axtaris?q=<söz>` | Axtarış nəticələri |
| `/teq/:tag` | Teq üzrə videolar (məs. `/teq/palma`) |
| `/kateqoriya/:cat` | Kateqoriya üzrə (məs. `/kateqoriya/tebiet`) |
| `/qaydalar` | İstifadə qaydaları, məxfilik, müəllif hüquqları |
| `/haqqimizda` | Haqqımızda + əlaqə |

### Mövcud videolar
| Video | Link |
|-------|------|
| Tropik Çimərlik Cənnəti | `/v/tropik-cimerlik-cenneti` |
| Palma Ağacı Sahili | `/v/palma-agaci-sahili` |
| Maili Palmalar Sahili | `/v/maili-palmalar-sahili` |

### API
| Metod | Yol | Təsvir |
|-------|-----|--------|
| `GET` | `/api/videos` | Bütün videolar (JSON) |
| `GET` | `/api/videos/:slug` | Tək video + növbəti video |
| `POST` | `/api/views/:slug` | İzlənmə sayını +1 artırır |
| `GET` | `/api/search?q=` | Axtarış (ilk 8 nəticə) |
| `GET` | `/api/health` | Sağlamlıq yoxlaması |

## Yeni video əlavə etmək

**Yalnız bir fayl dəyişdirilir:** `src/data/videos.ts`

1. Video faylını `public/static/videos/<slug>.mp4` qovluğuna atın
2. Poster şəklini `public/static/thumbs/<slug>.jpg` qovluğuna atın
3. Qısa önizləməni `public/static/previews/<slug>.mp4` qovluğuna atın
4. `VIDEOS` massivinə obyekt əlavə edin:

```ts
{
  slug: 'yeni-video-adı',            // linkdə görünür → /v/yeni-video-adı
  title: 'Yeni Video Adı',
  description: 'Qısa təsvir...',
  src: '/static/videos/yeni-video-adı.mp4',
  poster: '/static/thumbs/yeni-video-adı.jpg',
  preview: '/static/previews/yeni-video-adı.mp4',
  duration: 18,                       // saniyə
  uploadedAt: '2026-11-29T10:00:00.000Z',
  views: 0,
  tags: ['tropik', 'palma'],          // TAGS-dəki açarlar
  category: 'tebiet',                 // CATEGORIES-dəki açar
  trending: false,
  vip: false
}
```

**Yeni teq əlavə etmək:** `TAGS` obyektinə `yeni_teq: 'Görünən Ad'` sətri əlavə edin.
**Yeni kateqoriya:** eyni qaydada `CATEGORIES`-ə əlavə edin.

**Video formatı (tövsiyə olunan):**
```bash
ffmpeg -i input.mp4 -c:v libx264 -profile:v baseline -level 3.1 \
  -pix_fmt yuv420p -preset slow -crf 22 -c:a none \
  -movflags +faststart -g 48 output.mp4
```

## Data arxitekturası

- **Məlumat mənbəyi**: `src/data/videos.ts` — statik TypeScript massivi (SSR zamanı oxunur, DB lazım deyil)
- **İzlənmə sayğacı**: D1 bağlantısı varsa real və daimi; yoxdursa `views` dəyəri + sessiya yaddaşı (heç bir halda xəta vermir)
- **D1 istifadə etmək üçün**:
  ```bash
  npx wrangler d1 create demosayt-views
  # wrangler.jsonc-də d1_databases blokunu açıb database_id yazın
  npx wrangler d1 migrations apply DB --local
  ```
- **Statik fayllar**: `public/static/` → `/static/*` (video, poster, preview, css, js)

## İstifadəçi təlimatı

1. **Ana səhifə** — yuxarıda böyük seçilmiş video, altında Trendlər, Ən yenilər, VIP bölmələri
2. **Intro** — masaüstündə kartın üzərinə siçanı gətirin; telefonda kartı soldan sağa sürüşdürün
3. **İzləmə** — karta klikləyin → video səhifəsi açılır, pleyer avtomatik hazır olur
4. **Video bitəndə** — "Yenidən izlə" və ya "Növbəti video" seçin
5. **Paylaşma** — "Linki kopyala" və ya "Paylaş" → link həmişə həmin videoya açılır
6. **Axtarış** — yuxarıdaki axtarış sahəsinə ad/teq yazın, canlı təkliflər görünür
7. **Klaviatura** — video səhifəsində `Escape` paylaşma menyusunu bağlayır

## Deployment

- **Platforma**: Cloudflare Pages (SSR Worker + static assets)
- **Status**: ✅ Lokal olaraq işləyir və yoxlanılıb
- **Build**: `npm run build` → `dist/` (`_worker.js` + `static/`)
- **Deploy**: `npm run deploy`
- **Lokal**: `pm2 start ecosystem.config.cjs` → http://localhost:3000

### Yoxlama nəticələri
- Bütün 13 route: 200 OK (naməlum yollar: 404)
- Brauzer konsolu: JS xətası yoxdur
- Responsive: mobil (390px), planşet (768px), masaüstü (1440px) — üfüqi sürüşmə yoxdur
- Video: H.264 Baseline + faststart → bütün müasir brauzerlərdə dəstəklənir

## Növbəti addımlar (tövsiyə)

1. D1 database yaradıb real izlənmə sayğacını aktivləşdirmək
2. Bölmə səhifələrinə sonsuz sürüşmə (infinite scroll) əlavə etmək
3. Video üçün WebVTT subtitr dəstəyi
4. Admin panel (video yükləmə) — R2 + D1 ilə
5. Cloudflare Stream inteqrasiyası (adaptiv bitrate / HLS)
