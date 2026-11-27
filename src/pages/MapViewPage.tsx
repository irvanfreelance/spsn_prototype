import React, { useState, useEffect } from 'react';
import { RealMapView } from '../components/RealMapView';
import { LocationItem, POIType, UserRole, User, Region } from '../types';
import { CascadingRegionFilter, CascadingFilterState } from '../components/CascadingRegionFilter';
import { REGIONS_DATA } from '../data/mockData';
import { Building, GraduationCap, BookOpen, Landmark, Briefcase, Filter, Search, Eye, MapPin, CheckCircle2, AlertTriangle, Clock, Globe, Compass, HeartHandshake, ShieldCheck } from 'lucide-react';

interface MapViewPageProps {
  type: POIType;
  locations: LocationItem[];
  currentUser?: User;
  regions?: Region[];
  onOpenDetail?: (item: LocationItem) => void;
}

export const MapViewPage: React.FC<MapViewPageProps> = ({ type, locations, currentUser, regions = REGIONS_DATA, onOpenDetail }) => {
  const [selectedOrmas, setSelectedOrmas] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedSector, setSelectedSector] = useState<string>('all'); // negeri / swasta
  const [selectedLevel, setSelectedLevel] = useState<string>('all');   // sd / smp / sma / smk / mi / mts / ma / kampus
  const [selectedScale, setSelectedScale] = useState<string>('all');   // mikro / kecil / menengah / besar
  const [selectedRevenue, setSelectedRevenue] = useState<string>('all'); // lt_300m / 300m_2_5b / 2_5b_50b / gt_50b
  const [selectedNgoCat, setSelectedNgoCat] = useState<string>('all'); // laz / bmt / kemanusiaan / tanggap_bencana
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeItem, setActiveItem] = useState<LocationItem | null>(null);

  const userRole = currentUser?.role || 'superadmin';

  // Cascading Region Filter State based on Role
  const initialCascadingState: CascadingFilterState = {
    provinceCode: (userRole === 'admin_provinsi' || userRole === 'admin_kabkota') ? '34' : '',
    kabKotaCode: userRole === 'admin_kabkota' ? '34.04' : '',
    kecamatanCode: '',
    desaCode: ''
  };

  const [regionFilter, setRegionFilter] = useState<CascadingFilterState>(initialCascadingState);

  // Auto reset cascading filter when switching roles
  useEffect(() => {
    setRegionFilter({
      provinceCode: (userRole === 'admin_provinsi' || userRole === 'admin_kabkota') ? '34' : '',
      kabKotaCode: userRole === 'admin_kabkota' ? '34.04' : '',
      kecamatanCode: '',
      desaCode: ''
    });
  }, [userRole]);

  // Dynamically determine center & zoom based on deepest selected cascading filter
  const getMapCoordinates = (): { center: [number, number]; zoom: number; label: string } => {
    if (regionFilter.desaCode) {
      const matchDesa = regions.find(r => r.code === regionFilter.desaCode);
      if (matchDesa) return { center: [matchDesa.lat, matchDesa.lng], zoom: 15, label: `Desa ${matchDesa.name}` };
    }
    if (regionFilter.kecamatanCode) {
      const matchKec = regions.find(r => r.code === regionFilter.kecamatanCode);
      if (matchKec) return { center: [matchKec.lat, matchKec.lng], zoom: 13, label: `Kecamatan ${matchKec.name}` };
    }
    if (regionFilter.kabKotaCode) {
      const matchKab = regions.find(r => r.code === regionFilter.kabKotaCode);
      if (matchKab) return { center: [matchKab.lat, matchKab.lng], zoom: 11, label: matchKab.name };
    }
    if (regionFilter.provinceCode) {
      const matchProv = regions.find(r => r.code === regionFilter.provinceCode);
      if (matchProv) return { center: [matchProv.lat, matchProv.lng], zoom: 9, label: `Provinsi ${matchProv.name}` };
    }
    // Default national
    return { center: [-2.5489, 118.0149], zoom: 5, label: 'Seluruh Indonesia' };
  };

  const currentCoords = getMapCoordinates();

  const typeLocations = locations.filter(l => l.type === type);

  const filteredLocations = typeLocations.filter(loc => {
    const matchSearch = loc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        loc.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = selectedStatus === 'all' || loc.status === selectedStatus;
    const matchOrmas = selectedOrmas === 'all' || loc.affiliations.some(a => a.ormas === selectedOrmas);
    const matchSector = selectedSector === 'all' || loc.sector === selectedSector;
    const matchLevel = selectedLevel === 'all' || loc.level === selectedLevel;
    const matchScale = selectedScale === 'all' || loc.businessScale === selectedScale;
    const matchRevenue = selectedRevenue === 'all' || loc.businessRevenue === selectedRevenue;
    const matchNgoCat = selectedNgoCat === 'all' || loc.ngoCategory === selectedNgoCat;

    // Strict Cascading Region Matcher
    let matchRegion = true;
    if (regionFilter.desaCode) {
      matchRegion = loc.regionCode === regionFilter.desaCode;
    } else if (regionFilter.kecamatanCode) {
      matchRegion = loc.regionCode.startsWith(regionFilter.kecamatanCode);
    } else if (regionFilter.kabKotaCode) {
      matchRegion = loc.regionCode.startsWith(regionFilter.kabKotaCode);
    } else if (regionFilter.provinceCode) {
      matchRegion = loc.regionCode.startsWith(regionFilter.provinceCode);
    }

    return matchSearch && matchStatus && matchOrmas && matchSector && matchLevel && matchScale && matchRevenue && matchNgoCat && matchRegion;
  });

  const titleByType: Record<POIType, string> = {
    mosque: 'Peta Spasial Masjid',
    school: 'Peta Spasial Sekolah & Madrasah',
    pesantren: 'Peta Spasial Pondok Pesantren',
    university: 'Peta Spasial Kampus & Perguruan Tinggi',
    business: 'Peta Spasial Lembaga Bisnis & Usaha Jamaah',
    ngo: 'Peta Lembaga NGO / LAZ / Kemanusiaan'
  };

  const badgeIconByType: Record<POIType, React.ReactNode> = {
    mosque: <Building size={16} color="#10B981" />,
    school: <GraduationCap size={16} color="#38BDF8" />,
    pesantren: <BookOpen size={16} color="#8B5CF6" />,
    university: <Landmark size={16} color="#F59E0B" />,
    business: <Briefcase size={16} color="#06B6D4" />,
    ngo: <HeartHandshake size={16} color="#EC4899" />
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Filter and Stats Bar */}
      <div className="card" style={{ padding: '16px 20px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)' }}>
            {badgeIconByType[type]}
          </div>
          <div>
            <h2 style={{ fontSize: '1.05rem', color: '#fff' }}>{titleByType[type]}</h2>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Menampilkan {filteredLocations.length} dari total {typeLocations.length} titik terpetakan
            </div>
          </div>
        </div>

        {/* Quick Filter Inputs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
          {/* Cascading Region Filter Sesuai Role Hierarchy */}
          <CascadingRegionFilter
            userRole={userRole}
            regions={regions}
            filterState={regionFilter}
            onChange={(nextState) => setRegionFilter(nextState)}
          />

          {/* Search */}
          <div style={{ position: 'relative', minWidth: '180px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--text-dim)' }} />
            <input
              type="text"
              placeholder="Cari nama atau alamat..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-control"
              style={{ paddingLeft: '32px', fontSize: '0.82rem', height: '36px' }}
            />
          </div>

          {/* Filter Skala Bisnis (Khusus Tipe Lembaga Bisnis - Poin 3) */}
          {type === 'business' && (
            <>
              <select
                value={selectedScale}
                onChange={(e) => setSelectedScale(e.target.value)}
                className="input-control"
                style={{ fontSize: '0.82rem', height: '36px', padding: '4px 10px', borderColor: '#06B6D4' }}
              >
                <option value="all">Semua Skala Bisnis</option>
                <option value="mikro">Micro / UMK</option>
                <option value="kecil">Usaha Kecil</option>
                <option value="menengah">Usaha Menengah</option>
                <option value="besar">Korporasi Besar</option>
              </select>

              {/* Filter Range Omset Bisnis - Permintaan Poin 3 */}
              <select
                value={selectedRevenue}
                onChange={(e) => setSelectedRevenue(e.target.value)}
                className="input-control"
                style={{ fontSize: '0.82rem', height: '36px', padding: '4px 10px', borderColor: '#10B981', color: '#10B981', fontWeight: 600 }}
              >
                <option value="all">Semua Kategori Omset</option>
                <option value="lt_300m">💵 Omset &lt; Rp 300 Juta/thn</option>
                <option value="300m_2_5b">💵 Omset Rp 300 Jt - 2.5 M</option>
                <option value="2_5b_50b">💵 Omset Rp 2.5 M - 50 M</option>
                <option value="gt_50b">💵 Omset &gt; Rp 50 Miliar/thn</option>
              </select>
            </>
          )}

          {/* Filter Lembaga NGO / LAZ / Kemanusiaan - Permintaan Poin 2 */}
          {type === 'ngo' && (
            <select
              value={selectedNgoCat}
              onChange={(e) => setSelectedNgoCat(e.target.value)}
              className="input-control"
              style={{ fontSize: '0.82rem', height: '36px', padding: '4px 10px', borderColor: '#EC4899', color: '#EC4899', fontWeight: 600 }}
            >
              <option value="all">Semua Kategori NGO / LAZ</option>
              <option value="laz">🕌 LAZ (Lembaga Amil Zakat & Wakaf)</option>
              <option value="tanggap_bencana">🚨 Tanggap Darurat Bencana & SAR</option>
              <option value="kemanusiaan">🤝 Lembaga Filantropi & Kemanusiaan</option>
              <option value="advokasi">⚖️ Advokasi Umat & Bantuan Hukum</option>
            </select>
          )}

          {/* Filter Status Negeri / Swasta (Khusus Sekolah & Universitas) */}
          {(type === 'school' || type === 'university') && (
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="input-control"
              style={{ fontSize: '0.82rem', height: '36px', padding: '4px 10px', borderColor: '#38BDF8' }}
            >
              <option value="all">Semua Status (Negeri & Swasta)</option>
              <option value="negeri">🏛️ Negeri (Pemerintah)</option>
              <option value="swasta">🏢 Swasta (Yayasan/Ormas)</option>
            </select>
          )}

          {/* Filter Jenjang Pendidikan (SD, SMP, SMA, SMK, MI, MTs, MA, Kampus) */}
          {type === 'school' && (
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="input-control"
              style={{ fontSize: '0.82rem', height: '36px', padding: '4px 10px', borderColor: '#38BDF8' }}
            >
              <option value="all">Semua Jenjang Sekolah</option>
              <option value="sd">SD (Sekolah Dasar)</option>
              <option value="smp">SMP (Menengah Pertama)</option>
              <option value="sma">SMA (Menengah Atas)</option>
              <option value="smk">SMK (Kejuruan)</option>
              <option value="mi">MI (Madrasah Ibtidaiyah)</option>
              <option value="mts">MTs (Madrasah Tsanawiyah)</option>
              <option value="ma">MA (Madrasah Aliyah)</option>
            </select>
          )}

          {/* Ormas Filter */}
          <select 
            value={selectedOrmas} 
            onChange={(e) => setSelectedOrmas(e.target.value)}
            className="input-control"
            style={{ fontSize: '0.82rem', height: '36px', padding: '4px 10px' }}
          >
            <option value="all">Semua Afiliasi Ormas</option>
            <option value="NU">Nahdlatul Ulama (NU / Ma'arif)</option>
            <option value="Muhammadiyah">Muhammadiyah (Dikdasmen/Diktilitbang)</option>
            <option value="Persis">Persis</option>
            <option value="Tarbiyah">Tarbiyah (JSIT)</option>
            <option value="Lainnya">Lainnya / Umum</option>
          </select>

          {/* Status Filter */}
          <select 
            value={selectedStatus} 
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="input-control"
            style={{ fontSize: '0.82rem', height: '36px', padding: '4px 10px' }}
          >
            <option value="all">Semua Status Verifikasi</option>
            <option value="verified">✅ Terverifikasi</option>
            <option value="pending">⏳ Menunggu Verifikasi</option>
            <option value="needs_revision">⚠️ Perlu Revisi</option>
          </select>
        </div>
      </div>

      {/* Dynamic Multi-Filter Scorecards (PRD 8.1 & 8.4) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
        <div className="card" style={{ padding: '14px 18px', borderLeft: '4px solid #10B981' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span>HASIL PENCARIAN</span>
            {badgeIconByType[type]}
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '6px', color: 'var(--heading-text)' }}>
            {filteredLocations.length} <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontWeight: 500 }}>/ {typeLocations.length}</span>
          </div>
          <div style={{ fontSize: '0.72rem', color: '#10B981', marginTop: '4px' }}>
            {((filteredLocations.length / (typeLocations.length || 1)) * 100).toFixed(0)}% dari total tipe ini
          </div>
        </div>

        <div className="card" style={{ padding: '14px 18px', borderLeft: '4px solid #38BDF8' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span>TERVERIFIKASI</span>
            <CheckCircle2 size={15} color="#38BDF8" />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '6px', color: '#38BDF8' }}>
            {filteredLocations.filter(l => l.status === 'verified').length}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Data valid siap publik
          </div>
        </div>

        <div className="card" style={{ padding: '14px 18px', borderLeft: '4px solid #F59E0B' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span>PENDING / REVISI</span>
            <Clock size={15} color="#F59E0B" />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '6px', color: '#F59E0B' }}>
            {filteredLocations.filter(l => l.status !== 'verified').length}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Antrian peninjauan
          </div>
        </div>

        <div className="card" style={{ padding: '14px 18px', borderLeft: '4px solid #8B5CF6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span>TOTAL ESTIMASI DAYA TAMPUNG</span>
            <Building size={15} color="#8B5CF6" />
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '6px', color: 'var(--heading-text)' }}>
            {filteredLocations.reduce((acc, curr) => acc + (curr.capacity || 0), 0).toLocaleString()}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Jamaah / Siswa terdata
          </div>
        </div>
      </div>

      {/* Main Map + Sidebar Detail Section */}
      <div className={activeItem ? 'responsive-map-grid' : ''} style={!activeItem ? { display: 'grid', gridTemplateColumns: '1fr', gap: '20px' } : undefined}>
        <div style={{ minHeight: '560px' }}>
          <RealMapView
            locations={filteredLocations}
            center={currentCoords.center}
            zoom={currentCoords.zoom}
            filterType={type}
            selectedId={activeItem?.id}
            onSelectLocation={(loc) => setActiveItem(loc)}
            height="620px"
          />
        </div>

        {/* Selected POI Detail Flyout */}
        {activeItem && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px', height: '620px', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span className={`badge ${activeItem.status === 'verified' ? 'badge-verified' : activeItem.status === 'pending' ? 'badge-pending' : 'badge-revision'}`}>
                  {activeItem.status}
                </span>
                {activeItem.sector && (
                  <span className="badge" style={{ marginLeft: '6px', background: activeItem.sector === 'negeri' ? 'rgba(56, 189, 248, 0.2)' : 'rgba(16, 185, 129, 0.2)', color: activeItem.sector === 'negeri' ? '#38BDF8' : '#34D399' }}>
                    {activeItem.sector.toUpperCase()}
                  </span>
                )}
                {activeItem.level && (
                  <span className="badge badge-role" style={{ marginLeft: '6px' }}>
                    {activeItem.level.toUpperCase()}
                  </span>
                )}
                {activeItem.businessScale && (
                  <span className="badge" style={{ 
                    marginLeft: '6px',
                    background: activeItem.businessScale === 'besar' ? 'rgba(236, 72, 153, 0.2)' : activeItem.businessScale === 'menengah' ? 'rgba(245, 158, 11, 0.2)' : activeItem.businessScale === 'kecil' ? 'rgba(56, 189, 248, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                    color: activeItem.businessScale === 'besar' ? '#EC4899' : activeItem.businessScale === 'menengah' ? '#F59E0B' : activeItem.businessScale === 'kecil' ? '#38BDF8' : '#10B981',
                    fontWeight: 700
                  }}>
                    SKALA {activeItem.businessScale.toUpperCase()}
                  </span>
                )}
                {activeItem.businessRevenueText && (
                  <span className="badge" style={{ marginLeft: '6px', background: 'rgba(16, 185, 129, 0.2)', color: '#34D399', fontWeight: 600 }}>
                    💵 {activeItem.businessRevenueText}
                  </span>
                )}
                {activeItem.ngoCategory && (
                  <span className="badge" style={{ marginLeft: '6px', background: 'rgba(236, 72, 153, 0.2)', color: '#EC4899', fontWeight: 700 }}>
                    🤝 {activeItem.ngoCategory.toUpperCase()}
                  </span>
                )}
                {activeItem.businessSector && (
                  <div style={{ fontSize: '0.75rem', color: '#06B6D4', textTransform: 'capitalize', marginTop: '4px' }}>
                    💼 Sektor: {activeItem.businessSector}
                  </div>
                )}
                {activeItem.legalStatus && (
                  <div style={{ fontSize: '0.72rem', color: '#EC4899', marginTop: '2px' }}>
                    📜 Legalitas: {activeItem.legalStatus}
                  </div>
                )}
                <h3 style={{ fontSize: '1.1rem', marginTop: '6px', color: 'var(--heading-text)' }}>{activeItem.name}</h3>
              </div>
              <button 
                onClick={() => setActiveItem(null)} 
                className="btn btn-secondary" 
                style={{ padding: '4px 8px', fontSize: '0.75rem' }}
              >
                ✕
              </button>
            </div>

            {activeItem.photoUrl && (
              <img 
                src={activeItem.photoUrl} 
                alt={activeItem.name} 
                style={{ width: '100%', height: '170px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)' }} 
              />
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', color: 'var(--text-muted)' }}>
                <MapPin size={14} style={{ flexShrink: 0, marginTop: '2px', color: '#10B981' }} />
                <span>{activeItem.address}</span>
              </div>

              <div style={{ padding: '10px', background: 'rgba(0,0,0,0.2)', borderRadius: '6px' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Koordinat GPS</div>
                <div style={{ color: '#38BDF8', fontWeight: 600 }}>{activeItem.lat}, {activeItem.lng}</div>
              </div>

              {activeItem.description && (
                <p style={{ color: 'var(--text-muted)', lineHeight: '1.4', fontSize: '0.8rem' }}>
                  {activeItem.description}
                </p>
              )}

              {/* Afiliasi */}
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '4px' }}>Afiliasi Ormas</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {activeItem.affiliations.map((af, i) => (
                    <span key={i} className="badge badge-role">
                      {af.ormas} {af.subOrmas ? `(${af.subOrmas})` : ''}
                    </span>
                  ))}
                </div>
              </div>

              {/* Dynamic Attributes */}
              {activeItem.attributes.length > 0 && (
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '6px' }}>Atribut Khusus</div>
                  {activeItem.attributes.map((attr, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', borderBottom: '1px dashed rgba(255,255,255,0.05)' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{attr.key.replace(/_/g, ' ')}:</span>
                      <strong style={{ color: '#F8FAFC' }}>{attr.value}</strong>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                <span>Dibuat: {activeItem.creatorName}</span>
                <span>Sumber: {activeItem.source}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
