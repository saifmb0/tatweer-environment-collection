import { useCallback, useEffect, useMemo, useState } from 'react';
import { Globe, RotateCcw, Sprout, Truck } from 'lucide-react';
import {
  CollectorView,
  type CollectorTab,
  type WindowFilter,
} from './components/CollectorView';
import { FarmerFlow } from './components/FarmerFlow';
import { FarmerReceipt } from './components/FarmerReceipt';
import {
  DEFAULT_DESTINATION,
  FARMER_GATES,
  PICKUP_DATE_LABEL,
  SAMPLE_COSTS,
  createInitialDraft,
  createInitialRequests,
} from './data/fixtures';
import type { Lang } from './i18n';
import type { FarmerDraft, PickupRequest, Role, RouteState, WeightUnit } from './types';
import { parsePositiveInteger } from './utils/arabicNumbers';
import { orderStopsOptimized } from './utils/routeEconomics';

export function App() {
  const [lang, setLang] = useState<Lang>('ar');
  const [role, setRole] = useState<Role>('collector');
  const [draft, setDraft] = useState<FarmerDraft>(() => createInitialDraft());
  const [requests, setRequests] = useState<PickupRequest[]>(() => createInitialRequests());
  const [farmerSubmittedId, setFarmerSubmittedId] = useState<string | null>(null);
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

  const handleUpdateDraft = useCallback((patch: Partial<FarmerDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSubmitFarmerRequest = useCallback(() => {
    if (isSubmitting || farmerSubmittedId) return;

    const gate = FARMER_GATES.find((g) => g.id === draft.gateId) ?? FARMER_GATES[0];
    const parsedPalms = parsePositiveInteger(draft.palmCountInput);

    if (draft.quantityMode === 'palms' && parsedPalms.value === null) {
      return;
    }

    setIsSubmitting(true);

    const newRequest: PickupRequest = {
      id: 'DF-108',
      farmLabel: gate.farmLabel,
      roadLabel: gate.roadLabel,
      zone: gate.zone,
      x: gate.x,
      y: gate.y,
      window: draft.window,
      pickupDateLabel: PICKUP_DATE_LABEL,
      pruningDate: draft.pruningDate,
      quantityMode: draft.quantityMode,
      palmCount: draft.quantityMode === 'palms' ? (parsedPalms.value ?? 30) : undefined,
      pileSize: draft.quantityMode === 'pile' ? draft.pileSize : undefined,
      status: 'pending',
      sampleFeeAed: SAMPLE_COSTS.pickup,
      defaultSampleWeightKg: 320,
      fixtureOrder: 0, // Always sorts first in pending!
    };

    setRequests((prev) => {
      if (prev.some((r) => r.id === 'DF-108')) return prev;
      return [newRequest, ...prev];
    });
    setFarmerSubmittedId('DF-108');
    setSelectedCollectorId('DF-108');
    setIsSubmitting(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [draft, farmerSubmittedId, isSubmitting]);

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
        destination: DEFAULT_DESTINATION,
        confirmed: false,
        isAllStops: false,
      });
      setSelectedCollectorId(anchor.id);
    },
    [requests]
  );

  const handleSuggestAllRoute = useCallback(() => {
    const pending = requests.filter((r) => r.status === 'pending');
    if (pending.length === 0) return;

    const ordered = orderStopsOptimized(pending);
    setRoute({
      stopIds: ordered.map((s) => s.id),
      window: ordered[0].window,
      zone: ordered[0].zone,
      destination: DEFAULT_DESTINATION,
      confirmed: false,
      isAllStops: true,
    });
    setSelectedCollectorId(ordered[0].id);
  }, [requests]);

  const handleRemoveFromSuggestedRoute = useCallback((id: string) => {
    setRoute((prev) => {
      if (!prev || prev.confirmed) return prev;
      if (prev.stopIds.length <= 1) return prev;
      const nextIds = prev.stopIds.filter((sid) => sid !== id);
      return { ...prev, stopIds: nextIds };
    });
  }, []);

  const handleCancelSuggestedRoute = useCallback(() => {
    setRoute((prev) => (prev && !prev.confirmed ? null : prev));
  }, []);

  const handleConfirmRoute = useCallback(() => {
    if (!route || route.confirmed || route.stopIds.length === 0) return;

    const idSet = new Set(route.stopIds);
    setRequests((prev) =>
      prev.map((r) => (idSet.has(r.id) && r.status === 'pending' ? { ...r, status: 'scheduled' } : r))
    );
    setRoute((prev) => (prev ? { ...prev, confirmed: true } : prev));
    setCollectorTab('route');
    setSelectedCollectorId(route.stopIds[0]);
  }, [route]);

  const handleClearCompletedRoute = useCallback(() => {
    setRoute(null);
    setLastCollectionNotice(null);
  }, []);

  const handleRecordCollection = useCallback(
    (requestId: string, amount: number, unit: WeightUnit, destination: string) => {
      let recordedFarm = '';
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
          };
        })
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
    []
  );

  const handleResetDemo = useCallback(() => {
    setRole('collector');
    setDraft(createInitialDraft());
    setRequests(createInitialRequests());
    setFarmerSubmittedId(null);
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
      <header className="sticky top-0 z-40 bg-[#183526] text-[#FAF7F0] border-b border-[#2A4D3A] shadow-xs">
        <div className="mx-auto max-w-[1360px] px-3 sm:px-5 py-2 flex items-center justify-between gap-2 flex-wrap">
          {/* Role Switcher */}
          <div
            role="tablist"
            aria-label={lang === 'ar' ? 'تبديل دور العرض التجريبي' : 'Switch demo role'}
            className="inline-flex items-center rounded-xl bg-[#11271B] p-1 border border-[#2C523D]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'farmer'}
              onClick={() => setRole('farmer')}
              className={`min-h-[38px] px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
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
              className={`min-h-[38px] px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
                role === 'collector'
                  ? 'bg-[#FAF7F0] text-[#183526] shadow-xs'
                  : 'text-[#CBE0D2] hover:text-white'
              }`}
            >
              <Truck className="w-4 h-4" />
              <span>{lang === 'ar' ? 'الجامع' : 'Collector'}</span>
            </button>
          </div>

          {/* Demo Data Label + Language Toggle (Globe) + Reset Button */}
          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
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
              title={lang === 'ar' ? 'English' : 'العربية'}
              className="min-h-[38px] px-2.5 sm:px-3 rounded-xl border border-[#3B6A50] bg-[#1F4531] hover:bg-[#27553D] text-xs font-bold text-[#FAF7F0] inline-flex items-center gap-1.5 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetDemo}
              className="min-h-[38px] px-3 rounded-xl border border-[#3B6A50] bg-[#1F4531] hover:bg-[#27553D] text-xs font-bold text-[#FAF7F0] inline-flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'إعادة العرض' : 'Reset demo'}</span>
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
              onViewAsCollector={handleViewAsCollector}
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
        ) : (
          <CollectorView
            lang={lang}
            requests={requests}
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
