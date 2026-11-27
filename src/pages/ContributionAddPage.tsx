import React, { useState } from 'react';
import { LocationItem, Region, POIType, OrmasAffiliation, User, SchoolSector, EducationLevel } from '../types';
import { RealMapView } from '../components/RealMapView';
import { MapPin, Save, Upload, Info, AlertCircle, Building, GraduationCap, BookOpen, Layers, Landmark } from 'lucide-react';

interface ContributionAddPageProps {
  currentUser: User;
  regions: Region[];
  existingLocations: LocationItem[];
  onAddLocation: (item: LocationItem) => void;
  onNavigateToQueue: () => void;
}

export const ContributionAddPage: React.FC<ContributionAddPageProps> = ({
  currentUser,
  regions,
  existingLocations,
  onAddLocation,
  onNavigateToQueue
}) => {
  const [poiType, setPoiType] = useState<POIType>('mosque');
  const [sector, setSector] = useState<SchoolSector>('swasta');
  const [level, setLevel] = useState<EducationLevel>('sma');
  const [name, setName] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('34'); // DIY
  const [selectedKabKota, setSelectedKabKota] = useState('34.04'); // Sleman
  const [selectedKecamatan, setSelectedKecamatan] = useState('34.04.15'); // Depok
  const [selectedDesa, setSelectedDesa] = useState('34.04.15.2001'); // Caturtunggal
  const [lat, setLat] = useState<number>(-7.7712);
  const [lng, setLng] = useState<number>(110.3950);
  const [address, setAddress] = useState('');
  const [ormas, setOrmas] = useState<OrmasAffiliation>('NU');
  const [subOrmas, setSubOrmas] = useState('');
  const [capacity, setCapacity] = useState<string>('300');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState('https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80');
  const [isSuccess, setIsSuccess] = useState(false);

  // Dynamic regions filter
  const provinces = regions.filter(r => r.level === 1);
  const kabKotas = regions.filter(r => r.level === 2 && r.parentCode === selectedProvince);
  const kecamatans = regions.filter(r => r.level === 3 && (r.parentCode === selectedKabKota || r.parentCode?.startsWith(selectedProvince)));
  const desas = regions.filter(r => r.level === 4 && (r.parentCode === selectedKecamatan || r.parentCode?.startsWith(selectedKabKota)));

  const handleMapPin = (coords: { lat: number; lng: number }) => {
    setLat(coords.lat);
    setLng(coords.lng);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Mohon masukkan nama lokasi');
      return;
    }

    const newLoc: LocationItem = {
      id: Date.now(),
      regionCode: selectedDesa || selectedKecamatan || '34.04.15.2001',
      type: poiType,
      name,
      address: address || 'Alamat belum diisi lengkap',
      lat,
      lng,
      status: 'pending',
      source: 'contributor',
      capacity: capacity ? parseInt(capacity) : undefined,
      description,
      hasPhoto: Boolean(photoUrl),
      photoUrl,
      sector: (poiType === 'school' || poiType === 'university') ? sector : undefined,
      level: poiType === 'school' ? level : poiType === 'university' ? 'kampus' : undefined,
      createdBy: currentUser.id,
      creatorName: currentUser.name,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      affiliations: [
        {
          ormas,
          subOrmas: subOrmas || undefined,
          confidence: 'indicative'
        }
      ],
      attributes: [
        { key: 'status_pengelolaan', value: sector === 'negeri' ? 'Negeri (Pemerintah)' : 'Swasta (Yayasan)' },
        { key: 'jenjang_pendidikan', value: poiType === 'university' ? 'Perguruan Tinggi (Kampus)' : level.toUpperCase() },
        { key: 'input_sumber', value: 'Form Kontributor Lapangan' },
        { key: 'tanggal_survei', value: new Date().toLocaleDateString('id-ID') }
      ]
    };

    onAddLocation(newLoc);
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <div className="card" style={{ maxWidth: '600px', margin: '40px auto', textAlign: 'center', padding: '40px' }}>
        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.2)', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '28px' }}>
          ✓
        </div>
        <h2 style={{ fontSize: '1.4rem', color: '#fff', marginBottom: '8px' }}>Lokasi Berhasil Diajukan!</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '24px', lineHeight: '1.5' }}>
          Data telah tercatat dengan status <strong>PENDING</strong>. Sesuai alur PRD, notifikasi telah dikirim ke Admin Verifikator wilayah terkait untuk divalidasi sebelum tayang publik.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
          <button onClick={() => { setIsSuccess(false); setName(''); }} className="btn btn-secondary">
            Tambah Lokasi Lain
          </button>
          <button onClick={onNavigateToQueue} className="btn btn-primary">
            Lihat Antrian Verifikasi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="responsive-split-grid">
      {/* Form Left Side */}
      <form onSubmit={handleSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.1rem', color: '#fff' }}>Form Input Marking Lokasi</h2>
          <span className="badge badge-pending">Status: PENDING</span>
        </div>

        {/* Tipe Lokasi */}
        <div className="input-group">
          <label className="input-label">Tipe Entitas Kultural & Pendidikan *</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setPoiType('mosque')}
              className={`btn ${poiType === 'mosque' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 2px', fontSize: '0.75rem' }}
            >
              <Building size={13} /> Masjid
            </button>
            <button
              type="button"
              onClick={() => setPoiType('school')}
              className={`btn ${poiType === 'school' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 2px', fontSize: '0.75rem' }}
            >
              <GraduationCap size={13} /> Sekolah
            </button>
            <button
              type="button"
              onClick={() => setPoiType('university')}
              className={`btn ${poiType === 'university' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 2px', fontSize: '0.75rem' }}
            >
              <Landmark size={13} /> Kampus/PT
            </button>
            <button
              type="button"
              onClick={() => setPoiType('pesantren')}
              className={`btn ${poiType === 'pesantren' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 2px', fontSize: '0.75rem' }}
            >
              <BookOpen size={13} /> Pesantren
            </button>
          </div>
        </div>

        {/* Khusus Sekolah & Kampus: Status Negeri/Swasta & Jenjang */}
        {(poiType === 'school' || poiType === 'university') && (
          <div style={{ display: 'grid', gridTemplateColumns: poiType === 'school' ? '1fr 1fr' : '1fr', gap: '10px', background: 'rgba(56, 189, 248, 0.05)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
            <div className="input-group" style={{ margin: 0 }}>
              <label className="input-label">Status Kepemilikan *</label>
              <select value={sector} onChange={(e) => setSector(e.target.value as SchoolSector)} className="input-control">
                <option value="negeri">Negeri (Pemerintah)</option>
                <option value="swasta">Swasta (Yayasan / Ormas)</option>
              </select>
            </div>

            {poiType === 'school' && (
              <div className="input-group" style={{ margin: 0 }}>
                <label className="input-label">Jenjang Sekolah *</label>
                <select value={level} onChange={(e) => setLevel(e.target.value as EducationLevel)} className="input-control">
                  <option value="sd">SD (Sekolah Dasar)</option>
                  <option value="smp">SMP (Menengah Pertama)</option>
                  <option value="sma">SMA (Menengah Atas)</option>
                  <option value="smk">SMK (Kejuruan)</option>
                  <option value="mi">MI (Madrasah Ibtidaiyah)</option>
                  <option value="mts">MTs (Madrasah Tsanawiyah)</option>
                  <option value="ma">MA (Madrasah Aliyah)</option>
                </select>
              </div>
            )}
          </div>
        )}

        {/* Nama Fasilitas */}
        <div className="input-group">
          <label className="input-label">Nama Fasilitas *</label>
          <input
            type="text"
            required
            placeholder="Contoh: Masjid Nurul Iman / SD Muhammadiyah / PP Al-Falah"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-control"
          />
        </div>

        {/* Hierarki Wilayah Kemendagri */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
          <div className="input-group">
            <label className="input-label">Provinsi *</label>
            <select value={selectedProvince} onChange={(e) => setSelectedProvince(e.target.value)} className="input-control">
              {provinces.map(p => <option key={p.code} value={p.code}>{p.name}</option>)}
            </select>
          </div>
          <div className="input-group">
            <label className="input-label">Kabupaten / Kota *</label>
            <select value={selectedKabKota} onChange={(e) => setSelectedKabKota(e.target.value)} className="input-control">
              {kabKotas.map(k => <option key={k.code} value={k.code}>{k.name}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
          <div className="input-group">
            <label className="input-label">Kecamatan *</label>
            <select value={selectedKecamatan} onChange={(e) => setSelectedKecamatan(e.target.value)} className="input-control">
              {kecamatans.map(kc => <option key={kc.code} value={kc.code}>{kc.name}</option>)}
            </select>
          </div>
          <div className="input-group">
            <label className="input-label">Desa / Kelurahan *</label>
            <select value={selectedDesa} onChange={(e) => setSelectedDesa(e.target.value)} className="input-control">
              {desas.map(d => <option key={d.code} value={d.code}>{d.name}</option>)}
            </select>
          </div>
        </div>

        {/* Koordinat Lat / Lng */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
          <div className="input-group">
            <label className="input-label">Latitude (Lintang) *</label>
            <input type="number" step="any" value={lat} onChange={(e) => setLat(parseFloat(e.target.value))} className="input-control" />
          </div>
          <div className="input-group">
            <label className="input-label">Longitude (Bujur) *</label>
            <input type="number" step="any" value={lng} onChange={(e) => setLng(parseFloat(e.target.value))} className="input-control" />
          </div>
        </div>

        {/* Alamat */}
        <div className="input-group">
          <label className="input-label">Alamat Lengkap</label>
          <textarea
            rows={2}
            placeholder="Nama jalan, RT/RW, Dusun / Lingkungan..."
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="input-control"
          />
        </div>

        {/* Afiliasi Ormas & Kapasitas */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
          <div className="input-group">
            <label className="input-label">Afiliasi Ormas</label>
            <select value={ormas} onChange={(e) => setOrmas(e.target.value as OrmasAffiliation)} className="input-control">
              <option value="NU">Nahdlatul Ulama (NU)</option>
              <option value="Muhammadiyah">Muhammadiyah</option>
              <option value="Persis">Persis</option>
              <option value="Tarbiyah">Tarbiyah (JSIT)</option>
              <option value="Salafi">Salafi</option>
              <option value="Hidayatullah">Hidayatullah</option>
              <option value="LDII">LDII</option>
              <option value="Lainnya">Lainnya / Tidak Diketahui</option>
            </select>
          </div>
          <div className="input-group">
            <label className="input-label">Kapasitas (Jemaah/Siswa)</label>
            <input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} className="input-control" />
          </div>
        </div>

        {/* Foto URL Sample */}
        <div className="input-group">
          <label className="input-label">URL Dokumentasi Foto Lapangan</label>
          <input
            type="url"
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
            placeholder="https://..."
            className="input-control"
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ marginTop: '8px', padding: '12px' }}>
          <Save size={16} />
          <span>Kirim Data ke Antrian Verifikasi</span>
        </button>
      </form>

      {/* Map Right Side (Interactive Pin Dropper) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>Geocoding Peta Nyata OSM</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Klik langsung pada peta untuk memindahkan pin lokasi secara presisi
            </div>
          </div>
          <div style={{ fontSize: '0.8rem', color: '#10B981', fontWeight: 600 }}>
            {lat.toFixed(5)}, {lng.toFixed(5)}
          </div>
        </div>

        <div style={{ flex: 1, minHeight: '520px' }}>
          <RealMapView
            locations={existingLocations}
            center={[lat, lng]}
            zoom={13}
            height="540px"
            allowAddPin={true}
            onPinPlaced={handleMapPin}
          />
        </div>
      </div>
    </div>
  );
};
