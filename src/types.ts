export type Role = 'farmer' | 'collector';

export type Zone = 'Central' | 'East' | 'West';

export type TimeWindow = '08:00–10:00' | '14:00–16:00';

export type PruningDate = '2026-12-14' | '2026-12-15' | '2026-12-16';

export type PileSize = 'small' | 'medium' | 'large';

export type RequestStatus = 'pending' | 'scheduled' | 'collected';

export type WeightUnit = 'كجم' | 'طن';

export interface GateOption {
  id: 'oasis' | 'east' | 'west';
  farmLabel: string;
  shortLabel: string;
  roadLabel: string;
  zone: Zone;
  x: number;
  y: number;
  recommended?: boolean;
}

export interface PickupRequest {
  id: string;
  farmLabel: string;
  roadLabel: string;
  zone: Zone;
  x: number;
  y: number;
  window: TimeWindow;
  pickupDateLabel: string;
  pruningDate?: PruningDate;
  quantityMode: 'palms' | 'pile';
  palmCount?: number;
  pileSize?: PileSize;
  status: RequestStatus;
  sampleFeeAed: number;
  defaultSampleWeightKg: number;
  collectedAmount?: number;
  collectedUnit?: WeightUnit;
  intendedDestination?: string;
  isDemoCompletedExample?: boolean;
  fixtureOrder: number;
}

export interface FarmerDraft {
  gateId: GateOption['id'];
  quantityMode: 'palms' | 'pile';
  palmCountInput: string;
  pileSize: PileSize;
  pruningDate: PruningDate;
  window: TimeWindow;
  step: 1 | 2 | 3;
  returnToReview: boolean;
}

export interface RouteState {
  stopIds: string[];
  window: TimeWindow;
  zone: Zone;
  destination: string;
  confirmed: boolean;
  isAllStops?: boolean;
}
