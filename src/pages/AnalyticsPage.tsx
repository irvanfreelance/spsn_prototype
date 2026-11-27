import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LocationItem, Region, User } from '../types';
import { CascadingRegionFilter, CascadingFilterState } from '../components/CascadingRegionFilter';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { PieChart as PieIcon, BarChart3, TrendingUp, Download, CheckCircle2, MapPin, Layers } from 'lucide-react';

interface AnalyticsPageProps {
  locations: LocationItem[];
  regions: Region[];
  currentUser?: User;
  initialSubTab?: 'agregat' | 'wilayah' | 'export';
}

const COLORS = ['#10B981', '#38BDF8', '#F59E0B', '#6366F1', '#EC4899', '#14B8A6'];

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ locations, regions, currentUser, initialSubTab = 'agregat' }) => {
  const navigate = useNavigate();
  const location = useLocation();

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

  // Determine current tab from URL pathname or initialSubTab
  const getTabFromPath = () => {
    if (location.pathname.includes('/analitik/wilayah') || location.pathname.includes('/analitik/trend')) return 'wilayah';
    if (location.pathname.includes('/analitik/export')) return 'export';
    return 'agregat';
  };

  const [activeTab, setActiveTab] = useState<'agregat' | 'wilayah' | 'export'>(getTabFromPath());

  useEffect(() => {
    setActiveTab(getTabFromPath());
  }, [location.pathname, initialSubTab]);

  // Filter locations by cascading region filter
  const filteredLocations = locations.filter(item => {
    if (regionFilter.desaCode) {
      return item.regionCode === regionFilter.desaCode;
    } else if (regionFilter.kecamatanCode) {
      return item.regionCode.startsWith(regionFilter.kecamatanCode);
    } else if (regionFilter.kabKotaCode) {
      return item.regionCode.startsWith(regionFilter.kabKotaCode);
    } else if (regionFilter.provinceCode) {
      return item.regionCode.startsWith(regionFilter.provinceCode);
    }
    return true;
  });

  // Dynamic counts from filtered dataset
  const countMosque = filteredLocations.filter(l => l.type === 'mosque').length;
  const countSchool = filteredLocations.filter(l => l.type === 'school').length;
  const countUniversity = filteredLocations.filter(l => l.type === 'university').length;
  const countPesantren = filteredLocations.filter(l => l.type === 'pesantren').length;
  const countBusiness = filteredLocations.filter(l => l.type === 'business').length;
  const countNGO = filteredLocations.filter(l => l.type === 'ngo').length;

  // Active filter label for badges
  const getFilterLabel = () => {
    if (regionFilter.desaCode) {
      const d = regions.find(r => r.code === regionFilter.desaCode);
      return d ? `Desa/Kel: ${d.name}` : `Desa: ${regionFilter.desaCode}`;
    }
    if (regionFilter.kecamatanCode) {
      const k = regions.find(r => r.code === regionFilter.kecamatanCode);
      return k ? `Kecamatan: ${k.name}` : `Kec: ${regionFilter.kecamatanCode}`;
    }
    if (regionFilter.kabKotaCode) {
      const k = regions.find(r => r.code === regionFilter.kabKotaCode);
      return k ? `Kab/Kota: ${k.name}` : `Kab/Kota: ${regionFilter.kabKotaCode}`;
    }
    if (regionFilter.provinceCode) {
      const p = regions.find(r => r.code === regionFilter.provinceCode);
      return p ? `Provinsi: ${p.name}` : `Prov: ${regionFilter.provinceCode}`;
    }
    return 'Cakupan: Nasional (Seluruh Indonesia)';
  };

  // Ormas breakdown dynamic from filteredLocations
  const ormasMap = new Map<string, number>();
  filteredLocations.forEach(loc => {
    loc.affiliations.forEach(aff => {
      ormasMap.set(aff.ormas, (ormasMap.get(aff.ormas) || 0) + 1);
    });
  });

  const ormasColors: Record<string, string> = {
    'NU': '#10B981',
    'Muhammadiyah': '#38BDF8',
    'Salafi': '#F59E0B',
    'Persis': '#8B5CF6',
    'Al-Irsyad': '#EC4899',
    'Matlaul-Anwar': '#14B8A6',
    'Independent': '#64748B'
  };

  const ormasShare = Array.from(ormasMap.entries()).map(([name, val]) => ({
    name: name === 'NU' ? 'Nahdlatul Ulama (NU)' : name === 'Independent' ? 'Jamaah Mandiri' : name,
    value: val,
    color: ormasColors[name] || '#94A3B8'
  })).sort((a, b) => b.value - a.value);

  // Business scale dynamic from filteredLocations
  const businessScales = [
    { skala: 'Mikro (< 300 Jt)', count: filteredLocations.filter(l => l.type === 'business' && (l.businessScale === 'mikro' || !l.businessScale)).length, fill: '#10B981' },
    { skala: 'Kecil (300Jt-2.5M)', count: filteredLocations.filter(l => l.type === 'business' && l.businessScale === 'kecil').length, fill: '#38BDF8' },
    { skala: 'Menengah (2.5M-50M)', count: filteredLocations.filter(l => l.type === 'business' && l.businessScale === 'menengah').length, fill: '#F59E0B' },
    { skala: 'Besar (> 50 M)', count: filteredLocations.filter(l => l.type === 'business' && l.businessScale === 'besar').length, fill: '#EC4899' },
  ];

  // Growth Trend Data
  const trendData = [
    { bulan: 'Nov', masjid: Math.max(1, Math.round(countMosque * 0.4)), sekolah: Math.max(1, Math.round(countSchool * 0.4)), kampus: Math.max(1, Math.round(countUniversity * 0.3)), pesantren: Math.max(1, Math.round(countPesantren * 0.4)), bisnis: Math.max(1, Math.round(countBusiness * 0.3)) },
    { bulan: 'Des', masjid: Math.max(1, Math.round(countMosque * 0.55)), sekolah: Math.max(1, Math.round(countSchool * 0.55)), kampus: Math.max(1, Math.round(countUniversity * 0.45)), pesantren: Math.max(1, Math.round(countPesantren * 0.5)), bisnis: Math.max(1, Math.round(countBusiness * 0.45)) },
    { bulan: 'Jan', masjid: Math.max(1, Math.round(countMosque * 0.7)), sekolah: Math.max(1, Math.round(countSchool * 0.65)), kampus: Math.max(1, Math.round(countUniversity * 0.6)), pesantren: Math.max(1, Math.round(countPesantren * 0.65)), bisnis: Math.max(1, Math.round(countBusiness * 0.6)) },
    { bulan: 'Feb', masjid: Math.max(1, Math.round(countMosque * 0.82)), sekolah: Math.max(1, Math.round(countSchool * 0.8)), kampus: Math.max(1, Math.round(countUniversity * 0.75)), pesantren: Math.max(1, Math.round(countPesantren * 0.8)), bisnis: Math.max(1, Math.round(countBusiness * 0.75)) },
    { bulan: 'Mar', masjid: Math.max(1, Math.round(countMosque * 0.92)), sekolah: Math.max(1, Math.round(countSchool * 0.9)), kampus: Math.max(1, Math.round(countUniversity * 0.9)), pesantren: Math.max(1, Math.round(countPesantren * 0.9)), bisnis: Math.max(1, Math.round(countBusiness * 0.9)) },
    { bulan: 'Apr', masjid: countMosque, sekolah: countSchool, kampus: countUniversity, pesantren: countPesantren, bisnis: countBusiness },
  ];

  const handleDownload = (format: string) => {
    alert(`Mengunduh dataset (${getFilterLabel()}) format .${format.toLowerCase()}... ${filteredLocations.length} entitas terfilter.`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Tab Switcher & Cascading Filter Bar */}
      <div className="card" style={{ padding: '14px 20px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '14px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <button
            onClick={() => { setActiveTab('agregat'); navigate('/analitik/agregat'); }}
            className={`btn ${activeTab === 'agregat' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.82rem' }}
          >
            <PieIcon size={14} /> Dashboard Agregat
          </button>
          <button
            onClick={() => { setActiveTab('wilayah'); navigate('/analitik/wilayah'); }}
            className={`btn ${activeTab === 'wilayah' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.82rem' }}
          >
            <BarChart3 size={14} /> Statistik Wilayah & Tren
          </button>
          <button
            onClick={() => { setActiveTab('export'); navigate('/analitik/export'); }}
            className={`btn ${activeTab === 'export' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.82rem' }}
          >
            <Download size={14} /> Ekspor Data & Laporan
          </button>
        </div>

        {/* Cascading Filter Wilayah sesuai Role Hierarchy */}
        <CascadingRegionFilter
          userRole={userRole}
          regions={regions}
          filterState={regionFilter}
          onChange={(nextState) => setRegionFilter(nextState)}
          compact
        />
      </div>

      {/* Filter status banner */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '0.85rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--heading-text)' }}>
          <MapPin size={16} color="#10B981" />
          <span>Filter Wilayah Aktif: <strong>{getFilterLabel()}</strong></span>
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          Menampilkan <strong>{filteredLocations.length}</strong> entitas terfilter dari total {locations.length} titik
        </div>
      </div>

      {/* Tab 1: Dashboard Agregat (PRD 8.4) */}
      {activeTab === 'agregat' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Summary Cards with All Entities (Masjid, Sekolah, Kampus, Pesantren, Bisnis, NGO) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
            <div className="card" style={{ borderTop: '4px solid #10B981' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL MASJID</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--heading-text)', marginTop: '6px' }}>{countMosque.toLocaleString()}</div>
              <div style={{ fontSize: '0.72rem', color: '#10B981', marginTop: '4px' }}>Terverifikasi di wilayah</div>
            </div>

            <div className="card" style={{ borderTop: '4px solid #38BDF8' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>SEKOLAH & MADRASAH</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--heading-text)', marginTop: '6px' }}>{countSchool.toLocaleString()}</div>
              <div style={{ fontSize: '0.72rem', color: '#38BDF8', marginTop: '4px' }}>SD-SMA, MI-MA (Negeri/Swasta)</div>
            </div>

            <div className="card" style={{ borderTop: '4px solid #F59E0B' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>KAMPUS & PERGURUAN TINGGI</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--heading-text)', marginTop: '6px' }}>{countUniversity.toLocaleString()}</div>
              <div style={{ fontSize: '0.72rem', color: '#F59E0B', marginTop: '4px' }}>PTKIN / PTKIS & Universitas</div>
            </div>

            <div className="card" style={{ borderTop: '4px solid #8B5CF6' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PONDOK PESANTREN</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--heading-text)', marginTop: '6px' }}>{countPesantren.toLocaleString()}</div>
              <div style={{ fontSize: '0.72rem', color: '#8B5CF6', marginTop: '4px' }}>Salafiyah & Modern</div>
            </div>

            <div className="card" style={{ borderTop: '4px solid #06B6D4' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>LEMBAGA BISNIS & UMK</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--heading-text)', marginTop: '6px' }}>{countBusiness.toLocaleString()}</div>
              <div style={{ fontSize: '0.72rem', color: '#06B6D4', marginTop: '4px' }}>Mikro s/d Besar & Omzet</div>
            </div>

            <div className="card" style={{ borderTop: '4px solid #EC4899' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>NGO / LAZ / KEMANUSIAAN</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--heading-text)', marginTop: '6px' }}>{countNGO.toLocaleString()}</div>
              <div style={{ fontSize: '0.72rem', color: '#EC4899', marginTop: '4px' }}>LAZ, Tanggap Bencana & BMT</div>
            </div>
          </div>

          {/* Charts Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '20px' }}>
            <div className="card">
              <h3 style={{ fontSize: '1rem', color: 'var(--heading-text)', marginBottom: '16px' }}>
                Breakdown Proporsi Afiliasi Ormas Nasional (PRD 8.4)
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', height: '260px' }}>
                <div style={{ flex: 1, height: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={ormasShare} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={80} paddingAngle={2}>
                        {ormasShare.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {ormasShare.map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem' }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: item.color }}></span>
                      <span style={{ color: 'var(--text-muted)' }}>{item.name}:</span>
                      <strong style={{ color: 'var(--heading-text)' }}>{item.value.toLocaleString()}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Chart: Distribusi Pemetaan Bisnis dari Skala Mikro hingga Usaha Besar */}
            <div className="card">
              <h3 style={{ fontSize: '1rem', color: 'var(--heading-text)', marginBottom: '16px' }}>
                Distribusi Pemetaan Bisnis Berdasarkan Skala Usaha (Point 1 & 3)
              </h3>
              <div style={{ width: '100%', height: '260px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={businessScales}>
                    <XAxis dataKey="skala" stroke="#64748B" fontSize={11} />
                    <YAxis stroke="#64748B" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '8px', color: 'var(--heading-text)' }} />
                    <Bar dataKey="count" name="Jumlah Usaha Terdata" radius={[4, 4, 0, 0]}>
                      <Cell fill="#10B981" />
                      <Cell fill="#38BDF8" />
                      <Cell fill="#F59E0B" />
                      <Cell fill="#EC4899" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Tren Pertumbuhan */}
      {activeTab === 'wilayah' && (
        <div className="card">
          <h3 style={{ fontSize: '1.05rem', color: '#fff', marginBottom: '8px' }}>
            Tren Kecepatan Penambahan Titik Spasial Baru (6 Bulan Terakhir)
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Pertumbuhan entitas hasil kontribusi relawan daerah dan impor Geofabrik OSM.
          </p>
          <div style={{ width: '100%', height: '340px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <XAxis dataKey="bulan" stroke="#64748B" />
                <YAxis stroke="#64748B" />
                <Tooltip contentStyle={{ backgroundColor: '#131E36', borderColor: '#243B66', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="masjid" stroke="#10B981" strokeWidth={3} name="Masjid" />
                <Line type="monotone" dataKey="sekolah" stroke="#38BDF8" strokeWidth={2} name="Sekolah" />
                <Line type="monotone" dataKey="kampus" stroke="#F59E0B" strokeWidth={2} name="Kampus" />
                <Line type="monotone" dataKey="pesantren" stroke="#8B5CF6" strokeWidth={2} name="Pesantren" />
                <Line type="monotone" dataKey="bisnis" stroke="#06B6D4" strokeWidth={2} name="Bisnis & UMK" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tab 3: Export Module (PRD 8.7) */}
      {activeTab === 'export' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          <div className="card">
            <h3 style={{ fontSize: '1rem', color: '#fff', marginBottom: '8px' }}>Ekspor CSV / Excel Tabular</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: '1.4' }}>
              Berisi seluruh kolom tabel locations lengkap dengan kode wilayah Kemendagri, atribut DKM, akreditasi, dan kontak.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => handleDownload('CSV')} className="btn btn-primary" style={{ flex: 1 }}>
                Download CSV
              </button>
              <button onClick={() => handleDownload('XLSX')} className="btn btn-secondary" style={{ flex: 1 }}>
                Download Excel (.xlsx)
              </button>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1rem', color: '#fff', marginBottom: '8px' }}>Ekspor Format GeoJSON Spasial</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: '1.4' }}>
              Data spasial berbasis Point Geometry standar WGS84 siap digunakan pada software GIS seperti QGIS atau ArcGIS.
            </p>
            <button onClick={() => handleDownload('GeoJSON')} className="btn btn-primary" style={{ width: '100%' }}>
              Download Master .geojson
            </button>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1rem', color: '#fff', marginBottom: '8px' }}>Generate Laporan PDF Resmi</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: '1.4' }}>
              Dokumen ringkasan eksekutif berisi peta statis, rasio kepadatan, dan statistik verifikasi per kabupaten.
            </p>
            <button onClick={() => handleDownload('PDF')} className="btn btn-secondary" style={{ width: '100%', borderColor: '#10B981', color: '#34D399' }}>
              Cetak Ringkasan PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
