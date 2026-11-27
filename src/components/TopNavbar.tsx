import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Shield, Sun, Moon } from 'lucide-react';
import { User, UserRole, MenuId, MENU_PATHS } from '../types';

interface TopNavbarProps {
  currentUser: User;
  onRoleChange: (role: UserRole) => void;
  onToggleSidebar: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

const MENU_TITLES: Record<MenuId, { title: string; subtitle: string }> = {
  peta_masjid: { title: 'Peta Spasial Masjid Nasional', subtitle: 'Distribusi dan sebaran masjid di seluruh Indonesia' },
  peta_sekolah: { title: 'Peta Lembaga Pendidikan & Madrasah', subtitle: 'Pemetaan sebaran SD, SMP, SMA, SMK, MI, MTs, MA (Negeri & Swasta)' },
  peta_universitas: { title: 'Peta Perguruan Tinggi & Kampus', subtitle: 'Pemetaan PTN dan PTS berbasis keagamaan dan umum' },
  peta_pesantren: { title: 'Peta Pondok Pesantren Nasional', subtitle: 'Sebaran pesantren salaf & modern berbasis EMIS & OSM' },
  peta_bisnis: { title: 'Peta Spasial Lembaga Bisnis & Usaha', subtitle: 'Pemetaan potensi ekonomi jamaah dari skala mikro hingga usaha besar' },
  peta_ngo: { title: 'Peta Lembaga NGO / LAZ / Kemanusiaan', subtitle: 'Pemetaan lembaga filantropi, zakat, wakaf, dan kebencanaan' },
  deep_nasional: { title: 'Deep-Dive: Ringkasan Nasional', subtitle: 'Analisis agregat tingkat 34 provinsi dan kepadatan fasilitas' },
  deep_provinsi: { title: 'Deep-Dive: Bedah Provinsi', subtitle: 'Eksplorasi hierarki kabupaten/kota dalam cakupan provinsi' },
  deep_kabkota: { title: 'Deep-Dive: Bedah Kabupaten / Kota', subtitle: 'Rincian wilayah setingkat kabupaten dengan rasio jemaah' },
  deep_kecamatan: { title: 'Deep-Dive: Bedah Kecamatan', subtitle: 'Tingkat kecamatan (kapanewon/kemantren) & konsentrasi ormas' },
  deep_desa: { title: 'Deep-Dive: Bedah Desa / Kelurahan', subtitle: 'Level granular terendah (Level 4) basis referensi Kemendagri' },
  dir_masjid: { title: 'Direktori Data Master: Masjid', subtitle: 'Pencarian, filtering afiliasi ormas, dan detail DKM' },
  dir_sekolah: { title: 'Direktori Data Master: Sekolah & Madrasah', subtitle: 'Daftar sekolah dengan jenjang SD-SMA, MI-MA, Negeri/Swasta & akreditasi' },
  dir_universitas: { title: 'Direktori Data Master: Kampus / Perguruan Tinggi', subtitle: 'Daftar universitas, institut, dan sekolah tinggi (PTN/PTS)' },
  dir_pesantren: { title: 'Direktori Data Master: Pesantren', subtitle: 'Daftar pondok pesantren dengan santri mukim & kyai pengasuh' },
  dir_bisnis: { title: 'Direktori Data Master: Lembaga Bisnis & Usaha', subtitle: 'Daftar pemetaan usaha mikro, kecil, menengah, dan korporasi besar' },
  dir_ngo: { title: 'Direktori Data Master: Lembaga NGO & LAZ', subtitle: 'Daftar lembaga amil zakat, ormas kemanusiaan, dan relawan bencana' },
  kontribusi_tambah: { title: 'Kontribusi: Tambah Lokasi Baru', subtitle: 'Formulir input lapangan dan geocoding pin peta mandiri' },
  kontribusi_edit: { title: 'Kontribusi: Edit Lokasi', subtitle: 'Perbaikan atribut data kultural dan pembaharuan foto' },
  kontribusi_antrian: { title: 'Antrian Verifikasi Data', subtitle: 'Tinjau submisi kontributor lapangan sebelum tayang publik' },
  ai_bi: { title: 'AI Business Intelligence (Natural Language)', subtitle: 'Tanya jawab real-time analitik data spasial bertenaga Claude 4.6' },
  analitik_agregat: { title: 'Dashboard Agregat & KPI', subtitle: 'Ringkasan rasio terverifikasi, persentase ormas & coverage' },
  analitik_wilayah: { title: 'Statistik Per Wilayah', subtitle: 'Komparasi densitas masjid dan lembaga pendidikan' },
  analitik_trend: { title: 'Tren & Pertumbuhan Data', subtitle: 'Kecepatan pemetaan berkala mingguan dan bulanan' },
  analitik_export: { title: 'Ekspor Data & Laporan Resmi', subtitle: 'Download format GeoJSON, CSV, Excel, atau cetak ringkasan PDF' },
  user_list: { title: 'Manajemen Pengguna & Relawan', subtitle: 'Daftar admin, verifikator, dan kontributor terdaftar' },
  user_invite: { title: 'Undang Kontributor Daerah', subtitle: 'Aktivasi akun relawan pemetaan per wilayah tugas' },
  user_logs: { title: 'Log Aktivitas Sistem (Audit Trail)', subtitle: 'Pencatatan mutasi data, login, dan aksi pengguna' },
  pengaturan_profil: { title: 'Pengaturan Profil Pengguna', subtitle: 'Informasi personal, kata sandi, dan wilayah binaan' },
  pengaturan_notif: { title: 'Notifikasi & Pemberitahuan', subtitle: 'Pengaturan alert perubahan status data dan verifikasi' },
  pengaturan_sistem: { title: 'Konfigurasi Sistem Global (Superadmin)', subtitle: 'Pengaturan koneksi API Neon Postgres, Cloudflare R2, dan OSM' },
};

export const TopNavbar: React.FC<TopNavbarProps> = ({
  currentUser,
  onRoleChange,
  onToggleSidebar,
  theme,
  onToggleTheme,
}) => {
  const location = useLocation();

  // Find matching menu from current pathname
  const activeEntry = Object.entries(MENU_PATHS).find(([_, path]) => path === location.pathname);
  const activeMenuId = activeEntry ? (activeEntry[0] as MenuId) : 'peta_masjid';
  const currentInfo = MENU_TITLES[activeMenuId] || { title: 'SPSN Platform', subtitle: 'Sistem Pemetaan Spasial Nasional' };

  return (
    <header className="top-navbar">
      {/* Left Area: Toggle & Titles */}
      <div className="navbar-left">
        <button 
          onClick={onToggleSidebar}
          className="toggle-sidebar-btn" 
          title="Buka / Tutup Sidebar"
          id="btn-toggle-sidebar"
        >
          <Menu size={18} />
        </button>

        <div className="page-breadcrumb">
          <h1 className="page-title">{currentInfo.title}</h1>
          <span className="page-subtitle">{currentInfo.subtitle}</span>
        </div>
      </div>

      {/* Right Area: Theme Toggle, Role Switcher & User Profile */}
      <div className="navbar-right">
        {/* Dark / Light Mode Toggle Button */}
        <button
          onClick={onToggleTheme}
          className="theme-toggle-btn"
          title={theme === 'dark' ? 'Ganti ke Mode Terang (Light Mode)' : 'Ganti ke Mode Gelap (Dark Mode)'}
          id="btn-theme-toggle"
        >
          {theme === 'dark' ? (
            <Sun size={18} color="#FBBF24" />
          ) : (
            <Moon size={18} color="#6366F1" />
          )}
        </button>

        {/* Role Switcher (Simulasi Sesuai Request) */}
        <div className="role-switcher-card" title="Ganti Peran Pengguna untuk Simulasi Akses Fitur">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Shield size={16} color="#10B981" />
            <span className="role-label-text" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
              Role:
            </span>
          </div>

          <select
            value={currentUser.role}
            onChange={(e) => onRoleChange(e.target.value as UserRole)}
            className="role-switcher-select"
            id="role-switcher-select"
          >
            <option value="superadmin">Super Administrator (Pusat)</option>
            <option value="admin_nasional">Admin Nasional</option>
            <option value="admin_provinsi">Admin Provinsi (DIY)</option>
            <option value="admin_kabkota">Admin Kab/Kota (Sleman/Bantul)</option>
            <option value="kontributor">Kontributor Lapangan</option>
            <option value="viewer">Viewer (Penonton/Tamu)</option>
          </select>
        </div>

        {/* User Info Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: '8px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #1E293B, #0F172A)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.85rem',
            color: '#34D399'
          }}>
            {currentUser.name.charAt(0)}
          </div>
          <div className="navbar-user-info" style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)', lineHeight: 1.2 }}>
              {currentUser.name}
            </span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              {currentUser.regionName ? `${currentUser.regionName}` : 'Nasional'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
