import React, { useState } from 'react';
import { User } from '../types';
import { Sliders, Database, HardDrive, Shield, Key, Bell, CheckCircle2 } from 'lucide-react';

interface SettingsPageProps {
  currentUser: User;
  isSystemConfig?: boolean;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ currentUser, isSystemConfig = false }) => {
  const [dbStatus, setDbStatus] = useState('Connected (Neon Serverless PostgreSQL)');
  const [osmFilter, setOsmFilter] = useState('amenity=place_of_worship,school,college');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  if (isSystemConfig) {
    return (
      <div className="card" style={{ maxWidth: '720px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <Sliders size={20} color="#10B981" />
          <h2 style={{ fontSize: '1.2rem', color: '#fff' }}>Konfigurasi Sistem Global (Superadmin)</h2>
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
          Parameter integrasi database Neon Postgres, OSM Osmium Tool data ingestion pipeline, dan Cloudflare R2 media storage.
        </p>

        {savedSuccess && (
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10B981', padding: '10px 14px', borderRadius: '8px', color: '#34D399', fontSize: '0.85rem', marginBottom: '16px' }}>
            ✓ Parameter konfigurasi sistem berhasil diperbarui.
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="input-group">
            <label className="input-label">Neon PostgreSQL Serverless URL</label>
            <input
              type="text"
              readOnly
              value="postgresql://spsn_owner:***@ep-silent-wave-19420.ap-southeast-1.neon.tech/spsn_db"
              className="input-control"
              style={{ fontFamily: 'monospace', color: '#38BDF8' }}
            />
          </div>

          <div className="input-group">
            <label className="input-label">OSM Osmium Tags Filter (PRD 4.2)</label>
            <input
              type="text"
              value={osmFilter}
              onChange={(e) => setOsmFilter(e.target.value)}
              className="input-control"
              style={{ fontFamily: 'monospace' }}
            />
          </div>

          <div className="input-group">
            <label className="input-label">Cloudflare R2 Object Storage Endpoint (Foto Dokumentasi)</label>
            <input
              type="text"
              readOnly
              value="https://pub-284920489.r2.dev/spsn-production-assets"
              className="input-control"
              style={{ fontFamily: 'monospace', color: '#94A3B8' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div className="card" style={{ padding: '12px', background: 'rgba(0,0,0,0.2)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>BATCH INSERT CHUNK</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#10B981' }}>5.000 Baris</div>
            </div>
            <div className="card" style={{ padding: '12px', background: 'rgba(0,0,0,0.2)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>SPATIAL JOIN ACCURACY</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#38BDF8' }}>Turf.js PIP</div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ padding: '12px', marginTop: '10px' }}>
            Simpan Konfigurasi Sistem
          </button>
        </form>
      </div>
    );
  }

  // Profile Page
  return (
    <div className="card" style={{ maxWidth: '640px' }}>
      <h2 style={{ fontSize: '1.2rem', color: '#fff', marginBottom: '8px' }}>Profil Pengguna</h2>
      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
        Identitas terdaftar dan otoritas wilayah kerja Anda dalam Sistem Pemetaan Spasial Nasional.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '10px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
            {currentUser.name.charAt(0)}
          </div>
          <div>
            <h3 style={{ fontSize: '1.1rem', color: '#fff' }}>{currentUser.name}</h3>
            <span className="badge badge-role">{currentUser.role}</span>
          </div>
        </div>

        <div className="input-group">
          <label className="input-label">Alamat Email</label>
          <input type="text" readOnly value={currentUser.email} className="input-control" />
        </div>

        <div className="input-group">
          <label className="input-label">Nomor Kontak / WhatsApp</label>
          <input type="text" readOnly value={currentUser.phone || '08123456789'} className="input-control" />
        </div>

        <div className="input-group">
          <label className="input-label">Wilayah Penugasan Resmi</label>
          <input type="text" readOnly value={currentUser.regionName || 'Akses Nasional (Seluruh Indonesia)'} className="input-control" />
        </div>
      </div>
    </div>
  );
};
