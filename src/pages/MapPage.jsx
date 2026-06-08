import React, { useState, useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import Sidebar from '../partials/Sidebar';
import Header from '../partials/Header';
import MobileTabBar from '../components/MobileTabBar';
import { useAppStore } from '../store/useAppStore';
import { Trees, Building2, Warehouse, MapPin, X } from 'lucide-react';

const ZONE_COLORS = {
  park: '#4ADE80',
  office_indoor: '#EC4899',
  greenhouse: '#A78BFA',
};

const ZONE_ICONS = { park: Trees, office_indoor: Building2, greenhouse: Warehouse };
const ZONE_LABELS = { park: 'Park', office_indoor: 'Office', greenhouse: 'Greenhouse' };
const LONDON_CENTER = [-0.1278, 51.5074];

function MapPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const zones = useAppStore((s) => s.zones);
  const selectedZone = useAppStore((s) => s.selectedZone);
  const setSelectedZone = useAppStore((s) => s.setSelectedZone);
  const [filterType, setFilterType] = useState('all');

  const mapContainer = useRef(null);
  const map = useRef(null);
  const markers = useRef({});

  const filteredZones = filterType === 'all' ? zones : zones.filter((z) => z.type === filterType);
  const typeCounts = { all: zones.length, park: 0, office_indoor: 0, greenhouse: 0 };
  zones.forEach((z) => { typeCounts[z.type]++; });

  // Init map
  useEffect(() => {
    if (map.current || !mapContainer.current) return;

    const m = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
      center: LONDON_CENTER,
      zoom: 11.5,
    });
    m.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.current = m;

    return () => { m.remove(); map.current = null; };
  }, []);

  // Update markers when filter changes
  useEffect(() => {
    const m = map.current;
    if (!m) return;

    // Clear old markers
    Object.values(markers.current).forEach((mk) => mk.remove());
    markers.current = {};

    m.once('load', () => {
      filteredZones.forEach((zone) => {
        const color = ZONE_COLORS[zone.type];
        const el = document.createElement('div');
        el.className = 'zone-marker';
        el.style.cssText = `
          width:14px;height:14px;border-radius:50%;
          background:${color};border:2px solid #fff;
          box-shadow:0 0 8px ${color}66;
          cursor:pointer;transition:transform 0.15s;
        `;
        el.addEventListener('click', () => setSelectedZone(zone));
        el.addEventListener('mouseenter', () => { el.style.transform = 'scale(1.4)'; });
        el.addEventListener('mouseleave', () => { el.style.transform = 'scale(1)'; });

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([zone.lng, zone.lat])
          .addTo(m);
        markers.current[zone.id] = marker;
      });
    });

    // If map already loaded, add markers immediately
    if (m.loaded()) {
      filteredZones.forEach((zone) => {
        const color = ZONE_COLORS[zone.type];
        const el = document.createElement('div');
        el.className = 'zone-marker';
        el.style.cssText = `
          width:14px;height:14px;border-radius:50%;
          background:${color};border:2px solid #fff;
          box-shadow:0 0 8px ${color}66;
          cursor:pointer;transition:transform 0.15s;
        `;
        el.addEventListener('click', () => setSelectedZone(zone));
        el.addEventListener('mouseenter', () => { el.style.transform = 'scale(1.4)'; });
        el.addEventListener('mouseleave', () => { el.style.transform = 'scale(1)'; });

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([zone.lng, zone.lat])
          .addTo(m);
        markers.current[zone.id] = marker;
      });
    }
  }, [filteredZones, setSelectedZone]);

  // Pan to selected zone
  const handleZoneSelect = (zone) => {
    setSelectedZone(zone);
    if (map.current) {
      map.current.flyTo({ center: [zone.lng, zone.lat], zoom: 14, duration: 800 });
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="relative flex flex-col flex-1 overflow-hidden">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="grow flex flex-col min-h-0">
          {/* Header */}
          <div className="px-4 sm:px-6 lg:px-8 pt-8 w-full max-w-9xl mx-auto shrink-0">
            <div className="sm:flex sm:justify-between sm:items-center mb-4">
              <div>
                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">Deployment Map</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{zones.length} zones · London</p>
              </div>
              <div className="flex flex-wrap gap-2 mt-3 sm:mt-0">
                {Object.entries({ all: 'All', park: 'Park', office_indoor: 'Office', greenhouse: 'Greenhouse' }).map(([type, label]) => (
                  <button
                    key={type}
                    onClick={() => { setFilterType(type); setSelectedZone(null); }}
                    className={`btn text-xs px-3 py-1.5 rounded-lg transition-colors ${
                      filterType === type
                        ? 'bg-pink-500 text-white'
                        : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700/60 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                    }`}
                  >
                    {label} ({typeCounts[type]})
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Map + List */}
          <div className="flex-1 flex flex-col lg:flex-row min-h-0 px-4 sm:px-6 lg:px-8 pb-4">
            {/* Map */}
            <div className="flex-1 min-h-[300px] lg:min-h-0 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700/60">
              <div ref={mapContainer} className="w-full h-full" />
            </div>

            {/* Zone list */}
            <div className="lg:w-80 shrink-0 lg:ml-4 mt-4 lg:mt-0 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700/60 overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700/60">
                <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                  {filteredZones.length} Zones
                  {selectedZone && (
                    <button onClick={() => setSelectedZone(null)} className="ml-2 text-xs text-pink-500 hover:text-pink-400">
                      <X size={12} className="inline" /> clear
                    </button>
                  )}
                </h3>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {filteredZones.map((zone) => {
                  const Icon = ZONE_ICONS[zone.type];
                  const isActive = selectedZone?.id === zone.id;
                  return (
                    <button
                      key={zone.id}
                      onClick={() => handleZoneSelect(zone)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-xs ${
                        isActive
                          ? 'bg-pink-500/10 dark:bg-pink-500/20 border border-pink-500/30'
                          : 'bg-gray-50 dark:bg-gray-900/30 border border-transparent hover:bg-gray-100 dark:hover:bg-gray-900/50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon size={14} style={{ color: ZONE_COLORS[zone.type] }} />
                        <span className="font-medium text-gray-800 dark:text-gray-100 truncate">{zone.name}</span>
                        <span className="text-[10px] text-gray-400 ml-auto shrink-0">{ZONE_LABELS[zone.type]}</span>
                      </div>
                      {isActive && (
                        <div className="mt-1.5 pt-1.5 border-t border-pink-500/20">
                          <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">{zone.description}</p>
                          <div className="flex items-center gap-3 mt-1.5 text-[10px] text-gray-400">
                            <span>{zone.area_sqm.toLocaleString()} m²</span>
                            <span>🌱 {zone.plant_capacity} plants</span>
                          </div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </main>
        <MobileTabBar />
      </div>
    </div>
  );
}

export default MapPage;
