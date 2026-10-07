import React from 'react';
import { Region, UserRole } from '../types';
import { MapPin, Layers, X } from 'lucide-react';

export interface CascadingFilterState {
  provinceCode: string;
  kabKotaCode: string;
  kecamatanCode: string;
  desaCode: string;
}

interface CascadingRegionFilterProps {
  userRole: UserRole;
  regions: Region[];
  filterState: CascadingFilterState;
  onChange: (newState: CascadingFilterState) => void;
  compact?: boolean;
}

export const CascadingRegionFilter: React.FC<CascadingRegionFilterProps> = ({
  userRole,
  regions,
  filterState,
  onChange,
  compact = false
}) => {
  const isNationalOrSuper = ['superadmin', 'admin_nasional', 'viewer', 'kontributor'].includes(userRole);
  const isProvinsi = userRole === 'admin_provinsi';
  const isKabKota = userRole === 'admin_kabkota';

  // Extract levels from dataset
  const provinces = regions.filter(r => r.level === 1);
  
  // Available Kab/Kota based on selected Province (or locked province for admin_provinsi)
  const effectiveProvince = isProvinsi ? '34' : isKabKota ? '34' : filterState.provinceCode;
  const kabKotas = regions.filter(r => r.level === 2 && (effectiveProvince ? r.parentCode === effectiveProvince : true));

  // Available Kecamatan based on selected Kab/Kota (or locked kabkota for admin_kabkota)
  const effectiveKabKota = isKabKota ? (filterState.kabKotaCode || '34.04') : filterState.kabKotaCode;
  const kecamatans = regions.filter(r => r.level === 3 && (effectiveKabKota ? r.parentCode === effectiveKabKota : effectiveProvince ? r.parentCode?.startsWith(effectiveProvince) : true));

  // Available Desa based on selected Kecamatan
  const desas = regions.filter(r => r.level === 4 && (filterState.kecamatanCode ? r.parentCode === filterState.kecamatanCode : effectiveKabKota ? r.parentCode?.startsWith(effectiveKabKota) : true));

  const handleProvinceChange = (code: string) => {
    onChange({
      provinceCode: code,
      kabKotaCode: '',
      kecamatanCode: '',
      desaCode: ''
    });
  };

  const handleKabKotaChange = (code: string) => {
    onChange({
      ...filterState,
      kabKotaCode: code,
      kecamatanCode: '',
      desaCode: ''
    });
  };

  const handleKecamatanChange = (code: string) => {
    onChange({
      ...filterState,
      kecamatanCode: code,
      desaCode: ''
    });
  };

  const handleDesaChange = (code: string) => {
    onChange({
      ...filterState,
      desaCode: code
    });
  };

  const handleReset = () => {
    onChange({
      provinceCode: isProvinsi || isKabKota ? '34' : '',
      kabKotaCode: isKabKota ? '34.04' : '',
      kecamatanCode: '',
      desaCode: ''
    });
  };

  const hasActiveFilter = Boolean(
    (isNationalOrSuper && filterState.provinceCode) ||
    filterState.kabKotaCode ||
    filterState.kecamatanCode ||
    filterState.desaCode
  );

  return (
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: '8px',
      background: 'rgba(15, 23, 42, 0.6)',
      padding: compact ? '4px 8px' : '6px 12px',
      borderRadius: '8px',
      border: '1px solid var(--border-color)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#10B981', fontSize: '0.75rem', fontWeight: 700 }}>
        <Layers size={14} />
        <span>WILAYAH:</span>
      </div>

      {/* 1. LEVEL PROVINSI (Hanya bisa dipilih role superadmin/nasional, terkunci di role provinsi/kabkota) */}
      {isNationalOrSuper ? (
        <select
          value={filterState.provinceCode}
          onChange={(e) => handleProvinceChange(e.target.value)}
          className="input-control"
          style={{ fontSize: '0.78rem', height: '32px', minWidth: '130px', padding: '2px 8px' }}
        >
          <option value="">Semua Provinsi</option>
          {provinces.map(p => (
            <option key={p.code} value={p.code}>{p.name}</option>
          ))}
        </select>
      ) : (
        <span className="badge" style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38BDF8', fontSize: '0.72rem', padding: '4px 8px' }}>
          🏛️ DI Yogyakarta
        </span>
      )}

      {/* 2. LEVEL KABUPATEN / KOTA (Bisa dipilih Superadmin/Nasional & Provinsi. Terkunci untuk role Kab/Kota) */}
      {!isKabKota ? (
        <select
          value={filterState.kabKotaCode}
          onChange={(e) => handleKabKotaChange(e.target.value)}
          className="input-control"
          style={{ fontSize: '0.78rem', height: '32px', minWidth: '135px', padding: '2px 8px' }}
        >
          <option value="">Semua Kab/Kota</option>
          {kabKotas.map(k => (
            <option key={k.code} value={k.code}>{k.name.replace('Kabupaten ', 'Kab. ')}</option>
          ))}
        </select>
      ) : (
        <span className="badge" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#F59E0B', fontSize: '0.72rem', padding: '4px 8px' }}>
          📍 Kab. Sleman
        </span>
      )}

      {/* 3. LEVEL KECAMATAN (Bisa dipilih oleh SEMUA role) */}
      <select
        value={filterState.kecamatanCode}
        onChange={(e) => handleKecamatanChange(e.target.value)}
        className="input-control"
        style={{ fontSize: '0.78rem', height: '32px', minWidth: '125px', padding: '2px 8px' }}
      >
        <option value="">Semua Kecamatan</option>
        {kecamatans.map(kc => (
          <option key={kc.code} value={kc.code}>{kc.name}</option>
        ))}
      </select>

      {/* 4. LEVEL DESA / KELURAHAN (Bisa dipilih oleh SEMUA role) */}
      <select
        value={filterState.desaCode}
        onChange={(e) => handleDesaChange(e.target.value)}
        className="input-control"
        style={{ fontSize: '0.78rem', height: '32px', minWidth: '125px', padding: '2px 8px' }}
      >
        <option value="">Semua Desa / Kel</option>
        {desas.map(d => (
          <option key={d.code} value={d.code}>{d.name}</option>
        ))}
      </select>

      {/* Reset button if active */}
      {hasActiveFilter && (
        <button
          onClick={handleReset}
          className="btn btn-secondary"
          style={{ height: '30px', padding: '2px 8px', fontSize: '0.72rem', color: 'var(--text-muted)' }}
          title="Reset filter wilayah"
        >
          <X size={12} />
          <span>Reset</span>
        </button>
      )}
    </div>
  );
};
