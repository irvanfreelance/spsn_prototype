# PRD — Sistem Pemetaan Spasial Nasional (SPSN)
**Platform Internal Kultural Jamaah**
Versi 1.0 | Klasifikasi: Internal

---

## 1. Latar Belakang & Visi

SPSN adalah platform pemetaan spasial nasional yang dirancang untuk memetakan, mengkuantifikasi, dan melacak aset kultural umat—**masjid, sekolah, dan pesantren**—di seluruh Indonesia hingga tingkat desa/kelurahan. Platform ini diinspirasi dari sistem regional DIY yang telah terbukti mampu memetakan ribuan titik secara akurat, dan kini diperluas ke skala nasional dengan tambahan lapisan kecerdasan buatan (AI Business Intelligence).

**Visi:** Menjadi sistem referensi tunggal (*single source of truth*) pemetaan aset kultural umat di Indonesia, yang dapat diakses, diperbarui, dan dianalisis oleh seluruh pemangku kepentingan dari tingkat pusat hingga desa.

**Misi:**
- Menyediakan data spasial masjid, sekolah, dan pesantren yang akurat dan terkini
- Memungkinkan kontributor daerah untuk melakukan *marking* dan verifikasi data mandiri
- Menghadirkan AI BI yang bisa menjawab pertanyaan analitik berbasis data real-time

---

## 2. Tujuan Produk

| # | Tujuan | Indikator Keberhasilan |
|---|--------|----------------------|
| 1 | Peta nasional masjid, sekolah, pesantren | ≥ 80% desa terpetakan |
| 2 | Sistem kontribusi data terdistribusi | Kontributor aktif di ≥ 34 provinsi |
| 3 | Dashboard agregat real-time per wilayah | Latensi query < 3 detik |
| 4 | AI BI: tanya-jawab data natural language | Pertanyaan terjawab dengan akurasi ≥ 85% |
| 5 | Manajemen pengguna berbasis peran (RBAC) | Zero akses tidak sah ke data sensitif |

---

## 3. Cakupan Data

### 3.1 Entitas Utama

| Entitas | Estimasi Nasional | Sumber Data Primer |
|---------|------------------|--------------------|
| Masjid | ~800.000 | OSM + kontributor lokal |
| Sekolah (semua jenis) | ~400.000 | OSM + data Kemendikbud/Kemenag |
| Pesantren | ~40.000 | OSM + data Kemenag |

### 3.2 Hierarki Wilayah

```
Provinsi (34)
  └── Kabupaten/Kota (~514)
        └── Kecamatan (~7.277)
              └── Desa/Kelurahan (~83.762)
```

---

## 4. Cara Mendapatkan Data Awal

### 4.1 Master Kode Wilayah (Wajib Pertama)

**Sumber:** Repositori GitHub komunitas open-source
- `cahyadsn/wilayah` — format SQL, diperbarui berkala
- `adiwismatama/wilayah-indonesia` — format JSON

**Langkah unduh & import:**
```bash
# Unduh dari GitHub
git clone https://github.com/cahyadsn/wilayah.git

# Import ke Neon Postgres
psql $DATABASE_URL -f wilayah/db/wilayah.sql

# Atau jika JSON, konversi dengan script Node.js seed
node scripts/seed-wilayah.js
```

Tabel `regions` harus terisi penuh sebelum data POI diimport—ini adalah **fondasi semua relasi FK**.

### 4.2 Data Geospasial Mentah (OSM)

**Sumber:** [Geofabrik Indonesia](https://download.geofabrik.de/asia/indonesia.html)
- File: `indonesia-latest.osm.pbf` (~1,6 GB terkompresi, ~15–20 GB penuh)

**Langkah ekstraksi lokal (Mac/Linux):**

```bash
# 1. Install Osmium Tool
brew install osmium-tool   # macOS
# atau: sudo apt install osmium-tool  # Ubuntu

# 2. Filter objek relevan saja (~2–3 menit)
osmium tags-filter indonesia-latest.osm.pbf \
  nwr/amenity=school \
  nwr/amenity=place_of_worship \
  nwr/amenity=college \
  nwr/building=mosque \
  -o filtered_poi.osm.pbf

# 3. Export ke GeoJSON
osmium export filtered_poi.osm.pbf \
  -o master_poi_indonesia.json \
  --geometry-types=point

# Hasil: file JSON ~200–500 MB berisi jutaan titik koordinat
```

### 4.3 Data Kemenag (Pesantren)

- **EMIS Kemenag:** https://emis.kemenag.go.id — data pesantren resmi, diakses via API atau ekspor manual per provinsi
- Format: Excel/CSV, perlu normalisasi sebelum seed

### 4.4 Pipeline Penyelarasan Wilayah (Spatial Join)

Setiap POI dari OSM harus dipasangkan dengan `region_code` desa yang sah:

```javascript
// scripts/match-poi-to-region.js
// Pendekatan 1: Point-in-Polygon (paling akurat)
// Gunakan pustaka @turf/boolean-point-in-polygon dengan GeoJSON batas desa

// Pendekatan 2: String Matching alamat (fallback)
// Cocokkan field addr:city / addr:subdistrict dengan nama di tabel regions

// Batch insert ke Neon Postgres, 5.000 baris per transaksi
const CHUNK_SIZE = 5000;
for (let i = 0; i < pois.length; i += CHUNK_SIZE) {
  await db.insert(locations).values(pois.slice(i, i + CHUNK_SIZE));
}
```

---

## 5. Stack Teknologi

| Layer | Teknologi |
|-------|-----------|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Peta | React Leaflet + react-leaflet-markercluster |
| Backend API | Next.js Route Handlers (API Routes) |
| Database | Neon Postgres (serverless) |
| ORM | Drizzle ORM |
| Auth | NextAuth.js / Clerk |
| AI BI | Anthropic Claude API (claude-sonnet-4-6) |
| Hosting | Vercel (frontend + API) |
| Storage | Vercel Blob / Cloudflare R2 (foto) |
| Geocoding | Nominatim (OSM) / optional Google Maps |

---

## 6. Peran Pengguna (RBAC)

### 6.1 Daftar Role

| Kode Role | Nama | Cakupan Akses Data |
|-----------|------|-------------------|
| `superadmin` | Super Administrator | Seluruh Indonesia |
| `admin_nasional` | Admin Nasional | Seluruh Indonesia (tanpa hapus permanen) |
| `admin_provinsi` | Admin Provinsi | 1 provinsi yang ditugaskan |
| `admin_kabkota` | Admin Kabupaten/Kota | 1 kabupaten/kota yang ditugaskan |
| `kontributor` | Kontributor Lapangan | Hanya add & edit, tidak delete |
| `viewer` | Penonton / Tamu | Read-only, tanpa data sensitif |

### 6.2 Matriks Akses

| Aksi | superadmin | admin_nasional | admin_provinsi | admin_kabkota | kontributor | viewer |
|------|:---------:|:--------------:|:--------------:|:-------------:|:-----------:|:------:|
| Lihat peta semua wilayah | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Tambah lokasi baru | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Edit lokasi | ✅ | ✅ | ✅ (provinsi) | ✅ (kab) | ✅ (lokasi sendiri) | ❌ |
| Verifikasi lokasi | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Hapus lokasi | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Kelola pengguna | ✅ | ✅ | ✅ (bawahnya) | ✅ (bawahnya) | ❌ | ❌ |
| Akses AI BI | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Export data | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Import bulk data | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |

---

## 7. Struktur Menu & Navigasi

### 7.1 Sidebar Navigasi Utama

```
🗺️  PETA NASIONAL
    ├── Peta Masjid
    ├── Peta Sekolah
    └── Peta Pesantren

📊  DEEP-DIVE
    ├── Ringkasan Nasional
    ├── Bedah Provinsi
    ├── Bedah Kabupaten/Kota
    ├── Bedah Kecamatan
    └── Bedah Desa/Kelurahan

📍  DATA MASTER
    ├── Direktori Masjid
    ├── Direktori Sekolah
    └── Direktori Pesantren

➕  KONTRIBUSI
    ├── Tambah Lokasi Baru
    ├── Edit Lokasi
    └── Antrian Verifikasi

🤖  AI BUSINESS INTELLIGENCE
    └── Tanya AI (Natural Language Query)

📈  ANALITIK & LAPORAN
    ├── Dashboard Agregat
    ├── Statistik Per Wilayah
    ├── Trend & Perbandingan
    └── Export Laporan

👥  KELOLA PENGGUNA (Admin)
    ├── Daftar Pengguna
    ├── Undang Kontributor
    └── Log Aktivitas

⚙️  PENGATURAN
    ├── Profil Saya
    ├── Notifikasi
    └── Konfigurasi Sistem (Superadmin)
```

### 7.2 Sub-menu Per Halaman Entitas

Setiap halaman direktori (Masjid / Sekolah / Pesantren) memiliki tab:

```
[Peta & Direktori] [Afiliasi] [Kapanewon/Kecamatan] [Korelasi] [Statistik]
```

---

## 8. Fitur Utama — Siapa Melakukan Apa & Output-nya

### 8.1 Modul Peta Interaktif

**Siapa:** Semua role (beda level akses)
**Apa yang dilakukan:**
- Melihat peta nasional dengan ribuan titik lokasi
- Zoom in/out untuk melihat clustering marker
- Filter berdasarkan: tipe entitas, afiliasi ormas, status verifikasi, provinsi/kabupaten
- Klik marker untuk melihat detail lokasi

**Output:**
- Peta interaktif real-time dengan bounding-box query
- Panel detail samping (nama, alamat, foto, afiliasi, koordinat)
- Tooltip cluster jumlah per area

**Strategi performa:**
```
1. Server-Side Bounding Box: hanya data dalam viewport yang di-query
2. Marker Clustering: titik berdekatan digabung menjadi angka kluster
3. Lazy load foto: foto dimuat hanya saat marker diklik
```

### 8.2 Modul Kontribusi & Marking Data

**Siapa:** Kontributor, Admin Kabupaten/Kota, Admin Provinsi
**Apa yang dilakukan:**
- Tambah lokasi baru via form (nama, koordinat/pin peta, alamat, tipe, afiliasi, foto)
- Edit data lokasi yang sudah ada
- Upload foto dokumentasi
- Mengisi field tambahan: kapasitas jemaah, nama pengurus, nomor kontak

**Output:**
- Record baru masuk ke tabel `locations` dengan `status = 'pending'`
- Notifikasi dikirim ke Admin verifikator wilayah terkait
- Log aktivitas dicatat di `activity_logs`

**Form tambah lokasi:**
```
Tipe Lokasi*: [Masjid / Sekolah / Pesantren]
Nama*: _______________
Provinsi*: [dropdown]
Kabupaten/Kota*: [dropdown dinamis]
Kecamatan*: [dropdown dinamis]
Desa/Kelurahan*: [dropdown dinamis]
Koordinat*: [pin di peta ATAU input lat/lng manual]
Alamat Lengkap: _______________
Afiliasi Ormas: [NU / Muhammadiyah / Salafi / Persis / dll / Tidak Diketahui]
Sub-afiliasi: _______________
Foto: [upload maks 5 foto]
Catatan Tambahan: _______________
```

### 8.3 Modul Verifikasi

**Siapa:** Admin Kabupaten/Kota ke atas
**Apa yang dilakukan:**
- Melihat antrian lokasi berstatus `pending` di wilayahnya
- Meninjau data & foto yang dikirim kontributor
- Memutuskan: Setujui (→ `verified`) / Tolak dengan catatan (→ `rejected`) / Minta perbaikan (→ `needs_revision`)

**Output:**
- Status lokasi berubah di database
- Notifikasi hasil verifikasi dikirim ke kontributor
- Lokasi terverifikasi muncul di peta publik dengan badge berbeda
- Log verifikasi tercatat dengan nama verifikator & timestamp

### 8.4 Modul Dashboard Agregat

**Siapa:** Admin Provinsi ke atas
**Apa yang dilakukan:**
- Melihat ringkasan angka nasional/provinsi/kabupaten
- Melihat breakdown per afiliasi ormas
- Membandingkan kepadatan antar wilayah

**Output:**

```
KARTU RINGKASAN NASIONAL
┌──────────────┬──────────────┬──────────────┐
│ Total Masjid │ Total Sekolah│ Total Pesant.│
│   847.231    │   412.889    │   38.540     │
├──────────────┴──────────────┴──────────────┤
│ Terverifikasi: 612.440 (72,3%)             │
│ Pending: 234.791 (27,7%)                   │
└────────────────────────────────────────────┘

BREAKDOWN AFILIASI ORMAS
NU: 234.112 | Muhammadiyah: 189.443 | Salafi: 23.119 | Lainnya: 400.557
```

### 8.5 Modul AI Business Intelligence

**Siapa:** Admin Kabupaten/Kota ke atas
**Apa yang dilakukan:**
- Mengetik pertanyaan bebas dalam Bahasa Indonesia
- AI memproses konteks data terkini dari database
- Mendapat jawaban analitik beserta visualisasi pendukung

**Contoh pertanyaan yang bisa dijawab AI:**

```
"Berapa total masjid di Jawa Barat yang belum terverifikasi?"
→ "Terdapat 12.341 masjid di Jawa Barat dengan status pending, tersebar di 27 kabupaten/kota."

"Provinsi mana yang memiliki rasio pesantren per desa tertinggi?"
→ "Jawa Timur memimpin dengan rasio 0,47 pesantren per desa, diikuti Jawa Barat (0,31)."

"Tampilkan 10 kecamatan di Sulawesi Selatan dengan jumlah sekolah Islam terbanyak."
→ [Tabel + grafik batang 10 kecamatan teratas]

"Bagaimana tren penambahan data masjid dalam 6 bulan terakhir?"
→ [Grafik garis tren per bulan]
```

**Arsitektur AI BI:**
```
User Input (Natural Language)
    ↓
Context Builder: ambil metadata tabel + statistik agregat terkini
    ↓
Claude API (claude-sonnet-4-6) — generate SQL query
    ↓
Query Executor — jalankan query ke Neon Postgres (read-only role)
    ↓
Result Formatter — format angka + buat chart jika perlu
    ↓
Claude API — buat narasi penjelasan dari hasil query
    ↓
Response ke User (teks + tabel + chart)
```

**Keamanan AI BI:**
- AI hanya punya akses `READ ONLY` ke database (role postgres terpisah)
- Query yang dihasilkan AI divalidasi dengan allowlist sebelum dieksekusi
- Tidak ada akses ke tabel `users`, `sessions`, atau `activity_logs`

### 8.6 Modul Kelola Pengguna

**Siapa:** Admin (sesuai cakupan wilayah)
**Apa yang dilakukan:**
- Mengundang kontributor baru via email
- Menetapkan role dan wilayah kerja
- Menonaktifkan akun yang tidak aktif
- Melihat log aktivitas kontributor

**Output:**
- Akun pengguna baru dengan role & wilayah terkait
- Email undangan dengan link aktivasi
- Laporan aktivitas: berapa lokasi ditambah per kontributor

### 8.7 Modul Export & Laporan

**Siapa:** Admin Kabupaten/Kota ke atas
**Apa yang dilakukan:**
- Export data wilayahnya ke format CSV / Excel / GeoJSON
- Generate laporan PDF ringkasan wilayah
- Unduh foto dokumentasi (ZIP per kecamatan)

**Output:**
- File CSV/Excel berisi semua kolom lokasi di wilayah yang dipilih
- File GeoJSON siap digunakan di QGIS atau tools GIS lain
- Laporan PDF berisi peta + tabel statistik

---

## 9. Alur Kerja Utama (User Journey)

### 9.1 Alur Kontributor Lapangan

```
[Login] → [Pilih menu "Tambah Lokasi Baru"]
    → [Isi form: nama, tipe, koordinat via pin peta, afiliasi, foto]
    → [Submit] → [Status: PENDING]
    → [Notifikasi ke Admin Kab/Kota]
    → [Admin verifikasi] → [Status: VERIFIED / REJECTED]
    → [Kontributor dapat notifikasi hasil]
    → [Jika VERIFIED: muncul di peta publik]
```

### 9.2 Alur Admin Provinsi (Monitoring)

```
[Login] → [Dashboard Provinsi]
    → [Lihat statistik: total lokasi, pending, verified, per kabupaten]
    → [Deep-dive ke kabupaten dengan data terendah]
    → [Undang kontributor baru di kecamatan kosong]
    → [Export laporan provinsi ke Excel]
    → [Konsultasi AI BI: "Daerah mana di Jabar yang paling minim data pesantren?"]
```

### 9.3 Alur Super Admin (Seeding Awal)

```
[Setup DB: jalankan migrasi schema]
    → [Seed master wilayah dari file SQL GitHub]
    → [Proses OSM PBF: filter → export GeoJSON]
    → [Jalankan script spatial join (koordinat → kode desa)]
    → [Bulk insert ke tabel locations (5.000/transaksi)]
    → [Validasi: cek distribusi per provinsi]
    → [Aktifkan platform, undang admin provinsi]
```

---

## 10. Strategi Performa Peta

### 10.1 Bounding Box Query (Server-Side)

```typescript
// app/api/locations/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const north = parseFloat(searchParams.get('north') ?? '6');
  const south = parseFloat(searchParams.get('south') ?? '-11');
  const east = parseFloat(searchParams.get('east') ?? '141');
  const west = parseFloat(searchParams.get('west') ?? '95');
  const type = searchParams.get('type'); // 'mosque' | 'school' | 'pesantren'

  const locations = await db
    .select({ id: locations.id, name: locations.name, lat: locations.lat, lng: locations.lng, type: locations.type })
    .from(locationsTable)
    .where(
      and(
        between(locationsTable.lat, south, north),
        between(locationsTable.lng, west, east),
        type ? eq(locationsTable.type, type) : undefined,
        eq(locationsTable.status, 'verified')
      )
    )
    .limit(5000); // hard cap per request

  return Response.json(locations);
}
```

### 10.2 Marker Clustering (Frontend)

```tsx
// components/MapView.tsx
import { MarkerClusterGroup } from 'react-leaflet-markercluster';

<MarkerClusterGroup
  chunkedLoading
  maxClusterRadius={60}
  spiderfyOnMaxZoom={true}
>
  {locations.map(loc => (
    <Marker
      key={loc.id}
      position={[loc.lat, loc.lng]}
      icon={getIconByType(loc.type, loc.status)}
      eventHandlers={{ click: () => setSelected(loc) }}
    />
  ))}
</MarkerClusterGroup>
```

### 10.3 Warna Marker Dinamis

| Status | Warna | Keterangan |
|--------|-------|------------|
| `verified` | 🟢 Hijau | Data terverifikasi |
| `pending` | 🟡 Kuning | Menunggu verifikasi |
| `needs_revision` | 🟠 Oranye | Perlu perbaikan |
| `rejected` | 🔴 Merah | Ditolak |
| Tidak ada foto | ⚪ Abu-abu (outline) | Data dasar saja |

---

## 11. Notifikasi & Komunikasi

| Event | Notifikasi ke | Channel |
|-------|--------------|---------|
| Lokasi baru ditambah | Admin Kab/Kota wilayahnya | In-app + Email |
| Lokasi diverifikasi | Kontributor pengirim | In-app + Email |
| Lokasi ditolak | Kontributor pengirim | In-app + Email (+ alasan) |
| Kontributor baru daftar | Admin Kab/Kota wilayahnya | In-app |
| Data wilayah belum diupdate > 30 hari | Admin Provinsi | Email digest |

---

## 12. Keamanan

- **Autentikasi:** JWT + refresh token; session expire 8 jam
- **RBAC:** Middleware Next.js cek role sebelum setiap API call
- **Validasi wilayah:** Setiap write request diverifikasi: apakah user memiliki akses ke `region_code` yang dimaksud
- **Rate limiting:** Max 100 request/menit per user, 10 request/menit untuk AI BI
- **AI BI isolation:** Database user `ai_readonly` hanya punya `SELECT` permission pada tabel non-sensitif
- **Upload foto:** Validasi tipe file (JPEG/PNG/WEBP only), maks 5MB per foto, virus scan via Cloudflare
- **SQL Injection:** Semua query via Drizzle ORM parameterized; query AI BI melalui validator allowlist

---

## 13. Skalabilitas

| Concern | Solusi |
|---------|--------|
| Jutaan baris lokasi | Index spasial (`lat + lng`), partisi per provinsi |
| Ribuan pengguna concurrent | Neon Postgres connection pooling via PgBouncer |
| File foto ratusan GB | Cloudflare R2 (S3-compatible, murah) |
| AI BI response lambat | Cache hasil query populer (Redis/Upstash) selama 5 menit |
| Bounding box query lambat | Composite index `(lat, lng, type, status)` |

---

## 14. Fase Pengembangan (Ringkasan Teknis)

### Fase 1 — Fondasi Data
- Setup Neon Postgres, jalankan migrasi schema ERD
- Seed master wilayah 83.762 desa dari GitHub
- Validasi integritas relasi FK

### Fase 2 — Ekstraksi Data Spasial
- Download & filter `indonesia-latest.osm.pbf` dengan Osmium
- Spatial join: pasangkan setiap koordinat ke kode desa
- Bulk insert 1M+ baris ke tabel `locations`

### Fase 3 — Backend & API
- Next.js Route Handlers: bounding box, CRUD lokasi, auth, RBAC
- Upload foto ke R2, resize thumbnail otomatis
- Sistem notifikasi & log aktivitas

### Fase 4 — Frontend & Peta
- Peta React Leaflet dengan clustering & bounding box
- Dashboard agregat per level wilayah
- Form kontribusi & panel verifikasi

### Fase 5 — AI BI
- Integrasi Claude API untuk natural language → SQL
- Result formatter (teks + chart recharts)
- Cache & rate limiting

### Fase 6 — Peluncuran Bertahap
- Onboard admin provinsi Jawa & Sumatera (pilot)
- Training kontributor
- Ekspansi bertahap ke luar Jawa
