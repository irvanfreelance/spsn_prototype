import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, ActivityLog, UserRole } from '../types';
import { Users, UserPlus, ShieldAlert, Mail, Phone, MapPin, CheckCircle2, XCircle } from 'lucide-react';

interface UserManagementPageProps {
  users: User[];
  activityLogs: ActivityLog[];
  initialSubTab?: 'list' | 'invite' | 'logs';
  onAddUser: (user: User) => void;
}

export const UserManagementPage: React.FC<UserManagementPageProps> = ({
  users,
  activityLogs,
  initialSubTab = 'list',
  onAddUser
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const getTabFromPath = () => {
    if (location.pathname.includes('/pengguna/undang')) return 'invite';
    if (location.pathname.includes('/pengguna/log')) return 'logs';
    return 'list';
  };

  const [activeTab, setActiveTab] = useState<'list' | 'invite' | 'logs'>(getTabFromPath());

  useEffect(() => {
    setActiveTab(getTabFromPath());
  }, [location.pathname, initialSubTab]);

  // Invite Form State
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('kontributor');
  const [inviteRegion, setInviteRegion] = useState('Kab. Sleman (34.04)');
  const [inviteSuccess, setInviteSuccess] = useState(false);

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName || !inviteEmail) return;

    const newUser: User = {
      id: Date.now(),
      name: inviteName,
      email: inviteEmail,
      role: inviteRole,
      regionName: inviteRegion,
      phone: '0812' + Math.floor(10000000 + Math.random() * 90000000),
      isActive: true
    };

    onAddUser(newUser);
    setInviteSuccess(true);
    setTimeout(() => {
      setInviteSuccess(false);
      setInviteName('');
      setInviteEmail('');
      setActiveTab('list');
    }, 1500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Tab Switcher */}
      <div className="card" style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => { setActiveTab('list'); navigate('/pengguna/daftar'); }}
            className={`btn ${activeTab === 'list' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.82rem' }}
          >
            <Users size={14} /> Daftar Pengguna & Relawan
          </button>
          <button
            onClick={() => { setActiveTab('invite'); navigate('/pengguna/undang'); }}
            className={`btn ${activeTab === 'invite' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.82rem' }}
          >
            <UserPlus size={14} /> Undang Kontributor
          </button>
          <button
            onClick={() => { setActiveTab('logs'); navigate('/pengguna/log'); }}
            className={`btn ${activeTab === 'logs' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.82rem' }}
          >
            <ShieldAlert size={14} /> Log Aktivitas (Audit Trail)
          </button>
        </div>

        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {users.length} Akun Aktif Terdaftar
        </span>
      </div>

      {/* Tab 1: User List */}
      {activeTab === 'list' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama Pengguna</th>
                  <th>Email & Kontak</th>
                  <th>Peran (Role RBAC)</th>
                  <th>Cakupan Wilayah Tugas</th>
                  <th>Status Akun</th>
                  <th style={{ textAlign: 'center' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#fff' }}>{u.name}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontFamily: 'monospace' }}>ID: #{u.id}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u.email}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>{u.phone || '-'}</div>
                    </td>
                    <td>
                      <span className="badge badge-role">{u.role}</span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.82rem', color: '#38BDF8' }}>
                        {u.regionName || 'Seluruh Indonesia (Nasional)'}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-verified">Aktif</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button className="btn btn-secondary" style={{ padding: '3px 8px', fontSize: '0.72rem' }}>
                        Kelola
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Invite Contributor */}
      {activeTab === 'invite' && (
        <div className="card" style={{ maxWidth: '640px' }}>
          <h3 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '8px' }}>
            Undang Kontributor Lapangan Baru (PRD 8.6)
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Kirimkan tautan pendaftaran dan tetapkan hak akses wilayah kerja bagi relawan atau surveyor lapangan.
          </p>

          {inviteSuccess && (
            <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10B981', padding: '12px', borderRadius: '8px', color: '#34D399', fontSize: '0.85rem', marginBottom: '16px' }}>
              ✓ Undangan aktivasi berhasil dibuat dan dikirimkan ke email target!
            </div>
          )}

          <form onSubmit={handleInviteSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="input-group">
              <label className="input-label">Nama Lengkap Calon Kontributor *</label>
              <input
                type="text"
                required
                placeholder="Contoh: Muhammad Farhan"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                className="input-control"
              />
            </div>

            <div className="input-group">
              <label className="input-label">Alamat Email Aktif *</label>
              <input
                type="email"
                required
                placeholder="kontributor@domain.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="input-control"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div className="input-group">
                <label className="input-label">Penugasan Peran (RBAC)</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as UserRole)}
                  className="input-control"
                >
                  <option value="kontributor">Kontributor Lapangan</option>
                  <option value="admin_kabkota">Admin Kab / Kota</option>
                  <option value="admin_provinsi">Admin Provinsi</option>
                  <option value="viewer">Viewer Tamu</option>
                </select>
              </div>

              <div className="input-group">
                <label className="input-label">Wilayah Tugas Penugasan</label>
                <input
                  type="text"
                  value={inviteRegion}
                  onChange={(e) => setInviteRegion(e.target.value)}
                  className="input-control"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ padding: '12px', marginTop: '8px' }}>
              <UserPlus size={16} />
              <span>Kirim Undangan Aktivasi Akun</span>
            </button>
          </form>
        </div>
      )}

      {/* Tab 3: Activity Logs Audit Trail (ERD Section 8) */}
      {activeTab === 'logs' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1rem', color: '#fff' }}>Audit Trail Aktivitas Sistem (Database `activity_logs`)</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pencatatan real-time seluruh mutasi data lokasi dan login pengguna</span>
          </div>

          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Pengguna / Aktor</th>
                  <th>Aksi (Action)</th>
                  <th>Tipe Entitas</th>
                  <th>Alamat IP</th>
                  <th>Payload Data</th>
                </tr>
              </thead>
              <tbody>
                {activityLogs.map(log => (
                  <tr key={log.id}>
                    <td style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontFamily: 'monospace' }}>{log.createdAt}</td>
                    <td style={{ fontWeight: 600, color: '#fff' }}>{log.userName}</td>
                    <td>
                      <span className="badge badge-role" style={{ fontFamily: 'monospace' }}>{log.action}</span>
                    </td>
                    <td style={{ textTransform: 'uppercase', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {log.entityType}
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#38BDF8' }}>
                      {log.ipAddress}
                    </td>
                    <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {JSON.stringify(log.payload)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
