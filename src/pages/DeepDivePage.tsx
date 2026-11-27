import React, { useState } from 'react';
import { Region, LocationItem } from '../types';
import { Layers, ChevronRight, Building, GraduationCap, BookOpen, CheckCircle2, TrendingUp, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface DeepDivePageProps {
  level: 1 | 2 | 3 | 4;
  regions: Region[];
  locations: LocationItem[];
}

const COLORS = ['#10B981', '#38BDF8', '#F59E0B', '#6366F1', '#EC4899'];

export const DeepDivePage: React.FC<DeepDivePageProps> = ({ level, regions, locations }) => {
  const levelNames: Record<1 | 2 | 3 | 4, string> = {
    1: 'Provinsi (Level 1)',
    2: 'Kabupaten / Kota (Level 2)',
    3: 'Kecamatan (Level 3)',
    4: 'Desa / Kelurahan (Level 4)'
  };

  const currentRegions = regions.filter(r => r.level === level);
  const [selectedRegionCode, setSelectedRegionCode] = useState<string>(currentRegions[0]?.code || '');

  const activeRegion = regions.find(r => r.code === selectedRegionCode) || currentRegions[0];

  // Ormas breakdown data
  const ormasStats = [
    { name: 'Nahdlatul Ulama (NU)', count: 48, fill: '#10B981' },
    { name: 'Muhammadiyah', count: 34, fill: '#38BDF8' },
    { name: 'Tarbiyah / JSIT', count: 10, fill: '#F59E0B' },
    { name: 'Persis', count: 5, fill: '#6366F1' },
    { name: 'Lainnya / Mandiri', count: 12, fill: '#94A3B8' },
  ];

  const regionalComparison = currentRegions.map(reg => ({
    name: reg.name.replace('Kabupaten ', 'Kab. ').replace('Daerah Istimewa ', 'DI '),
    masjid: reg.stats?.mosques || 50,
    sekolah: reg.stats?.schools || 25,
    kampus: Math.max(1, Math.round((reg.stats?.schools || 25) * 0.15)),
    pesantren: reg.stats?.pesantrens || 5,
    bisnis: Math.round((reg.stats?.mosques || 50) * 0.45)
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Level Selector Header */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10B981', fontSize: '0.8rem', fontWeight: 700 }}>
            <Layers size={14} />
            <span>HIERARKI SPASIAL KEMENDAGRI</span>
          </div>
          <h2 style={{ fontSize: '1.2rem', marginTop: '4px', color: 'var(--heading-text)' }}>Bedah Data Wilayah: {levelNames[level]}</h2>
        </div>

        {/* Region Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pilih Entitas Wilayah:</label>
          <select 
            value={selectedRegionCode}
            onChange={(e) => setSelectedRegionCode(e.target.value)}
            className="input-control"
            style={{ fontSize: '0.85rem', fontWeight: 600 }}
          >
            {currentRegions.map(r => (
              <option key={r.code} value={r.code}>{r.name} ({r.code})</option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Cards for Selected Region */}
      {activeRegion && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
          <div className="card" style={{ borderLeft: '4px solid #10B981' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              <span>TOTAL MASJID</span>
              <Building size={16} color="#10B981" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--heading-text)', marginTop: '8px' }}>
              {activeRegion.stats?.mosques.toLocaleString() || '1,240'}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#34D399', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>✓ Terverifikasi: {activeRegion.stats?.verifiedPct || 89}%</span>
            </div>
          </div>

          <div className="card" style={{ borderLeft: '4px solid #38BDF8' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              <span>TOTAL SEKOLAH</span>
              <GraduationCap size={16} color="#38BDF8" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--heading-text)', marginTop: '8px' }}>
              {activeRegion.stats?.schools.toLocaleString() || '450'}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              SD, SMP, SMA, SMK, MI, MTs, MA
            </div>
          </div>

          <div className="card" style={{ borderLeft: '4px solid #F59E0B' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              <span>KAMPUS / PT</span>
              <GraduationCap size={16} color="#F59E0B" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--heading-text)', marginTop: '8px' }}>
              {Math.max(2, Math.round((activeRegion.stats?.schools || 450) * 0.08))}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Perguruan Tinggi & Akademi
            </div>
          </div>

          <div className="card" style={{ borderLeft: '4px solid #06B6D4' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              <span>USAHA & BISNIS</span>
              <Building size={16} color="#06B6D4" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--heading-text)', marginTop: '8px' }}>
              {Math.round((activeRegion.stats?.mosques || 1240) * 0.45).toLocaleString()}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#06B6D4', marginTop: '4px' }}>
              Mikro, Kecil, Menengah, Besar
            </div>
          </div>

          <div className="card" style={{ borderLeft: '4px solid #EC4899' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              <span>NGO & LAZ</span>
              <BookOpen size={16} color="#EC4899" />
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--heading-text)', marginTop: '8px' }}>
              {Math.max(1, Math.round((activeRegion.stats?.schools || 450) * 0.05))}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#EC4899', marginTop: '4px' }}>
              Lembaga Filantropi & SAR
            </div>
          </div>
        </div>
      )}

      {/* Analytics Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '20px' }}>
        {/* Bar Chart: Komparasi Antar Wilayah Selevel */}
        <div className="card">
          <h3 style={{ fontSize: '1rem', color: 'var(--heading-text)', marginBottom: '16px' }}>
            Komparasi Data Entitas Antar {levelNames[level]}
          </h3>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionalComparison}>
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', borderRadius: '8px', color: 'var(--heading-text)' }} 
                />
                <Bar dataKey="masjid" fill="#10B981" name="Masjid" radius={[4, 4, 0, 0]} />
                <Bar dataKey="sekolah" fill="#38BDF8" name="Sekolah" radius={[4, 4, 0, 0]} />
                <Bar dataKey="kampus" fill="#F59E0B" name="Kampus" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pesantren" fill="#8B5CF6" name="Pesantren" radius={[4, 4, 0, 0]} />
                <Bar dataKey="bisnis" fill="#06B6D4" name="Bisnis" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Distribusi Afiliasi Ormas */}
        <div className="card">
          <h3 style={{ fontSize: '1rem', color: '#fff', marginBottom: '16px' }}>
            Breakdown Afiliasi Ormas di Wilayah Ini
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', height: '280px' }}>
            <div style={{ flex: 1, height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={ormasStats}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    {ormasStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#131E36', borderColor: '#243B66', borderRadius: '8px', color: '#fff' }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '20px' }}>
              {ormasStats.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: item.fill }}></span>
                  <span style={{ color: 'var(--text-muted)' }}>{item.name}:</span>
                  <strong style={{ color: '#fff' }}>{item.count}%</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Granular Child Table */}
      <div className="card">
        <h3 style={{ fontSize: '1rem', color: '#fff', marginBottom: '12px' }}>
          Tabel Master Terindeks Wilayah ({activeRegion?.name})
        </h3>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Kode Kemendagri</th>
                <th>Nama Entitas</th>
                <th>Tipe Wilayah</th>
                <th>Masjid Terdata</th>
                <th>Sekolah</th>
                <th>Kampus</th>
                <th>Pesantren</th>
                <th>Usaha / Bisnis</th>
                <th>Coverage Verifikasi</th>
              </tr>
            </thead>
            <tbody>
              {currentRegions.map(reg => (
                <tr key={reg.code}>
                  <td style={{ fontFamily: 'monospace', color: '#38BDF8' }}>{reg.code}</td>
                  <td style={{ fontWeight: 600 }}>{reg.name}</td>
                  <td><span className="badge badge-role">{reg.type}</span></td>
                  <td>{reg.stats?.mosques.toLocaleString() || '120'}</td>
                  <td>{reg.stats?.schools.toLocaleString() || '45'}</td>
                  <td>{Math.max(1, Math.round((reg.stats?.schools || 45) * 0.15))}</td>
                  <td>{reg.stats?.pesantrens.toLocaleString() || '8'}</td>
                  <td style={{ color: '#06B6D4', fontWeight: 600 }}>{Math.round((reg.stats?.mosques || 120) * 0.45)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '80px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${reg.stats?.verifiedPct || 85}%`, height: '100%', background: '#10B981' }}></div>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 600 }}>{reg.stats?.verifiedPct || 85}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
