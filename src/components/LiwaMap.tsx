import { Check, Compass, MapPin } from 'lucide-react';
import liwaMapImg from '../assets/liwa-map.jpg';
import {
  ZONE_LABELS_I18N,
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
  /** Ordered IDs of currently suggested or active route stops */
  routeStopIds?: string[];
  routeMode?: 'none' | 'suggested' | 'active';
  routeWindow?: TimeWindow;
  routeEconomics?: RouteEconomics;
  /** Numbered badges map: requestId -> 1-based number */
  pinNumbers: Record<string, number>;
  /** Called when tapping a dimmed/excluded pin during route suggestion */
  onExcludedPinTap?: (req: PickupRequest) => void;
  /** IDs that are currently dimmed (e.g., not in suggested route) */
  dimmedIds?: Set<string>;
}

/** Real Liwa Oasis cropped map background (bundled locally, zero runtime network calls) */
function LiwaMapBackground({ zoomed = false }: { zoomed?: boolean }) {
  return (
    <>
      <img
        src={liwaMapImg}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`absolute inset-0 h-full w-full object-cover select-none pointer-events-none ${
          zoomed ? 'scale-[1.06]' : ''
        }`}
      />
      {/* Subtle warm sand wash so pins and dashed route lines pop crisply */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#FAF4E8]/15 via-transparent to-[#EFE2C9]/20"
      />
    </>
  );
}

export function GatePickerMap({ lang, gates, selectedGateId, onSelectGate }: GatePickerMapProps) {
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  return (
    <div
      className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden border border-[#DFD2BC] bg-[#EFE2C9] shadow-inner"
      dir="ltr"
      role="region"
      aria-label={
        lang === 'ar'
          ? 'خريطة توضيحية لاختيار بوابة المزرعة في ليوا'
          : 'Illustrative map of Liwa to choose farm gate'
      }
    >
      <LiwaMapBackground zoomed />

      {/* Subtle zone labels */}
      <span className="pointer-events-none absolute top-[11%] left-[12%] text-[11px] font-medium text-[#7C684C]/85 bg-[#F7F1E4]/75 px-2 py-0.5 rounded-full">
        {ZONE_LABELS_I18N[lang].West}
      </span>
      <span className="pointer-events-none absolute top-[11%] left-[44%] text-[11px] font-medium text-[#7C684C]/85 bg-[#F7F1E4]/75 px-2 py-0.5 rounded-full">
        {ZONE_LABELS_I18N[lang].Central}
      </span>
      <span className="pointer-events-none absolute top-[11%] right-[8%] text-[11px] font-medium text-[#7C684C]/85 bg-[#F7F1E4]/75 px-2 py-0.5 rounded-full">
        {ZONE_LABELS_I18N[lang].East}
      </span>

      {/* Illustrative map badge */}
      <div
        dir={dir}
        className="pointer-events-none absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#183526]/85 px-2.5 py-1 text-[11px] font-medium text-[#FAF7F0] backdrop-blur-xs"
      >
        <Compass className="w-3.5 h-3.5 text-[#A7D7B8]" />
        <span>{lang === 'ar' ? 'خريطة توضيحية · ليوا' : 'Illustrative map · Liwa'}</span>
      </div>

      {/* Tappable gate pins */}
      {gates.map((gate) => {
        const isSelected = gate.id === selectedGateId;
        const gateText = getGateText(gate.id, lang);
        return (
          <button
            key={gate.id}
            type="button"
            onClick={() => onSelectGate(gate.id)}
            style={{ left: `${gate.x}%`, top: `${gate.y}%` }}
            aria-pressed={isSelected}
            aria-label={`${gateText.farmLabel} — ${gateText.roadLabel}`}
            className={`group absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex flex-col items-center justify-center transition-transform duration-150 ${
              isSelected ? 'z-20 scale-105' : 'z-10 hover:scale-105'
            }`}
          >
            <span
              className={`relative flex items-center justify-center w-9 h-9 rounded-full border-2 shadow-md transition-colors ${
                isSelected
                  ? 'bg-[#1F6B43] border-white text-white ring-4 ring-[#1F6B43]/25'
                  : 'bg-[#FFFDF8] border-[#1F6B43]/70 text-[#183526] group-hover:bg-[#E6F2EB]'
              }`}
            >
              <MapPin className="w-4 h-4" />
            </span>
            <span
              dir={dir}
              className={`pointer-events-none absolute top-full mt-0.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold shadow-sm border ${
                isSelected
                  ? 'bg-[#183526] text-white border-[#183526]'
                  : 'bg-white/95 text-[#183526] border-[#DFD2BC]'
              }`}
            >
              {gateText.mapPinLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}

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
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const orderedRoutePoints = routeStopIds
    .map((id) => requests.find((r) => r.id === id))
    .filter((r): r is PickupRequest => Boolean(r));

  const polylinePoints = orderedRoutePoints.map((r) => `${r.x},${r.y}`).join(' ');

  return (
    <div
      className="relative w-full h-full min-h-[260px] rounded-2xl overflow-hidden border border-[#DFD2BC] bg-[#EFE2C9] shadow-inner"
      dir="ltr"
      role="region"
      aria-label={
        lang === 'ar'
          ? 'خريطة توضيحية لطلبات جمع السعف في ليوا'
          : 'Illustrative map of palm frond pickup requests in Liwa'
      }
    >
      <LiwaMapBackground />

      {/* Subtle zone labels */}
      <span className="pointer-events-none absolute top-3 left-[10%] text-[11px] font-semibold text-[#7A6548]/85 bg-[#F8F2E6]/80 px-2.5 py-0.5 rounded-full">
        {ZONE_LABELS_I18N[lang].West}
      </span>
      <span className="pointer-events-none absolute top-3 left-[44%] text-[11px] font-semibold text-[#7A6548]/85 bg-[#F8F2E6]/80 px-2.5 py-0.5 rounded-full">
        {ZONE_LABELS_I18N[lang].Central}
      </span>
      <span className="pointer-events-none absolute top-3 right-[8%] text-[11px] font-semibold text-[#7A6548]/85 bg-[#F8F2E6]/80 px-2.5 py-0.5 rounded-full">
        {ZONE_LABELS_I18N[lang].East}
      </span>

      {/* Dashed connecting route line */}
      {orderedRoutePoints.length >= 2 && (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full pointer-events-none z-10"
          aria-hidden="true"
        >
          {/* Soft halo under dashed line */}
          <polyline
            points={polylinePoints}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
          <polyline
            points={polylinePoints}
            fill="none"
            stroke={routeMode === 'active' ? '#185736' : '#1F6B43'}
            strokeWidth="1.2"
            strokeDasharray="2.4 1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Route overlay badge when suggesting or active */}
      {routeMode !== 'none' && orderedRoutePoints.length > 0 && (
        <div
          dir={dir}
          className="pointer-events-none absolute top-11 right-3 z-20 inline-flex items-center gap-2 flex-wrap rounded-xl bg-[#183526]/92 px-3 py-1.5 text-xs font-medium text-white shadow-md backdrop-blur-xs"
        >
          <span className="inline-block w-2 h-2 rounded-full bg-[#7BE0A4]" />
          <span>
            {routeMode === 'suggested'
              ? lang === 'ar'
                ? 'مسار توضيحي مقترح'
                : 'Illustrative route'
              : lang === 'ar'
                ? 'مساري التوضيحي'
                : 'My route'}{' '}
            · {formatStopCount(orderedRoutePoints.length, lang)}
          </span>
          {routeEconomics && routeEconomics.payoutAed > 0 && (
            <span className="rounded-md bg-[#1F6B43] px-1.5 py-0.5 text-[11px] font-bold text-[#E6F8EC]">
              {lang === 'ar'
                ? `${formatNumber(routeEconomics.payoutAed)} د.إ · صافي ~${formatNumber(routeEconomics.netAed)} د.إ`
                : `AED ${formatNumber(routeEconomics.payoutAed)} · net ~AED ${formatNumber(routeEconomics.netAed)}`}
            </span>
          )}
          {routeWindow && !routeEconomics && (
            <span className="bidi-ltr text-[11px] text-[#C8E8D4] font-semibold">{routeWindow}</span>
          )}
        </div>
      )}

      {/* Illustrative map badge */}
      <div
        dir={dir}
        className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#183526]/85 px-2.5 py-1 text-[11px] font-medium text-[#FAF7F0] backdrop-blur-xs"
      >
        <Compass className="w-3.5 h-3.5 text-[#A7D7B8]" />
        <span>{lang === 'ar' ? 'خريطة توضيحية' : 'Illustrative map'}</span>
      </div>

      {/* Legend pill (bottom-left) */}
      <div
        dir={dir}
        className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 hidden sm:inline-flex items-center gap-3 rounded-full bg-white/90 border border-[#DFD2BC] px-3 py-1 text-[11px] text-[#183526] shadow-xs"
      >
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-[#1F6B43]" />
          {lang === 'ar' ? 'قيد الانتظار / المسار' : 'Pending / Route'}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E]" />
          {lang === 'ar' ? 'مكتمل' : 'Completed'}
        </span>
      </div>

      {/* Stop pins */}
      {requests.map((req) => {
        const isSelected = req.id === selectedId;
        const isCompleted = req.status === 'collected';
        const isDimmed = dimmedIds?.has(req.id) ?? false;
        const pinNum = pinNumbers[req.id];
        const routeIdx = routeStopIds.indexOf(req.id);
        const isInRoute = routeIdx !== -1;
        const farmLabel = getRequestFarmLabel(req, lang);

        const handleClick = () => {
          if (isDimmed && onExcludedPinTap) {
            onExcludedPinTap(req);
            return;
          }
          onSelectRequest(req.id);
        };

        return (
          <button
            key={req.id}
            type="button"
            onClick={handleClick}
            style={{ left: `${req.x}%`, top: `${req.y}%` }}
            aria-pressed={isSelected}
            aria-label={`${farmLabel} (${req.id}) — ${
              isCompleted
                ? lang === 'ar'
                  ? 'مكتمل'
                  : 'Completed'
                : req.status === 'scheduled'
                  ? lang === 'ar'
                    ? 'ضمن المسار'
                    : 'Scheduled'
                  : lang === 'ar'
                    ? 'معلق'
                    : 'Pending'
            }`}
            className={`group absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex flex-col items-center justify-center transition-all duration-150 ${
              isSelected
                ? 'z-30 scale-110'
                : isInRoute
                  ? 'z-20'
                  : isDimmed
                    ? 'z-10 opacity-45 hover:opacity-80'
                    : 'z-15 hover:scale-105'
            }`}
          >
            <span
              className={`relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 text-xs font-bold shadow-md transition-colors ${
                isCompleted
                  ? isSelected
                    ? 'bg-[#0F766E] border-white text-white ring-4 ring-[#0F766E]/30'
                    : 'bg-[#0F766E] border-white text-white'
                  : isSelected
                    ? 'bg-[#183526] border-white text-white ring-4 ring-[#1F6B43]/35'
                    : isInRoute
                      ? 'bg-[#1F6B43] border-white text-white ring-2 ring-[#1F6B43]/30'
                      : 'bg-[#FFFDF8] border-[#1F6B43] text-[#183526] group-hover:bg-[#E6F2EB]'
              }`}
            >
              {isCompleted ? (
                <Check className="w-4 h-4 stroke-[2.75]" />
              ) : (
                <span className="bidi-ltr">{pinNum ?? '•'}</span>
              )}
            </span>

            {/* Compact payout badge below non-completed pins */}
            {!isCompleted && !isDimmed && (
              <span
                dir={dir}
                className={`pointer-events-none absolute top-full -mt-0.5 whitespace-nowrap rounded-full px-1.5 py-[1px] text-[9.5px] font-bold shadow-xs border ${
                  isSelected
                    ? 'bg-[#1F6B43] text-white border-[#183526]'
                    : 'bg-[#E6F2EB]/95 text-[#183526] border-[#B2D4BF]'
                }`}
              >
                {lang === 'ar' ? (
                  <>
                    <span className="bidi-ltr">{req.sampleFeeAed}</span> د.إ
                  </>
                ) : (
                  <span className="bidi-ltr">AED {req.sampleFeeAed}</span>
                )}
              </span>
            )}

            {/* Label pill for selected, route stops, or DF-108 (pointer-events-none & positioned outside hit box so nearby pins stay tappable on phone) */}
            {(isSelected || isInRoute || req.id === 'DF-108') && !isDimmed && (
              <span
                dir={dir}
                className={`pointer-events-none absolute bottom-full mb-0.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-semibold shadow-sm border ${
                  isSelected
                    ? 'bg-[#183526] text-white border-[#183526]'
                    : 'bg-white/95 text-[#183526] border-[#D8CBB4]'
                }`}
              >
                {farmLabel}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
