# PalmaPlay — Tam Statik Tropik Video Platforması

Render.com **Static Site** üçün hazırlanmış, **heç bir backend-i olmayan** video platforması.
Bütün səhifələr build zamanı HTML kimi generasiya olunur. Node.js, Express, API, WebSocket,
Socket.IO, verilənlər bazası və ya hər hansı server infrastrukturu **istifadə edilmir**.

## Layihə haqqında

- **Ad**: PalmaPlay
- **Məqsəd**: Tropik təbiət videolarını sürətli, responsiv və qüsursuz təcrübə ilə təqdim etmək
- **Texnologiya**: Təmiz HTML + CSS + Vanilla JS · build skripti Node.js (yalnız build zamanı, asılılıqsız)
- **Dizayn**: Tünd tema, tam responsive, xarici CSS/JS asılılığı yoxdur

## URL-lər

### Səhifələr (hamısı statik HTML)

| Yol | Fayl | Təsvir |
|-----|------|--------|
| `/` | `public/index.html` | Ana səhifə — hero + Trendlər + Ən yenilər + VIP + bütün videolar |
| `/trendler/` | `public/trendler/index.html` | Trend videolar (izlənmə sayına görə) |
| `/yeni/` | `public/yeni/index.html` | Ən yenilər (yükləmə tarixinə görə) |
| `/vip/` | `public/vip/index.html` | VIP seçilmiş videolar |
| `/axtaris/` | `public/axtaris/index.html` | Axtarış — `?q=<söz>` JS ilə işləyir |
| `/v/<slug>/` | `public/v/<slug>/index.html` | Video səhifəsi — pleyer, sonluq ekranı, paylaşma |
| `/teq/<teq>/` | `public/teq/<teq>/index.html` | Teq üzrə videolar |
| `/kateqoriya/<kat>/` | `public/kateqoriya/<kat>/index.html` | Kateqoriya üzrə videolar |
| `/qaydalar/` | `public/qaydalar/index.html` | İstifadə qaydaları, məxfilik, müəllif hüquqları |
| `/haqqimizda/` | `public/haqqimizda/index.html` | Haqqımızda + əlaqə |
| istənilən naməlum yol | `public/404.html` | 404 səhifəsi |

Hər səhifə həm `yol/index.html`, həm də `yol.html` formasında yazılır — buna görə
`/trendler`, `/trendler/` və `/trendler.html` hamısı istənilən statik hostda açılır.

### Statik fayllar

| Yol | Təsvir |
|-----|--------|
| `/static/styles.css` | Bütün stillər (tək fayl, asılılıq yoxdur) |
| `/static/app.js` | Bütün interaktivlik (vanilla JS) |
| `/static/videos/*.mp4` | Videolar (H.264 Baseline, +faststart) |
| `/static/thumbs/*.jpg` | Poster şəkilləri |
| `/static/previews/*.mp4` | Hover/swipe önizləmələri |
| `/videos.json` | Bütün video məlumatı — **statik JSON faylı** (API deyil) |
| `/sitemap.xml`, `/robots.txt` | SEO |

### Mövcud videolar

| Video | Link |
|-------|------|
| Tropik Çimərlik Cənnəti | `/v/tropik-cimerlik-cenneti/` |
| Palma Ağacı Sahili | `/v/palma-agaci-sahili/` |
| Maili Palmalar Sahili | `/v/maili-palmalar-sahili/` |

## Render.com-da deploy

### Variant A — Blueprint (tövsiyə olunur)

Repo-da `render.yaml` var. Render Dashboard → **New → Blueprint** → reponu seçin → **Apply**.
Render özü `npm run build` işlədir və `public/` qovluğunu yayımlayır.

### Variant B — əl ilə

Render Dashboard → **New → Static Site** → reponu seçin:

| Sahə | Dəyər |
|------|-------|
| **Branch** | `main` |
| **Build Command** | `npm run build` |
| **Publish Directory** | `public` |

Əlavə konfiqurasiya, mühit dəyişəni və ya secret **lazım deyil**.

### Custom Domain + HTTPS

Render Dashboard → **Settings → Custom Domains** → domeni əlavə edin → DNS-də
Render-in göstərdiyi `CNAME`-i yazın. TLS sertifikatı (Let's Encrypt) **avtomatik**
verilir və yenilənir. HTTP → HTTPS yönləndirməsi avtomatikdir.

## Lokal işlətmə

```bash
npm run build     # public/ qovluğunu generasiya edir
npm run serve     # http://localhost:3000
```

`npm install` **lazım deyil** — heç bir npm asılılığı yoxdur.

## Yeni video əlavə etmək

**Yalnız bir fayl dəyişdirilir:** `src/site.mjs`

1. Video faylını `public/static/videos/<slug>.mp4` qovluğuna atın
2. Poster şəklini `public/static/thumbs/<slug>.jpg` qovluğuna atın
3. Önizləməni `public/static/previews/<slug>.mp4` qovluğuna atın
4. `VIDEOS` massivinə obyekt əlavə edin:

```js
{
  slug: 'yeni-video-adi',            // linkdə: /v/yeni-video-adi/
  title: 'Yeni Video Adı',
  description: 'Qısa təsvir...',
  src: '/static/videos/yeni-video-adi.mp4',
  poster: '/static/thumbs/yeni-video-adi.jpg',
  preview: '/static/previews/yeni-video-adi.mp4',
  duration: 18,                       // saniyə
  uploadedAt: '2026-11-29T10:00:00.000Z',
  views: 0,
  tags: ['tropik', 'palma'],          // TAGS-dəki açarlar
  category: 'tebiet',                 // CATEGORIES-dəki açar
  trending: false,
  vip: false
}
```

5. `npm run build` (və ya sadəcə push edin — Render özü build edir)

**Yeni teq:** `TAGS` obyektinə `yeni_teq: 'Görünən Ad'` əlavə edin.
**Yeni kateqoriya:** eyni qaydada `CATEGORIES`-ə əlavə edin.

**Video formatı (tövsiyə):**
```bash
ffmpeg -i input.mp4 -c:v libx264 -profile:v baseline -level 3.1 \
  -pix_fmt yuv420p -preset slow -crf 22 -an \
  -movflags +faststart output.mp4
```

## Data arxitekturası

- **Məlumat mənbəyi**: `src/site.mjs` — statik JS massivi, build zamanı oxunur
- **Server**: **YOXDUR.** Bütün HTML build zamanı generasiya olunur
- **İzlənmə sayğacı**: yalnız brauzerdə (`localStorage`). Heç bir sorğu göndərilmir,
  heç bir məlumat toplanmır. Saytın məxfilik siyasəti buna uyğundur
- **Axtarış**: `/videos.json` statik faylı `fetch` ilə oxunur, JS-də sıralanır
- **Cookie / izləmə**: yoxdur

## Funksiyalar

| # | Funksiya | Status |
|---|----------|--------|
| 1 | 3 video, hər birinə unikal ad və link (`/v/<slug>/`) | ✅ |
| 2 | Link paylaşıldıqda həmin video açılır (Open Graph + Twitter Card) | ✅ |
| 3 | Video bitdikdə "Yenidən izlə" və "Növbəti video" | ✅ |
| 4 | Hover → intro oynayır, telefonda soldan sağa sürüşdürmə → intro | ✅ |
| 5 | Trendlər / Ən yenilər / VIP bölmələri | ✅ |
| 6 | Teq və kateqoriya sistemi | ✅ |
| 7 | Tam responsive (telefon, planşet, masaüstü — üfüqi sürüşmə yoxdur) | ✅ |
| 8 | Axtarış: canlı təkliflər + nəticə səhifəsi + boş nəticə halı | ✅ |
| 9 | Linki kopyala / Paylaş (WhatsApp, Telegram, Facebook, X, E-poçt, native) | ✅ |
| 10 | SEO: canonical, OG, JSON-LD `VideoObject`, `sitemap.xml`, `robots.txt` | ✅ |
| 11 | 404 səhifəsi, klaviatura naviqasiyası (R/N/Escape), `prefers-reduced-motion` | ✅ |
| 12 | **Sıfır backend** — yalnız statik fayllar | ✅ |

## Layihə strukturu

```
├── public/                 # ← Render-in yayımladığı qovluq (build nəticəsi)
│   ├── index.html
│   ├── 404.html
│   ├── videos.json
│   ├── sitemap.xml
│   ├── robots.txt
│   ├── v/ teq/ kateqoriya/ trendler/ yeni/ vip/ axtaris/ qaydalar/ haqqimizda/
│   └── static/             # css, js, video, poster, preview
├── src/
│   ├── site.mjs            # ← video/teq/kateqoriya məlumatı (yalnız bu dəyişdirilir)
│   ├── views.mjs           # layout, header, footer, kartlar
│   └── pages.mjs           # səhifə şablonları
├── tools/
│   ├── build.mjs           # statik generator (npm run build)
│   └── serve.mjs           # lokal yoxlama serveri (development köməyi)
├── render.yaml             # Render Blueprint
└── package.json            # yalnız script-lər — asılılıq yoxdur
```

## Yoxlama nəticələri

- ✅ 20 route: 200 OK (naməlum yollar: 404)
- ✅ Bütün route-lar həm `/yol`, həm `/yol/` formasında açılır
- ✅ Brauzer konsolu: JS xətası **yoxdur** (ana səhifə, video, axtarış)
- ✅ Video: H.264 Baseline + faststart → bütün müasir brauzerlərdə
- ✅ Backend/API sorğusu yoxdur — yalnız statik fayl sorğuları

## Deployment statusu

- **Platforma**: Render.com Static Site
- **Build**: `npm run build` → `public/`
- **Publish dir**: `public`
- **Node asılılıqları**: yoxdur (`dependencies` və `devDependencies` boşdur)
- **Status**: ✅ Hazır

## Növbəti addımlar (tövsiyə)

1. Video üçün WebVTT subtitr dəstəyi
2. Tema dəyişdirici (tünd/açıq)
3. HLS/adaptiv keyfiyyət (statik `.m3u8` faylları ilə mümkündür)
4. Daha çox video əlavə etmək və `duration` dəyərlərini `ffprobe` ilə dəqiqləşdirmək
