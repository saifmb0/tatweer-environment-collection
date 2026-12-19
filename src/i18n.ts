import type {
  GateOption,
  PickupRequest,
  PileCleanliness,
  PileMoisture,
  PileSize,
  PruningDate,
  WeightUnit,
  Zone,
} from './types';

export type Lang = 'ar' | 'en';

export const ZONE_LABELS_I18N: Record<Lang, Record<Zone, string>> = {
  ar: {
    Central: 'وسط ليوا (مزيرعة)',
    East: 'شرق ليوا (حميم)',
    West: 'غرب ليوا (عرادة)',
  },
  en: {
    Central: 'Central Liwa (Mezaira’a)',
    East: 'East Liwa (Hameem)',
    West: 'West Liwa (Arada)',
  },
};

export const PILE_SIZE_I18N: Record<Lang, Record<PileSize, { title: string; subtitle: string }>> = {
  ar: {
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
  },
  en: {
    small: {
      title: 'Small pile',
      subtitle: 'Roughly one light pickup truck load (~180 kg)',
    },
    medium: {
      title: 'Medium pile',
      subtitle: 'Standard utility truck load (~300 kg)',
    },
    large: {
      title: 'Large pile',
      subtitle: 'Extended seasonal pruning stack by the gate (~450 kg)',
    },
  },
};

export const MOISTURE_I18N: Record<Lang, Record<PileMoisture, string>> = {
  ar: {
    dry: 'جاف',
    green: 'أخضر (رطب)',
  },
  en: {
    dry: 'Dry',
    green: 'Green (fresh)',
  },
};

export const CLEANLINESS_I18N: Record<Lang, Record<PileCleanliness, string>> = {
  ar: {
    clean: 'نظيف',
    mixed: 'مختلط',
  },
  en: {
    clean: 'Clean',
    mixed: 'Mixed',
  },
};

export const DESTINATION_LABELS_I18N: Record<string, Record<Lang, string>> = {
  'مصنع تدوير للسماد — ليوا': {
    ar: 'مصنع تدوير للسماد — ليوا',
    en: 'Tadweer Liwa Compost Plant',
  },
  'مركز السماد التجريبي': {
    ar: 'مصنع تدوير للسماد — ليوا',
    en: 'Tadweer Liwa Compost Plant',
  },
  'مصنع ألواح السعف (DesertBoard)': {
    ar: 'مصنع ألواح السعف (DesertBoard)',
    en: 'Palm Board Plant (DesertBoard)',
  },
  'وحدة الفحم الحيوي التجريبية': {
    ar: 'وحدة الفحم الحيوي التجريبية',
    en: 'Biochar Pilot Unit',
  },
  'دار تصميم العطور — تغليف وأغطية (شريحة الدعم)': {
    ar: 'دار تصميم العطور — تغليف وأغطية (شريحة الدعم)',
    en: 'Perfume design house — packaging/caps (premium upside)',
  },
};

export const FARM_LABELS_EN: Record<string, { farm: string; road: string }> = {
  'DF-101': { farm: 'Al Nakheel Farm', road: 'West Mezaira’a Rd · Entrance 2' },
  'DF-102': { farm: 'Al Sidr Farm', road: 'Al Mariya Rd · Gate 1' },
  'DF-103': { farm: 'Al Rimal Farm', road: 'South Qutuf Rd · Gate 5' },
  'DF-104': { farm: 'Al Maha Farm', road: 'East Tharwaniyah Rd · Entrance 7' },
  'DF-105': { farm: 'Al Ghaf Farm', road: 'West Kayyah Rd · Gate 3' },
  'DF-106': { farm: 'Al Rawda Farm', road: 'East Hameem Rd · Entrance 9' },
  'DF-107': { farm: 'Al Naseem Farm', road: 'South Arada Rd · Gate 6' },
};

export const GATE_LABELS_I18N: Record<
  GateOption['id'],
  Record<Lang, { farmLabel: string; shortLabel: string; roadLabel: string; mapPinLabel: string }>
> = {
  oasis: {
    ar: {
      farmLabel: 'مزرعة الواحة',
      shortLabel: 'مزرعة الواحة (مزيرعة · الوسط)',
      roadLabel: 'طريق مزيرعة الرئيسي · البوابة الشمالية',
      mapPinLabel: 'مزرعة الواحة',
    },
    en: {
      farmLabel: 'Oasis Farm',
      shortLabel: 'Oasis Farm (Mezaira’a · Central)',
      roadLabel: 'Main Mezaira’a Rd · North Gate',
      mapPinLabel: 'Oasis Farm',
    },
  },
  east: {
    ar: {
      farmLabel: 'مزرعة الواحة · البوابة الشرقية',
      shortLabel: 'البوابة الشرقية (حميم)',
      roadLabel: 'طريق حميم الشرقي · بوابة 4',
      mapPinLabel: 'البوابة الشرقية',
    },
    en: {
      farmLabel: 'Oasis Farm · East Gate',
      shortLabel: 'East Gate (Hameem)',
      roadLabel: 'East Hameem Rd · Gate 4',
      mapPinLabel: 'East Gate',
    },
  },
  west: {
    ar: {
      farmLabel: 'مزرعة الواحة · البوابة الغربية',
      shortLabel: 'البوابة الغربية (عرادة)',
      roadLabel: 'طريق عرادة الغربي · بوابة 2',
      mapPinLabel: 'البوابة الغربية',
    },
    en: {
      farmLabel: 'Oasis Farm · West Gate',
      shortLabel: 'West Gate (Arada)',
      roadLabel: 'West Arada Rd · Gate 2',
      mapPinLabel: 'West Gate',
    },
  },
};

export function getGateText(gateId: GateOption['id'], lang: Lang) {
  return GATE_LABELS_I18N[gateId][lang];
}

export function getRequestFarmLabel(req: PickupRequest, lang: Lang): string {
  if (lang === 'ar') return req.farmLabel;
  if (req.id.startsWith('DF-108') || Number(req.id.replace('DF-', '')) >= 108) {
    if (req.zone === 'East') return GATE_LABELS_I18N.east.en.farmLabel;
    if (req.zone === 'West') return GATE_LABELS_I18N.west.en.farmLabel;
    return GATE_LABELS_I18N.oasis.en.farmLabel;
  }
  return FARM_LABELS_EN[req.id]?.farm ?? req.farmLabel;
}

export function getRequestRoadLabel(req: PickupRequest, lang: Lang): string {
  if (lang === 'ar') return req.roadLabel;
  if (req.id.startsWith('DF-108') || Number(req.id.replace('DF-', '')) >= 108) {
    if (req.zone === 'East') return GATE_LABELS_I18N.east.en.roadLabel;
    if (req.zone === 'West') return GATE_LABELS_I18N.west.en.roadLabel;
    return GATE_LABELS_I18N.oasis.en.roadLabel;
  }
  return FARM_LABELS_EN[req.id]?.road ?? req.roadLabel;
}

export function getDestinationLabel(dest: string, lang: Lang): string {
  return DESTINATION_LABELS_I18N[dest]?.[lang] ?? dest;
}

export function getUnitLabel(unit: WeightUnit, lang: Lang): string {
  if (lang === 'ar') return unit;
  return unit === 'كجم' ? 'kg' : 't';
}

export function getPickupDateLabel(lang: Lang): string {
  return lang === 'ar' ? 'الخميس، 17 ديسمبر 2026' : 'Thursday, 17 Dec 2026';
}

export function getPruningDateText(date: PruningDate | undefined, lang: Lang): string {
  const day = date === '2026-12-14' ? '14' : date === '2026-12-16' ? '16' : '15';
  return lang === 'ar' ? `${day} ديسمبر 2026` : `${day} Dec 2026`;
}

export function formatRequestQuantityI18n(req: PickupRequest, lang: Lang): string {
  if (req.quantityMode === 'palms' && req.palmCount) {
    return lang === 'ar' ? `${req.palmCount} نخلة` : `${req.palmCount} palms`;
  }
  if (req.pileSize) {
    return PILE_SIZE_I18N[lang][req.pileSize].title;
  }
  return lang === 'ar' ? 'كومة سعف' : 'Frond pile';
}

export function formatStopCount(count: number, lang: Lang): string {
  if (lang === 'en') {
    return count === 1 ? '1 stop' : `${count} stops`;
  }
  if (count === 1) return '1 محطة';
  if (count === 2) return '2 محطتان';
  return `${count} محطات`;
}

export function translateValidationError(error: string | null, lang: Lang): string | null {
  if (!error || lang === 'ar') return error;
  const map: Record<string, string> = {
    'أدخل عدد النخيل (رقم صحيح أكبر من صفر).': 'Enter the palm count (a positive whole number).',
    'يرجى إدخال رقم صحيح موجب فقط بدون كسور أو رموز.':
      'Please enter a positive whole number without decimals or symbols.',
    'يجب أن يكون عدد النخيل 1 على الأقل.': 'Palm count must be at least 1.',
    'الحد الأقصى للعرض التجريبي هو 5,000 نخلة.': 'Maximum for this demo is 5,000 palms.',
    'أدخل الكمية المجمّعة (رقم موجب).': 'Enter the collected amount (positive number).',
    'يرجى إدخال رقم صحيح أو عشري موجب (مثال: 320 أو 285).':
      'Please enter a valid positive number (e.g., 320 or 285).',
    'يجب أن تكون الكمية أكبر من صفر.': 'Amount must be greater than zero.',
    'القيمة المدخلة كبيرة جدًا لحمولة تجريبية.': 'Entered amount is too large for a sample load.',
  };
  return map[error] ?? error;
}
