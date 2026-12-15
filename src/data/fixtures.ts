import type {
  FarmerDraft,
  GateOption,
  PickupRequest,
  PileSize,
  PruningDate,
  TimeWindow,
  Zone,
} from '../types';

export const PICKUP_DATE_LABEL = 'الخميس، 17 ديسمبر 2026';
export const DEFAULT_DESTINATION = 'مركز السماد التجريبي';

export const PERFUME_SUBSIDY_DESTINATION = 'دار تصميم العطور — تغليف وأغطية (شريحة الدعم)';

export const DESTINATION_OPTIONS = [
  'مركز السماد التجريبي',
  'مصنع ألواح السعف التجريبي',
  'وحدة الفحم الحيوي التجريبية',
  PERFUME_SUBSIDY_DESTINATION,
] as const;

export const ZONE_LABELS: Record<Zone, string> = {
  Central: 'وسط ليوا',
  East: 'شرق ليوا',
  West: 'غرب ليوا',
};

export const PILE_SIZE_LABELS: Record<PileSize, { title: string; subtitle: string }> = {
  small: {
    title: 'كومة صغيرة',
    subtitle: 'تكفي لحمولة مركبة خفيفة واحدة تقريبًا',
  },
  medium: {
    title: 'كومة متوسطة',
    subtitle: 'حمولة شاحنة صغيرة متوسطة الحجم',
  },
  large: {
    title: 'كومة كبيرة',
    subtitle: 'كمية تقليم موسمية ممتدة عند البوابة',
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

export const FARMER_GATES: GateOption[] = [
  {
    id: 'oasis',
    farmLabel: 'مزرعة الواحة',
    shortLabel: 'مزرعة الواحة (الوسط)',
    roadLabel: 'طريق ليوا الرئيسي · البوابة الشمالية',
    zone: 'Central',
    x: 46,
    y: 57,
    recommended: true,
  },
  {
    id: 'east',
    farmLabel: 'مزرعة الواحة · البوابة الشرقية',
    shortLabel: 'البوابة الشرقية',
    roadLabel: 'طريق مزيرعة الشرقي · بوابة 4',
    zone: 'East',
    x: 76,
    y: 42,
  },
  {
    id: 'west',
    farmLabel: 'مزرعة الواحة · البوابة الغربية',
    shortLabel: 'البوابة الغربية',
    roadLabel: 'طريق حميم الغربي · بوابة 2',
    zone: 'West',
    x: 17,
    y: 60,
  },
];

export const SAMPLE_COSTS = {
  burning: 20,
  selfHaul: 85,
  pickup: 35,
} as const;

export function createInitialDraft(): FarmerDraft {
  return {
    gateId: 'oasis',
    quantityMode: 'palms',
    palmCountInput: '30',
    pileSize: 'medium',
    pruningDate: '2026-12-15',
    window: '08:00–10:00',
    step: 1,
    returnToReview: false,
  };
}

export function createInitialRequests(): PickupRequest[] {
  return [
    {
      id: 'DF-101',
      farmLabel: 'مزرعة النخيل',
      roadLabel: 'طريق ليوا الأوسط · مدخل 2',
      zone: 'Central',
      x: 39,
      y: 49,
      window: '08:00–10:00',
      pickupDateLabel: PICKUP_DATE_LABEL,
      pruningDate: '2026-12-14',
      quantityMode: 'palms',
      palmCount: 24,
      status: 'pending',
      sampleFeeAed: SAMPLE_COSTS.pickup,
      defaultSampleWeightKg: 260,
      fixtureOrder: 1,
    },
    {
      id: 'DF-102',
      farmLabel: 'مزرعة السدر',
      roadLabel: 'طريق الواحة الشمالي · بوابة 1',
      zone: 'Central',
      x: 51,
      y: 38,
      window: '08:00–10:00',
      pickupDateLabel: PICKUP_DATE_LABEL,
      pruningDate: '2026-12-15',
      quantityMode: 'pile',
      pileSize: 'large',
      status: 'pending',
      sampleFeeAed: SAMPLE_COSTS.pickup,
      defaultSampleWeightKg: 410,
      fixtureOrder: 2,
    },
    {
      id: 'DF-103',
      farmLabel: 'مزرعة الرمال',
      roadLabel: 'طريق الكثبان الجنوبي · بوابة 5',
      zone: 'Central',
      x: 55,
      y: 64,
      window: '14:00–16:00',
      pickupDateLabel: PICKUP_DATE_LABEL,
      pruningDate: '2026-12-15',
      quantityMode: 'palms',
      palmCount: 18,
      status: 'pending',
      sampleFeeAed: SAMPLE_COSTS.pickup,
      defaultSampleWeightKg: 210,
      fixtureOrder: 3,
    },
    {
      id: 'DF-104',
      farmLabel: 'مزرعة المها',
      roadLabel: 'طريق مزيرعة الشرقي · مدخل 7',
      zone: 'East',
      x: 82,
      y: 30,
      window: '08:00–10:00',
      pickupDateLabel: PICKUP_DATE_LABEL,
      pruningDate: '2026-12-14',
      quantityMode: 'palms',
      palmCount: 42,
      status: 'pending',
      sampleFeeAed: SAMPLE_COSTS.pickup,
      defaultSampleWeightKg: 450,
      fixtureOrder: 4,
    },
    {
      id: 'DF-105',
      farmLabel: 'مزرعة الغاف',
      roadLabel: 'طريق حميم الغربي · بوابة 3',
      zone: 'West',
      x: 20,
      y: 46,
      window: '08:00–10:00',
      pickupDateLabel: PICKUP_DATE_LABEL,
      pruningDate: '2026-12-15',
      quantityMode: 'pile',
      pileSize: 'medium',
      status: 'pending',
      sampleFeeAed: SAMPLE_COSTS.pickup,
      defaultSampleWeightKg: 290,
      fixtureOrder: 5,
    },
    {
      id: 'DF-106',
      farmLabel: 'مزرعة الروضة',
      roadLabel: 'طريق ليوا الشرقي · مدخل 9',
      zone: 'East',
      x: 72,
      y: 68,
      window: '14:00–16:00',
      pickupDateLabel: PICKUP_DATE_LABEL,
      pruningDate: '2026-12-16',
      quantityMode: 'palms',
      palmCount: 35,
      status: 'pending',
      sampleFeeAed: SAMPLE_COSTS.pickup,
      defaultSampleWeightKg: 370,
      fixtureOrder: 6,
    },
    {
      id: 'DF-107',
      farmLabel: 'مزرعة النسيم',
      roadLabel: 'طريق حميم الجنوبي · بوابة 6',
      zone: 'West',
      x: 25,
      y: 74,
      window: '08:00–10:00',
      pickupDateLabel: PICKUP_DATE_LABEL,
      pruningDate: '2026-12-14',
      quantityMode: 'pile',
      pileSize: 'medium',
      status: 'collected',
      sampleFeeAed: SAMPLE_COSTS.pickup,
      defaultSampleWeightKg: 260,
      collectedAmount: 260,
      collectedUnit: 'كجم',
      intendedDestination: DEFAULT_DESTINATION,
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
