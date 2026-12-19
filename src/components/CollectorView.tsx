import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  Filter,
  Fuel,
  Info,
  MapPin,
  PackageCheck,
  Route as RouteIcon,
  Sparkles,
  Trash2,
  Truck,
  Users,
  X,
} from 'lucide-react';
import {
  DEFAULT_DESTINATION,
  GUARANTEED_LATEST_DATE_AR,
  GUARANTEED_LATEST_DATE_EN,
  MIN_DISPATCH_STOPS,
  doesGradeMatchOrder,
} from '../data/fixtures';
import {
  CLEANLINESS_I18N,
  MOISTURE_I18N,
  ZONE_LABELS_I18N,
  formatRequestQuantityI18n,
  formatStopCount,
  getDestinationLabel,
  getRequestFarmLabel,
  getRequestRoadLabel,
  getUnitLabel,
  type Lang,
} from '../i18n';
import type { BuyOrder, PickupRequest, RouteState, TimeWindow, WeightUnit } from '../types';
import { formatNumber } from '../utils/arabicNumbers';
import {
  DRIVER_COST_PER_TRUCK_AED,
  FUEL_AED_PER_KM,
  STOPS_PER_TRUCK,
  TRUCK_OVERHEAD_PER_TRUCK_AED,
  computeRouteEconomics,
  getStopWeightKg,
} from '../utils/routeEconomics';
import { CollectionSheet } from './CollectionSheet';
import { CollectorMap } from './LiwaMap';
import { PilePhotoThumb } from './PilePhotoThumb';

export type CollectorTab = 'pending' | 'route' | 'completed';
export type WindowFilter = 'all' | TimeWindow;

interface CollectorViewProps {
  lang: Lang;
  requests: PickupRequest[];
  buyOrders: BuyOrder[];
  activeBuyOrderId: string;
  onChangeBuyOrderId: (id: string) => void;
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
  buyOrders,
  activeBuyOrderId,
  onChangeBuyOrderId,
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

  const activeBuyOrder = useMemo(
    () => buyOrders.find((b) => b.id === activeBuyOrderId) ?? buyOrders[0] ?? null,
    [buyOrders, activeBuyOrderId]
  );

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
  const isRouteAllComplete =
    isRouteActive && routeStops.length > 0 && routeCompletedCount === routeStops.length;
  const routeEconomics = useMemo(
    () => computeRouteEconomics(routeStops, activeBuyOrder),
    [routeStops, activeBuyOrder]
  );
  const thresholdMet = routeStops.length >= MIN_DISPATCH_STOPS;

  useEffect(() => {
    if (isRouteActive) {
      setActiveTab('route');
      setExcludedReason(null);
    }
  }, [isRouteActive, setActiveTab]);

  useEffect(() => {
    if (!isSuggesting) setExcludedReason(null);
  }, [isSuggesting]);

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
    if ((isSuggesting || (isRouteActive && activeTab === 'route')) && route) {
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
            ? `تم استبعاد ${farmLabel} (${req.id}): طلب مكتمل مسبقًا.`
            : `Excluded ${farmLabel} (${req.id}): already completed.`
        );
        return;
      }
      const diffZone = req.zone !== route.zone;
      const diffWindow = req.window !== route.window;
      if (diffZone && diffWindow) {
        setExcludedReason(
          isAr
            ? `تم استبعاد ${farmLabel} (${req.id}): تقع في ${ZONE_LABELS_I18N.ar[req.zone]} وموعدها ${req.window} مختلف عن المسار.`
            : `Excluded ${farmLabel} (${req.id}): in ${ZONE_LABELS_I18N.en[req.zone]} with ${req.window} window.`
        );
      } else if (diffWindow) {
        setExcludedReason(
          isAr
            ? `تم استبعاد ${farmLabel} (${req.id}): موعدها ${req.window} يختلف عن نافذة المسار (${route.window}).`
            : `Excluded ${farmLabel} (${req.id}): ${req.window} window differs from route (${route.window}).`
        );
      } else if (diffZone) {
        setExcludedReason(
          isAr
            ? `تم استبعاد ${farmLabel} (${req.id}): تقع في ${ZONE_LABELS_I18N.ar[req.zone]} خارج منطقة المسار.`
            : `Excluded ${farmLabel} (${req.id}): in ${ZONE_LABELS_I18N.en[req.zone]}, outside route zone.`
        );
      } else {
        setExcludedReason(
          isAr
            ? `${farmLabel} (${req.id}): غير مدرجة حاليًا في المسار المقترح.`
            : `${farmLabel} (${req.id}): not currently in suggested route.`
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
          className={`flex flex-col rounded-2xl bg-white border border-[#E4DAC8] shadow-xs overflow-hidden lg:w-[430px] xl:w-[450px] lg:shrink-0 transition-all ${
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

          {/* Active Buy-Order Selector (Demand-Pull) */}
          <div className="px-3 pt-2.5 pb-2 bg-[#FAF7F0] border-b border-[#EAE0CF] space-y-1">
            <label
              htmlFor="collector-buy-order"
              className="flex items-center justify-between text-[11px] font-bold text-[#4B6154]"
            >
              <span className="inline-flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-[#1F6B43]" />
                <span>{isAr ? 'طلب الشراء المفعّل (المموّل):' : 'Active Buy-Order (Funder):'}</span>
              </span>
              {activeBuyOrder && (
                <span className="bidi-ltr text-[#1F6B43]">
                  AED {activeBuyOrder.payoutPerTonneAed}/t
                </span>
              )}
            </label>
            <select
              id="collector-buy-order"
              value={activeBuyOrderId}
              onChange={(e) => onChangeBuyOrderId(e.target.value)}
              className="w-full min-h-[36px] rounded-lg border border-[#D8CBB4] bg-white px-2.5 text-xs font-bold text-[#183526]"
            >
              {buyOrders.map((bo) => (
                <option key={bo.id} value={bo.id}>
                  {bo.id} · {isAr ? bo.buyerNameAr : bo.buyerNameEn} ({(bo.targetKg / 1000).toFixed(1)}t · AED{' '}
                  {bo.payoutPerTonneAed}/t)
                </option>
              ))}
            </select>
          </div>

          {/* Navigation Tabs or Suggestion Header */}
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
                  className={`min-h-[38px] rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
                    activeTab === 'pending'
                      ? 'bg-white text-[#183526] shadow-xs'
                      : 'text-[#4B6154] hover:text-[#183526]'
                  }`}
                >
                  <span>{isAr ? 'المعلقة' : 'Pending'}</span>
                  <span
                    className={`bidi-ltr rounded-full px-1.5 text-[11px] font-bold ${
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
                  className={`min-h-[38px] rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
                    activeTab === 'route'
                      ? 'bg-white text-[#183526] shadow-xs'
                      : 'text-[#4B6154] hover:text-[#183526]'
                  }`}
                >
                  <span>{isAr ? 'مساري' : 'My route'}</span>
                  {isRouteActive && (
                    <span
                      className={`bidi-ltr rounded-full px-1.5 text-[11px] font-bold ${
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
                  className={`min-h-[38px] rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
                    activeTab === 'completed'
                      ? 'bg-white text-[#183526] shadow-xs'
                      : 'text-[#4B6154] hover:text-[#183526]'
                  }`}
                >
                  <span>{isAr ? 'المكتملة' : 'Done'}</span>
                  <span className="bidi-ltr rounded-full bg-[#E2D6C1] px-1.5 text-[11px] font-bold text-[#183526]">
                    {completedRequests.length}
                  </span>
                </button>
              </div>

              {activeTab === 'pending' && (
                <div className="flex items-center gap-1.5 flex-wrap">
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
                        className={`min-h-[30px] rounded-full px-2.5 text-xs font-semibold border transition-colors ${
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
                  className="min-h-[32px] px-2.5 rounded-lg text-xs font-semibold text-[#4B6154] hover:bg-white/80 inline-flex items-center gap-1"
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
                      {isAr ? 'مرتّبة بالأقرب (GPS)' : 'nearest-first (GPS)'}
                    </>
                  ) : (
                    <>
                      {isAr ? 'المنطقة:' : 'Zone:'} <strong>{ZONE_LABELS_I18N[lang][route.zone]}</strong> ·{' '}
                      <strong className="bidi-ltr">{route.window}</strong> ·{' '}
                      <strong>{formatStopCount(routeStops.length, lang)}</strong>
                    </>
                  )}
                </p>
              )}

              {/* Dispatch Threshold Banner (Promised in Milestone 3 testing) */}
              <div
                className={`rounded-lg px-2.5 py-1.5 text-[11px] flex items-center justify-between gap-2 border ${
                  thresholdMet
                    ? 'bg-white/85 border-[#BBDAC7] text-[#1F6B43]'
                    : 'bg-[#FEF6E7] border-[#F2D5A3] text-[#9A5B13]'
                }`}
              >
                <span className="inline-flex items-center gap-1 font-semibold">
                  {thresholdMet ? <Users className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                  <span>
                    {thresholdMet
                      ? isAr
                        ? `اكتمل نصاب الشاحنة (${routeStops.length}/${MIN_DISPATCH_STOPS}) — مجدٍ للانطلاق`
                        : `Truck threshold met (${routeStops.length}/${MIN_DISPATCH_STOPS}) — profitable to dispatch`
                      : isAr
                        ? `أقل من النصاب (${routeStops.length}/${MIN_DISPATCH_STOPS}) — انتظر الجيران أو انطلق قبل ${GUARANTEED_LATEST_DATE_AR}`
                        : `Below ${MIN_DISPATCH_STOPS}-stop threshold (${routeStops.length}/${MIN_DISPATCH_STOPS}) — wait or dispatch by ${GUARANTEED_LATEST_DATE_EN}`}
                  </span>
                </span>
              </div>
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
                  className="w-full min-h-[36px] rounded-lg bg-[#0F766E] hover:bg-[#0D625C] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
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
                {/* Full Route Economics Card (Buyer Payout vs Fuel + Driver + Truck) */}
                <div className="rounded-xl bg-[#FAF7F0] border border-[#DFD2BC] p-3 space-y-2">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-white border border-[#E6DCCB] px-2 py-1.5">
                      <div className="text-[10.5px] text-[#5B7063] flex items-center justify-center gap-1">
                        <Banknote className="w-3 h-3 text-[#1F6B43]" />
                        <span>{isAr ? 'عائد المشتري' : 'Buyer payout'}</span>
                      </div>
                      <div className="text-sm font-bold text-[#183526] mt-0.5 bidi-ltr">
                        AED {formatNumber(routeEconomics.buyerPayoutAed)}
                      </div>
                      <div className="text-[10px] text-[#6B7D72] bidi-ltr">
                        ~{routeEconomics.estimatedTonnes.toFixed(2)} t
                      </div>
                    </div>

                    <div className="rounded-lg bg-white border border-[#E6DCCB] px-2 py-1.5">
                      <div className="text-[10.5px] text-[#5B7063] flex items-center justify-center gap-1">
                        <Fuel className="w-3 h-3 text-[#B86B14]" />
                        <span>{isAr ? 'تكلفة التشغيل' : 'Operating cost'}</span>
                      </div>
                      <div className="text-sm font-bold text-[#183526] mt-0.5 bidi-ltr">
                        AED {formatNumber(routeEconomics.totalOperatingCostAed)}
                      </div>
                      <div className="text-[10px] text-[#6B7D72] bidi-ltr">
                        {routeEconomics.distanceKm} km (GPS)
                      </div>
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
                        {isAr ? `حتى ${STOPS_PER_TRUCK} محطات` : `≤${STOPS_PER_TRUCK} stops`}
                      </div>
                    </div>
                  </div>

                  {/* Cost Breakdown (Fuel + Driver + Truck) */}
                  <div className="text-[10.5px] text-[#4B6154] flex items-center justify-between flex-wrap gap-1 pt-1 border-t border-[#EAE0CF]">
                    <span>
                      {isAr
                        ? `وقود ${routeEconomics.fuelCostAed} + سائق ${routeEconomics.driverCostAed} + شاحنة ${routeEconomics.truckOverheadAed} د.إ`
                        : `Fuel ${routeEconomics.fuelCostAed} + Driver ${routeEconomics.driverCostAed} + Truck ${routeEconomics.truckOverheadAed} AED`}
                    </span>
                    <strong className={routeEconomics.netAed >= 0 ? 'text-[#1F6B43]' : 'text-[#B42318]'}>
                      {isAr ? 'الصافي:' : 'Net:'}{' '}
                      <span className="bidi-ltr">
                        {routeEconomics.netAed >= 0 ? '+' : ''}AED {formatNumber(routeEconomics.netAed)}
                      </span>
                    </strong>
                  </div>
                  <p className="text-[10px] text-[#6B7D72]">
                    {isAr
                      ? `المزارع يدفع 0 د.إ · وقود ${FUEL_AED_PER_KM} د.إ/كم · سائق ${DRIVER_COST_PER_TRUCK_AED} د.إ · شاحنة ${TRUCK_OVERHEAD_PER_TRUCK_AED} د.إ.`
                      : `Farmer pays AED 0 · fuel AED ${FUEL_AED_PER_KM}/km · driver AED ${DRIVER_COST_PER_TRUCK_AED} · truck AED ${TRUCK_OVERHEAD_PER_TRUCK_AED}.`}
                  </p>
                </div>

                {routeStops.map((stop, idx) => {
                  const isSelected = stop.id === selectedId;
                  const farmLabel = getRequestFarmLabel(stop, lang);
                  const roadLabel = getRequestRoadLabel(stop, lang);
                  const matchesOrder = !activeBuyOrder || doesGradeMatchOrder(stop.grade, activeBuyOrder);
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
                          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#1F6B43] text-white text-xs font-bold shrink-0 mt-0.5">
                            <span className="bidi-ltr">{idx + 1}</span>
                          </span>
                          <PilePhotoThumb grade={stop.grade} lang={lang} size="sm" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-sm text-[#183526]">{farmLabel}</span>
                              <span className="bidi-ltr text-[10.5px] font-semibold text-[#4B6154] bg-white border border-[#DFD2BC] rounded px-1">
                                {stop.id}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#4B6154] truncate">{roadLabel}</p>
                            <p className="text-xs font-semibold text-[#183526] mt-0.5">
                              {formatRequestQuantityI18n(stop, lang)} ·{' '}
                              <span className="text-[#1F6B43]">
                                {MOISTURE_I18N[lang][stop.grade.moisture]} /{' '}
                                {CLEANLINESS_I18N[lang][stop.grade.cleanliness]}
                              </span>
                            </p>
                            {!matchesOrder && (
                              <p className="text-[10.5px] text-[#B42318] font-semibold mt-0.5">
                                {isAr
                                  ? '⚠ درجة الكومة لا تطابق شرط طلب الشراء — تُحوّل لمصنع السماد'
                                  : '⚠ Grade does not match buy-order — divert to Tadweer Compost'}
                              </p>
                            )}
                          </div>
                        </button>
                        {routeStops.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onRemoveFromSuggestedRoute(stop.id)}
                            aria-label={isAr ? `إزالة ${farmLabel}` : `Remove ${farmLabel}`}
                            className="min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-[#7A5248] hover:bg-[#FCECE8]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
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
                    const isNewFarmerReq = Number(req.id.replace('DF-', '')) >= 108;
                    const farmLabel = getRequestFarmLabel(req, lang);
                    const roadLabel = getRequestRoadLabel(req, lang);
                    const matchesOrder = !activeBuyOrder || doesGradeMatchOrder(req.grade, activeBuyOrder);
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
                          className={`w-full text-start rounded-xl border p-2.5 transition-colors flex items-start gap-2.5 ${
                            isSelected
                              ? 'bg-[#E6F2EB] border-[#1F6B43] ring-1 ring-[#1F6B43]/30'
                              : 'bg-white border-[#E4DAC8] hover:bg-[#FAF7F0]'
                          }`}
                        >
                          <span
                            className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold shrink-0 mt-0.5 ${
                              isSelected
                                ? 'bg-[#183526] text-white'
                                : 'bg-[#E6F2EB] text-[#183526] border border-[#BBDAC7]'
                            }`}
                          >
                            <span className="bidi-ltr">{pinNum}</span>
                          </span>
                          <PilePhotoThumb grade={req.grade} lang={lang} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                                <span className="font-bold text-sm text-[#183526] truncate">
                                  {farmLabel}
                                </span>
                                {isNewFarmerReq && (
                                  <span className="rounded-full bg-[#1F6B43] text-white px-1.5 py-0.5 text-[10px] font-bold">
                                    {isAr ? 'جديد' : 'New'}
                                  </span>
                                )}
                              </div>
                              <span className="bidi-ltr text-[10.5px] font-semibold text-[#4B6154] bg-[#FAF7F0] border border-[#E4DAC8] rounded px-1 shrink-0">
                                {req.id}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#4B6154] flex items-center gap-1 mt-0.5 truncate">
                              <MapPin className="w-3 h-3 shrink-0 text-[#7A6548]" />
                              <span className="truncate">
                                {ZONE_LABELS_I18N[lang][req.zone]} · {roadLabel}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center justify-between gap-1.5 flex-wrap text-[11px]">
                              <span className="font-semibold text-[#183526]">
                                {formatRequestQuantityI18n(req, lang)}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`rounded-full px-2 py-0.5 font-bold ${
                                    matchesOrder
                                      ? 'bg-[#E6F2EB] text-[#1F6B43]'
                                      : 'bg-[#FEF6E7] text-[#9A5B13]'
                                  }`}
                                >
                                  {MOISTURE_I18N[lang][req.grade.moisture]} ·{' '}
                                  {CLEANLINESS_I18N[lang][req.grade.cleanliness]}
                                </span>
                                <span className="inline-flex items-center gap-0.5 text-[#4B6154]">
                                  <Clock className="w-3 h-3" />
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
                      {isAr ? 'لا يوجد مسار نشط بعد' : 'No active route yet'}
                    </p>
                    <p className="text-xs text-[#4B6154]">
                      {isAr
                        ? 'اختر طلبًا من المعلقة واضغط «تجميع الطلبات القريبة» لإطلاق شاحنة مقابل طلب الشراء.'
                        : 'Select a pending farm and tap Group nearby requests to dispatch against the active buy-order.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('pending')}
                      className="min-h-[40px] px-4 rounded-xl bg-[#1F6B43] text-white text-xs font-bold"
                    >
                      {isAr ? 'عرض الطلبات المعلقة' : 'View pending requests'}
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="rounded-xl bg-[#E6F2EB]/70 border border-[#C3DFCE] p-3 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between font-bold text-[#183526]">
                        <span>
                          {isAr ? 'تقدم المسار:' : 'Route progress:'}{' '}
                          <span className="bidi-ltr text-[#1F6B43]">
                            {routeCompletedCount}/{routeStops.length}
                          </span>
                        </span>
                        <span className="bidi-ltr text-[#1F6B43]">
                          {routeEconomics.distanceKm} km · AED {formatNumber(routeEconomics.buyerPayoutAed)}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#355041]">
                        {isAr ? 'طلب الشراء:' : 'Buy-order:'}{' '}
                        <strong>
                          {activeBuyOrder
                            ? isAr
                              ? activeBuyOrder.buyerNameAr
                              : activeBuyOrder.buyerNameEn
                            : getDestinationLabel(DEFAULT_DESTINATION, lang)}
                        </strong>
                      </div>
                    </div>

                    {routeStops.map((stop, idx) => {
                      const isDone = stop.status === 'collected';
                      const farmLabel = getRequestFarmLabel(stop, lang);
                      const roadLabel = getRequestRoadLabel(stop, lang);
                      return (
                        <article
                          key={stop.id}
                          ref={(el) => {
                            cardRefs.current[stop.id] = el;
                          }}
                          className={`rounded-xl border p-3 space-y-2.5 ${
                            isDone
                              ? 'bg-[#E6F4F1]/60 border-[#B2DDD4]'
                              : 'bg-white border-[#E4DAC8]'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span
                              className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold shrink-0 mt-0.5 ${
                                isDone ? 'bg-[#0F766E] text-white' : 'bg-[#183526] text-white'
                              }`}
                            >
                              {isDone ? '✓' : idx + 1}
                            </span>
                            <PilePhotoThumb grade={stop.grade} lang={lang} size="sm" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-sm text-[#183526] truncate">{farmLabel}</span>
                                <span className="bidi-ltr text-[10.5px] font-semibold text-[#4B6154]">
                                  {stop.id}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#4B6154] truncate">{roadLabel}</p>
                              <p className="text-xs font-semibold text-[#183526] mt-0.5">
                                {isDone && stop.collectedAmount !== undefined
                                  ? `${formatNumber(stop.collectedAmount)} ${getUnitLabel(stop.collectedUnit ?? 'كجم', lang)}`
                                  : `${formatRequestQuantityI18n(stop, lang)} · ${MOISTURE_I18N[lang][stop.grade.moisture]}/${CLEANLINESS_I18N[lang][stop.grade.cleanliness]}`}
                              </p>
                            </div>
                          </div>

                          {!isDone && (
                            <button
                              type="button"
                              onClick={() => setCollectingRequest(stop)}
                              className="w-full min-h-[40px] rounded-xl bg-[#1F6B43] hover:bg-[#185736] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <PackageCheck className="w-4 h-4" />
                              <span>{isAr ? 'تسجيل الجمع' : 'Record collection'}</span>
                            </button>
                          )}
                        </article>
                      );
                    })}

                    {isRouteAllComplete && (
                      <div className="rounded-xl bg-[#E6F4F1] border border-[#B2DDD4] p-3.5 text-center space-y-2">
                        <p className="text-sm font-bold text-[#0F766E]">
                          {isAr ? 'اكتملت جميع محطات المسار!' : 'All route stops completed!'}
                        </p>
                        <button
                          type="button"
                          onClick={onClearCompletedRoute}
                          className="min-h-[38px] px-4 rounded-xl bg-[#183526] text-white text-xs font-bold"
                        >
                          {isAr ? 'إنهاء المسار والعودة للمعلقة' : 'Finish route & return'}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </>
            )}

            {/* COMPLETED TAB */}
            {!isSuggesting && activeTab === 'completed' && (
              <>
                {completedRequests.map((req) => (
                  <article
                    key={req.id}
                    className="rounded-xl bg-[#FAF7F0] border border-[#E4DAC8] p-3 flex items-start gap-2.5"
                  >
                    <PilePhotoThumb grade={req.grade} lang={lang} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#183526] truncate">
                          {getRequestFarmLabel(req, lang)}
                        </span>
                        <span className="bidi-ltr text-xs font-bold text-[#0F766E]">
                          {formatNumber(getStopWeightKg(req))} kg
                        </span>
                      </div>
                      <p className="text-xs text-[#4B6154] mt-0.5">
                        {getDestinationLabel(req.intendedDestination ?? DEFAULT_DESTINATION, lang)}
                      </p>
                      <p className="text-[11px] text-[#5B7063] mt-0.5">
                        <span className="bidi-ltr">{req.id}</span> ·{' '}
                        {formatRequestQuantityI18n(req, lang)} ·{' '}
                        {MOISTURE_I18N[lang][req.grade.moisture]}/{CLEANLINESS_I18N[lang][req.grade.cleanliness]}
                      </p>
                    </div>
                  </article>
                ))}
              </>
            )}
          </div>

          {/* Sticky Bottom Action Area */}
          {isSuggesting ? (
            <div className="p-3 border-t border-[#EFE7D8] bg-[#FAF7F0] space-y-2">
              <button
                type="button"
                onClick={onConfirmRoute}
                className="w-full min-h-[46px] rounded-xl bg-[#1F6B43] hover:bg-[#185736] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <Truck className="w-4 h-4" />
                <span>
                  {isAr
                    ? `تأكيد المسار (${formatStopCount(routeStops.length, lang)})`
                    : `Confirm & dispatch (${formatStopCount(routeStops.length, lang)})`}
                </span>
              </button>
            </div>
          ) : (
            activeTab === 'pending' &&
            pendingRequests.length > 0 &&
            !isRouteActive && (
              <div className="p-3 border-t border-[#EFE7D8] bg-[#FAF7F0] space-y-2">
                <button
                  type="button"
                  disabled={!anchorStop}
                  onClick={() => anchorStop && onSuggestRoute(anchorStop.id)}
                  className="w-full min-h-[44px] rounded-xl bg-[#1F6B43] hover:bg-[#185736] disabled:bg-[#9FB7A9] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
                >
                  <RouteIcon className="w-4 h-4" />
                  <span>{isAr ? 'تجميع الطلبات القريبة' : 'Group nearby requests'}</span>
                </button>
                <button
                  type="button"
                  onClick={onSuggestAllRoute}
                  className="w-full min-h-[38px] rounded-xl border border-[#C3DFCE] bg-white hover:bg-[#E6F2EB] text-[#183526] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#1F6B43]" />
                  <span>{isAr ? 'تحسين جميع المحطات المعلقة (GPS)' : 'Optimize all pending stops (GPS)'}</span>
                </button>
              </div>
            )
          )}
        </aside>

        {/* MAP PANEL */}
        <section className="flex-1 flex flex-col gap-2 min-w-0">
          {excludedReason && (
            <div
              role="status"
              className="rounded-xl bg-[#FEF6E7] border border-[#F2D5A3] px-3.5 py-2 text-xs text-[#7C4A0C] flex items-center justify-between gap-2"
            >
              <span className="inline-flex items-center gap-1.5">
                <Info className="w-4 h-4 shrink-0" />
                <span>{excludedReason}</span>
              </span>
              <button type="button" onClick={() => setExcludedReason(null)} className="p-0.5">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <CollectorMap
            lang={lang}
            requests={requests}
            selectedId={selectedId}
            onSelectRequest={handleSelectFromMap}
            routeStopIds={route?.stopIds}
            routeMode={mapRouteMode}
            routeWindow={route?.window}
            routeEconomics={routeEconomics}
            pinNumbers={pinNumbers}
            onExcludedPinTap={handleExcludedPinTap}
            dimmedIds={dimmedIds}
          />
        </section>
      </div>

      {/* Collection Recording Sheet */}
      <CollectionSheet
        lang={lang}
        request={collectingRequest}
        activeBuyOrder={activeBuyOrder}
        onClose={() => setCollectingRequest(null)}
        onConfirm={(id, amount, unit, destination) => {
          onRecordCollection(id, amount, unit, destination);
          setCollectingRequest(null);
        }}
      />
    </div>
  );
}
