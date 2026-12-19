export type Role = 'farmer' | 'collector' | 'buyer' | 'impact';

export type Zone = 'Central' | 'East' | 'West';

export type TimeWindow = '08:00–10:00' | '14:00–16:00';

export type PruningDate = '2026-12-14' | '2026-12-15' | '2026-12-16';

export type PileSize = 'small' | 'medium' | 'large';

export type RequestStatus = 'pending' | 'scheduled' | 'collected';

export type WeightUnit = 'كجم' | 'طن';

export type PileMoisture = 'dry' | 'green';

export type PileCleanliness = 'clean' | 'mixed';

export interface PileGrade {
  moisture: PileMoisture;
  cleanliness: PileCleanliness;
  /** Optional photo data URL or sample preset id ('sample-dry-clean' | 'sample-dry-mixed' | 'sample-green-mixed') */
  photoPreset?: 'sample-dry-clean' | 'sample-dry-mixed' | 'sample-green-mixed';
  photoDataUrl?: string;
}

export interface GateOption {
  id: 'oasis' | 'east' | 'west';
  farmLabel: string;
  shortLabel: string;
  roadLabel: string;
  zone: Zone;
  /** Real Liwa Oasis GPS latitude */
  lat: number;
  /** Real Liwa Oasis GPS longitude */
  lng: number;
  recommended?: boolean;
}

export interface BuyOrder {
  id: string;
  buyerNameAr: string;
  buyerNameEn: string;
  facilityAr: string;
  facilityEn: string;
  targetKg: number;
  fulfilledKg: number;
  payoutPerTonneAed: number;
  acceptedMoisture: PileMoisture[];
  acceptedCleanliness: PileCleanliness[];
  deadlineAr: string;
  deadlineEn: string;
  tier: 'municipal' | 'industrial' | 'premium';
  notesAr: string;
  notesEn: string;
}

export interface PickupRequest {
  id: string;
  farmLabel: string;
  roadLabel: string;
  zone: Zone;
  /** Real Liwa Oasis GPS latitude */
  lat: number;
  /** Real Liwa Oasis GPS longitude */
  lng: number;
  window: TimeWindow;
  pickupDateLabel: string;
  guaranteedLatestDateAr: string;
  guaranteedLatestDateEn: string;
  pruningDate?: PruningDate;
  quantityMode: 'palms' | 'pile';
  palmCount?: number;
  pileSize?: PileSize;
  grade: PileGrade;
  status: RequestStatus;
  /** Farmer pays AED 0 (buyer or municipal partner funds pickup) */
  farmerFeeAed: number;
  defaultSampleWeightKg: number;
  collectedAmount?: number;
  collectedUnit?: WeightUnit;
  intendedDestination?: string;
  buyOrderId?: string;
  submittedAtIso?: string;
  scheduledAtIso?: string;
  collectedAtIso?: string;
  isDemoCompletedExample?: boolean;
  fixtureOrder: number;
}

export interface FarmerDraft {
  gateId: GateOption['id'];
  quantityMode: 'palms' | 'pile';
  palmCountInput: string;
  pileSize: PileSize;
  pruningDate: PruningDate;
  grade: PileGrade;
  window: TimeWindow;
  step: 1 | 2 | 3;
  returnToReview: boolean;
  /** Editable self-haul distance assumption (km each way) */
  selfHaulOneWayKm: number;
  /** Editable self-haul rate (AED/km) */
  selfHaulRateAedPerKm: number;
}

export interface RouteState {
  stopIds: string[];
  window: TimeWindow;
  zone: Zone;
  buyOrderId: string;
  destination: string;
  confirmed: boolean;
  isAllStops?: boolean;
}
