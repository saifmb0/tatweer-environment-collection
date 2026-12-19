import { useCallback, useEffect, useMemo, useState } from 'react';
import { Building2, Globe, Leaf, RotateCcw, Sprout, Truck } from 'lucide-react';
import { BuyerView } from './components/BuyerView';
import {
  CollectorView,
  type CollectorTab,
  type WindowFilter,
} from './components/CollectorView';
import { FarmerFlow } from './components/FarmerFlow';
import { FarmerReceipt } from './components/FarmerReceipt';
import { ImpactView } from './components/ImpactView';
import {
  DEFAULT_BUY_ORDER_ID,
  DEFAULT_DESTINATION,
  FARMER_GATES,
  GUARANTEED_LATEST_DATE_AR,
  GUARANTEED_LATEST_DATE_EN,
  PICKUP_DATE_LABEL,
  createInitialBuyOrders,
  createInitialDraft,
  createInitialRequests,
} from './data/fixtures';
import type { Lang } from './i18n';
import type { BuyOrder, FarmerDraft, PickupRequest, Role, RouteState, WeightUnit } from './types';
import { parsePositiveInteger } from './utils/arabicNumbers';
import { orderStopsOptimized } from './utils/routeEconomics';

export function App() {
  const [lang, setLang] = useState<Lang>('ar');
  const [role, setRole] = useState<Role>('collector');
  const [draft, setDraft] = useState<FarmerDraft>(() => createInitialDraft());
  const [requests, setRequests] = useState<PickupRequest[]>(() => createInitialRequests());
  const [buyOrders, setBuyOrders] = useState<BuyOrder[]>(() => createInitialBuyOrders());
  const [activeBuyOrderId, setActiveBuyOrderId] = useState<string>(DEFAULT_BUY_ORDER_ID);
  const [farmerSubmittedId, setFarmerSubmittedId] = useState<string | null>(null);
  const [nextRequestNum, setNextRequestNum] = useState<number>(108);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Collector preserved state
  const [collectorTab, setCollectorTab] = useState<CollectorTab>('pending');
  const [windowFilter, setWindowFilter] = useState<WindowFilter>('all');
  const [selectedCollectorId, setSelectedCollectorId] = useState<string | null>('DF-101');
  const [route, setRoute] = useState<RouteState | null>(null);
  const [lastCollectionNotice, setLastCollectionNotice] = useState<{
    requestId: string;
    farmLabel: string;
    amount: number;
    unit: WeightUnit;
  } | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title =
      lang === 'ar'
        ? 'جمع سعف النخيل — الظفرة (عرض تجريبي)'
        : 'Al Dhafra Palm Frond Pickup (Demo)';
  }, [lang]);

  const farmerRequest = useMemo(() => {
    if (!farmerSubmittedId) return null;
    return requests.find((r) => r.id === farmerSubmittedId) ?? null;
  }, [requests, farmerSubmittedId]);

  const matchingPoolCount = useMemo(() => {
    if (!farmerRequest) return 0;
    return requests.filter(
      (r) =>
        r.status !== 'collected' &&
        r.zone === farmerRequest.zone &&
        r.window === farmerRequest.window
    ).length;
  }, [requests, farmerRequest]);

  const activeBuyOrder = useMemo(
    () => buyOrders.find((b) => b.id === activeBuyOrderId) ?? buyOrders[0] ?? null,
    [buyOrders, activeBuyOrderId]
  );

  const handleUpdateDraft = useCallback((patch: Partial<FarmerDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSubmitFarmerRequest = useCallback(() => {
    if (isSubmitting) return;

    const gate = FARMER_GATES.find((g) => g.id === draft.gateId) ?? FARMER_GATES[0];
    const parsedPalms = parsePositiveInteger(draft.palmCountInput);

    if (draft.quantityMode === 'palms' && parsedPalms.value === null) {
      return;
    }

    setIsSubmitting(true);
    const reqId = `DF-${nextRequestNum}`;

    const newRequest: PickupRequest = {
      id: reqId,
      farmLabel: gate.farmLabel,
      roadLabel: gate.roadLabel,
      zone: gate.zone,
      lat: gate.lat,
      lng: gate.lng,
      window: draft.window,
      pickupDateLabel: PICKUP_DATE_LABEL,
      guaranteedLatestDateAr: GUARANTEED_LATEST_DATE_AR,
      guaranteedLatestDateEn: GUARANTEED_LATEST_DATE_EN,
      pruningDate: draft.pruningDate,
      quantityMode: draft.quantityMode,
      palmCount: draft.quantityMode === 'palms' ? (parsedPalms.value ?? 30) : undefined,
      pileSize: draft.quantityMode === 'pile' ? draft.pileSize : undefined,
      grade: draft.grade,
      status: 'pending',
      farmerFeeAed: 0,
      defaultSampleWeightKg: 320,
      submittedAtIso: new Date().toISOString(),
      fixtureOrder: 108 - nextRequestNum, // Latest submission sorts first
    };

    setRequests((prev) => {
      if (prev.some((r) => r.id === reqId)) return prev;
      return [newRequest, ...prev];
    });
    setFarmerSubmittedId(reqId);
    setSelectedCollectorId(reqId);
    setNextRequestNum((n) => n + 1);
    setIsSubmitting(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [draft, isSubmitting, nextRequestNum]);

  const handleStartNewFarmerRequest = useCallback(() => {
    setFarmerSubmittedId(null);
    setDraft(createInitialDraft());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleViewAsCollector = useCallback(() => {
    if (farmerRequest) {
      setSelectedCollectorId(farmerRequest.id);
      if (farmerRequest.status === 'pending') {
        setCollectorTab('pending');
        setWindowFilter('all');
      } else if (farmerRequest.status === 'scheduled') {
        setCollectorTab('route');
      } else {
        setCollectorTab('completed');
      }
    }
    setRole('collector');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [farmerRequest]);

  const handleSuggestRoute = useCallback(
    (anchorId: string) => {
      const anchor = requests.find((r) => r.id === anchorId && r.status === 'pending');
      if (!anchor) return;

      const neighbors = requests
        .filter(
          (r) =>
            r.status === 'pending' &&
            r.id !== anchor.id &&
            r.zone === anchor.zone &&
            r.window === anchor.window
        )
        .sort((a, b) => a.fixtureOrder - b.fixtureOrder);

      const stopIds = [anchor.id, ...neighbors.map((n) => n.id)];

      setRoute({
        stopIds,
        window: anchor.window,
        zone: anchor.zone,
        buyOrderId: activeBuyOrderId,
        destination: activeBuyOrder?.facilityAr ?? DEFAULT_DESTINATION,
        confirmed: false,
        isAllStops: false,
      });
      setSelectedCollectorId(anchor.id);
    },
    [requests, activeBuyOrderId, activeBuyOrder]
  );

  const handleSuggestAllRoute = useCallback(() => {
    const pending = requests.filter((r) => r.status === 'pending');
    if (pending.length === 0) return;

    const ordered = orderStopsOptimized(pending);
    setRoute({
      stopIds: ordered.map((s) => s.id),
      window: ordered[0].window,
      zone: ordered[0].zone,
      buyOrderId: activeBuyOrderId,
      destination: activeBuyOrder?.facilityAr ?? DEFAULT_DESTINATION,
      confirmed: false,
      isAllStops: true,
    });
    setSelectedCollectorId(ordered[0].id);
  }, [requests, activeBuyOrderId, activeBuyOrder]);

  const handleRemoveFromSuggestedRoute = useCallback((id: string) => {
    setRoute((prev) => {
      if (!prev || prev.confirmed) return prev;
      if (prev.stopIds.length <= 1) return prev;
      return { ...prev, stopIds: prev.stopIds.filter((sid) => sid !== id) };
    });
  }, []);

  const handleCancelSuggestedRoute = useCallback(() => {
    setRoute((prev) => (prev && !prev.confirmed ? null : prev));
  }, []);

  const handleConfirmRoute = useCallback(() => {
    if (!route || route.confirmed || route.stopIds.length === 0) return;

    const idSet = new Set(route.stopIds);
    const nowIso = new Date().toISOString();
    setRequests((prev) =>
      prev.map((r) =>
        idSet.has(r.id) && r.status === 'pending'
          ? { ...r, status: 'scheduled', buyOrderId: activeBuyOrderId, scheduledAtIso: nowIso }
          : r
      )
    );
    setRoute((prev) => (prev ? { ...prev, confirmed: true, buyOrderId: activeBuyOrderId } : prev));
    setCollectorTab('route');
    setSelectedCollectorId(route.stopIds[0]);
  }, [route, activeBuyOrderId]);

  const handleClearCompletedRoute = useCallback(() => {
    setRoute(null);
    setLastCollectionNotice(null);
  }, []);

  const handleRecordCollection = useCallback(
    (requestId: string, amount: number, unit: WeightUnit, destination: string) => {
      let recordedFarm = '';
      const nowIso = new Date().toISOString();
      const addedKg = unit === 'طن' ? amount * 1000 : amount;

      setRequests((prev) =>
        prev.map((r) => {
          if (r.id !== requestId || r.status === 'collected') return r;
          recordedFarm = r.farmLabel;
          return {
            ...r,
            status: 'collected',
            collectedAmount: amount,
            collectedUnit: unit,
            intendedDestination: destination,
            buyOrderId: activeBuyOrderId,
            collectedAtIso: nowIso,
          };
        })
      );

      // Update Buy-Order fulfillment live
      setBuyOrders((prev) =>
        prev.map((bo) =>
          bo.id === activeBuyOrderId
            ? { ...bo, fulfilledKg: Math.round(bo.fulfilledKg + addedKg) }
            : bo
        )
      );

      if (recordedFarm) {
        setLastCollectionNotice({
          requestId,
          farmLabel: recordedFarm,
          amount,
          unit,
        });
      }
    },
    [activeBuyOrderId]
  );

  const handleCreateBuyOrder = useCallback((order: Omit<BuyOrder, 'id' | 'fulfilledKg'>) => {
    setBuyOrders((prev) => {
      const nextId = `BO-${201 + prev.length}`;
      const created: BuyOrder = { ...order, id: nextId, fulfilledKg: 0 };
      setActiveBuyOrderId(nextId);
      return [created, ...prev];
    });
  }, []);

  const handleSelectBuyOrderForDispatch = useCallback((orderId: string) => {
    setActiveBuyOrderId(orderId);
    setRole('collector');
    setCollectorTab('pending');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleResetDemo = useCallback(() => {
    setRole('collector');
    setDraft(createInitialDraft());
    setRequests(createInitialRequests());
    setBuyOrders(createInitialBuyOrders());
    setActiveBuyOrderId(DEFAULT_BUY_ORDER_ID);
    setFarmerSubmittedId(null);
    setNextRequestNum(108);
    setIsSubmitting(false);
    setCollectorTab('pending');
    setWindowFilter('all');
    setSelectedCollectorId('DF-101');
    setRoute(null);
    setLastCollectionNotice(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-dvh flex flex-col bg-[#FAF7F0] text-[#183526]">
      {/* Compact Top Demo Toolbar */}
      <header className="sticky top-0 z-[500] bg-[#183526] text-[#FAF7F0] border-b border-[#2A4D3A] shadow-xs">
        <div className="mx-auto max-w-[1360px] px-3 sm:px-5 py-2 flex items-center justify-between gap-2 flex-wrap">
          {/* 4-Role Switcher: Farmer, Collector, Buyers, Impact */}
          <div
            role="tablist"
            aria-label={lang === 'ar' ? 'تبديل العرض' : 'Switch view'}
            className="inline-flex items-center rounded-xl bg-[#11271B] p-1 border border-[#2C523D] flex-wrap"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'farmer'}
              onClick={() => setRole('farmer')}
              className={`min-h-[36px] px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
                role === 'farmer'
                  ? 'bg-[#FAF7F0] text-[#183526] shadow-xs'
                  : 'text-[#CBE0D2] hover:text-white'
              }`}
            >
              <Sprout className="w-4 h-4" />
              <span>{lang === 'ar' ? 'المزارع' : 'Farmer'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'collector'}
              onClick={() => setRole('collector')}
              className={`min-h-[36px] px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
                role === 'collector'
                  ? 'bg-[#FAF7F0] text-[#183526] shadow-xs'
                  : 'text-[#CBE0D2] hover:text-white'
              }`}
            >
              <Truck className="w-4 h-4" />
              <span>{lang === 'ar' ? 'الجامع' : 'Collector'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'buyer'}
              onClick={() => setRole('buyer')}
              className={`min-h-[36px] px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
                role === 'buyer'
                  ? 'bg-[#FAF7F0] text-[#183526] shadow-xs'
                  : 'text-[#CBE0D2] hover:text-white'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>{lang === 'ar' ? 'المشترون' : 'Buyers'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'impact'}
              onClick={() => setRole('impact')}
              className={`min-h-[36px] px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
                role === 'impact'
                  ? 'bg-[#FAF7F0] text-[#183526] shadow-xs'
                  : 'text-[#CBE0D2] hover:text-white'
              }`}
            >
              <Leaf className="w-4 h-4" />
              <span>{lang === 'ar' ? 'الأثر' : 'Impact'}</span>
            </button>
          </div>

          {/* Demo Data Label + Language Toggle + Reset */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#244734] border border-[#35634A] px-2.5 py-1 text-[11px] font-medium text-[#D9EFE1]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7BE0A4]" />
              <span>بيانات تجريبية</span>
              <span aria-hidden="true">·</span>
              <span className="bidi-ltr">Demo data</span>
            </span>

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
              aria-label={lang === 'ar' ? 'Switch language to English' : 'تبديل اللغة إلى العربية'}
              className="min-h-[36px] px-2.5 rounded-xl border border-[#3B6A50] bg-[#1F4531] hover:bg-[#27553D] text-xs font-bold text-[#FAF7F0] inline-flex items-center gap-1.5 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetDemo}
              className="min-h-[36px] px-2.5 rounded-xl border border-[#3B6A50] bg-[#1F4531] hover:bg-[#27553D] text-xs font-bold text-[#FAF7F0] inline-flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'إعادة' : 'Reset'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {role === 'farmer' ? (
          farmerRequest ? (
            <FarmerReceipt
              lang={lang}
              request={farmerRequest}
              matchingPoolCount={matchingPoolCount}
              onViewAsCollector={handleViewAsCollector}
              onStartNewRequest={handleStartNewFarmerRequest}
            />
          ) : (
            <FarmerFlow
              lang={lang}
              draft={draft}
              onUpdateDraft={handleUpdateDraft}
              onSubmit={handleSubmitFarmerRequest}
              isSubmitting={isSubmitting}
            />
          )
        ) : role === 'buyer' ? (
          <BuyerView
            lang={lang}
            buyOrders={buyOrders}
            activeBuyOrderId={activeBuyOrderId}
            onSelectBuyOrderForDispatch={handleSelectBuyOrderForDispatch}
            onCreateBuyOrder={handleCreateBuyOrder}
          />
        ) : role === 'impact' ? (
          <ImpactView lang={lang} requests={requests} />
        ) : (
          <CollectorView
            lang={lang}
            requests={requests}
            buyOrders={buyOrders}
            activeBuyOrderId={activeBuyOrderId}
            onChangeBuyOrderId={setActiveBuyOrderId}
            activeTab={collectorTab}
            onChangeTab={setCollectorTab}
            windowFilter={windowFilter}
            onChangeWindowFilter={setWindowFilter}
            selectedId={selectedCollectorId}
            onSelectId={setSelectedCollectorId}
            route={route}
            onSuggestRoute={handleSuggestRoute}
            onSuggestAllRoute={handleSuggestAllRoute}
            onRemoveFromSuggestedRoute={handleRemoveFromSuggestedRoute}
            onCancelSuggestedRoute={handleCancelSuggestedRoute}
            onConfirmRoute={handleConfirmRoute}
            onClearCompletedRoute={handleClearCompletedRoute}
            onRecordCollection={handleRecordCollection}
            hasFarmerRequest={Boolean(farmerRequest)}
            onOpenFarmerReceipt={() => {
              setRole('farmer');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            lastCollectionNotice={lastCollectionNotice}
            onDismissNotice={() => setLastCollectionNotice(null)}
          />
        )}
      </main>
    </div>
  );
}

export default App;
