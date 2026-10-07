import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Map, 
  Layers, 
  Database, 
  PlusCircle, 
  Bot, 
  BarChart3, 
  Users, 
  Settings, 
  Building,
  GraduationCap,
  BookOpen,
  PieChart,
  UserCheck,
  FileSpreadsheet,
  Globe,
  Sliders,
  Clock,
  Compass,
  ShieldCheck
} from 'lucide-react';
import { MenuId, UserRole, MENU_PATHS } from '../types';

interface SidebarProps {
  collapsed: boolean;
  currentUserRole: UserRole;
  mobileOpen: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  currentUserRole,
  mobileOpen,
  onCloseMobile
}) => {
  const location = useLocation();

  // Role-specific granular filtering (PRD Section 6.1 & 6.2)
  // Superadmin & Admin Nasional: Akses Nasional
  // Admin Provinsi: 1 Provinsi (Deep dive provinsi, kabkota, kecamatan, desa)
  // Admin Kab/Kota: 1 Kab/Kota (Deep dive kabkota, kecamatan, desa saja, TIDAK MUNCUL Ringkasan Nasional / Bedah Provinsi)
  // Kontributor: Hanya tambah & edit lokasi, direktori & peta (TIDAK MUNCUL Deep-dive, Verifikasi, AI BI, Pengguna)
  // Viewer: Hanya Peta & Direktori (Read only, TIDAK MUNCUL Kontribusi, AI BI, Admin, Export)

  const isNational = ['superadmin', 'admin_nasional'].includes(currentUserRole);
  const isProvinsi = currentUserRole === 'admin_provinsi';
  const isKabKota = currentUserRole === 'admin_kabkota';
  const isKontributor = currentUserRole === 'kontributor';
  const isViewer = currentUserRole === 'viewer';

  const menuSections = [
    {
      title: 'PETA WILAYAH',
      icon: <Globe size={13} />,
      items: [
        { id: 'peta_masjid' as MenuId, label: 'Peta Masjid', icon: <Building size={16} /> },
        { id: 'peta_sekolah' as MenuId, label: 'Peta Sekolah (SD-SMA/SMK/MA)', icon: <GraduationCap size={16} /> },
        { id: 'peta_universitas' as MenuId, label: 'Peta Kampus & Universitas', icon: <GraduationCap size={16} /> },
        { id: 'peta_pesantren' as MenuId, label: 'Peta Pesantren', icon: <BookOpen size={16} /> },
        { id: 'peta_bisnis' as MenuId, label: 'Peta Lembaga Bisnis & UMK', icon: <Building size={16} /> },
        { id: 'peta_ngo' as MenuId, label: 'Peta Lembaga NGO / LAZ', icon: <Building size={16} /> },
      ]
    },
    {
      title: isKabKota ? 'DEEP-DIVE KABUPATEN' : isProvinsi ? 'DEEP-DIVE PROVINSI' : 'DEEP-DIVE WILAYAH',
      icon: <Compass size={13} />,
      items: [
        // Ringkasan Nasional & Bedah Provinsi HANYA muncul untuk level nasional & provinsi
        ...((isNational) ? [{ id: 'deep_nasional' as MenuId, label: 'Ringkasan Nasional', icon: <Layers size={16} /> }] : []),
        ...((isNational || isProvinsi) ? [{ id: 'deep_provinsi' as MenuId, label: 'Bedah Provinsi', icon: <Layers size={16} /> }] : []),
        ...((!isKontributor && !isViewer) ? [
          { id: 'deep_kabkota' as MenuId, label: 'Bedah Kab / Kota', icon: <Layers size={16} /> },
          { id: 'deep_kecamatan' as MenuId, label: 'Bedah Kecamatan', icon: <Layers size={16} /> },
          { id: 'deep_desa' as MenuId, label: 'Bedah Desa / Kel', icon: <Layers size={16} /> },
        ] : []),
      ]
    },
    {
      title: 'DATA MASTER',
      icon: <Database size={13} />,
      items: [
        { id: 'dir_masjid' as MenuId, label: 'Direktori Masjid', icon: <Building size={16} /> },
        { id: 'dir_sekolah' as MenuId, label: 'Direktori Sekolah', icon: <GraduationCap size={16} /> },
        { id: 'dir_universitas' as MenuId, label: 'Direktori Kampus / PT', icon: <GraduationCap size={16} /> },
        { id: 'dir_pesantren' as MenuId, label: 'Direktori Pesantren', icon: <BookOpen size={16} /> },
        { id: 'dir_bisnis' as MenuId, label: 'Direktori Lembaga Bisnis', icon: <Building size={16} /> },
        { id: 'dir_ngo' as MenuId, label: 'Direktori Lembaga NGO / LAZ', icon: <Building size={16} /> },
      ]
    },
    {
      title: 'KONTRIBUSI & MARKING',
      icon: <PlusCircle size={13} />,
      items: [
        ...(!isViewer ? [{ id: 'kontribusi_tambah' as MenuId, label: 'Tambah Lokasi Baru', icon: <PlusCircle size={16} /> }] : []),
        ...(!isViewer && !isKontributor ? [{ id: 'kontribusi_antrian' as MenuId, label: 'Antrian Verifikasi', icon: <Clock size={16} />, badge: '3 Pending' }] : []),
      ]
    },
    {
      title: 'AI BUSINESS INTEL',
      icon: <Bot size={13} />,
      items: [
        ...(!isKontributor && !isViewer ? [{ id: 'ai_bi' as MenuId, label: 'Tanya AI (Natural Lang)', icon: <Bot size={16} />, badge: 'Claude 4.6' }] : []),
      ]
    },
    {
      title: 'ANALITIK & LAPORAN',
      icon: <BarChart3 size={13} />,
      items: [
        ...(isNational ? [{ id: 'analitik_agregat' as MenuId, label: 'Dashboard Agregat', icon: <PieChart size={16} /> }] : []),
        ...(!isKontributor && !isViewer ? [
          { id: 'analitik_wilayah' as MenuId, label: 'Statistik Wilayah', icon: <BarChart3 size={16} /> },
          { id: 'analitik_export' as MenuId, label: 'Export Data (CSV/PDF)', icon: <FileSpreadsheet size={16} /> },
        ] : []),
      ]
    },
    {
      title: 'KELOLA PENGGUNA',
      icon: <Users size={13} />,
      items: [
        ...(!isKontributor && !isViewer ? [
          { id: 'user_list' as MenuId, label: 'Daftar Pengguna', icon: <Users size={16} /> },
          { id: 'user_invite' as MenuId, label: 'Undang Kontributor', icon: <UserCheck size={16} /> },
          { id: 'user_logs' as MenuId, label: 'Log Aktivitas (Audit)', icon: <ShieldCheck size={16} /> },
        ] : []),
      ]
    },
    {
      title: 'PENGATURAN',
      icon: <Settings size={13} />,
      items: [
        { id: 'pengaturan_profil' as MenuId, label: 'Profil Saya', icon: <Settings size={16} /> },
        ...(currentUserRole === 'superadmin' ? [{ id: 'pengaturan_sistem' as MenuId, label: 'Konfigurasi Sistem', icon: <Sliders size={16} /> }] : []),
      ]
    }
  ].filter(section => section.items.length > 0);

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      {/* Brand Header */}
      <div className="sidebar-header">
        <Link to="/peta/masjid" className="sidebar-logo-area" style={{ textDecoration: 'none' }}>
          <div className="logo-badge">
            <Building size={20} />
          </div>
          {!collapsed && (
            <div>
              <div className="logo-text-title">SPSN</div>
              <div className="logo-text-subtitle">Pemetaan Spasial Nasional</div>
            </div>
          )}
        </Link>
      </div>

      {/* Nav Content */}
      <div className="sidebar-content">
        {menuSections.map((sec, idx) => (
          <div key={idx} style={{ marginBottom: '14px' }}>
            {!collapsed && (
              <div className="nav-section-title">
                {sec.icon}
                <span>{sec.title}</span>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              {sec.items.map(item => {
                const itemPath = MENU_PATHS[item.id];
                const isActive = location.pathname === itemPath;

                return (
                  <Link
                    key={item.id}
                    to={itemPath}
                    onClick={() => onCloseMobile && onCloseMobile()}
                    title={collapsed ? item.label : undefined}
                    className={`nav-btn ${isActive ? 'active' : ''}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {!collapsed && (
                      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                        <span>{item.label}</span>
                        {item.badge && (
                          <span style={{ 
                            fontSize: '0.65rem', 
                            padding: '2px 6px', 
                            borderRadius: '10px', 
                            background: item.badge.includes('Claude') ? 'rgba(99, 102, 241, 0.25)' : 'rgba(245, 158, 11, 0.25)',
                            color: item.badge.includes('Claude') ? '#A5B4FC' : '#FBBF24',
                            fontWeight: 700
                          }}>
                            {item.badge}
                          </span>
                        )}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Status */}
      {!collapsed && (
        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }}></span>
            <span>OSM & DB Server Connected</span>
          </div>
        </div>
      )}
    </aside>
  );
};
