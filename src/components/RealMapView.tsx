import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { LocationItem, POIType } from '../types';

interface RealMapViewProps {
  locations: LocationItem[];
  center?: [number, number];
  zoom?: number;
  filterType?: POIType | 'all';
  onSelectLocation?: (item: LocationItem) => void;
  selectedId?: number;
  height?: string;
  allowAddPin?: boolean;
  onPinPlaced?: (coords: { lat: number; lng: number }) => void;
}

export const RealMapView: React.FC<RealMapViewProps> = ({
  locations,
  center = [-7.7828, 110.3750], // Default DIY / Yogyakarta
  zoom = 12,
  filterType = 'all',
  onSelectLocation,
  selectedId,
  height = '500px',
  allowAddPin = false,
  onPinPlaced
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const tempPinMarkerRef = useRef<L.Marker | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    // Fix standard Leaflet default icon URL issues with bundlers
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    const map = L.map(mapContainerRef.current, {
      center,
      zoom,
      zoomControl: true,
      attributionControl: true,
    });

    // 100% Free Tile Layers (NO API KEY REQUIRED)
    const osmStandard = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    });

    const esriSatellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
    });

    const osmTopo = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
      maxZoom: 17,
      attribution: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, SRTM | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
    });

    // Default: OSM Standard
    osmStandard.addTo(map);

    // Layer switcher control for user convenience
    const baseMaps = {
      "OpenStreetMap (Standar)": osmStandard,
      "Citra Satelit (Esri)": esriSatellite,
      "Topografi (OpenTopo)": osmTopo
    };
    L.control.layers(baseMaps).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = markersLayer;

    // Handle map click if pin placement is allowed
    map.on('click', (e: L.LeafletMouseEvent) => {
      if (allowAddPin && onPinPlaced) {
        const { lat, lng } = e.latlng;
        onPinPlaced({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });

        if (tempPinMarkerRef.current) {
          tempPinMarkerRef.current.setLatLng([lat, lng]);
        } else {
          const pinIcon = L.divIcon({
            className: 'custom-pin-marker',
            html: `
              <div style="background: #EF4444; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; border: 3px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.5);">
                📍
              </div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 32],
          });
          tempPinMarkerRef.current = L.marker([lat, lng], { icon: pinIcon }).addTo(map);
        }
      }
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Re-center map if center or zoom prop changes (e.g. National vs Province vs Regency)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (map) {
      map.setView(center, zoom, { animate: true });
    }
  }, [center, zoom]);

  // Update Markers when locations or filter changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();

    const filtered = locations.filter(loc => {
      if (filterType === 'all') return true;
      return loc.type === filterType;
    });

    filtered.forEach(loc => {
      // Custom colored pins by POI type
      let bgColor = '#10B981'; // Mosque: Emerald
      let labelIcon = '🕌';
      if (loc.type === 'school') {
        bgColor = '#38BDF8'; // School: Cyan
        labelIcon = '🏫';
      } else if (loc.type === 'pesantren') {
        bgColor = '#8B5CF6'; // Pesantren: Purple
        labelIcon = '📖';
      } else if (loc.type === 'university') {
        bgColor = '#F59E0B'; // University: Gold
        labelIcon = '🎓';
      } else if (loc.type === 'business') {
        bgColor = '#06B6D4'; // Business / Usaha: Teal / Cyan
        labelIcon = '💼';
      } else if (loc.type === 'ngo') {
        bgColor = '#EC4899'; // NGO / LAZ / Kemanusiaan: Pink / Rose
        labelIcon = '🤝';
      }

      const isSelected = loc.id === selectedId;

      const customIcon = L.divIcon({
        className: 'spsn-map-pin',
        html: `
          <div style="
            background: ${bgColor}; 
            width: ${isSelected ? '38px' : '30px'}; 
            height: ${isSelected ? '38px' : '30px'}; 
            border-radius: 50% 50% 50% 0; 
            transform: rotate(-45deg); 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            color: white; 
            border: ${isSelected ? '3px solid #F59E0B' : '2px solid #FFFFFF'};
            box-shadow: 0 4px 10px rgba(0,0,0,0.4);
            transition: all 0.2s ease;
          ">
            <span style="transform: rotate(45deg); font-size: ${isSelected ? '16px' : '13px'};">${labelIcon}</span>
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 30],
        popupAnchor: [0, -28],
      });

      const marker = L.marker([loc.lat, loc.lng], { icon: customIcon });

      const statusBadge = loc.status === 'verified'
        ? '<span style="background: rgba(16, 185, 129, 0.2); color: #10B981; padding: 2px 6px; border-radius: 4px; font-weight: 600; font-size: 11px;">VERIFIED</span>'
        : loc.status === 'pending'
        ? '<span style="background: rgba(245, 158, 11, 0.2); color: #F59E0B; padding: 2px 6px; border-radius: 4px; font-weight: 600; font-size: 11px;">PENDING</span>'
        : '<span style="background: rgba(239, 68, 68, 0.2); color: #EF4444; padding: 2px 6px; border-radius: 4px; font-weight: 600; font-size: 11px;">REVISI</span>';

      const affiliationsHtml = loc.affiliations
        .map(a => `<span style="background: #1E293B; color: #94A3B8; padding: 2px 5px; border-radius: 3px; font-size: 10px; margin-right: 4px;">${a.ormas}${a.subOrmas ? ` (${a.subOrmas})` : ''}</span>`)
        .join('');

      const popupContent = `
        <div style="min-width: 220px; font-family: 'Albert Sans', sans-serif;">
          <div style="display: flex; justify-content: space-between; align-items: start; gap: 8px; margin-bottom: 6px;">
            <strong style="color: #F8FAFC; font-size: 13px; font-family: 'Cabin', sans-serif;">${loc.name}</strong>
            ${statusBadge}
          </div>
          <div style="color: #94A3B8; font-size: 11px; margin-bottom: 8px; line-height: 1.3;">${loc.address}</div>
          <div style="margin-bottom: 8px;">${affiliationsHtml}</div>
          <div style="display: flex; justify-content: space-between; font-size: 11px; color: #CBD5E1; border-top: 1px solid #334155; padding-top: 6px;">
            <span>Kapasitas: ${loc.capacity ? loc.capacity.toLocaleString() : '-'}</span>
            <span style="color: #38BDF8;">${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}</span>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);

      marker.on('click', () => {
        if (onSelectLocation) onSelectLocation(loc);
      });

      markersLayer.addLayer(marker);
    });
  }, [locations, filterType, selectedId]);

  return (
    <div style={{ height, width: '100%', position: 'relative', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
      <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />
      {allowAddPin && (
        <div style={{
          position: 'absolute',
          bottom: '16px',
          left: '16px',
          zIndex: 1000,
          background: 'rgba(15, 23, 42, 0.9)',
          backdropFilter: 'blur(8px)',
          border: '1px solid #10B981',
          padding: '8px 14px',
          borderRadius: '8px',
          fontSize: '0.8rem',
          color: '#34D399',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span>📍 Klik di peta untuk menentukan titik koordinat lokasi baru</span>
        </div>
      )}
    </div>
  );
};
