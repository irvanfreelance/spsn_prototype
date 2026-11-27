import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { MapViewPage } from './pages/MapViewPage';
import { DeepDivePage } from './pages/DeepDivePage';
import { DirectoryPage } from './pages/DirectoryPage';
import { ContributionAddPage } from './pages/ContributionAddPage';
import { VerificationQueuePage } from './pages/VerificationQueuePage';
import { AiBiPage } from './pages/AiBiPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { UserManagementPage } from './pages/UserManagementPage';
import { SettingsPage } from './pages/SettingsPage';

import { 
  UserRole, 
  User, 
  LocationItem, 
  Region, 
  VerificationLog, 
  ActivityLog 
} from './types';

import { 
  INITIAL_USERS, 
  REGIONS_DATA, 
  INITIAL_LOCATIONS, 
  INITIAL_VERIFICATION_LOGS, 
  INITIAL_ACTIVITY_LOGS 
} from './data/mockData';

import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';

function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  // Navigation & UI state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // App dataset state
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]); // Default: Superadmin
  const [regions, setRegions] = useState<Region[]>(REGIONS_DATA);
  const [locations, setLocations] = useState<LocationItem[]>(INITIAL_LOCATIONS);
  const [verificationLogs, setVerificationLogs] = useState<VerificationLog[]>(INITIAL_VERIFICATION_LOGS);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(INITIAL_ACTIVITY_LOGS);

  // Toggle theme handler
  const handleToggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Switch role handler for simulation (PRD Section 6 RBAC Matrix)
  const handleRoleChange = (newRole: UserRole) => {
    const matchedUser = users.find(u => u.role === newRole) || {
      ...currentUser,
      role: newRole,
      name: `Simulasi (${newRole})`
    };
    setCurrentUser(matchedUser);

    // Direct role redirection rules
    if (newRole === 'viewer') {
      // Viewer cannot add, verify, or access admin / AI BI
      if (['/kontribusi/tambah', '/kontribusi/antrian', '/ai-bi/tanya', '/pengguna/daftar', '/pengguna/undang', '/pengguna/log', '/pengaturan/sistem'].some(p => location.pathname.startsWith(p))) {
        navigate('/peta/masjid');
      }
    } else if (newRole === 'kontributor') {
      // Contributor can only add/edit, no verification queue or admin settings
      if (['/kontribusi/antrian', '/ai-bi/tanya', '/pengguna/daftar', '/pengguna/undang', '/pengguna/log', '/pengaturan/sistem'].some(p => location.pathname.startsWith(p))) {
        navigate('/kontribusi/tambah');
      }
    } else if (newRole === 'admin_kabkota' || newRole === 'admin_provinsi') {
      // Local admins cannot access superadmin system configuration
      if (location.pathname === '/pengaturan/sistem') {
        navigate('/deep-dive/provinsi');
      }
    }
  };

  // Add new location from contributor form
  const handleAddLocation = (newLoc: LocationItem) => {
    setLocations(prev => [newLoc, ...prev]);

    const newActLog: ActivityLog = {
      id: Date.now(),
      userId: currentUser.id,
      userName: currentUser.name,
      action: 'location.create',
      entityType: 'location',
      entityId: newLoc.id,
      ipAddress: '180.252.110.14',
      payload: { name: newLoc.name, type: newLoc.type, status: 'pending' },
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    setActivityLogs(prev => [newActLog, ...prev]);
  };

  // Verify submission from verification queue
  const handleVerifyLocation = (locationId: number, status: 'verified' | 'rejected' | 'needs_revision', note: string) => {
    const targetLoc = locations.find(l => l.id === locationId);
    if (!targetLoc) return;

    setLocations(prev => prev.map(loc => {
      if (loc.id === locationId) {
        return {
          ...loc,
          status,
          verifiedBy: currentUser.id,
          verifierName: currentUser.name,
          verifiedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
          rejectionNote: status !== 'verified' ? note : undefined
        };
      }
      return loc;
    }));

    const newLog: VerificationLog = {
      id: Date.now(),
      locationId,
      locationName: targetLoc.name,
      actorId: currentUser.id,
      actorName: `${currentUser.name} (${currentUser.role})`,
      action: status === 'verified' ? 'approved' : status === 'rejected' ? 'rejected' : 'needs_revision',
      oldStatus: targetLoc.status,
      newStatus: status,
      note,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    setVerificationLogs(prev => [newLog, ...prev]);

    const actLog: ActivityLog = {
      id: Date.now() + 1,
      userId: currentUser.id,
      userName: currentUser.name,
      action: `location.verify.${status}`,
      entityType: 'location',
      entityId: locationId,
      ipAddress: '118.99.112.5',
      payload: { note, oldStatus: targetLoc.status, newStatus: status },
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    setActivityLogs(prev => [actLog, ...prev]);
  };

  // Add user from invite form
  const handleAddUser = (newUser: User) => {
    setUsers(prev => [newUser, ...prev]);

    const actLog: ActivityLog = {
      id: Date.now(),
      userId: currentUser.id,
      userName: currentUser.name,
      action: 'user.invite',
      entityType: 'user',
      entityId: newUser.id,
      ipAddress: '36.88.24.90',
      payload: { invitedEmail: newUser.email, role: newUser.role },
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    setActivityLogs(prev => [actLog, ...prev]);
  };

  return (
    <div className="app-container">
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="mobile-sidebar-backdrop"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar with real Links and responsive toggle */}
      <Sidebar
        collapsed={sidebarCollapsed}
        currentUserRole={currentUser.role}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Viewport */}
      <main className="main-viewport">
        {/* Top Navbar with Role Switcher & Theme Toggle */}
        <TopNavbar
          currentUser={currentUser}
          onRoleChange={handleRoleChange}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onToggleSidebar={() => {
            if (window.innerWidth <= 900) {
              setMobileSidebarOpen(!mobileSidebarOpen);
            } else {
              setSidebarCollapsed(!sidebarCollapsed);
            }
          }}
        />

        {/* Scrollable Page Body with React Router Routes (Distinct URL per menu) */}
        <div className="page-scroll-area">
          <Routes>
            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/peta/masjid" replace />} />

            {/* 1. PETA NASIONAL */}
            <Route path="/peta/masjid" element={<MapViewPage type="mosque" locations={locations} currentUser={currentUser} />} />
            <Route path="/peta/sekolah" element={<MapViewPage type="school" locations={locations} currentUser={currentUser} />} />
            <Route path="/peta/universitas" element={<MapViewPage type="university" locations={locations} currentUser={currentUser} />} />
            <Route path="/peta/pesantren" element={<MapViewPage type="pesantren" locations={locations} currentUser={currentUser} />} />
            <Route path="/peta/bisnis" element={<MapViewPage type="business" locations={locations} currentUser={currentUser} />} />
            <Route path="/peta/ngo" element={<MapViewPage type="ngo" locations={locations} currentUser={currentUser} />} />

            {/* 2. DEEP-DIVE WILAYAH */}
            <Route path="/deep-dive/nasional" element={<DeepDivePage level={1} regions={regions} locations={locations} />} />
            <Route path="/deep-dive/provinsi" element={<DeepDivePage level={1} regions={regions} locations={locations} />} />
            <Route path="/deep-dive/kabkota" element={<DeepDivePage level={2} regions={regions} locations={locations} />} />
            <Route path="/deep-dive/kecamatan" element={<DeepDivePage level={3} regions={regions} locations={locations} />} />
            <Route path="/deep-dive/desa" element={<DeepDivePage level={4} regions={regions} locations={locations} />} />

            {/* 3. DATA MASTER */}
            <Route path="/direktori/masjid" element={<DirectoryPage type="mosque" locations={locations} regions={regions} currentUser={currentUser} onAddNew={() => navigate('/kontribusi/tambah')} />} />
            <Route path="/direktori/sekolah" element={<DirectoryPage type="school" locations={locations} regions={regions} currentUser={currentUser} onAddNew={() => navigate('/kontribusi/tambah')} />} />
            <Route path="/direktori/universitas" element={<DirectoryPage type="university" locations={locations} regions={regions} currentUser={currentUser} onAddNew={() => navigate('/kontribusi/tambah')} />} />
            <Route path="/direktori/pesantren" element={<DirectoryPage type="pesantren" locations={locations} regions={regions} currentUser={currentUser} onAddNew={() => navigate('/kontribusi/tambah')} />} />
            <Route path="/direktori/bisnis" element={<DirectoryPage type="business" locations={locations} regions={regions} currentUser={currentUser} onAddNew={() => navigate('/kontribusi/tambah')} />} />
            <Route path="/direktori/ngo" element={<DirectoryPage type="ngo" locations={locations} regions={regions} currentUser={currentUser} onAddNew={() => navigate('/kontribusi/tambah')} />} />

            {/* 4. KONTRIBUSI & MARKING */}
            <Route 
              path="/kontribusi/tambah" 
              element={
                <ContributionAddPage
                  currentUser={currentUser}
                  regions={regions}
                  existingLocations={locations}
                  onAddLocation={handleAddLocation}
                  onNavigateToQueue={() => navigate('/kontribusi/antrian')}
                />
              } 
            />
            <Route path="/kontribusi/edit" element={<DirectoryPage type="mosque" locations={locations} regions={regions} currentUser={currentUser} onAddNew={() => navigate('/kontribusi/tambah')} />} />
            <Route 
              path="/kontribusi/antrian" 
              element={
                <VerificationQueuePage
                  currentUser={currentUser}
                  locations={locations}
                  verificationLogs={verificationLogs}
                  onVerify={handleVerifyLocation}
                />
              } 
            />

            {/* 5. AI BI */}
            <Route path="/ai-bi/tanya" element={<AiBiPage />} />

            {/* 6. ANALITIK & LAPORAN */}
            <Route path="/analitik/agregat" element={<AnalyticsPage locations={locations} regions={regions} currentUser={currentUser} initialSubTab="agregat" />} />
            <Route path="/analitik/wilayah" element={<AnalyticsPage locations={locations} regions={regions} currentUser={currentUser} initialSubTab="wilayah" />} />
            <Route path="/analitik/trend" element={<AnalyticsPage locations={locations} regions={regions} currentUser={currentUser} initialSubTab="wilayah" />} />
            <Route path="/analitik/export" element={<AnalyticsPage locations={locations} regions={regions} currentUser={currentUser} initialSubTab="export" />} />

            {/* 7. KELOLA PENGGUNA */}
            <Route path="/pengguna/daftar" element={<UserManagementPage users={users} activityLogs={activityLogs} initialSubTab="list" onAddUser={handleAddUser} />} />
            <Route path="/pengguna/undang" element={<UserManagementPage users={users} activityLogs={activityLogs} initialSubTab="invite" onAddUser={handleAddUser} />} />
            <Route path="/pengguna/log" element={<UserManagementPage users={users} activityLogs={activityLogs} initialSubTab="logs" onAddUser={handleAddUser} />} />

            {/* 8. PENGATURAN */}
            <Route path="/pengaturan/profil" element={<SettingsPage currentUser={currentUser} isSystemConfig={false} />} />
            <Route path="/pengaturan/notifikasi" element={<SettingsPage currentUser={currentUser} isSystemConfig={false} />} />
            <Route path="/pengaturan/sistem" element={<SettingsPage currentUser={currentUser} isSystemConfig={true} />} />

            {/* Catch-all fallback */}
            <Route path="*" element={<Navigate to="/peta/masjid" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
