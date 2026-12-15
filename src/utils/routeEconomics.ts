import type { PickupRequest } from '../types';

export const FUEL_AED_PER_KM = 1.2;
export const STOPS_PER_TRUCK = 4;
const KM_PER_MAP_UNIT = 0.38; // ~38 km across the cropped Liwa oasis map
const BASE_LEG_KM = 6; // Illustrative approach + drop-off leg

export interface RouteEconomics {
  stopCount: number;
  payoutAed: number;
  distanceKm: number;
  fuelCostAed: number;
  trucksNeeded: number;
  netAed: number;
}

function mapDistance(a: PickupRequest, b: PickupRequest): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

/** Simple greedy nearest-neighbor ordering across Liwa stops */
export function orderStopsOptimized(
  stops: PickupRequest[],
  anchorId?: string
): PickupRequest[] {
  if (stops.length <= 1) return [...stops];

  const remaining = [...stops];
  let startIdx = anchorId ? remaining.findIndex((s) => s.id === anchorId) : -1;
  if (startIdx === -1) {
    // Start from westernmost stop for a clean west -> east sweep
    startIdx = remaining.reduce((best, s, i) => (s.x < remaining[best].x ? i : best), 0);
  }

  const ordered: PickupRequest[] = [remaining.splice(startIdx, 1)[0]];

  while (remaining.length > 0) {
    const current = ordered[ordered.length - 1];
    let nearestIdx = 0;
    let nearestDist = mapDistance(current, remaining[0]);

    for (let i = 1; i < remaining.length; i++) {
      const d = mapDistance(current, remaining[i]);
      if (d < nearestDist) {
        nearestDist = d;
        nearestIdx = i;
      }
    }

    ordered.push(remaining.splice(nearestIdx, 1)[0]);
  }

  return ordered;
}

export function computeRouteEconomics(stops: PickupRequest[]): RouteEconomics {
  const stopCount = stops.length;
  if (stopCount === 0) {
    return {
      stopCount: 0,
      payoutAed: 0,
      distanceKm: 0,
      fuelCostAed: 0,
      trucksNeeded: 0,
      netAed: 0,
    };
  }

  let legUnits = 0;
  for (let i = 0; i < stops.length - 1; i++) {
    legUnits += mapDistance(stops[i], stops[i + 1]);
  }

  const trucksNeeded = Math.max(1, Math.ceil(stopCount / STOPS_PER_TRUCK));
  // If multiple trucks are needed, add a base leg per extra truck
  const distanceKm = Math.round(legUnits * KM_PER_MAP_UNIT + BASE_LEG_KM * trucksNeeded);
  const fuelCostAed = Math.round(distanceKm * FUEL_AED_PER_KM);
  const payoutAed = stops.reduce((sum, s) => sum + s.sampleFeeAed, 0);
  const netAed = payoutAed - fuelCostAed;

  return {
    stopCount,
    payoutAed,
    distanceKm,
    fuelCostAed,
    trucksNeeded,
    netAed,
  };
}
