// Types strictly matching PRD & ERD schemas

export type UserRole = 
  | 'superadmin' 
  | 'admin_nasional' 
  | 'admin_provinsi' 
  | 'admin_kabkota' 
  | 'kontributor' 
  | 'viewer';

export interface User {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  regionCode?: string;
  regionName?: string;
  phone?: string;
  isActive: boolean;
  avatar?: string;
}

export type POIType = 'mosque' | 'school' | 'pesantren' | 'university' | 'business' | 'ngo';
export type POIStatus = 'pending' | 'verified' | 'rejected' | 'needs_revision';
export type OrmasAffiliation = 'NU' | 'Muhammadiyah' | 'Salafi' | 'Persis' | 'Hidayatullah' | 'Tarbiyah' | 'LDII' | 'Lainnya';
export type SchoolSector = 'negeri' | 'swasta';
export type EducationLevel = 'sd' | 'smp' | 'sma' | 'smk' | 'mi' | 'mts' | 'ma' | 'kampus';
export type BusinessScale = 'mikro' | 'kecil' | 'menengah' | 'besar'; // UMK - Usaha Besar
export type BusinessRevenueRange = 'lt_300m' | '300m_2_5b' | '2_5b_50b' | 'gt_50b'; // Omzet range
export type BusinessSector = 'kuliner' | 'retail' | 'pertanian' | 'jasa' | 'koperasi' | 'manufaktur' | 'digital';
export type NGOCategory = 'laz' | 'bmt' | 'kemanusiaan' | 'tanggap_bencana' | 'advokasi' | 'pendidikan';

export interface Region {
  code: string;
  parentCode: string | null;
  name: string;
  level: 1 | 2 | 3 | 4; // 1: Provinsi, 2: Kab/Kota, 3: Kecamatan, 4: Desa
  type: 'provinsi' | 'kabupaten' | 'kota' | 'kecamatan' | 'desa' | 'kelurahan';
  lat: number;
  lng: number;
  population?: number;
  stats?: {
    mosques: number;
    schools: number;
    pesantrens: number;
    universities?: number;
    businesses?: number;
    verifiedPct: number;
  };
}

export interface LocationItem {
  id: number;
  regionCode: string;
  type: POIType;
  name: string;
  address: string;
  lat: number;
  lng: number;
  status: POIStatus;
  source: 'osm_import' | 'kemenag_import' | 'kemendikbud_import' | 'contributor';
  externalRef?: string;
  phone?: string;
  email?: string;
  capacity?: number;
  yearEstablished?: number;
  description?: string;
  hasPhoto: boolean;
  photoUrl?: string;
  // Specific metadata for School & University
  sector?: SchoolSector; // 'negeri' | 'swasta'
  level?: EducationLevel; // 'sd' | 'smp' | 'sma' | 'smk' | 'mi' | 'mts' | 'ma' | 'kampus'
  accreditation?: 'A' | 'B' | 'C' | 'Unggul' | 'Baik Sekali' | 'Belum Terakreditasi';
  // Specific metadata for Business / Usaha Umat
  businessScale?: BusinessScale; // 'mikro' | 'kecil' | 'menengah' | 'besar'
  businessRevenue?: BusinessRevenueRange; // Omzet tahunan
  businessRevenueText?: string; // Teks nominal omset riil (cth: 'Rp 180 Juta / tahun')
  businessSector?: BusinessSector;
  // Specific metadata for NGO / LAZ / Lembaga Kemanusiaan
  ngoCategory?: NGOCategory; // 'laz' | 'bmt' | 'kemanusiaan' | 'tanggap_bencana' | 'advokasi' | 'pendidikan'
  legalStatus?: string; // SK Kemenag, Kemenkumham, BAZNAS
  operationalReach?: 'nasional' | 'provinsi' | 'kabupaten' | 'internasional';
  createdBy: number;
  creatorName: string;
  verifiedBy?: number;
  verifierName?: string;
  verifiedAt?: string;
  rejectionNote?: string;
  createdAt: string;
  affiliations: {
    ormas: OrmasAffiliation;
    subOrmas?: string;
    networkTag?: string;
    confidence: 'confirmed' | 'indicative' | 'unverified';
  }[];
  attributes: {
    key: string;
    value: string;
  }[];
}

export interface VerificationLog {
  id: number;
  locationId: number;
  locationName: string;
  actorId: number;
  actorName: string;
  action: 'submitted' | 'approved' | 'rejected' | 'needs_revision';
  oldStatus?: POIStatus;
  newStatus: POIStatus;
  note: string;
  createdAt: string;
}

export interface ActivityLog {
  id: number;
  userId: number;
  userName: string;
  action: string;
  entityType: 'location' | 'user' | 'region' | 'photo' | 'ai_bi';
  entityId?: number;
  ipAddress: string;
  payload?: any;
  createdAt: string;
}

export type MenuId =
  | 'peta_masjid'
  | 'peta_sekolah'
  | 'peta_pesantren'
  | 'peta_universitas'
  | 'peta_bisnis'
  | 'peta_ngo'
  | 'deep_nasional'
  | 'deep_provinsi'
  | 'deep_kabkota'
  | 'deep_kecamatan'
  | 'deep_desa'
  | 'dir_masjid'
  | 'dir_sekolah'
  | 'dir_pesantren'
  | 'dir_universitas'
  | 'dir_bisnis'
  | 'dir_ngo'
  | 'kontribusi_tambah'
  | 'kontribusi_edit'
  | 'kontribusi_antrian'
  | 'ai_bi'
  | 'analitik_agregat'
  | 'analitik_wilayah'
  | 'analitik_trend'
  | 'analitik_export'
  | 'user_list'
  | 'user_invite'
  | 'user_logs'
  | 'pengaturan_profil'
  | 'pengaturan_notif'
  | 'pengaturan_sistem';

export const MENU_PATHS: Record<MenuId, string> = {
  peta_masjid: '/peta/masjid',
  peta_sekolah: '/peta/sekolah',
  peta_pesantren: '/peta/pesantren',
  peta_universitas: '/peta/universitas',
  peta_bisnis: '/peta/bisnis',
  peta_ngo: '/peta/ngo',
  deep_nasional: '/deep-dive/nasional',
  deep_provinsi: '/deep-dive/provinsi',
  deep_kabkota: '/deep-dive/kabkota',
  deep_kecamatan: '/deep-dive/kecamatan',
  deep_desa: '/deep-dive/desa',
  dir_masjid: '/direktori/masjid',
  dir_sekolah: '/direktori/sekolah',
  dir_pesantren: '/direktori/pesantren',
  dir_universitas: '/direktori/universitas',
  dir_bisnis: '/direktori/bisnis',
  dir_ngo: '/direktori/ngo',
  kontribusi_tambah: '/kontribusi/tambah',
  kontribusi_edit: '/kontribusi/edit',
  kontribusi_antrian: '/kontribusi/antrian',
  ai_bi: '/ai-bi/tanya',
  analitik_agregat: '/analitik/agregat',
  analitik_wilayah: '/analitik/wilayah',
  analitik_trend: '/analitik/trend',
  analitik_export: '/analitik/export',
  user_list: '/pengguna/daftar',
  user_invite: '/pengguna/undang',
  user_logs: '/pengguna/log',
  pengaturan_profil: '/pengaturan/profil',
  pengaturan_notif: '/pengaturan/notifikasi',
  pengaturan_sistem: '/pengaturan/sistem',
};
