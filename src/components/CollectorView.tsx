import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  Filter,
  Fuel,
  Info,
  MapPin,
  Navigation,
  PackageCheck,
  Route as RouteIcon,
  Sparkles,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { DEFAULT_DESTINATION } from '../data/fixtures';
import {
  ZONE_LABELS_I18N,
  formatRequestQuantityI18n,
  formatStopCount,
  getDestinationLabel,
  getRequestFarmLabel,
  getRequestRoadLabel,
  getUnitLabel,
  type Lang,
} from '../i18n';
import type { PickupRequest, RouteState, TimeWindow, WeightUnit } from '../types';
import { formatNumber } from '../utils/arabicNumbers';
import { FUEL_AED_PER_KM, STOPS_PER_TRUCK, computeRouteEconomics } from '../utils/routeEconomics';
import { CollectionSheet } from './CollectionSheet';
import { CollectorMap } from './LiwaMap';

export type CollectorTab = 'pending' | 'route' | 'completed';
export type WindowFilter = 'all' | TimeWindow;

interface CollectorViewProps {
  lang: Lang;
  requests: PickupRequest[];
  activeTab: CollectorTab;
  onChangeTab: (tab: CollectorTab) => void;
  windowFilter: WindowFilter;
  onChangeWindowFilter: (filter: WindowFilter) => void;
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
  route: RouteState | null;
  onSuggestRoute: (anchorId: string) => void;
  onSuggestAllRoute: () => void;
  onRemoveFromSuggestedRoute: (id: string) => void;
  onCancelSuggestedRoute: () => void;
  onConfirmRoute: () => void;
  onClearCompletedRoute: () => void;
  onRecordCollection: (
    requestId: string,
    amount: number,
    unit: WeightUnit,
    destination: string
  ) => void;
  hasFarmerRequest: boolean;
  onOpenFarmerReceipt: () => void;
  lastCollectionNotice: {
    requestId: string;
    farmLabel: string;
    amount: number;
    unit: WeightUnit;
  } | null;
  onDismissNotice: () => void;
}

export function CollectorView({
  lang,
  requests,
  activeTab,
  onChangeTab: setActiveTab,
  windowFilter,
  onChangeWindowFilter: setWindowFilter,
  selectedId,
  onSelectId,
  route,
  onSuggestRoute,
  onSuggestAllRoute,
  onRemoveFromSuggestedRoute,
  onCancelSuggestedRoute,
  onConfirmRoute,
  onClearCompletedRoute,
  onRecordCollection,
  hasFarmerRequest,
  onOpenFarmerReceipt,
  lastCollectionNotice,
  onDismissNotice,
}: CollectorViewProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [excludedReason, setExcludedReason] = useState<string | null>(null);
  const [collectingRequest, setCollectingRequest] = useState<PickupRequest | null>(null);

  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const isAr = lang === 'ar';

  // Derived lists
  const pendingRequests = useMemo(() => {
    return requests
      .filter((r) => r.status === 'pending')
      .sort((a, b) => a.fixtureOrder - b.fixtureOrder);
  }, [requests]);

  const filteredPending = useMemo(() => {
    if (windowFilter === 'all') return pendingRequests;
    return pendingRequests.filter((r) => r.window === windowFilter);
  }, [pendingRequests, windowFilter]);

  const completedRequests = useMemo(() => {
    return requests
      .filter((r) => r.status === 'collected')
      .sort((a, b) => a.fixtureOrder - b.fixtureOrder);
  }, [requests]);

  const routeStops = useMemo(() => {
    if (!route) return [];
    return route.stopIds
      .map((id) => requests.find((r) => r.id === id))
      .filter((r): r is PickupRequest => Boolean(r));
  }, [route, requests]);

  const isSuggesting = Boolean(route && !route.confirmed);
  const isRouteActive = Boolean(route && route.confirmed);

  const routeCompletedCount = routeStops.filter((r) => r.status === 'collected').length;
  const isRouteAllComplete = isRouteActive && routeStops.length > 0 && routeCompletedCount === routeStops.length;
  const routeEconomics = useMemo(() => computeRouteEconomics(routeStops), [routeStops]);
  const earnedSoFarAed = useMemo(
    () => routeStops.filter((s) => s.status === 'collected').reduce((sum, s) => sum + s.sampleFeeAed, 0),
    [routeStops]
  );

  useEffect(() => {
    if (isRouteActive) {
      setActiveTab('route');
      setExcludedReason(null);
    }
  }, [isRouteActive, setActiveTab]);

  useEffect(() => {
    if (!isSuggesting) {
      setExcludedReason(null);
    }
  }, [isSuggesting]);

  // Clear stale exclusion text if language toggles
  useEffect(() => {
    setExcludedReason(null);
  }, [lang]);

  useEffect(() => {
    if (activeTab === 'pending' && !isSuggesting) {
      const stillVisible = filteredPending.some((r) => r.id === selectedId);
      if (!stillVisible && filteredPending.length > 0) {
        onSelectId(filteredPending[0].id);
      }
    }
  }, [activeTab, isSuggesting, filteredPending, selectedId, onSelectId]);

  const handleSelectFromMap = (id: string) => {
    onSelectId(id);
    const target = requests.find((r) => r.id === id);
    if (target) {
      if (isRouteActive && route?.stopIds.includes(id)) {
        setActiveTab('route');
      } else if (target.status === 'collected' && !isRouteActive) {
        setActiveTab('completed');
      } else if (target.status === 'pending' && !isSuggesting) {
        setActiveTab('pending');
      }
    }
    requestAnimationFrame(() => {
      cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const pinNumbers = useMemo(() => {
    const map: Record<string, number> = {};
    if (isSuggesting || (isRouteActive && activeTab === 'route')) {
      routeStops.forEach((r, i) => {
        map[r.id] = i + 1;
      });
    } else {
      pendingRequests.forEach((r, i) => {
        map[r.id] = i + 1;
      });
    }
    return map;
  }, [isSuggesting, isRouteActive, activeTab, routeStops, pendingRequests]);

  const dimmedIds = useMemo(() => {
    const set = new Set<string>();
    if (isSuggesting && route) {
      const inRoute = new Set(route.stopIds);
      requests.forEach((r) => {
        if (!inRoute.has(r.id)) set.add(r.id);
      });
    } else if (isRouteActive && activeTab === 'route' && route) {
      const inRoute = new Set(route.stopIds);
      requests.forEach((r) => {
        if (!inRoute.has(r.id)) set.add(r.id);
      });
    } else if (activeTab === 'pending') {
      const visibleIds = new Set(filteredPending.map((r) => r.id));
      requests.forEach((r) => {
        if (!visibleIds.has(r.id)) set.add(r.id);
      });
    }
    return set;
  }, [isSuggesting, isRouteActive, activeTab, route, requests, filteredPending]);

  const handleExcludedPinTap = (req: PickupRequest) => {
    if (isSuggesting && route) {
      const farmLabel = getRequestFarmLabel(req, lang);
      if (req.status === 'collected') {
        setExcludedReason(
          isAr
            ? `تم استبعاد ${farmLabel} (${req.id}): طلب مكتمل مسبقًا ولا يُدرج في المسار.`
            : `Excluded ${farmLabel} (${req.id}): already completed and not eligible for routing.`
        );
        return;
      }
      const diffZone = req.zone !== route.zone;
      const diffWindow = req.window !== route.window;
      if (diffZone && diffWindow) {
        setExcludedReason(
          isAr
            ? `تم استبعاد ${farmLabel} (${req.id}): تقع في ${ZONE_LABELS_I18N.ar[req.zone]} وموعدها ${req.window} يختلف عن المسار (${ZONE_LABELS_I18N.ar[route.zone]} · ${route.window}).`
            : `Excluded ${farmLabel} (${req.id}): located in ${ZONE_LABELS_I18N.en[req.zone]} with window ${req.window}, outside this route (${ZONE_LABELS_I18N.en[route.zone]} · ${route.window}).`
        );
      } else if (diffWindow) {
        setExcludedReason(
          isAr
            ? `تم استبعاد ${farmLabel} (${req.id}): موعدها ${req.window} يختلف عن نافذة المسار المقترح (${route.window}).`
            : `Excluded ${farmLabel} (${req.id}): its ${req.window} window differs from the suggested route (${route.window}).`
        );
      } else if (diffZone) {
        setExcludedReason(
          isAr
            ? `تم استبعاد ${farmLabel} (${req.id}): تقع في ${ZONE_LABELS_I18N.ar[req.zone]} خارج منطقة المسار (${ZONE_LABELS_I18N.ar[route.zone]}).`
            : `Excluded ${farmLabel} (${req.id}): located in ${ZONE_LABELS_I18N.en[req.zone]}, outside the route zone (${ZONE_LABELS_I18N.en[route.zone]}).`
        );
      } else {
        setExcludedReason(
          isAr
            ? `${farmLabel} (${req.id}): غير مدرجة حاليًا في المسار المقترح.`
            : `${farmLabel} (${req.id}): currently not included in the suggested route.`
        );
      }
      return;
    }

    handleSelectFromMap(req.id);
  };

  const anchorStop =
    filteredPending.find((r) => r.id === selectedId) ??
    filteredPending[0] ??
    pendingRequests[0] ??
    null;

  const mapRouteMode = isSuggesting
    ? 'suggested'
    : isRouteActive && activeTab === 'route'
      ? 'active'
      : 'none';

  const noticeRequest = lastCollectionNotice
    ? requests.find((r) => r.id === lastCollectionNotice.requestId)
    : null;

  return (
    <div className="mx-auto w-full max-w-[1360px] px-3 sm:px-5 pt-3 pb-6">
      <div className="flex flex-col-reverse lg:flex-row gap-4 lg:h-[calc(100dvh-96px)] lg:min-h-[600px]">
        {/* LIST PANEL */}
        <aside
          aria-label={isAr ? 'قائمة طلبات الجامع' : 'Collector stops list'}
          className={`flex flex-col rounded-2xl bg-white border border-[#E4DAC8] shadow-xs overflow-hidden lg:w-[410px] xl:w-[430px] lg:shrink-0 transition-all ${
            mobileExpanded ? 'min-h-[62dvh]' : ''
          }`}
        >
          {/* Mobile expand/collapse header handle */}
          <button
            type="button"
            onClick={() => setMobileExpanded((v) => !v)}
            className="lg:hidden w-full flex items-center justify-between px-4 py-2.5 bg-[#FAF7F0] border-b border-[#EAE0CF] text-xs font-semibold text-[#4B6154]"
            aria-expanded={mobileExpanded}
          >
            <span>
              {mobileExpanded
                ? isAr
                  ? 'تصغير القائمة لإظهار الخريطة'
                  : 'Collapse list to show map'
                : isAr
                  ? 'توسيع القائمة'
                  : 'Expand list'}
            </span>
            {mobileExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>

          {/* Navigation Tabs */}
          {!isSuggesting ? (
            <div className="p-3 pb-2 border-b border-[#EFE7D8] space-y-2.5">
              <div
                role="tablist"
                aria-label={isAr ? 'تبويبات الجامع' : 'Collector views'}
                className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#F2EADC] p-1 border border-[#E4DAC8]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'pending'}
                  onClick={() => setActiveTab('pending')}
                  className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
                    activeTab === 'pending'
                      ? 'bg-white text-[#183526] shadow-xs'
                      : 'text-[#4B6154] hover:text-[#183526]'
                  }`}
                >
                  <span>{isAr ? 'المعلقة' : 'Pending'}</span>
                  <span
                    className={`bidi-ltr rounded-full px-1.5 py-0.2 text-[11px] font-bold ${
                      activeTab === 'pending'
                        ? 'bg-[#1F6B43] text-white'
                        : 'bg-[#E2D6C1] text-[#183526]'
                    }`}
                  >
                    {pendingRequests.length}
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'route'}
                  onClick={() => setActiveTab('route')}
                  className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
                    activeTab === 'route'
                      ? 'bg-white text-[#183526] shadow-xs'
                      : 'text-[#4B6154] hover:text-[#183526]'
                  }`}
                >
                  <span>{isAr ? 'مساري' : 'My route'}</span>
                  {isRouteActive && (
                    <span
                      className={`bidi-ltr rounded-full px-1.5 py-0.2 text-[11px] font-bold ${
                        isRouteAllComplete
                          ? 'bg-[#0F766E] text-white'
                          : activeTab === 'route'
                            ? 'bg-[#1F6B43] text-white'
                            : 'bg-[#D2E6DA] text-[#183526]'
                      }`}
                    >
                      {routeCompletedCount}/{routeStops.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'completed'}
                  onClick={() => setActiveTab('completed')}
                  className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
                    activeTab === 'completed'
                      ? 'bg-white text-[#183526] shadow-xs'
                      : 'text-[#4B6154] hover:text-[#183526]'
                  }`}
                >
                  <span>{isAr ? 'المكتملة' : 'Done'}</span>
                  <span className="bidi-ltr rounded-full bg-[#E2D6C1] px-1.5 py-0.2 text-[11px] font-bold text-[#183526]">
                    {completedRequests.length}
                  </span>
                </button>
              </div>

              {/* Filter chips on Pending tab */}
              {activeTab === 'pending' && (
                <div
                  className="flex items-center gap-1.5 flex-wrap"
                  aria-label={isAr ? 'تصفية حسب فترة الجمع' : 'Filter by pickup window'}
                >
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B7063] me-1">
                    <Filter className="w-3.5 h-3.5" />
                    {isAr ? 'الفترة:' : 'Window:'}
                  </span>
                  {(
                    [
                      { value: 'all', label: isAr ? 'الكل' : 'All' },
                      { value: '08:00–10:00', label: '08:00–10:00' },
                      { value: '14:00–16:00', label: '14:00–16:00' },
                    ] as { value: WindowFilter; label: string }[]
                  ).map((chip) => {
                    const isActive = windowFilter === chip.value;
                    return (
                      <button
                        key={chip.value}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setWindowFilter(chip.value)}
                        className={`min-h-[32px] rounded-full px-2.5 text-xs font-semibold border transition-colors ${
                          isActive
                            ? 'bg-[#183526] border-[#183526] text-white'
                            : 'bg-[#FAF7F0] border-[#DFD2BC] text-[#183526] hover:bg-[#EFE7D8]'
                        }`}
                      >
                        <span className={chip.value !== 'all' ? 'bidi-ltr' : ''}>{chip.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* Route Suggestion Header */
            <div className="p-3.5 border-b border-[#CBE0D2] bg-[#E6F2EB]/65 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <RouteIcon className="w-4 h-4 text-[#1F6B43]" />
                  <h2 className="text-sm font-bold text-[#183526]">
                    {route?.isAllStops
                      ? isAr
                        ? 'مسار محسّن لجميع الطلبات'
                        : 'Optimized all-stops route'
                      : isAr
                        ? 'معاينة المسار المقترح'
                        : 'Suggested route preview'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onCancelSuggestedRoute}
                  className="min-h-[34px] px-2.5 rounded-lg text-xs font-semibold text-[#4B6154] hover:bg-white/80 inline-flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إلغاء' : 'Cancel'}</span>
                </button>
              </div>
              {route && (
                <p className="text-xs text-[#355041]">
                  {route.isAllStops ? (
                    <>
                      {isAr ? 'كل مناطق ليوا' : 'All Liwa zones'} ·{' '}
                      <strong>{formatStopCount(routeStops.length, lang)}</strong> ·{' '}
                      {isAr ? 'مرتّبة حسب الأقرب' : 'ordered nearest-first'}
                    </>
                  ) : (
                    <>
                      {isAr ? 'المنطقة:' : 'Zone:'} <strong>{ZONE_LABELS_I18N[lang][route.zone]}</strong> ·{' '}
                      {isAr ? 'الفترة:' : 'Window:'} <strong className="bidi-ltr">{route.window}</strong> ·{' '}
                      <strong>{formatStopCount(routeStops.length, lang)}</strong>
                    </>
                  )}
                </p>
              )}
              {routeStops.length === 1 && (
                <p className="text-[11px] text-[#1F6B43] bg-white/80 rounded-lg px-2.5 py-1.5 border border-[#CBE0D2]">
                  {isAr
                    ? 'لا توجد طلبات مجاورة في نفس المنطقة والفترة — يمكنك تأكيد مسار بمحطة واحدة.'
                    : 'No nearby stops match this zone and window — you can still confirm a one-stop route.'}
                </p>
              )}
            </div>
          )}

          {/* Success banner after recording collection */}
          {lastCollectionNotice && (
            <div
              role="status"
              className="mx-3 mt-3 rounded-xl bg-[#E6F4F1] border border-[#B2DDD4] p-3 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 text-xs text-[#183526]">
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block">
                      {isAr ? 'تم تسجيل جمع' : 'Recorded'}{' '}
                      <span className="bidi-ltr">{formatNumber(lastCollectionNotice.amount)}</span>{' '}
                      {getUnitLabel(lastCollectionNotice.unit, lang)}
                    </strong>
                    <span className="text-[#355E58]">
                      {noticeRequest ? getRequestFarmLabel(noticeRequest, lang) : lastCollectionNotice.farmLabel} (
                      <span className="bidi-ltr">{lastCollectionNotice.requestId}</span>)
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onDismissNotice}
                  aria-label={isAr ? 'إغلاق الإشعار' : 'Dismiss notice'}
                  className="p-1 text-[#4B6154] hover:text-[#183526]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {hasFarmerRequest && (
                <button
                  type="button"
                  onClick={onOpenFarmerReceipt}
                  className="w-full min-h-[38px] rounded-lg bg-[#0F766E] hover:bg-[#0D625C] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{isAr ? 'عرض إيصال المزارع' : 'View farmer receipt'}</span>
                </button>
              )}
            </div>
          )}

          {/* Scrollable List Body */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 max-h-[46dvh] lg:max-h-none">
            {/* ROUTE SUGGESTION LIST */}
            {isSuggesting && route && (
              <>
                {/* Compact Route Payout & Cost Summary */}
                <div className="rounded-xl bg-[#FAF7F0] border border-[#DFD2BC] p-3 space-y-2">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-white border border-[#E6DCCB] px-2 py-1.5">
                      <div className="text-[10.5px] text-[#5B7063] flex items-center justify-center gap-1">
                        <Banknote className="w-3 h-3 text-[#1F6B43]" />
                        <span>{isAr ? 'المستحق لك' : 'Payout'}</span>
                      </div>
                      <div className="text-sm font-bold text-[#183526] mt-0.5">
                        {isAr ? (
                          <>
                            <span className="bidi-ltr">{formatNumber(routeEconomics.payoutAed)}</span> د.إ
                          </>
                        ) : (
                          <span className="bidi-ltr">AED {formatNumber(routeEconomics.payoutAed)}</span>
                        )}
                      </div>
                    </div>

                    <div className="rounded-lg bg-white border border-[#E6DCCB] px-2 py-1.5">
                      <div className="text-[10.5px] text-[#5B7063] flex items-center justify-center gap-1">
                        <Fuel className="w-3 h-3 text-[#B86B14]" />
                        <span>{isAr ? 'الوقود' : 'Est. fuel'}</span>
                      </div>
                      <div className="text-sm font-bold text-[#183526] mt-0.5">
                        {isAr ? (
                          <>
                            <span className="bidi-ltr">{formatNumber(routeEconomics.fuelCostAed)}</span> د.إ
                          </>
                        ) : (
                          <span className="bidi-ltr">AED {formatNumber(routeEconomics.fuelCostAed)}</span>
                        )}
                      </div>
                      <div className="text-[10px] text-[#6B7D72] bidi-ltr">~{routeEconomics.distanceKm} km</div>
                    </div>

                    <div className="rounded-lg bg-white border border-[#E6DCCB] px-2 py-1.5">
                      <div className="text-[10.5px] text-[#5B7063] flex items-center justify-center gap-1">
                        <Truck className="w-3 h-3 text-[#183526]" />
                        <span>{isAr ? 'الشاحنات' : 'Trucks'}</span>
                      </div>
                      <div className="text-sm font-bold text-[#183526] mt-0.5 bidi-ltr">
                        {routeEconomics.trucksNeeded}
                      </div>
                      <div className="text-[10px] text-[#6B7D72]">
                        {isAr ? `حتى ${STOPS_PER_TRUCK} محطات/شاحنة` : `≤${STOPS_PER_TRUCK} stops/truck`}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-[#EAE0CF]">
                    <span className="text-[#4B6154]">
                      {isAr ? 'صافي العائد التقديري (توضيحي)' : 'Est. net after fuel (demo)'}
                    </span>
                    <strong className="text-[#1F6B43]">
                      {isAr ? (
                        <>
                          <span className="bidi-ltr">{formatNumber(routeEconomics.netAed)}</span> درهم
                        </>
                      ) : (
                        <span className="bidi-ltr">AED {formatNumber(routeEconomics.netAed)}</span>
                      )}
                    </strong>
                  </div>
                  <p className="text-[10px] text-[#6B7D72]">
                    {isAr
                      ? `تقدير توضيحي: 35 درهم/محطة · وقود ${FUEL_AED_PER_KM} درهم/كم.`
                      : `Illustrative: AED 35/stop · fuel AED ${FUEL_AED_PER_KM}/km.`}
                  </p>
                </div>

                {!route.isAllStops && (
                  <div className="text-[11px] text-[#5B7063] flex items-center gap-1.5 px-1">
                    <Info className="w-3.5 h-3.5 text-[#1F6B43] shrink-0" />
                    <span>
                      {isAr
                        ? 'اضغط على أي دبوس باهت في الخريطة لمعرفة سبب استبعاده من التجميع.'
                        : 'Tap any dimmed pin on the map to see why it was excluded.'}
                    </span>
                  </div>
                )}

                {routeStops.map((stop, idx) => {
                  const isSelected = stop.id === selectedId;
                  const farmLabel = getRequestFarmLabel(stop, lang);
                  const roadLabel = getRequestRoadLabel(stop, lang);
                  return (
                    <article
                      key={stop.id}
                      ref={(el) => {
                        cardRefs.current[stop.id] = el;
                      }}
                      className={`rounded-xl border p-3 transition-colors ${
                        isSelected
                          ? 'bg-[#E6F2EB] border-[#1F6B43]'
                          : 'bg-[#FAF7F0]/70 border-[#E4DAC8]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectId(stop.id)}
                          className="flex items-start gap-2.5 text-start flex-1 min-w-0"
                        >
                          <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#1F6B43] text-white text-xs font-bold shrink-0 mt-0.5">
                            <span className="bidi-ltr">{idx + 1}</span>
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-sm text-[#183526]">{farmLabel}</span>
                              <span className="bidi-ltr text-[11px] font-semibold text-[#4B6154] bg-white border border-[#DFD2BC] rounded px-1.5">
                                {stop.id}
                              </span>
                            </div>
                            <p className="text-xs text-[#4B6154] mt-0.5">{roadLabel}</p>
                            <p className="text-xs font-semibold text-[#183526] mt-1">
                              {formatRequestQuantityI18n(stop, lang)} ·{' '}
                              <span className="bidi-ltr">{stop.window}</span>
                            </p>
                          </div>
                        </button>
                        {routeStops.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onRemoveFromSuggestedRoute(stop.id)}
                            aria-label={
                              isAr
                                ? `إزالة ${farmLabel} من المسار المقترح`
                                : `Remove ${farmLabel} from suggested route`
                            }
                            className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-[#7A5248] hover:bg-[#FCECE8]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}

                {/* Planned destination preview */}
                <div className="rounded-xl bg-[#FAF7F0] border border-dashed border-[#CBB99B] p-3 flex items-start gap-2.5 text-xs">
                  <Navigation className="w-4 h-4 text-[#1F6B43] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[#5B7063] block">
                      {isAr ? 'الوجهة النهائية المخططة' : 'Planned destination'}
                    </span>
                    <strong className="text-[#183526]">{getDestinationLabel(route.destination, lang)}</strong>
                    <span className="block text-[10.5px] text-[#5B7063] mt-0.5">
                      {isAr
                        ? 'المشترون المؤهلون: السماد، الألواح، الفحم الحيوي، ودار العطور (شريحة الدعم)'
                        : 'Eligible buyers: compost, boards, biochar & perfume packaging (subsidy tier)'}
                    </span>
                  </div>
                </div>
              </>
            )}

            {/* PENDING TAB */}
            {!isSuggesting && activeTab === 'pending' && (
              <>
                {filteredPending.length === 0 ? (
                  <div className="rounded-xl bg-[#FAF7F0] border border-[#E4DAC8] p-6 text-center space-y-2.5">
                    <p className="text-sm font-bold text-[#183526]">
                      {pendingRequests.length === 0
                        ? isAr
                          ? 'لا توجد طلبات معلقة حاليًا'
                          : 'No pending requests right now'
                        : isAr
                          ? 'لا توجد طلبات مطابقة للتصفية الحالية'
                          : 'No stops match this filter'}
                    </p>
                    {windowFilter !== 'all' ? (
                      <button
                        type="button"
                        onClick={() => setWindowFilter('all')}
                        className="min-h-[40px] px-4 rounded-xl bg-[#183526] text-white text-xs font-bold"
                      >
                        {isAr ? 'مسح الفلاتر' : 'Clear filters'}
                      </button>
                    ) : isRouteActive ? (
                      <button
                        type="button"
                        onClick={() => setActiveTab('route')}
                        className="min-h-[40px] px-4 rounded-xl bg-[#1F6B43] text-white text-xs font-bold"
                      >
                        {isAr ? 'الانتقال إلى مساري' : 'Go to My route'}
                      </button>
                    ) : null}
                  </div>
                ) : (
                  filteredPending.map((req) => {
                    const isSelected = req.id === selectedId;
                    const pinNum = pinNumbers[req.id];
                    const isNewFarmerReq = req.id === 'DF-108';
                    const farmLabel = getRequestFarmLabel(req, lang);
                    const roadLabel = getRequestRoadLabel(req, lang);
                    return (
                      <article
                        key={req.id}
                        ref={(el) => {
                          cardRefs.current[req.id] = el;
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectId(req.id)}
                          aria-pressed={isSelected}
                          className={`w-full text-start rounded-xl border p-3 transition-colors flex items-start gap-2.5 ${
                            isSelected
                              ? 'bg-[#E6F2EB] border-[#1F6B43] ring-1 ring-[#1F6B43]/30'
                              : 'bg-white border-[#E4DAC8] hover:bg-[#FAF7F0]'
                          }`}
                        >
                          <span
                            className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold shrink-0 mt-0.5 ${
                              isSelected
                                ? 'bg-[#183526] text-white'
                                : 'bg-[#E6F2EB] text-[#183526] border border-[#BBDAC7]'
                            }`}
                          >
                            <span className="bidi-ltr">{pinNum}</span>
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                                <span className="font-bold text-sm text-[#183526] truncate">
                                  {farmLabel}
                                </span>
                                {isNewFarmerReq && (
                                  <span className="rounded-full bg-[#1F6B43] text-white px-2 py-0.5 text-[10px] font-bold">
                                    {isAr ? 'جديد' : 'New'}
                                  </span>
                                )}
                              </div>
                              <span className="bidi-ltr text-[11px] font-semibold text-[#4B6154] bg-[#FAF7F0] border border-[#E4DAC8] rounded px-1.5 shrink-0">
                                {req.id}
                              </span>
                            </div>
                            <div className="text-xs text-[#4B6154] flex items-center gap-1 mt-0.5 truncate">
                              <MapPin className="w-3.5 h-3.5 shrink-0 text-[#7A6548]" />
                              <span className="truncate">
                                {ZONE_LABELS_I18N[lang][req.zone]} · {roadLabel}
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-[#183526]">
                                {formatRequestQuantityI18n(req, lang)}
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#E6F2EB] text-[#1F6B43] px-2 py-0.5 text-[11px] font-bold">
                                  {isAr ? (
                                    <>
                                      <span className="bidi-ltr">{req.sampleFeeAed}</span> د.إ
                                    </>
                                  ) : (
                                    <span className="bidi-ltr">AED {req.sampleFeeAed}</span>
                                  )}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[#4B6154]">
                                  <Clock className="w-3.5 h-3.5" />
                                  <span className="bidi-ltr font-semibold">{req.window}</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </button>
                      </article>
                    );
                  })
                )}
              </>
            )}

            {/* MY ROUTE TAB */}
            {!isSuggesting && activeTab === 'route' && (
              <>
                {!isRouteActive || routeStops.length === 0 ? (
                  <div className="rounded-xl bg-[#FAF7F0] border border-[#E4DAC8] p-6 text-center space-y-2.5">
                    <RouteIcon className="w-7 h-7 text-[#7A6548] mx-auto" />
                    <p className="text-sm font-bold text-[#183526]">
                      {isAr ? 'لا يوجد مسار مؤكد بعد' : 'No confirmed route yet'}
                    </p>
                    <p className="text-xs text-[#4B6154]">
                      {isAr
                        ? 'اختر طلبًا من قائمة المعلقة واضغط «تجميع الطلبات القريبة» لبناء مسارك.'
                        : 'Select a pending stop and tap “Group nearby requests” to build your route.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('pending')}
                      className="min-h-[40px] px-4 rounded-xl bg-[#1F6B43] text-white text-xs font-bold"
                    >
                      {isAr ? 'عرض الطلبات المعلقة' : 'View pending stops'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Progress + Payout header */}
                    <div className="rounded-xl bg-[#FAF7F0] border border-[#E4DAC8] p-3 space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-[#183526]">
                        <span>
                          {isAr ? 'تقدم المسار' : 'Route progress'} (
                          {route!.isAllStops
                            ? isAr
                              ? 'كل ليوا'
                              : 'All Liwa'
                            : `${ZONE_LABELS_I18N[lang][route!.zone]} · ${route!.window}`}
                          )
                        </span>
                        <span className="bidi-ltr text-[#1F6B43]">
                          {routeCompletedCount}/{routeStops.length}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#E5DAC7] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1F6B43] transition-all duration-300"
                          style={{
                            width: `${Math.round((routeCompletedCount / routeStops.length) * 100)}%`,
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] pt-1 border-t border-[#EAE0CF]">
                        <span className="text-[#183526] font-semibold">
                          {isAr ? 'المستحق:' : 'Payout:'}{' '}
                          <strong className="text-[#1F6B43]">
                            {isAr
                              ? `${formatNumber(earnedSoFarAed)} / ${formatNumber(routeEconomics.payoutAed)} درهم`
                              : `AED ${formatNumber(earnedSoFarAed)} / ${formatNumber(routeEconomics.payoutAed)}`}
                          </strong>
                        </span>
                        <span className="text-[#5B7063]">
                          {isAr
                            ? `وقود ~${formatNumber(routeEconomics.fuelCostAed)} د.إ · ${routeEconomics.trucksNeeded} شاحنة`
                            : `Fuel ~AED ${formatNumber(routeEconomics.fuelCostAed)} · ${routeEconomics.trucksNeeded} ${
                                routeEconomics.trucksNeeded === 1 ? 'truck' : 'trucks'
                              }`}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5B7063]">
                        {isAr ? 'الوجهة المخططة:' : 'Planned destination:'}{' '}
                        <strong className="text-[#183526]">
                          {getDestinationLabel(route!.destination, lang)}
                        </strong>
                      </div>
                    </div>

                    {/* All stops completed banner */}
                    {isRouteAllComplete && (
                      <div className="rounded-xl bg-[#E6F4F1] border border-[#B2DDD4] p-3.5 space-y-2.5">
                        <div className="flex items-center gap-2 text-sm font-bold text-[#0F766E]">
                          <CheckCircle2 className="w-5 h-5 shrink-0" />
                          <span>
                            {isAr ? 'اكتملت جميع محطات هذا المسار!' : 'All stops on this route are complete!'}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onClearCompletedRoute();
                              setActiveTab('pending');
                            }}
                            className="min-h-[40px] flex-1 rounded-xl bg-[#183526] text-white px-3 text-xs font-bold"
                          >
                            {isAr
                              ? `العودة للطلبات المعلقة (${pendingRequests.length})`
                              : `Back to pending (${pendingRequests.length})`}
                          </button>
                          {hasFarmerRequest && (
                            <button
                              type="button"
                              onClick={onOpenFarmerReceipt}
                              className="min-h-[40px] flex-1 rounded-xl bg-[#0F766E] text-white px-3 text-xs font-bold"
                            >
                              {isAr ? 'عرض إيصال المزارع' : 'View farmer receipt'}
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Route stops */}
                    {routeStops.map((stop, idx) => {
                      const isDone = stop.status === 'collected';
                      const isSelected = stop.id === selectedId;
                      const farmLabel = getRequestFarmLabel(stop, lang);
                      const roadLabel = getRequestRoadLabel(stop, lang);
                      return (
                        <article
                          key={stop.id}
                          ref={(el) => {
                            cardRefs.current[stop.id] = el;
                          }}
                          className={`rounded-xl border p-3 space-y-2.5 transition-colors ${
                            isDone
                              ? 'bg-[#F3FAF8] border-[#BBDED7]'
                              : isSelected
                                ? 'bg-[#E6F2EB] border-[#1F6B43]'
                                : 'bg-white border-[#E4DAC8]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectId(stop.id)}
                            className="w-full text-start flex items-start gap-2.5"
                          >
                            <span
                              className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold shrink-0 mt-0.5 ${
                                isDone ? 'bg-[#0F766E] text-white' : 'bg-[#1F6B43] text-white'
                              }`}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-4 h-4" />
                              ) : (
                                <span className="bidi-ltr">{idx + 1}</span>
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-sm text-[#183526] truncate">
                                  {farmLabel}
                                </span>
                                <span className="bidi-ltr text-[11px] font-semibold text-[#4B6154] bg-white border border-[#E4DAC8] rounded px-1.5 shrink-0">
                                  {stop.id}
                                </span>
                              </div>
                              <p className="text-xs text-[#4B6154] mt-0.5">{roadLabel}</p>
                              <div className="text-xs font-semibold text-[#183526] mt-1">
                                {isDone && stop.collectedAmount !== undefined ? (
                                  <span className="text-[#0F766E]">
                                    {isAr ? 'تم جمع' : 'Collected'}{' '}
                                    <span className="bidi-ltr">{formatNumber(stop.collectedAmount)}</span>{' '}
                                    {getUnitLabel(stop.collectedUnit ?? 'كجم', lang)} ·{' '}
                                    {getDestinationLabel(stop.intendedDestination ?? DEFAULT_DESTINATION, lang)}
                                  </span>
                                ) : (
                                  <span>
                                    {formatRequestQuantityI18n(stop, lang)} ·{' '}
                                    <span className="bidi-ltr">{stop.window}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>

                          {!isDone && (
                            <button
                              type="button"
                              onClick={() => {
                                onSelectId(stop.id);
                                setCollectingRequest(stop);
                              }}
                              className="w-full min-h-[44px] rounded-xl bg-[#1F6B43] hover:bg-[#185736] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                            >
                              <PackageCheck className="w-4 h-4" />
                              <span>{isAr ? 'تسجيل الجمع' : 'Record collection'}</span>
                            </button>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* COMPLETED TAB */}
            {!isSuggesting && activeTab === 'completed' && (
              <div className="space-y-2.5">
                {completedRequests.map((req) => {
                  const isSelected = req.id === selectedId;
                  const farmLabel = getRequestFarmLabel(req, lang);
                  const roadLabel = getRequestRoadLabel(req, lang);
                  return (
                    <article
                      key={req.id}
                      ref={(el) => {
                        cardRefs.current[req.id] = el;
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectId(req.id)}
                        className={`w-full text-start rounded-xl border p-3 flex items-start gap-2.5 transition-colors ${
                          isSelected
                            ? 'bg-[#E6F4F1] border-[#0F766E]'
                            : 'bg-white border-[#E4DAC8] hover:bg-[#FAF7F0]'
                        }`}
                      >
                        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#0F766E] text-white shrink-0 mt-0.5">
                          <CheckCircle2 className="w-4 h-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-sm text-[#183526]">{farmLabel}</span>
                              {req.isDemoCompletedExample && (
                                <span className="rounded-full bg-[#EFE7D8] text-[#5B7063] px-2 py-0.5 text-[10px] font-semibold">
                                  {isAr ? 'مثال مكتمل' : 'Example'}
                                </span>
                              )}
                            </div>
                            <span className="bidi-ltr text-[11px] font-semibold text-[#4B6154] bg-[#FAF7F0] border border-[#E4DAC8] rounded px-1.5">
                              {req.id}
                            </span>
                          </div>
                          <p className="text-xs text-[#4B6154] mt-0.5">
                            {ZONE_LABELS_I18N[lang][req.zone]} · {roadLabel}
                          </p>
                          <p className="text-xs font-bold text-[#0F766E] mt-1">
                            {isAr ? 'تم جمع' : 'Collected'}{' '}
                            <span className="bidi-ltr">
                              {formatNumber(req.collectedAmount ?? req.defaultSampleWeightKg)}
                            </span>{' '}
                            {getUnitLabel(req.collectedUnit ?? 'كجم', lang)} ·{' '}
                            <span className="font-normal text-[#4B6154]">
                              {getDestinationLabel(req.intendedDestination ?? DEFAULT_DESTINATION, lang)}
                            </span>
                          </p>
                        </div>
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sticky Bottom Action inside the List Panel */}
          {isSuggesting && route && (
            <div className="p-3 border-t border-[#E4DAC8] bg-[#FAF7F0] pb-safe">
              <button
                type="button"
                onClick={onConfirmRoute}
                className="w-full min-h-[48px] rounded-xl bg-[#1F6B43] hover:bg-[#185736] text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>
                  {isAr
                    ? `تأكيد المسار (${formatStopCount(routeStops.length, lang)})`
                    : `Confirm route (${formatStopCount(routeStops.length, lang)})`}
                </span>
              </button>
            </div>
          )}

          {!isSuggesting && activeTab === 'pending' && anchorStop && (
            <div className="p-3 border-t border-[#E4DAC8] bg-[#FAF7F0] pb-safe space-y-1.5">
              {isRouteActive && !isRouteAllComplete ? (
                <button
                  type="button"
                  onClick={() => setActiveTab('route')}
                  className="w-full min-h-[46px] rounded-xl bg-[#183526] hover:bg-[#1F4531] text-white text-sm font-bold inline-flex items-center justify-center gap-2"
                >
                  <RouteIcon className="w-4 h-4" />
                  <span>
                    {isAr
                      ? `العودة إلى مساري النشط (${routeCompletedCount}/${routeStops.length})`
                      : `Return to active route (${routeCompletedCount}/${routeStops.length})`}
                  </span>
                </button>
              ) : (
                <>
                  <div className="text-[11px] text-[#5B7063] truncate px-0.5">
                    {isAr ? 'المحطة المحددة للتجميع:' : 'Anchor stop:'}{' '}
                    <strong className="text-[#183526]">{getRequestFarmLabel(anchorStop, lang)}</strong> (
                    <span className="bidi-ltr">{anchorStop.id}</span> ·{' '}
                    {ZONE_LABELS_I18N[lang][anchorStop.zone]} ·{' '}
                    <span className="bidi-ltr">{anchorStop.window}</span>)
                  </div>
                  <button
                    type="button"
                    onClick={() => onSuggestRoute(anchorStop.id)}
                    className="w-full min-h-[46px] rounded-xl bg-[#1F6B43] hover:bg-[#185736] text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
                  >
                    <RouteIcon className="w-5 h-5" />
                    <span>{isAr ? 'تجميع الطلبات القريبة' : 'Group nearby requests'}</span>
                  </button>
                  {pendingRequests.length >= 2 && (
                    <button
                      type="button"
                      onClick={onSuggestAllRoute}
                      className="w-full min-h-[42px] rounded-xl border border-[#CBB99B] bg-white hover:bg-[#F3ECE0] text-[#183526] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Sparkles className="w-4 h-4 text-[#1F6B43]" />
                      <span>
                        {isAr
                          ? `حساب مسار كل الطلبات (${pendingRequests.length} · ${formatNumber(
                              pendingRequests.reduce((s, r) => s + r.sampleFeeAed, 0)
                            )} د.إ)`
                          : `Optimize all stops (${pendingRequests.length} · AED ${formatNumber(
                              pendingRequests.reduce((s, r) => s + r.sampleFeeAed, 0)
                            )})`}
                      </span>
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </aside>

        {/* MAP AREA */}
        <section
          aria-label={isAr ? 'خريطة ليوا للجامع' : 'Liwa collector map'}
          className={`flex-1 flex flex-col gap-2.5 ${
            mobileExpanded ? 'h-[220px]' : 'h-[310px] sm:h-[380px]'
          } lg:h-full transition-all`}
        >
          {excludedReason && (
            <div
              role="status"
              className="rounded-xl bg-[#FEF6E7] border border-[#EBC98A] px-3.5 py-2.5 flex items-start justify-between gap-2 text-xs text-[#6B420F] shadow-xs"
            >
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-[#B86B14] shrink-0 mt-0.5" />
                <span className="font-medium leading-relaxed">{excludedReason}</span>
              </div>
              <button
                type="button"
                onClick={() => setExcludedReason(null)}
                aria-label={isAr ? 'إغلاق الملاحظة' : 'Dismiss note'}
                className="p-0.5 text-[#8A5A1E] hover:text-[#4D2E08]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex-1 min-h-0">
            <CollectorMap
              lang={lang}
              requests={requests}
              selectedId={selectedId}
              onSelectRequest={handleSelectFromMap}
              routeStopIds={route ? route.stopIds : []}
              routeMode={mapRouteMode}
              routeWindow={route?.window}
              routeEconomics={mapRouteMode !== 'none' ? routeEconomics : undefined}
              pinNumbers={pinNumbers}
              dimmedIds={dimmedIds}
              onExcludedPinTap={handleExcludedPinTap}
            />
          </div>
        </section>
      </div>

      <CollectionSheet
        lang={lang}
        request={collectingRequest}
        onClose={() => setCollectingRequest(null)}
        onConfirm={(id, amount, unit, dest) => {
          onRecordCollection(id, amount, unit, dest);
          setCollectingRequest(null);
        }}
      />
    </div>
  );
}
