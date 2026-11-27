import React, { useState } from 'react';
import { LocationItem, VerificationLog, User } from '../types';
import { CheckCircle2, XCircle, AlertTriangle, Eye, Clock, ShieldCheck, MapPin, User as UserIcon } from 'lucide-react';

interface VerificationQueuePageProps {
  currentUser: User;
  locations: LocationItem[];
  verificationLogs: VerificationLog[];
  onVerify: (locationId: number, status: 'verified' | 'rejected' | 'needs_revision', note: string) => void;
}

export const VerificationQueuePage: React.FC<VerificationQueuePageProps> = ({
  currentUser,
  locations,
  verificationLogs,
  onVerify
}) => {
  const [selectedLoc, setSelectedLoc] = useState<LocationItem | null>(null);
  const [reviewNote, setReviewNote] = useState('');

  // Pending queue
  const pendingList = locations.filter(l => l.status === 'pending');
  const needsRevisionList = locations.filter(l => l.status === 'needs_revision');

  const handleAction = (status: 'verified' | 'rejected' | 'needs_revision') => {
    if (!selectedLoc) return;
    onVerify(selectedLoc.id, status, reviewNote || `Verifikasi oleh ${currentUser.name}`);
    setSelectedLoc(null);
    setReviewNote('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Overview Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div className="card" style={{ borderLeft: '4px solid #F59E0B' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            <span>MENUNGGU VALIDASI</span>
            <Clock size={16} color="#F59E0B" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginTop: '6px' }}>
            {pendingList.length} Entitas
          </div>
          <div style={{ fontSize: '0.72rem', color: '#FBBF24', marginTop: '4px' }}>
            Prioritas: Perlu tinjauan admin wilayah
          </div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #EF4444' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            <span>BUTUH REVISI</span>
            <AlertTriangle size={16} color="#EF4444" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginTop: '6px' }}>
            {needsRevisionList.length} Entitas
          </div>
          <div style={{ fontSize: '0.72rem', color: '#F87171', marginTop: '4px' }}>
            Menunggu perbaikan surveyor
          </div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #10B981' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            <span>RIWAYAT KEPUTUSAN</span>
            <ShieldCheck size={16} color="#10B981" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginTop: '6px' }}>
            {verificationLogs.length} Log
          </div>
          <div style={{ fontSize: '0.72rem', color: '#34D399', marginTop: '4px' }}>
            Tercatat di audit trail
          </div>
        </div>
      </div>

      {/* Main Verification Grid */}
      <div className={selectedLoc ? 'responsive-queue-grid' : ''} style={!selectedLoc ? { display: 'grid', gridTemplateColumns: '1fr', gap: '20px' } : undefined}>
        {/* Pending Submissions Table */}
        <div className="card">
          <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.05rem', color: '#fff' }}>Daftar Antrian Submisi Kontributor</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Klik "Tinjau Data" untuk memeriksa</span>
          </div>

          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fasilitas & Tipe</th>
                  <th>Kontributor</th>
                  <th>Wilayah & Alamat</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'center' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {pendingList.concat(needsRevisionList).map(item => (
                  <tr key={item.id} style={{ background: selectedLoc?.id === item.id ? 'rgba(16, 185, 129, 0.08)' : undefined }}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#fff' }}>{item.name}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        {item.type} · {item.affiliations[0]?.ormas || '-'}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.82rem', color: '#CBD5E1' }}>{item.creatorName}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>{item.createdAt}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.address}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#38BDF8' }}>{item.lat}, {item.lng}</div>
                    </td>
                    <td>
                      <span className={`badge ${item.status === 'pending' ? 'badge-pending' : 'badge-revision'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        onClick={() => { setSelectedLoc(item); setReviewNote(''); }}
                        className="btn btn-primary"
                        style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                      >
                        <Eye size={12} />
                        <span>Tinjau</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Verification Inspector & Action Modal Card */}
        {selectedLoc && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px', border: '1px solid #10B981' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span className="badge badge-pending">MODUL VERIFIKASI (PRD 8.3)</span>
                <h3 style={{ fontSize: '1.15rem', color: '#fff', marginTop: '4px' }}>{selectedLoc.name}</h3>
              </div>
              <button onClick={() => setSelectedLoc(null)} className="btn btn-secondary" style={{ padding: '2px 8px' }}>✕</button>
            </div>

            {selectedLoc.photoUrl && (
              <img
                src={selectedLoc.photoUrl}
                alt={selectedLoc.name}
                style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)' }}
              />
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem' }}>
              <div style={{ padding: '8px 12px', background: 'rgba(0,0,0,0.3)', borderRadius: '6px' }}>
                <div style={{ color: 'var(--text-muted)' }}>📍 <strong>Koordinat:</strong> {selectedLoc.lat}, {selectedLoc.lng}</div>
                <div style={{ color: 'var(--text-muted)', marginTop: '4px' }}>🏠 <strong>Alamat:</strong> {selectedLoc.address}</div>
                <div style={{ color: 'var(--text-muted)', marginTop: '4px' }}>👥 <strong>Diajukan oleh:</strong> {selectedLoc.creatorName}</div>
              </div>

              {/* Catatan Verifikator */}
              <div className="input-group" style={{ margin: 0 }}>
                <label className="input-label">Catatan Hasil Verifikasi & Alasan:</label>
                <textarea
                  rows={3}
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="Contoh: Koordinat tepat sesuai citra satelit, fasilitas terkonfirmasi valid..."
                  className="input-control"
                />
              </div>

              {/* Action Buttons (Approve / Request Revision / Reject) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                <button
                  onClick={() => handleAction('verified')}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '10px' }}
                >
                  <CheckCircle2 size={16} />
                  <span>Setujui (Tayang ke Peta Publik)</span>
                </button>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    onClick={() => handleAction('needs_revision')}
                    className="btn btn-secondary"
                    style={{ borderColor: '#F59E0B', color: '#FBBF24' }}
                  >
                    <AlertTriangle size={14} />
                    <span>Minta Revisi</span>
                  </button>

                  <button
                    onClick={() => handleAction('rejected')}
                    className="btn btn-danger"
                  >
                    <XCircle size={14} />
                    <span>Tolak Data</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Audit Log Table (PRD Section 8.3 & ERD verification_logs) */}
      <div className="card">
        <h3 style={{ fontSize: '1rem', color: '#fff', marginBottom: '12px' }}>
          Riwayat Log Verifikasi Terkini (Database `verification_logs`)
        </h3>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Nama Entitas</th>
                <th>Verifikator / Aktor</th>
                <th>Keputusan (Action)</th>
                <th>Catatan Verifikasi</th>
              </tr>
            </thead>
            <tbody>
              {verificationLogs.map(log => (
                <tr key={log.id}>
                  <td style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontFamily: 'monospace' }}>{log.createdAt}</td>
                  <td style={{ fontWeight: 600 }}>{log.locationName}</td>
                  <td style={{ color: '#38BDF8' }}>{log.actorName}</td>
                  <td>
                    <span className={`badge ${log.newStatus === 'verified' ? 'badge-verified' : log.newStatus === 'needs_revision' ? 'badge-pending' : 'badge-revision'}`}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{log.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
