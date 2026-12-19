import type {
  BuyOrder,
  FarmerDraft,
  GateOption,
  PickupRequest,
  PileCleanliness,
  PileGrade,
  PileMoisture,
  PileSize,
  PruningDate,
  TimeWindow,
  Zone,
} from '../types';

export const PICKUP_DATE_LABEL = 'الخميس، 17 ديسمبر 2026';
export const GUARANTEED_LATEST_DATE_AR = 'السبت، 19 ديسمبر 2026';
export const GUARANTEED_LATEST_DATE_EN = 'Saturday, 19 Dec 2026';

/** Minimum nearby stops needed to dispatch a full truck profitably */
export const MIN_DISPATCH_STOPS = 3;

export const DEFAULT_BUY_ORDER_ID = 'BO-201';
export const DEFAULT_DESTINATION = 'مصنع تدوير للسماد — ليوا';

export const PERFUME_SUBSIDY_DESTINATION = 'دار تصميم العطور — تغليف وأغطية (شريحة الدعم)';

export const DESTINATION_OPTIONS = [
  'مصنع تدوير للسماد — ليوا',
  'مصنع ألواح السعف (DesertBoard)',
  'وحدة الفحم الحيوي التجريبية',
  PERFUME_SUBSIDY_DESTINATION,
] as const;

/** Real Liwa Oasis depot coordinate (Mezaira'a / Liwa Compost Plant area) */
export const LIWA_DEPOT = {
  lat: 23.149,
  lng: 53.825,
  nameAr: 'مصنع تدوير للسماد · ليوا',
  nameEn: 'Tadweer Liwa Compost Plant',
};

export const ZONE_LABELS: Record<Zone, string> = {
  Central: 'وسط ليوا (مزيرعة)',
  East: 'شرق ليوا (حميم)',
  West: 'غرب ليوا (عرادة)',
};

export const PILE_SIZE_LABELS: Record<PileSize, { title: string; subtitle: string }> = {
  small: {
    title: 'كومة صغيرة',
    subtitle: 'تكفي لحمولة مركبة خفيفة واحدة تقريبًا (~180 كجم)',
  },
  medium: {
    title: 'كومة متوسطة',
    subtitle: 'حمولة شاحنة صغيرة متوسطة الحجم (~300 كجم)',
  },
  large: {
    title: 'كومة كبيرة',
    subtitle: 'كمية تقليم موسمية ممتدة عند البوابة (~450 كجم)',
  },
};

export const PRUNING_DATE_OPTIONS: { value: PruningDate; day: string; label: string }[] = [
  { value: '2026-12-14', day: '14', label: '14 ديسمبر 2026' },
  { value: '2026-12-15', day: '15', label: '15 ديسمبر 2026' },
  { value: '2026-12-16', day: '16', label: '16 ديسمبر 2026' },
];

export const TIME_SLOTS: {
  id: string;
  window?: TimeWindow;
  label: string;
  periodLabel: string;
  disabled?: boolean;
  statusNote?: string;
}[] = [
  {
    id: 'morning',
    window: '08:00–10:00',
    label: '08:00–10:00',
    periodLabel: 'صباحًا',
  },
  {
    id: 'midday',
    label: '10:00–12:00',
    periodLabel: 'قبل الظهر',
    disabled: true,
    statusNote: 'مكتمل',
  },
  {
    id: 'afternoon',
    window: '14:00–16:00',
    label: '14:00–16:00',
    periodLabel: 'بعد الظهر',
  },
];

/** Real Liwa Oasis coordinates across Mezaira'a (Central), Hameem (East), and Arada (West) */
export const FARMER_GATES: GateOption[] = [
  {
    id: 'oasis',
    farmLabel: 'مزرعة الواحة',
    shortLabel: 'مزرعة الواحة (مزيرعة · الوسط)',
    roadLabel: 'طريق مزيرعة الرئيسي · البوابة الشمالية',
    zone: 'Central',
    lat: 23.138,
    lng: 53.785,
    recommended: true,
  },
  {
    id: 'east',
    farmLabel: 'مزرعة الواحة · البوابة الشرقية',
    shortLabel: 'البوابة الشرقية (حميم)',
    roadLabel: 'طريق حميم الشرقي · بوابة 4',
    zone: 'East',
    lat: 23.158,
    lng: 53.938,
  },
  {
    id: 'west',
    farmLabel: 'مزرعة الواحة · البوابة الغربية',
    shortLabel: 'البوابة الغربية (عرادة)',
    roadLabel: 'طريق عرادة الغربي · بوابة 2',
    zone: 'West',
    lat: 23.084,
    lng: 53.604,
  },
];

/**
 * Updated pricing model (fixes_palm.pdf Problem 2):
 * - Pickup is FREE (AED 0) for farmers; funded by buyer buy-orders or municipal partner (Tadweer).
 * - Self-haul default: 20 km each way × AED 2/km + AED 5 loading/time (Abu Dhabi waived farmer landfill fees since 2018).
 * - Open burning is NOT priced as a "cheap AED 20 option": inspectors fine open burning in Madinat Zayed & Mahadir Liwa.
 */
export const SAMPLE_COSTS = {
  farmerPickupFee: 0,
  defaultSelfHaulOneWayKm: 20,
  defaultSelfHaulRateAedPerKm: 2,
  selfHaulLoadingTimeAed: 5,
} as const;

export function createInitialBuyOrders(): BuyOrder[] {
  return [
    {
      id: 'BO-201',
      buyerNameAr: 'تدوير — مصنع ليوا للسماد',
      buyerNameEn: 'Tadweer — Liwa Compost Plant',
      facilityAr: 'مصنع تدوير للسماد — ليوا',
      facilityEn: 'Tadweer Liwa Compost Plant',
      targetKg: 5000,
      fulfilledKg: 1260,
      payoutPerTonneAed: 280,
      acceptedMoisture: ['dry', 'green'],
      acceptedCleanliness: ['clean', 'mixed'],
      deadlineAr: 'الخميس، 17 ديسمبر 2026',
      deadlineEn: 'Thursday, 17 Dec 2026',
      tier: 'municipal',
      notesAr: 'يقبل السعف الجاف والأخضر (نظيف أو مختلط) لإنتاج السماد العضوي في ليوا (~20,000 طن/سنة).',
      notesEn: 'Accepts dry or green fronds (clean or mixed) feeding Liwa Compost Plant (~20,000 t/yr capacity).',
    },
    {
      id: 'BO-202',
      buyerNameAr: 'مصنع ألواح السعف (DesertBoard)',
      buyerNameEn: 'Palm Board Plant (DesertBoard)',
      facilityAr: 'مصنع ألواح السعف (DesertBoard)',
      facilityEn: 'Palm Board Plant (DesertBoard)',
      targetKg: 2000,
      fulfilledKg: 600,
      payoutPerTonneAed: 340,
      acceptedMoisture: ['dry'],
      acceptedCleanliness: ['clean'],
      deadlineAr: 'السبت، 19 ديسمبر 2026',
      deadlineEn: 'Saturday, 19 Dec 2026',
      tier: 'industrial',
      notesAr: 'يتطلب سعفًا جافًا ونظيفًا (خاليًا من المخلفات البلاستيكية أو التربة) لصناعة الألواح.',
      notesEn: 'Requires dry, clean fronds (free of plastic or soil) for engineered construction boards.',
    },
    {
      id: 'BO-203',
      buyerNameAr: 'دار عطور إماراتية (تجربة تغليف)',
      buyerNameEn: 'UAE Perfume House (Packaging Pilot)',
      facilityAr: PERFUME_SUBSIDY_DESTINATION,
      facilityEn: 'Perfume design house — packaging/caps (subsidy tier)',
      targetKg: 350,
      fulfilledKg: 80,
      payoutPerTonneAed: 550,
      acceptedMoisture: ['dry'],
      acceptedCleanliness: ['clean'],
      deadlineAr: 'الأحد، 20 ديسمبر 2026',
      deadlineEn: 'Sunday, 20 Dec 2026',
      tier: 'premium',
      notesAr: 'شريحة عائد إضافي (ألياف عالية النقاء لحشوات وأغطية زجاجات العطور) لدعم تكلفة الجمع.',
      notesEn: 'Premium upside tier (high-grade clean fiber for bottle inserts & caps) helping subsidize collection.',
    },
  ];
}

export function doesGradeMatchOrder(grade: PileGrade, order: BuyOrder): boolean {
  return (
    order.acceptedMoisture.includes(grade.moisture) &&
    order.acceptedCleanliness.includes(grade.cleanliness)
  );
}

export function getRecommendedTierForGrade(grade: PileGrade): 'premium' | 'municipal' {
  return grade.moisture === 'dry' && grade.cleanliness === 'clean' ? 'premium' : 'municipal';
}

export function getPhotoPresetForGrade(
  moisture: PileMoisture,
  cleanliness: PileCleanliness
): NonNullable<PileGrade['photoPreset']> {
  if (moisture === 'dry' && cleanliness === 'clean') return 'sample-dry-clean';
  if (moisture === 'dry' && cleanliness === 'mixed') return 'sample-dry-mixed';
  return 'sample-green-mixed';
}

export function createInitialDraft(): FarmerDraft {
  return {
    gateId: 'oasis',
    quantityMode: 'palms',
    palmCountInput: '30',
    pileSize: 'medium',
    pruningDate: '2026-12-15',
    grade: {
      moisture: 'dry',
      cleanliness: 'clean',
      photoPreset: 'sample-dry-clean',
    },
    window: '08:00–10:00',
    step: 1,
    returnToReview: false,
    selfHaulOneWayKm: SAMPLE_COSTS.defaultSelfHaulOneWayKm,
    selfHaulRateAedPerKm: SAMPLE_COSTS.defaultSelfHaulRateAedPerKm,
  };
}

export function createInitialRequests(): PickupRequest[] {
  return [
    {
      id: 'DF-101',
      farmLabel: 'مزرعة النخيل',
      roadLabel: 'طريق مزيرعة الغربي · مدخل 2',
      zone: 'Central',
      lat: 23.131,
      lng: 53.762,
      window: '08:00–10:00',
      pickupDateLabel: PICKUP_DATE_LABEL,
      guaranteedLatestDateAr: GUARANTEED_LATEST_DATE_AR,
      guaranteedLatestDateEn: GUARANTEED_LATEST_DATE_EN,
      pruningDate: '2026-12-14',
      quantityMode: 'palms',
      palmCount: 24,
      grade: { moisture: 'dry', cleanliness: 'clean', photoPreset: 'sample-dry-clean' },
      status: 'pending',
      farmerFeeAed: 0,
      defaultSampleWeightKg: 260,
      fixtureOrder: 1,
    },
    {
      id: 'DF-102',
      farmLabel: 'مزرعة السدر',
      roadLabel: 'طريق المرية · بوابة 1',
      zone: 'Central',
      lat: 23.146,
      lng: 53.802,
      window: '08:00–10:00',
      pickupDateLabel: PICKUP_DATE_LABEL,
      guaranteedLatestDateAr: GUARANTEED_LATEST_DATE_AR,
      guaranteedLatestDateEn: GUARANTEED_LATEST_DATE_EN,
      pruningDate: '2026-12-15',
      quantityMode: 'pile',
      pileSize: 'large',
      grade: { moisture: 'dry', cleanliness: 'mixed', photoPreset: 'sample-dry-mixed' },
      status: 'pending',
      farmerFeeAed: 0,
      defaultSampleWeightKg: 410,
      fixtureOrder: 2,
    },
    {
      id: 'DF-103',
      farmLabel: 'مزرعة الرمال',
      roadLabel: 'طريق قطوف الجنوبي · بوابة 5',
      zone: 'Central',
      lat: 23.119,
      lng: 53.798,
      window: '14:00–16:00',
      pickupDateLabel: PICKUP_DATE_LABEL,
      guaranteedLatestDateAr: GUARANTEED_LATEST_DATE_AR,
      guaranteedLatestDateEn: GUARANTEED_LATEST_DATE_EN,
      pruningDate: '2026-12-15',
      quantityMode: 'palms',
      palmCount: 18,
      grade: { moisture: 'green', cleanliness: 'mixed', photoPreset: 'sample-green-mixed' },
      status: 'pending',
      farmerFeeAed: 0,
      defaultSampleWeightKg: 210,
      fixtureOrder: 3,
    },
    {
      id: 'DF-104',
      farmLabel: 'مزرعة المها',
      roadLabel: 'طريق الثروانية الشرقي · مدخل 7',
      zone: 'East',
      lat: 23.162,
      lng: 53.918,
      window: '08:00–10:00',
      pickupDateLabel: PICKUP_DATE_LABEL,
      guaranteedLatestDateAr: GUARANTEED_LATEST_DATE_AR,
      guaranteedLatestDateEn: GUARANTEED_LATEST_DATE_EN,
      pruningDate: '2026-12-14',
      quantityMode: 'palms',
      palmCount: 42,
      grade: { moisture: 'dry', cleanliness: 'clean', photoPreset: 'sample-dry-clean' },
      status: 'pending',
      farmerFeeAed: 0,
      defaultSampleWeightKg: 450,
      fixtureOrder: 4,
    },
    {
      id: 'DF-105',
      farmLabel: 'مزرعة الغاف',
      roadLabel: 'طريق كية الغربي · بوابة 3',
      zone: 'West',
      lat: 23.092,
      lng: 53.628,
      window: '08:00–10:00',
      pickupDateLabel: PICKUP_DATE_LABEL,
      guaranteedLatestDateAr: GUARANTEED_LATEST_DATE_AR,
      guaranteedLatestDateEn: GUARANTEED_LATEST_DATE_EN,
      pruningDate: '2026-12-15',
      quantityMode: 'pile',
      pileSize: 'medium',
      grade: { moisture: 'dry', cleanliness: 'mixed', photoPreset: 'sample-dry-mixed' },
      status: 'pending',
      farmerFeeAed: 0,
      defaultSampleWeightKg: 290,
      fixtureOrder: 5,
    },
    {
      id: 'DF-106',
      farmLabel: 'مزرعة الروضة',
      roadLabel: 'طريق حميم الشرقي · مدخل 9',
      zone: 'East',
      lat: 23.151,
      lng: 53.965,
      window: '14:00–16:00',
      pickupDateLabel: PICKUP_DATE_LABEL,
      guaranteedLatestDateAr: GUARANTEED_LATEST_DATE_AR,
      guaranteedLatestDateEn: GUARANTEED_LATEST_DATE_EN,
      pruningDate: '2026-12-16',
      quantityMode: 'palms',
      palmCount: 35,
      grade: { moisture: 'dry', cleanliness: 'clean', photoPreset: 'sample-dry-clean' },
      status: 'pending',
      farmerFeeAed: 0,
      defaultSampleWeightKg: 370,
      fixtureOrder: 6,
    },
    {
      id: 'DF-107',
      farmLabel: 'مزرعة النسيم',
      roadLabel: 'طريق عرادة الجنوبي · بوابة 6',
      zone: 'West',
      lat: 23.076,
      lng: 53.575,
      window: '08:00–10:00',
      pickupDateLabel: PICKUP_DATE_LABEL,
      guaranteedLatestDateAr: GUARANTEED_LATEST_DATE_AR,
      guaranteedLatestDateEn: GUARANTEED_LATEST_DATE_EN,
      pruningDate: '2026-12-14',
      quantityMode: 'pile',
      pileSize: 'medium',
      grade: { moisture: 'dry', cleanliness: 'mixed', photoPreset: 'sample-dry-mixed' },
      status: 'collected',
      farmerFeeAed: 0,
      defaultSampleWeightKg: 260,
      collectedAmount: 260,
      collectedUnit: 'كجم',
      intendedDestination: DEFAULT_DESTINATION,
      buyOrderId: DEFAULT_BUY_ORDER_ID,
      isDemoCompletedExample: true,
      fixtureOrder: 7,
    },
  ];
}

export function formatRequestQuantity(req: PickupRequest): string {
  if (req.quantityMode === 'palms' && req.palmCount) {
    return `${req.palmCount} نخلة`;
  }
  if (req.pileSize) {
    return PILE_SIZE_LABELS[req.pileSize].title;
  }
  return 'كومة سعف';
}

export function getPruningDateLabel(date?: PruningDate): string {
  const found = PRUNING_DATE_OPTIONS.find((d) => d.value === date);
  return found ? found.label : '15 ديسمبر 2026';
}
