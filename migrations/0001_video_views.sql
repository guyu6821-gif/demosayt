-- İzlənmə sayğacı cədvəli (D1 istifadə edildikdə)
CREATE TABLE IF NOT EXISTS video_views (
  slug TEXT PRIMARY KEY,
  views INTEGER NOT NULL DEFAULT 0
);
