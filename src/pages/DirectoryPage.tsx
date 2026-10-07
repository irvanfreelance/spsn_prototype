import React, { useState, useEffect } from 'react';
import { LocationItem, POIType, User, Region } from '../types';
import { CascadingRegionFilter, CascadingFilterState } from '../components/CascadingRegionFilter';
import { REGIONS_DATA } from '../data/mockData';
import { Search, Filter, Plus, Eye, Download, Building, GraduationCap, BookOpen, MapPin, Tag, Briefcase, Landmark } from 'lucide-react';

interface DirectoryPageProps {
  type: POIType;
  locations: LocationItem[];
  currentUser?: User;
  regions?: Region[];
  onAddNew?: () => void;
  onEdit?: (item: LocationItem) => void;
}

export const DirectoryPage: React.FC<DirectoryPageProps> = ({ type, locations, currentUser, regions = REGIONS_DATA, onAddNew, onEdit }) => {
  const [activeTab, setActiveTab] = useState<'direktori' | 'afiliasi' | 'korealsi' | 'statistik'>('direktori');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrmas, setSelectedOrmas] = useState('all');
  const [selectedSector, setSelectedSector] = useState('all'); // negeri / swasta
  const [selectedLevel, setSelectedLevel] = useState('all');   // sd / smp / sma / smk / mi / mts / ma / kampus
  const [selectedScale, setSelectedScale] = useState('all');   // mikro / kecil / menengah / besar
  const [selectedRevenue, setSelectedRevenue] = useState('all'); // lt_300m / 300m_2_5b / 2_5b_50b / gt_50b
  const [selectedNgoCat, setSelectedNgoCat] = useState('all'); // laz / bmt / kemanusiaan / tanggap_bencana
  const [selectedItem, setSelectedItem] = useState<LocationItem | null>(null);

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

  const list = locations.filter(l => l.type === type);

  const filtered = list.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        item.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchOrmas = selectedOrmas === 'all' || item.affiliations.some(a => a.ormas === selectedOrmas);
    const matchSector = selectedSector === 'all' || item.sector === selectedSector;
    const matchLevel = selectedLevel === 'all' || item.level === selectedLevel;
    const matchScale = selectedScale === 'all' || item.businessScale === selectedScale;
    const matchRevenue = selectedRevenue === 'all' || item.businessRevenue === selectedRevenue;
    const matchNgoCat = selectedNgoCat === 'all' || item.ngoCategory === selectedNgoCat;

    // Strict Cascading Region Matcher
    let matchRegion = true;
    if (regionFilter.desaCode) {
      matchRegion = item.regionCode === regionFilter.desaCode;
    } else if (regionFilter.kecamatanCode) {
      matchRegion = item.regionCode.startsWith(regionFilter.kecamatanCode);
    } else if (regionFilter.kabKotaCode) {
      matchRegion = item.regionCode.startsWith(regionFilter.kabKotaCode);
    } else if (regionFilter.provinceCode) {
      matchRegion = item.regionCode.startsWith(regionFilter.provinceCode);
    }

    return matchSearch && matchOrmas && matchSector && matchLevel && matchScale && matchRevenue && matchNgoCat && matchRegion;
  });

  const titles: Record<POIType, { name: string; icon: React.ReactNode; addLabel: string }> = {
    mosque: { name: 'Direktori Master Masjid', icon: <Building size={18} color="#10B981" />, addLabel: 'Masjid' },
    school: { name: 'Direktori Master Sekolah & Madrasah', icon: <GraduationCap size={18} color="#38BDF8" />, addLabel: 'Sekolah' },
    pesantren: { name: 'Direktori Master Pondok Pesantren', icon: <BookOpen size={18} color="#8B5CF6" />, addLabel: 'Pesantren' },
    university: { name: 'Direktori Master Kampus & Perguruan Tinggi', icon: <Landmark size={18} color="#F59E0B" />, addLabel: 'Kampus' },
    business: { name: 'Direktori Master Lembaga Bisnis & Usaha Jamaah', icon: <Briefcase size={18} color="#06B6D4" />, addLabel: 'Lembaga Bisnis' },
    ngo: { name: 'Direktori Master Lembaga NGO / LAZ / Kemanusiaan', icon: <Briefcase size={18} color="#EC4899" />, addLabel: 'Lembaga NGO / LAZ' }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header with Sub-menu tabs as defined in PRD Section 7.2 */}
      <div className="card" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
              {titles[type].icon}
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', color: '#fff' }}>{titles[type].name}</h2>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Tabel master data resmi dengan atribut teknis, relasi ormas & status validasi ({filtered.length} dari {list.length} entitas)
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-secondary" style={{ fontSize: '0.8rem' }}>
              <Download size={14} />
              <span>Export CSV</span>
            </button>
            {onAddNew && (
              <button onClick={onAddNew} className="btn btn-primary" style={{ fontSize: '0.8rem' }}>
                <Plus size={14} />
                <span>Tambah {titles[type].addLabel}</span>
              </button>
            )}
          </div>
        </div>

        {/* PRD Section 7.2 Sub-menu Tabs: [Peta & Direktori] [Afiliasi] [Kecamatan] [Statistik] */}
        <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid var(--border-color)', paddingTop: '12px', overflowX: 'auto' }}>
          {(['direktori', 'afiliasi', 'korealsi', 'statistik'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                background: activeTab === tab ? 'var(--primary)' : 'transparent',
                color: activeTab === tab ? '#fff' : 'var(--text-muted)',
                border: 'none',
                padding: '6px 14px',
                borderRadius: '6px',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                textTransform: 'capitalize',
                transition: 'all 0.15s ease'
              }}
            >
              {tab === 'direktori' ? 'Peta & Direktori' : tab === 'afiliasi' ? 'Afiliasi Ormas' : tab === 'korealsi' ? 'Kepanewon / Wilayah' : 'Statistik & Korelasi'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'direktori' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Search & Filter Bar */}
          <div className="card" style={{ padding: '12px 18px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            {/* Cascading Filter Wilayah */}
            <CascadingRegionFilter
              userRole={userRole}
              regions={regions}
              filterState={regionFilter}
              onChange={(nextState) => setRegionFilter(nextState)}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: '220px' }}>
              <div style={{ position: 'relative', width: '100%' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--text-dim)' }} />
                <input
                  type="text"
                  placeholder={`Cari nama ${type}, pengurus, alamat...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-control"
                  style={{ paddingLeft: '32px', width: '100%', fontSize: '0.82rem' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {/* Filter Skala Bisnis (Khusus Tipe Bisnis) */}
              {type === 'business' && (
                <>
                  <select
                    value={selectedScale}
                    onChange={(e) => setSelectedScale(e.target.value)}
                    className="input-control"
                    style={{ fontSize: '0.82rem', borderColor: '#06B6D4' }}
                  >
                    <option value="all">Semua Skala Usaha</option>
                    <option value="mikro">Mikro (&lt; 300 Juta)</option>
                    <option value="kecil">Kecil (300 Jt - 2.5 M)</option>
                    <option value="menengah">Menengah (2.5 M - 50 M)</option>
                    <option value="besar">Besar (&gt; 50 Miliar)</option>
                  </select>

                  <select
                    value={selectedRevenue}
                    onChange={(e) => setSelectedRevenue(e.target.value)}
                    className="input-control"
                    style={{ fontSize: '0.82rem', borderColor: '#10B981', color: '#10B981', fontWeight: 600 }}
                  >
                    <option value="all">Semua Range Omset</option>
                    <option value="lt_300m">💵 &lt; Rp 300 Juta/thn</option>
                    <option value="300m_2_5b">💵 Rp 300 Jt - 2.5 M</option>
                    <option value="2_5b_50b">💵 Rp 2.5 M - 50 M</option>
                    <option value="gt_50b">💵 &gt; Rp 50 Miliar/thn</option>
                  </select>
                </>
              )}

              {/* Filter Lembaga NGO / LAZ */}
              {type === 'ngo' && (
                <select
                  value={selectedNgoCat}
                  onChange={(e) => setSelectedNgoCat(e.target.value)}
                  className="input-control"
                  style={{ fontSize: '0.82rem', borderColor: '#EC4899', color: '#EC4899', fontWeight: 600 }}
                >
                  <option value="all">Semua Kategori NGO / LAZ</option>
                  <option value="laz">🕌 LAZ (Zakat & Wakaf)</option>
                  <option value="tanggap_bencana">🚨 Tanggap Darurat Bencana</option>
                  <option value="kemanusiaan">🤝 Lembaga Kemanusiaan</option>
                </select>
              )}

              {/* Filter Status Negeri / Swasta (Sekolah & Kampus) */}
              {(type === 'school' || type === 'university') && (
                <select
                  value={selectedSector}
                  onChange={(e) => setSelectedSector(e.target.value)}
                  className="input-control"
                  style={{ fontSize: '0.82rem', borderColor: '#38BDF8' }}
                >
                  <option value="all">Semua Status (Negeri/Swasta)</option>
                  <option value="negeri">🏛️ Negeri</option>
                  <option value="swasta">🏢 Swasta</option>
                </select>
              )}

              {/* Filter Jenjang Sekolah */}
              {type === 'school' && (
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="input-control"
                  style={{ fontSize: '0.82rem', borderColor: '#38BDF8' }}
                >
                  <option value="all">Semua Jenjang</option>
                  <option value="sd">SD</option>
                  <option value="smp">SMP</option>
                  <option value="sma">SMA</option>
                  <option value="smk">SMK</option>
                  <option value="mi">MI</option>
                  <option value="mts">MTs</option>
                  <option value="ma">MA</option>
                </select>
              )}

              <select
                value={selectedOrmas}
                onChange={(e) => setSelectedOrmas(e.target.value)}
                className="input-control"
                style={{ fontSize: '0.82rem' }}
              >
                <option value="all">Semua Afiliasi</option>
                <option value="NU">Nahdlatul Ulama (NU)</option>
                <option value="Muhammadiyah">Muhammadiyah</option>
                <option value="Persis">Persis</option>
                <option value="Tarbiyah">Tarbiyah (JSIT)</option>
                <option value="Lainnya">Lainnya / Umum</option>
              </select>
            </div>
          </div>

          {/* Directory Table */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{type === 'business' ? 'Nama Usaha & Sektor' : type === 'ngo' ? 'Nama Lembaga NGO / LAZ' : 'Nama Fasilitas'}</th>
                    <th>Alamat & Koordinat</th>
                    <th>{type === 'business' ? 'Asosiasi / Ormas' : type === 'ngo' ? 'Afiliasi Ormas / Jaringan' : 'Afiliasi Ormas'}</th>
                    <th>{type === 'business' ? 'Skala & Estimasi Omset' : type === 'ngo' ? 'Kategori & Jangkauan' : 'Kapasitas'}</th>
                    <th>Status Data</th>
                    <th>Sumber</th>
                    <th style={{ textAlign: 'center' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(item => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontWeight: 600, color: 'var(--heading-text)' }}>{item.name}</span>
                          {item.sector && (
                            <span className="badge" style={{ background: item.sector === 'negeri' ? 'rgba(56, 189, 248, 0.2)' : 'rgba(16, 185, 129, 0.2)', color: item.sector === 'negeri' ? '#38BDF8' : '#34D399', fontSize: '0.65rem' }}>
                              {item.sector.toUpperCase()}
                            </span>
                          )}
                          {item.level && (
                            <span className="badge badge-role" style={{ fontSize: '0.65rem' }}>
                              {item.level.toUpperCase()}
                            </span>
                          )}
                          {item.businessScale && (
                            <span className="badge" style={{ 
                              background: item.businessScale === 'besar' ? 'rgba(236, 72, 153, 0.2)' : item.businessScale === 'menengah' ? 'rgba(245, 158, 11, 0.2)' : item.businessScale === 'kecil' ? 'rgba(56, 189, 248, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                              color: item.businessScale === 'besar' ? '#EC4899' : item.businessScale === 'menengah' ? '#F59E0B' : item.businessScale === 'kecil' ? '#38BDF8' : '#10B981',
                              fontSize: '0.65rem',
                              fontWeight: 700
                            }}>
                              SKALA {item.businessScale.toUpperCase()}
                            </span>
                          )}
                          {item.ngoCategory && (
                            <span className="badge" style={{ background: 'rgba(236, 72, 153, 0.2)', color: '#EC4899', fontSize: '0.65rem', fontWeight: 700 }}>
                              {item.ngoCategory.toUpperCase()}
                            </span>
                          )}
                        </div>
                        {item.businessSector && (
                          <div style={{ fontSize: '0.72rem', color: '#06B6D4', textTransform: 'capitalize', marginTop: '2px' }}>
                            💼 Sektor: {item.businessSector}
                          </div>
                        )}
                        {item.legalStatus && (
                          <div style={{ fontSize: '0.72rem', color: '#EC4899', marginTop: '2px' }}>
                            📜 {item.legalStatus}
                          </div>
                        )}
                        {item.externalRef && (
                          <div style={{ fontSize: '0.7rem', color: '#38BDF8', fontFamily: 'monospace' }}>
                            {item.externalRef}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.address}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                          {item.lat}, {item.lng}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {item.affiliations.map((a, i) => (
                            <span key={i} className="badge badge-role">
                              {a.ormas} {a.subOrmas ? `· ${a.subOrmas}` : ''}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {type === 'business' ? (
                          <div>
                            <span style={{ textTransform: 'capitalize', color: 'var(--heading-text)', fontSize: '0.82rem' }}>
                              {item.businessScale || 'Mikro'}
                            </span>
                            {item.businessRevenueText && (
                              <div style={{ fontSize: '0.72rem', color: '#10B981', fontWeight: 700, marginTop: '2px' }}>
                                💵 {item.businessRevenueText}
                              </div>
                            )}
                          </div>
                        ) : type === 'ngo' ? (
                          <div>
                            <span style={{ textTransform: 'capitalize', color: '#EC4899', fontSize: '0.82rem' }}>
                              {item.ngoCategory || 'LAZ'}
                            </span>
                            {item.operationalReach && (
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                                Jangkauan {item.operationalReach}
                              </div>
                            )}
                          </div>
                        ) : (
                          item.capacity ? item.capacity.toLocaleString() : '-'
                        )}
                      </td>
                      <td>
                        <span className={`badge ${item.status === 'verified' ? 'badge-verified' : item.status === 'pending' ? 'badge-pending' : 'badge-revision'}`}>
                          {item.status}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                        {item.source}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          onClick={() => setSelectedItem(item)}
                          className="btn btn-secondary"
                          style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                        >
                          <Eye size={12} />
                          <span>Detail</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Afiliasi Tab */}
      {activeTab === 'afiliasi' && (
        <div className="card">
          <h3 style={{ fontSize: '1.05rem', color: '#fff', marginBottom: '14px' }}>Matriks Persebaran Afiliasi Ormas</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Data korelasi kepemilikan aset dan manajemen kultural di tingkat regional.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            {['NU', 'Muhammadiyah', 'Persis', 'Tarbiyah', 'Lainnya'].map((ormas, idx) => {
              const count = list.filter(l => l.affiliations.some(a => a.ormas === ormas)).length;
              return (
                <div key={idx} style={{ background: 'var(--bg-card-subtle)', padding: '16px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Ormas Jamaah</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff', marginTop: '4px' }}>{ormas}</div>
                  <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Jumlah Unit:</span>
                    <strong style={{ color: '#10B981' }}>{count} Entitas</strong>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Kecamatan / Kapanewon Tab */}
      {activeTab === 'korealsi' && (
        <div className="card">
          <h3 style={{ fontSize: '1.05rem', color: '#fff', marginBottom: '12px' }}>Agregasi Per Kecamatan (Kapanewon)</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Pengelompokan wilayah geografis untuk analisa pemerataan sarana dakwah & pendidikan.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            {['Depok (Sleman)', 'Srandakan (Bantul)', 'Kraton (Kota Yk)', 'Mantrijeron (Kota Yk)'].map((kec, i) => (
              <div key={i} style={{ padding: '14px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.88rem' }}>{kec}</div>
                <div style={{ marginTop: '8px', fontSize: '0.75rem', color: '#38BDF8' }}>✓ Terpetakan Lengkap</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Statistik Tab */}
      {activeTab === 'statistik' && (
        <div className="card">
          <h3 style={{ fontSize: '1.05rem', color: '#fff', marginBottom: '12px' }}>
            {type === 'business' ? 'Ringkasan Statistik Skala & Sektor Bisnis' : 'Ringkasan Statistik Kapasitas & Akurasi'}
          </h3>
          {type === 'business' ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
              <div style={{ padding: '14px', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Usaha Mikro (UMK)</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#10B981', marginTop: '4px' }}>
                  {list.filter(l => l.businessScale === 'mikro').length} Unit
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '2px' }}>Omzet &lt; Rp 300 Juta</div>
              </div>
              <div style={{ padding: '14px', background: 'rgba(56, 189, 248, 0.05)', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Usaha Kecil</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#38BDF8', marginTop: '4px' }}>
                  {list.filter(l => l.businessScale === 'kecil').length} Unit
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '2px' }}>Omzet Rp 300 Jt - 2.5 M</div>
              </div>
              <div style={{ padding: '14px', background: 'rgba(245, 158, 11, 0.05)', borderRadius: '8px', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Usaha Menengah</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#F59E0B', marginTop: '4px' }}>
                  {list.filter(l => l.businessScale === 'menengah').length} Unit
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '2px' }}>Aset Rp 2.5 M - 50 M</div>
              </div>
              <div style={{ padding: '14px', background: 'rgba(236, 72, 153, 0.05)', borderRadius: '8px', border: '1px solid rgba(236, 72, 153, 0.2)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Korporasi Besar</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#EC4899', marginTop: '4px' }}>
                  {list.filter(l => l.businessScale === 'besar').length} Unit
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '2px' }}>Aset &gt; Rp 50 Miliar</div>
              </div>
            </div>
          ) : type === 'ngo' ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
              <div style={{ padding: '14px', background: 'rgba(236, 72, 153, 0.05)', borderRadius: '8px', border: '1px solid rgba(236, 72, 153, 0.2)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Lembaga Amil Zakat (LAZ)</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#EC4899', marginTop: '4px' }}>
                  {list.filter(l => l.ngoCategory === 'laz').length} Lembaga
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '2px' }}>Izin Kemenag & BAZNAS</div>
              </div>
              <div style={{ padding: '14px', background: 'rgba(245, 158, 11, 0.05)', borderRadius: '8px', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tanggap Darurat & SAR</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#F59E0B', marginTop: '4px' }}>
                  {list.filter(l => l.ngoCategory === 'tanggap_bencana').length} Posko
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '2px' }}>Siaga Bencana & Logistik</div>
              </div>
              <div style={{ padding: '14px', background: 'rgba(56, 189, 248, 0.05)', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Filantropi & Kemanusiaan</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#38BDF8', marginTop: '4px' }}>
                  {list.filter(l => l.ngoCategory === 'kemanusiaan').length} Cabang
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '2px' }}>Pemberdayaan Kaum Duafa</div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
              <div style={{ padding: '14px', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Kapasitas Terdata</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#10B981', marginTop: '4px' }}>
                  {list.reduce((acc, curr) => acc + (curr.capacity || 0), 0).toLocaleString()} Orang
                </div>
              </div>
              <div style={{ padding: '14px', background: 'rgba(56, 189, 248, 0.05)', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Rata-rata Kapasitas per Unit</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#38BDF8', marginTop: '4px' }}>
                  {Math.round(list.reduce((acc, curr) => acc + (curr.capacity || 0), 0) / (list.length || 1)).toLocaleString()}
                </div>
              </div>
              {type === 'school' && (
                <>
                  <div style={{ padding: '14px', background: 'rgba(56, 189, 248, 0.05)', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sekolah Negeri</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#38BDF8', marginTop: '4px' }}>
                      {list.filter(l => l.sector === 'negeri').length} Unit
                    </div>
                  </div>
                  <div style={{ padding: '14px', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sekolah Swasta / Yayasan</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#10B981', marginTop: '4px' }}>
                      {list.filter(l => l.sector === 'swasta').length} Unit
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Detail Modal Preview */}
      {selectedItem && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100
        }}>
          <div className="card" style={{ maxWidth: '520px', width: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ color: '#fff', fontSize: '1.1rem' }}>{selectedItem.name}</h3>
              <button onClick={() => setSelectedItem(null)} className="btn btn-secondary" style={{ padding: '4px 8px' }}>✕</button>
            </div>
            {selectedItem.photoUrl && (
              <img src={selectedItem.photoUrl} alt={selectedItem.name} style={{ width: '100%', height: '180px', objectFit: 'cover', borderRadius: '8px', marginBottom: '12px' }} />
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
              <div><strong>Alamat:</strong> {selectedItem.address}</div>
              <div><strong>Koordinat:</strong> {selectedItem.lat}, {selectedItem.lng}</div>
              <div><strong>Kapasitas:</strong> {selectedItem.capacity ? selectedItem.capacity.toLocaleString() : '-'}</div>
              <div><strong>Status:</strong> <span className={`badge ${selectedItem.status === 'verified' ? 'badge-verified' : 'badge-pending'}`}>{selectedItem.status}</span></div>
              {selectedItem.attributes.map((a, i) => (
                <div key={i}><strong>{a.key}:</strong> {a.value}</div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
