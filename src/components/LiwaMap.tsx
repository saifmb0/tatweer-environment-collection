import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Compass } from 'lucide-react';
import { LIWA_DEPOT } from '../data/fixtures';
import {
  formatStopCount,
  getGateText,
  getRequestFarmLabel,
  type Lang,
} from '../i18n';
import type { GateOption, PickupRequest, TimeWindow } from '../types';
import { formatNumber } from '../utils/arabicNumbers';
import type { RouteEconomics } from '../utils/routeEconomics';

interface GatePickerMapProps {
  lang: Lang;
  gates: GateOption[];
  selectedGateId: GateOption['id'];
  onSelectGate: (gateId: GateOption['id']) => void;
}

interface CollectorMapProps {
  lang: Lang;
  requests: PickupRequest[];
  selectedId: string | null;
  onSelectRequest: (id: string) => void;
  routeStopIds?: string[];
  routeMode?: 'none' | 'suggested' | 'active';
  routeWindow?: TimeWindow;
  routeEconomics?: RouteEconomics;
  pinNumbers: Record<string, number>;
  onExcludedPinTap?: (req: PickupRequest) => void;
  dimmedIds?: Set<string>;
}

const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

/** Real OpenStreetMap Gate Picker centered on Liwa Oasis */
export function GatePickerMap({ lang, gates, selectedGateId, onSelectGate }: GatePickerMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [23.128, 53.78],
      zoom: 10,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer(OSM_TILE_URL, {
      attribution: OSM_ATTR,
      maxZoom: 17,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    gates.forEach((gate) => {
      const isSelected = gate.id === selectedGateId;
      const gText = getGateText(gate.id, lang);

      const icon = L.divIcon({
        className: 'liwa-custom-pin',
        html: `
          <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);cursor:pointer;">
            <div style="
              width:${isSelected ? '34px' : '28px'};
              height:${isSelected ? '34px' : '28px'};
              border-radius:9999px;
              background:${isSelected ? '#1F6B43' : '#FFFDF8'};
              color:${isSelected ? '#FFFFFF' : '#183526'};
              border:2.5px solid ${isSelected ? '#FFFFFF' : '#1F6B43'};
              box-shadow:0 3px 10px rgba(24,53,38,0.32);
              display:flex;align-items:center;justify-content:center;
              font-weight:800;font-size:12px;
            ">●</div>
            <span style="
              margin-top:3px;
              padding:2px 7px;
              border-radius:9999px;
              background:${isSelected ? '#183526' : 'rgba(255,253,248,0.95)'};
              color:${isSelected ? '#FAF7F0' : '#183526'};
              border:1px solid ${isSelected ? '#183526' : '#DFD2BC'};
              font-size:11px;font-weight:700;white-space:nowrap;
              box-shadow:0 1px 4px rgba(0,0,0,0.16);
            ">${gText.mapPinLabel}</span>
          </div>
        `,
        iconSize: [0, 0],
      });

      const marker = L.marker([gate.lat, gate.lng], {
        icon,
        zIndexOffset: isSelected ? 500 : 100,
      }).addTo(layer);

      marker.on('click', () => onSelectGate(gate.id));
    });

    const selected = gates.find((g) => g.id === selectedGateId);
    if (selected) {
      map.panTo([selected.lat, selected.lng], { animate: true, duration: 0.35 });
    }
  }, [gates, selectedGateId, lang, onSelectGate]);

  return (
    <div
      className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden border border-[#DFD2BC] bg-[#EFE2C9] shadow-inner"
      dir="ltr"
      role="region"
      aria-label={
        lang === 'ar'
          ? 'خريطة ليوا الحقيقية (OpenStreetMap) لاختيار بوابة المزرعة'
          : 'Real Liwa Oasis OpenStreetMap to choose farm gate'
      }
    >
      <div ref={containerRef} className="w-full h-full z-0" />

      {/* Real OSM Coordinates Badge */}
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="pointer-events-none absolute bottom-6 right-2.5 z-[400] inline-flex items-center gap-1.5 rounded-full bg-[#183526]/90 px-2.5 py-1 text-[11px] font-medium text-[#FAF7F0] backdrop-blur-xs shadow-xs"
      >
        <Compass className="w-3.5 h-3.5 text-[#A7D7B8]" />
        <span>{lang === 'ar' ? 'واحة ليوا · إحداثيات حقيقية (OSM)' : 'Liwa Oasis · Real GPS (OSM)'}</span>
      </div>
    </div>
  );
}

/** Real OpenStreetMap Collector Map with Liwa farms, Tadweer depot, and road-estimated route polyline */
export function CollectorMap({
  lang,
  requests,
  selectedId,
  onSelectRequest,
  routeStopIds = [],
  routeMode = 'none',
  routeWindow,
  routeEconomics,
  pinNumbers,
  onExcludedPinTap,
  dimmedIds,
}: CollectorMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [23.126, 53.785],
      zoom: 11,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer(OSM_TILE_URL, {
      attribution: OSM_ATTR,
      maxZoom: 17,
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    // 1. Tadweer Liwa Compost Plant depot pin
    const depotIcon = L.divIcon({
      className: 'liwa-depot-pin',
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
          <div style="
            padding:3px 8px;
            border-radius:8px;
            background:#183526;
            color:#FAF7F0;
            border:2px solid #7BE0A4;
            font-size:10.5px;font-weight:800;white-space:nowrap;
            box-shadow:0 2px 8px rgba(0,0,0,0.28);
          ">★ ${lang === 'ar' ? LIWA_DEPOT.nameAr : LIWA_DEPOT.nameEn}</div>
        </div>
      `,
      iconSize: [0, 0],
    });
    L.marker([LIWA_DEPOT.lat, LIWA_DEPOT.lng], {
      icon: depotIcon,
      interactive: false,
      zIndexOffset: 200,
    }).addTo(layer);

    // 2. Route polyline: Depot -> ordered stops -> Depot
    if (routeMode !== 'none' && routeStopIds.length >= 1) {
      const orderedStops = routeStopIds
        .map((id) => requests.find((r) => r.id === id))
        .filter((r): r is PickupRequest => Boolean(r));

      if (orderedStops.length >= 1) {
        const latlngs: L.LatLngExpression[] = [
          [LIWA_DEPOT.lat, LIWA_DEPOT.lng],
          ...orderedStops.map((s) => [s.lat, s.lng] as L.LatLngExpression),
          [LIWA_DEPOT.lat, LIWA_DEPOT.lng],
        ];

        L.polyline(latlngs, {
          color: routeMode === 'active' ? '#183526' : '#1F6B43',
          weight: routeMode === 'active' ? 4 : 3.5,
          dashArray: routeMode === 'active' ? undefined : '8 6',
          opacity: 0.9,
        }).addTo(layer);

        const bounds = L.latLngBounds(latlngs);
        map.fitBounds(bounds, { padding: [46, 46], maxZoom: 13 });
      }
    }

    // 3. Farm pins
    const routeSet = new Set(routeStopIds);

    requests.forEach((req) => {
      const isSelected = req.id === selectedId;
      const isDimmed = Boolean(dimmedIds?.has(req.id));
      const isCollected = req.status === 'collected';
      const isInRoute = routeSet.has(req.id);
      const pinNum = pinNumbers[req.id];
      const farmLabel = getRequestFarmLabel(req, lang);

      let bg = '#FFFFFF';
      let fg = '#183526';
      let border = '#1F6B43';

      if (isCollected) {
        bg = '#0F766E';
        fg = '#FFFFFF';
        border = '#FFFFFF';
      } else if (isSelected) {
        bg = '#183526';
        fg = '#FFFFFF';
        border = '#FFFFFF';
      } else if (isInRoute) {
        bg = '#1F6B43';
        fg = '#FFFFFF';
        border = '#FFFFFF';
      }

      const labelHtml = isCollected ? '✓' : pinNum ? String(pinNum) : '•';

      const icon = L.divIcon({
        className: 'liwa-farm-pin',
        html: `
          <div style="
            display:flex;flex-direction:column;align-items:center;
            transform:translate(-50%,-50%);
            opacity:${isDimmed ? '0.45' : '1'};
            cursor:pointer;
          ">
            <div style="
              width:${isSelected ? '36px' : '30px'};
              height:${isSelected ? '36px' : '30px'};
              border-radius:9999px;
              background:${bg};
              color:${fg};
              border:2.5px solid ${border};
              box-shadow:0 3px 10px rgba(24,53,38,0.3);
              display:flex;align-items:center;justify-content:center;
              font-weight:800;font-size:12.5px;
            ">${labelHtml}</div>
            ${
              isSelected || (isInRoute && !isDimmed)
                ? `<span style="
                    margin-top:2px;padding:1.5px 6px;border-radius:9999px;
                    background:${isSelected ? '#183526' : 'rgba(255,253,248,0.95)'};
                    color:${isSelected ? '#FAF7F0' : '#183526'};
                    border:1px solid ${isSelected ? '#183526' : '#DFD2BC'};
                    font-size:10.5px;font-weight:700;white-space:nowrap;
                    box-shadow:0 1px 4px rgba(0,0,0,0.16);
                  ">${farmLabel}</span>`
                : ''
            }
          </div>
        `,
        iconSize: [0, 0],
      });

      const marker = L.marker([req.lat, req.lng], {
        icon,
        zIndexOffset: isSelected ? 700 : isInRoute ? 450 : isDimmed ? 50 : 250,
      }).addTo(layer);

      marker.on('click', () => {
        if (isDimmed && onExcludedPinTap) {
          onExcludedPinTap(req);
        } else {
          onSelectRequest(req.id);
        }
      });
    });
  }, [
    requests,
    selectedId,
    routeStopIds,
    routeMode,
    pinNumbers,
    dimmedIds,
    lang,
    onSelectRequest,
    onExcludedPinTap,
  ]);

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  return (
    <div
      className="relative w-full h-[300px] sm:h-[360px] lg:h-full lg:min-h-[540px] rounded-2xl overflow-hidden border border-[#DFD2BC] bg-[#EFE2C9] shadow-xs"
      dir="ltr"
      role="region"
      aria-label={
        lang === 'ar'
          ? 'خريطة واحة ليوا الحقيقية لطلبات الجمع (OpenStreetMap)'
          : 'Real Liwa Oasis OpenStreetMap of pickup requests'
      }
    >
      <div ref={containerRef} className="w-full h-full z-0" />

      {/* Top Route Status Pill */}
      {routeMode !== 'none' && routeStopIds.length > 0 && (
        <div
          dir={dir}
          className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-[400] max-w-[92%] rounded-full bg-[#183526]/92 text-[#FAF7F0] px-3.5 py-1.5 text-xs font-semibold shadow-md flex items-center gap-2 flex-wrap justify-center backdrop-blur-xs"
        >
          <span className="w-2 h-2 rounded-full bg-[#7BE0A4] shrink-0" />
          <span>
            {routeMode === 'suggested'
              ? lang === 'ar'
                ? 'مسار مقترح'
                : 'Suggested route'
              : lang === 'ar'
                ? 'مسارك النشط'
                : 'Active route'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{formatStopCount(routeStopIds.length, lang)}</span>
          {routeWindow && (
            <>
              <span aria-hidden="true">·</span>
              <span className="bidi-ltr">{routeWindow}</span>
            </>
          )}
          {routeEconomics && (
            <>
              <span aria-hidden="true">·</span>
              <span className="bidi-ltr text-[#A7E6BE] font-bold">
                ~{formatNumber(routeEconomics.distanceKm)} km
              </span>
            </>
          )}
        </div>
      )}

      {/* Bottom Map Attribution / Real GPS Badge */}
      <div
        dir={dir}
        className="pointer-events-none absolute bottom-6 right-2.5 z-[400] inline-flex items-center gap-1.5 rounded-full bg-[#183526]/88 px-2.5 py-1 text-[11px] font-medium text-[#FAF7F0] backdrop-blur-xs"
      >
        <Compass className="w-3.5 h-3.5 text-[#A7D7B8]" />
        <span>
          {lang === 'ar'
            ? 'خريطة ليوا الحقيقية (OSM) · مسافات بالإحداثيات'
            : 'Real Liwa Map (OSM) · GPS distances'}
        </span>
      </div>
    </div>
  );
}
