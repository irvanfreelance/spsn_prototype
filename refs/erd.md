# ERD — Sistem Pemetaan Spasial Nasional (SPSN)
Skema Database PostgreSQL | Dioptimasi untuk data ratusan ribu hingga jutaan baris

---

## Diagram Relasi Entitas

```
regions (self-ref)
    │
    ├──< locations (masjid / sekolah / pesantren)
    │         │
    │         ├──< location_affiliations
    │         ├──< location_photos
    │         ├──< location_attributes
    │         └──< verification_logs
    │
    └──< users
              │
              ├──< locations (created_by, verified_by)
              ├──< verification_logs (verified_by)
              └──< activity_logs
```

---

## 1. Tabel `regions` — Hierarki Wilayah Indonesia (Self-Referencing)

Satu tabel untuk semua tingkat: Provinsi (level 1), Kabupaten/Kota (2), Kecamatan (3), Desa/Kelurahan (4).

```sql
CREATE TABLE regions (
    id           BIGSERIAL PRIMARY KEY,
    code         VARCHAR(20)  NOT NULL UNIQUE,   -- kode Kemendagri, e.g. '32', '32.73', '32.73.01', '32.73.01.1001'
    parent_code  VARCHAR(20)  REFERENCES regions(code) ON DELETE RESTRICT,
    name         VARCHAR(150) NOT NULL,
    level        SMALLINT     NOT NULL CHECK (level BETWEEN 1 AND 4),
    -- 1=Provinsi, 2=Kabupaten/Kota, 3=Kecamatan, 4=Desa/Kelurahan
    type         VARCHAR(30),
    -- 'provinsi' | 'kabupaten' | 'kota' | 'kecamatan' | 'desa' | 'kelurahan'
    lat          NUMERIC(10,7),   -- centroid wilayah (opsional, untuk label peta)
    lng          NUMERIC(10,7),
    population   INTEGER,         -- sumber BPS, bisa null
    is_active    BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX idx_regions_parent_code ON regions(parent_code);
CREATE INDEX idx_regions_level       ON regions(level);
CREATE INDEX idx_regions_code_level  ON regions(code, level);
-- Full-text search nama wilayah
CREATE INDEX idx_regions_name_fts    ON regions USING gin(to_tsvector('indonesian', name));
```

### Sample Seed — `regions`

```sql
-- Provinsi (level 1)
INSERT INTO regions (code, parent_code, name, level, type, lat, lng) VALUES
('11',   NULL,  'Aceh',                        1, 'provinsi',  4.6951, 96.7494),
('32',   NULL,  'Jawa Barat',                  1, 'provinsi',  -7.0907, 107.6685),
('34',   NULL,  'Daerah Istimewa Yogyakarta',   1, 'provinsi',  -7.7956, 110.3695),
('35',   NULL,  'Jawa Timur',                  1, 'provinsi',  -7.5360, 112.2384),
('73',   NULL,  'Sulawesi Selatan',             1, 'provinsi',  -3.6688, 119.9740);

-- Kabupaten/Kota (level 2)
INSERT INTO regions (code, parent_code, name, level, type, lat, lng) VALUES
('34.01', '34', 'Kabupaten Kulon Progo',    2, 'kabupaten', -7.8272, 110.1540),
('34.02', '34', 'Kabupaten Bantul',         2, 'kabupaten', -7.9494, 110.3312),
('34.03', '34', 'Kabupaten Gunungkidul',    2, 'kabupaten', -7.9657, 110.5946),
('34.04', '34', 'Kabupaten Sleman',         2, 'kabupaten', -7.7160, 110.3556),
('34.71', '34', 'Kota Yogyakarta',          2, 'kota',      -7.7956, 110.3695),
('32.73', '32', 'Kota Bandung',             2, 'kota',      -6.9147, 107.6098),
('35.78', '35', 'Kota Surabaya',            2, 'kota',      -7.2458, 112.7378);

-- Kecamatan (level 3)
INSERT INTO regions (code, parent_code, name, level, type) VALUES
('34.02.01', '34.02', 'Srandakan',   3, 'kecamatan'),
('34.02.02', '34.02', 'Sanden',      3, 'kecamatan'),
('34.02.03', '34.02', 'Kretek',      3, 'kecamatan'),
('34.04.01', '34.04', 'Moyudan',     3, 'kecamatan'),
('34.04.02', '34.04', 'Minggir',     3, 'kecamatan'),
('34.04.15', '34.04', 'Depok',       3, 'kecamatan'),
('34.71.01', '34.71', 'Mantrijeron', 3, 'kecamatan'),
('34.71.02', '34.71', 'Kraton',      3, 'kecamatan');

-- Desa/Kelurahan (level 4)
INSERT INTO regions (code, parent_code, name, level, type) VALUES
('34.04.15.2001', '34.04.15', 'Caturtunggal',  4, 'desa'),
('34.04.15.2002', '34.04.15', 'Condongcatur',  4, 'desa'),
('34.04.15.2003', '34.04.15', 'Maguwoharjo',   4, 'desa'),
('34.71.01.1001', '34.71.01', 'Gedongkiwo',    4, 'kelurahan'),
('34.71.02.1001', '34.71.02', 'Patehan',       4, 'kelurahan'),
('34.02.01.2001', '34.02.01', 'Trimurti',      4, 'desa'),
('34.02.01.2002', '34.02.01', 'Poncosari',     4, 'desa');
```

---

## 2. Tabel `users` — Pengguna Sistem

```sql
CREATE TABLE users (
    id              BIGSERIAL PRIMARY KEY,
    email           VARCHAR(255) NOT NULL UNIQUE,
    name            VARCHAR(150) NOT NULL,
    password_hash   VARCHAR(255),                 -- null jika OAuth
    role            VARCHAR(30)  NOT NULL DEFAULT 'kontributor',
    -- 'superadmin' | 'admin_nasional' | 'admin_provinsi' | 'admin_kabkota' | 'kontributor' | 'viewer'
    region_code     VARCHAR(20)  REFERENCES regions(code) ON DELETE SET NULL,
    -- null = akses nasional, diisi = dibatasi ke wilayah ini dan bawahannya
    phone           VARCHAR(20),
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    last_login_at   TIMESTAMPTZ,
    invited_by      BIGINT       REFERENCES users(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX idx_users_role         ON users(role);
CREATE INDEX idx_users_region_code  ON users(region_code);
CREATE INDEX idx_users_email        ON users(email);
CREATE INDEX idx_users_is_active    ON users(is_active);
```

### Sample Seed — `users`

```sql
INSERT INTO users (email, name, role, region_code, is_active) VALUES
('superadmin@spsn.id',         'Administrator Pusat',    'superadmin',       NULL,         TRUE),
('admin.nasional@spsn.id',     'Admin Nasional',         'admin_nasional',   NULL,         TRUE),
('admin.diy@spsn.id',          'Admin Provinsi DIY',     'admin_provinsi',   '34',         TRUE),
('admin.bantul@spsn.id',       'Admin Kabupaten Bantul', 'admin_kabkota',    '34.02',      TRUE),
('admin.sleman@spsn.id',       'Admin Kabupaten Sleman', 'admin_kabkota',    '34.04',      TRUE),
('kontrib.depok@spsn.id',      'Ahmad Fauzi',            'kontributor',      '34.04.15',   TRUE),
('kontrib.kraton@spsn.id',     'Siti Rahmah',            'kontributor',      '34.71.02',   TRUE),
('viewer.laporan@spsn.id',     'Penonton Laporan',       'viewer',           NULL,         TRUE);
```

---

## 3. Tabel `locations` — Inti Data Masjid / Sekolah / Pesantren

```sql
CREATE TABLE locations (
    id              BIGSERIAL PRIMARY KEY,
    region_code     VARCHAR(20)  NOT NULL REFERENCES regions(code) ON DELETE RESTRICT,
    -- kode desa/kelurahan (level 4) — FK ke regions
    type            VARCHAR(20)  NOT NULL,
    -- 'mosque' | 'school' | 'pesantren'
    name            VARCHAR(255) NOT NULL,
    address         TEXT,
    lat             NUMERIC(10,7) NOT NULL,
    lng             NUMERIC(10,7) NOT NULL,
    status          VARCHAR(20)  NOT NULL DEFAULT 'pending',
    -- 'pending' | 'verified' | 'rejected' | 'needs_revision'
    source          VARCHAR(30)  NOT NULL DEFAULT 'contributor',
    -- 'osm_import' | 'kemenag_import' | 'kemendikbud_import' | 'contributor'
    osm_id          BIGINT       UNIQUE,       -- ID OSM jika dari import, null jika manual
    external_ref    VARCHAR(100),              -- NPSN (sekolah), NSM (pesantren), dll
    phone           VARCHAR(30),
    email           VARCHAR(255),
    website         VARCHAR(255),
    capacity        INTEGER,                   -- kapasitas jemaah / siswa / santri
    year_established SMALLINT,
    description     TEXT,
    has_photo       BOOLEAN      NOT NULL DEFAULT FALSE,
    created_by      BIGINT       NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    verified_by     BIGINT       REFERENCES users(id) ON DELETE SET NULL,
    verified_at     TIMESTAMPTZ,
    rejection_note  TEXT,                      -- alasan jika ditolak / perlu revisi
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ================================================================
-- INDEX — kritis untuk high-traffic query
-- ================================================================

-- 1. Bounding Box Query (PALING SERING DIPAKAI — semua peta request)
CREATE INDEX idx_locations_lat_lng         ON locations(lat, lng);

-- 2. Composite untuk filter peta: tipe + status + koordinat
CREATE INDEX idx_locations_type_status_geo ON locations(type, status, lat, lng);

-- 3. Filter per wilayah (bedah wilayah, export)
CREATE INDEX idx_locations_region_code     ON locations(region_code);

-- 4. Filter tipe saja (direktori masjid / sekolah / pesantren)
CREATE INDEX idx_locations_type            ON locations(type);

-- 5. Filter status antrian verifikasi
CREATE INDEX idx_locations_status          ON locations(status);

-- 6. Lookup creator & verifikator
CREATE INDEX idx_locations_created_by      ON locations(created_by);
CREATE INDEX idx_locations_verified_by     ON locations(verified_by);

-- 7. Dedup OSM import
CREATE INDEX idx_locations_osm_id          ON locations(osm_id) WHERE osm_id IS NOT NULL;

-- 8. Full-text search nama lokasi
CREATE INDEX idx_locations_name_fts        ON locations USING gin(to_tsvector('indonesian', name));

-- 9. Partial index: hanya data verified (paling sering ditampilkan di peta publik)
CREATE INDEX idx_locations_verified        ON locations(lat, lng, type) WHERE status = 'verified';
```

### Sample Seed — `locations`

```sql
INSERT INTO locations
  (region_code, type, name, address, lat, lng, status, source, external_ref, capacity, created_by, verified_by, verified_at)
VALUES
-- MASJID
('34.04.15.2001', 'mosque',    'Masjid Al-Ikhlas Caturtunggal',
 'Jl. Wahid Hasyim No. 12, Caturtunggal, Depok, Sleman',
 -7.7739, 110.3904, 'verified', 'contributor', NULL, 500, 6, 4, NOW() - INTERVAL '5 days'),

('34.71.02.1001', 'mosque',    'Masjid Gedhe Kauman',
 'Jl. Kauman, Ngupasan, Gondomanan, Yogyakarta',
 -7.8023, 110.3634, 'verified', 'osm_import', NULL, 2000, 1, 2, NOW() - INTERVAL '30 days'),

('34.02.01.2001', 'mosque',    'Masjid At-Taqwa Trimurti',
 'Padukuhan Botokan, Trimurti, Srandakan, Bantul',
 -7.9831, 110.2341, 'pending',  'contributor', NULL, 300, 7, NULL, NULL),

-- SEKOLAH
('34.04.15.2002', 'school',    'SD Muhammadiyah Condongcatur',
 'Jl. Manggis No. 5, Condongcatur, Depok, Sleman',
 -7.7512, 110.4012, 'verified', 'kemendikbud_import', 'NPSN-20402345', 480, 1, 2, NOW() - INTERVAL '20 days'),

('34.04.15.2001', 'school',    'SMP Islam Terpadu Al-Khairaat',
 'Jl. Laksda Adisucipto No. 88, Caturtunggal',
 -7.7698, 110.4071, 'verified', 'contributor', 'NPSN-20412678', 360, 6, 5, NOW() - INTERVAL '3 days'),

('34.71.01.1001', 'school',    'MTs Negeri 1 Yogyakarta',
 'Jl. Magelang KM 4, Gedongkiwo, Mantrijeron',
 -7.7821, 110.3571, 'needs_revision', 'kemenag_import', 'NSM-121134710001', 600, 1, 3, NOW() - INTERVAL '1 day'),

-- PESANTREN
('34.02.01.2002', 'pesantren', 'Pondok Pesantren Al-Munawwir',
 'Krapyak Wetan, Poncosari, Srandakan, Bantul',
 -7.9912, 110.2289, 'verified', 'kemenag_import', 'NSM-512340201001', 1200, 1, 2, NOW() - INTERVAL '60 days'),

('34.04.15.2003', 'pesantren', 'Pesantren Ar-Risalah',
 'Jl. Raya Solo KM 12, Maguwoharjo, Depok, Sleman',
 -7.7589, 110.4278, 'pending',  'contributor', NULL, 400, 6, NULL, NULL),

('34.71.02.1001', 'pesantren', 'PP Nurul Ummah',
 'Jl. Raden Ronggo KM 3, Kotagede, Yogyakarta',
 -7.8234, 110.3912, 'verified', 'contributor', NULL, 800, 7, 3, NOW() - INTERVAL '10 days');
```

---

## 4. Tabel `location_affiliations` — Afiliasi Ormas / Jaringan

Satu lokasi dapat memiliki lebih dari satu afiliasi (misal: Muhammadiyah sekaligus JSIT).

```sql
CREATE TABLE location_affiliations (
    id              BIGSERIAL PRIMARY KEY,
    location_id     BIGINT       NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    ormas           VARCHAR(50)  NOT NULL,
    -- 'NU' | 'Muhammadiyah' | 'Salafi' | 'Persis' | 'Hidayatullah' | 'Tarbiyah' | 'LDII' | 'Lainnya'
    sub_ormas       VARCHAR(100),
    -- 'LP Maarif' | 'Aisyiyah' | 'JSIT' | 'Lazismu' | dll
    network_tag     VARCHAR(100),
    -- tag bebas: 'JSIT', 'IT Indikasi', 'AMM', 'GPAI', dll
    confidence      VARCHAR(20)  NOT NULL DEFAULT 'confirmed',
    -- 'confirmed' | 'indicative' | 'unverified'
    source_note     TEXT,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_loc_aff_location_id ON location_affiliations(location_id);
CREATE INDEX idx_loc_aff_ormas       ON location_affiliations(ormas);
CREATE INDEX idx_loc_aff_network_tag ON location_affiliations(network_tag);
```

### Sample Seed — `location_affiliations`

```sql
INSERT INTO location_affiliations (location_id, ormas, sub_ormas, network_tag, confidence) VALUES
(1,  'NU',             'LP Maarif',  NULL,   'confirmed'),
(2,  'Muhammadiyah',   'AMM',        NULL,   'confirmed'),
(4,  'Muhammadiyah',   'Aisyiyah',   NULL,   'confirmed'),
(4,  'Muhammadiyah',   NULL,        'JSIT',  'confirmed'),
(5,  'Muhammadiyah',   NULL,        'JSIT',  'indicative'),
(7,  'NU',             NULL,         NULL,   'confirmed'),
(9,  'Muhammadiyah',   NULL,         NULL,   'confirmed');
```

---

## 5. Tabel `location_photos` — Dokumentasi Foto

```sql
CREATE TABLE location_photos (
    id              BIGSERIAL PRIMARY KEY,
    location_id     BIGINT       NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    url             VARCHAR(500) NOT NULL,        -- URL Cloudflare R2 / Vercel Blob
    thumbnail_url   VARCHAR(500),                 -- versi kecil 300x200
    caption         VARCHAR(255),
    is_primary      BOOLEAN      NOT NULL DEFAULT FALSE,
    uploaded_by     BIGINT       NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    file_size_kb    INTEGER,
    width_px        SMALLINT,
    height_px       SMALLINT,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_photos_location_id ON location_photos(location_id);
CREATE INDEX idx_photos_is_primary  ON location_photos(location_id, is_primary);
```

### Sample Seed — `location_photos`

```sql
INSERT INTO location_photos (location_id, url, thumbnail_url, caption, is_primary, uploaded_by, file_size_kb) VALUES
(1, 'https://r2.spsn.id/photos/masjid-al-ikhlas-001.jpg',
    'https://r2.spsn.id/thumbs/masjid-al-ikhlas-001.jpg',
    'Tampak depan Masjid Al-Ikhlas', TRUE,  6, 1240),
(1, 'https://r2.spsn.id/photos/masjid-al-ikhlas-002.jpg',
    'https://r2.spsn.id/thumbs/masjid-al-ikhlas-002.jpg',
    'Interior ruang sholat utama',   FALSE, 6, 980),
(2, 'https://r2.spsn.id/photos/masjid-gedhe-kauman-001.jpg',
    'https://r2.spsn.id/thumbs/masjid-gedhe-kauman-001.jpg',
    'Masjid Gedhe Kauman Yogyakarta', TRUE, 1, 2100),
(7, 'https://r2.spsn.id/photos/pp-munawwir-001.jpg',
    'https://r2.spsn.id/thumbs/pp-munawwir-001.jpg',
    'Gerbang utama PP Al-Munawwir',   TRUE, 1, 1650);
```

---

## 6. Tabel `location_attributes` — Data Tambahan Fleksibel (EAV)

Untuk field yang berbeda per tipe entitas (kapasitas santri mukim khusus pesantren, akreditasi khusus sekolah, dll).

```sql
CREATE TABLE location_attributes (
    id              BIGSERIAL PRIMARY KEY,
    location_id     BIGINT       NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    key             VARCHAR(80)  NOT NULL,
    -- 'jumlah_santri_mukim' | 'akreditasi' | 'jumlah_guru' | 'jumlah_kelas' | 'nama_pengasuh' | dll
    value           TEXT         NOT NULL,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_loc_attr_location_id ON location_attributes(location_id);
CREATE INDEX idx_loc_attr_key         ON location_attributes(key);
CREATE UNIQUE INDEX idx_loc_attr_unique ON location_attributes(location_id, key);
```

### Sample Seed — `location_attributes`

```sql
INSERT INTO location_attributes (location_id, key, value) VALUES
-- Pesantren
(7, 'jumlah_santri_mukim',    '800'),
(7, 'jumlah_santri_kalong',   '200'),
(7, 'nama_pengasuh',          'KH. Ahmad Warson Munawwir'),
(7, 'kitab_unggulan',         'Fathul Qorib, Alfiyah Ibnu Malik'),
(8, 'jumlah_santri_mukim',    '350'),
(8, 'program_unggulan',       'Tahfidz Quran, Bahasa Arab'),
-- Sekolah
(4, 'akreditasi',             'A'),
(4, 'jumlah_siswa',           '480'),
(4, 'jumlah_guru',            '32'),
(5, 'akreditasi',             'B'),
(5, 'jumlah_siswa',           '324'),
(6, 'jumlah_siswa',           '580'),
(6, 'npsn',                   '20404123'),
-- Masjid
(1, 'nama_dkm',               'DKM Al-Ikhlas Caturtunggal'),
(1, 'jadwal_jumatan',         '12:00 WIB'),
(2, 'tahun_berdiri',          '1773'),
(2, 'status_tanah',           'Wakaf Kesultanan');
```

---

## 7. Tabel `verification_logs` — Log Verifikasi & Riwayat Perubahan Status

```sql
CREATE TABLE verification_logs (
    id              BIGSERIAL PRIMARY KEY,
    location_id     BIGINT       NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
    actor_id        BIGINT       NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    action          VARCHAR(30)  NOT NULL,
    -- 'submitted' | 'approved' | 'rejected' | 'needs_revision' | 'revised' | 'edited'
    old_status      VARCHAR(20),
    new_status      VARCHAR(20)  NOT NULL,
    note            TEXT,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_veriflog_location_id ON verification_logs(location_id);
CREATE INDEX idx_veriflog_actor_id    ON verification_logs(actor_id);
CREATE INDEX idx_veriflog_created_at  ON verification_logs(created_at DESC);
```

### Sample Seed — `verification_logs`

```sql
INSERT INTO verification_logs (location_id, actor_id, action, old_status, new_status, note) VALUES
(1, 6, 'submitted',    NULL,        'pending',         'Data baru ditambahkan dari lapangan'),
(1, 4, 'approved',     'pending',   'verified',        'Koordinat tepat, foto jelas, data lengkap'),
(3, 7, 'submitted',    NULL,        'pending',         'Masjid baru di wilayah Srandakan'),
(6, 1, 'needs_revision','pending',  'needs_revision',  'Koordinat tidak akurat, perlu foto tampak depan'),
(7, 1, 'approved',     'pending',   'verified',        'Data tervalidasi dari EMIS Kemenag');
```

---

## 8. Tabel `activity_logs` — Audit Trail Seluruh Sistem

```sql
CREATE TABLE activity_logs (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT       REFERENCES users(id) ON DELETE SET NULL,
    action          VARCHAR(80)  NOT NULL,
    -- 'location.create' | 'location.edit' | 'location.delete' | 'user.invite' | 'user.login' | 'ai_bi.query' | dll
    entity_type     VARCHAR(30),
    -- 'location' | 'user' | 'region' | 'photo'
    entity_id       BIGINT,
    ip_address      INET,
    user_agent      TEXT,
    payload         JSONB,       -- data sebelum/sesudah perubahan (diff)
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Partition by month untuk tabel yang tumbuh cepat
-- (opsional, aktifkan jika baris > 10 juta)
-- CREATE TABLE activity_logs PARTITION BY RANGE (created_at);

CREATE INDEX idx_actlog_user_id     ON activity_logs(user_id);
CREATE INDEX idx_actlog_action      ON activity_logs(action);
CREATE INDEX idx_actlog_entity      ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_actlog_created_at  ON activity_logs(created_at DESC);
```

### Sample Seed — `activity_logs`

```sql
INSERT INTO activity_logs (user_id, action, entity_type, entity_id, ip_address) VALUES
(6, 'location.create', 'location', 1, '103.44.12.88'::inet),
(4, 'location.verify', 'location', 1, '180.252.43.11'::inet),
(1, 'user.invite',     'user',     6, '103.44.12.1'::inet),
(6, 'photo.upload',    'photo',    1, '103.44.12.88'::inet),
(3, 'ai_bi.query',     NULL,       NULL, '180.252.43.22'::inet);
```

---

## 9. Tabel `ai_bi_sessions` — Riwayat Percakapan AI BI

```sql
CREATE TABLE ai_bi_sessions (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question        TEXT         NOT NULL,
    generated_sql   TEXT,                        -- query yang dihasilkan AI (untuk audit)
    answer_text     TEXT,
    answer_chart    JSONB,                       -- config chart recharts jika ada
    execution_ms    INTEGER,                     -- durasi query SQL
    is_cached       BOOLEAN      NOT NULL DEFAULT FALSE,
    error_message   TEXT,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_aibi_user_id    ON ai_bi_sessions(user_id);
CREATE INDEX idx_aibi_created_at ON ai_bi_sessions(created_at DESC);
```

---

## 10. Tabel `notifications` — Sistem Notifikasi In-App

```sql
CREATE TABLE notifications (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type            VARCHAR(40)  NOT NULL,
    -- 'location_verified' | 'location_rejected' | 'location_submitted' | 'user_invited' | 'needs_revision'
    title           VARCHAR(255) NOT NULL,
    body            TEXT,
    link            VARCHAR(500),                -- URL halaman terkait
    is_read         BOOLEAN      NOT NULL DEFAULT FALSE,
    related_entity_type VARCHAR(30),
    related_entity_id   BIGINT,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notif_user_id    ON notifications(user_id, is_read);
CREATE INDEX idx_notif_created_at ON notifications(created_at DESC);
```

---

## 11. View Materialized — Agregat Statistik Cepat

Untuk dashboard dan AI BI, gunakan materialized view yang di-refresh tiap 15 menit:

```sql
-- Agregat per kecamatan (level 3)
CREATE MATERIALIZED VIEW mv_stats_kecamatan AS
SELECT
    r3.code                                        AS kecamatan_code,
    r3.name                                        AS kecamatan_name,
    r2.code                                        AS kabkota_code,
    r2.name                                        AS kabkota_name,
    r1.code                                        AS provinsi_code,
    r1.name                                        AS provinsi_name,
    COUNT(*) FILTER (WHERE l.type = 'mosque'    AND l.status = 'verified') AS masjid_verified,
    COUNT(*) FILTER (WHERE l.type = 'mosque'    AND l.status = 'pending')  AS masjid_pending,
    COUNT(*) FILTER (WHERE l.type = 'school'    AND l.status = 'verified') AS sekolah_verified,
    COUNT(*) FILTER (WHERE l.type = 'school'    AND l.status = 'pending')  AS sekolah_pending,
    COUNT(*) FILTER (WHERE l.type = 'pesantren' AND l.status = 'verified') AS pesantren_verified,
    COUNT(*) FILTER (WHERE l.type = 'pesantren' AND l.status = 'pending')  AS pesantren_pending,
    COUNT(*)                                                                AS total_all,
    MAX(l.updated_at)                                                       AS last_updated
FROM regions r4          -- desa level 4
JOIN regions r3 ON r3.code = r4.parent_code   -- kecamatan
JOIN regions r2 ON r2.code = r3.parent_code   -- kabupaten/kota
JOIN regions r1 ON r1.code = r2.parent_code   -- provinsi
LEFT JOIN locations l ON l.region_code = r4.code
WHERE r4.level = 4
GROUP BY r3.code, r3.name, r2.code, r2.name, r1.code, r1.name
WITH DATA;

CREATE UNIQUE INDEX idx_mv_stats_kec ON mv_stats_kecamatan(kecamatan_code);
CREATE INDEX idx_mv_stats_prov       ON mv_stats_kecamatan(provinsi_code);
CREATE INDEX idx_mv_stats_kab        ON mv_stats_kecamatan(kabkota_code);

-- Jadwal refresh (via pg_cron atau cron job eksternal):
-- SELECT cron.schedule('refresh-mv-stats', '*/15 * * * *', 'REFRESH MATERIALIZED VIEW CONCURRENTLY mv_stats_kecamatan');
```

---

## 12. Ringkasan Semua Tabel & FK

```
┌─────────────────────────────────────────────────────────────────────┐
│ TABEL                 │ PK          │ FK UTAMA                      │
├───────────────────────┼─────────────┼───────────────────────────────┤
│ regions               │ id BIGSERIAL│ parent_code → regions(code)   │
│ users                 │ id BIGSERIAL│ region_code → regions(code)   │
│                       │             │ invited_by  → users(id)       │
│ locations             │ id BIGSERIAL│ region_code → regions(code)   │
│                       │             │ created_by  → users(id)       │
│                       │             │ verified_by → users(id)       │
│ location_affiliations │ id BIGSERIAL│ location_id → locations(id)   │
│ location_photos       │ id BIGSERIAL│ location_id → locations(id)   │
│                       │             │ uploaded_by → users(id)       │
│ location_attributes   │ id BIGSERIAL│ location_id → locations(id)   │
│ verification_logs     │ id BIGSERIAL│ location_id → locations(id)   │
│                       │             │ actor_id    → users(id)       │
│ activity_logs         │ id BIGSERIAL│ user_id     → users(id)       │
│ ai_bi_sessions        │ id BIGSERIAL│ user_id     → users(id)       │
│ notifications         │ id BIGSERIAL│ user_id     → users(id)       │
│ mv_stats_kecamatan    │ (view)      │ —                             │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 13. Catatan Optimasi untuk Skala Jutaan Baris

### Index Strategy

```sql
-- Query paling kritis: bounding box peta
-- Selalu gunakan index ini, pastikan tidak ada full scan:
EXPLAIN ANALYZE
SELECT id, name, lat, lng, type FROM locations
WHERE lat BETWEEN -8.1 AND -7.5
  AND lng BETWEEN 110.1 AND 110.7
  AND status = 'verified'
  AND type = 'mosque';
-- Harus menggunakan: idx_locations_type_status_geo atau idx_locations_verified
```

### Partisi Tabel (Opsional > 5 Juta Baris)

```sql
-- Partisi locations per provinsi menggunakan list partition
-- Prefix kode wilayah '34.xxx' = DIY, '32.xxx' = Jabar, dst.
CREATE TABLE locations_jabar PARTITION OF locations
FOR VALUES IN ('32');  -- region_code prefix matching via check constraint
```

### Connection Pooling

```
Neon Postgres → PgBouncer (transaction mode) → Next.js API
Max pool: 20 connections
Statement timeout: 10s untuk query reguler, 30s untuk AI BI query
```

### Drizzle ORM Config (drizzle.config.ts)

```typescript
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  verbose: true,
  strict: true,
});
```
