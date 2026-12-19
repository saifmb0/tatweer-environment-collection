import { LIWA_DEPOT } from '../data/fixtures';
import type { BuyOrder, PickupRequest } from '../types';

export const FUEL_AED_PER_KM = 1.2;
export const STOPS_PER_TRUCK = 4;
/** Driver + helper wage per truck dispatch (illustrative local Liwa half-day rate) */
export const DRIVER_COST_PER_TRUCK_AED = 85;
/** Truck wear, insurance & strapping/loading overhead per truck dispatch */
export const TRUCK_OVERHEAD_PER_TRUCK_AED = 65;
/** Road-winding factor over straight-line Haversine distance in Liwa oasis */
export const LIWA_ROAD_FACTOR = 1.22;

export interface RouteEconomics {
  stopCount: number;
  estimatedKg: number;
  estimatedTonnes: number;
  distanceKm: number;
  fuelCostAed: number;
  driverCostAed: number;
  truckOverheadAed: number;
  totalOperatingCostAed: number;
  buyerPayoutAed: number;
  trucksNeeded: number;
  netAed: number;
}

/** Great-circle Haversine distance in km between two WGS84 coordinates */
export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Estimated road distance in km using Haversine × Liwa oasis road factor */
export function roadDistanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  return haversineKm(a, b) * LIWA_ROAD_FACTOR;
}

/** Simple greedy nearest-neighbor ordering across Liwa stops using real GPS coordinates */
export function orderStopsOptimized(
  stops: PickupRequest[],
  anchorId?: string
): PickupRequest[] {
  if (stops.length <= 1) return [...stops];

  const remaining = [...stops];
  let startIdx = anchorId ? remaining.findIndex((s) => s.id === anchorId) : -1;
  if (startIdx === -1) {
    // Start from westernmost stop (lowest lng) for a clean west -> east sweep along Liwa Crescent
    startIdx = remaining.reduce((best, s, i) => (s.lng < remaining[best].lng ? i : best), 0);
  }

  const ordered: PickupRequest[] = [remaining.splice(startIdx, 1)[0]];

  while (remaining.length > 0) {
    const current = ordered[ordered.length - 1];
    let nearestIdx = 0;
    let nearestDist = haversineKm(current, remaining[0]);

    for (let i = 1; i < remaining.length; i++) {
      const d = haversineKm(current, remaining[i]);
      if (d < nearestDist) {
        nearestDist = d;
        nearestIdx = i;
      }
    }

    ordered.push(remaining.splice(nearestIdx, 1)[0]);
  }

  return ordered;
}

export function getStopWeightKg(stop: PickupRequest): number {
  if (stop.status === 'collected' && stop.collectedAmount !== undefined) {
    return stop.collectedUnit === 'طن' ? stop.collectedAmount * 1000 : stop.collectedAmount;
  }
  return stop.defaultSampleWeightKg;
}

/**
 * Full route economics funded by a Buyer Buy-Order (not farmer fees).
 * Includes real GPS road distance (depot -> stops -> depot), fuel, driver, and truck overhead.
 */
export function computeRouteEconomics(
  stops: PickupRequest[],
  buyOrder?: BuyOrder | null
): RouteEconomics {
  const stopCount = stops.length;
  if (stopCount === 0) {
    return {
      stopCount: 0,
      estimatedKg: 0,
      estimatedTonnes: 0,
      distanceKm: 0,
      fuelCostAed: 0,
      driverCostAed: 0,
      truckOverheadAed: 0,
      totalOperatingCostAed: 0,
      buyerPayoutAed: 0,
      trucksNeeded: 0,
      netAed: 0,
    };
  }

  // Depot -> Stop 1 -> ... -> Stop N -> Depot
  let totalKm = roadDistanceKm(LIWA_DEPOT, stops[0]);
  for (let i = 0; i < stops.length - 1; i++) {
    totalKm += roadDistanceKm(stops[i], stops[i + 1]);
  }
  totalKm += roadDistanceKm(stops[stops.length - 1], LIWA_DEPOT);

  const trucksNeeded = Math.max(1, Math.ceil(stopCount / STOPS_PER_TRUCK));
  // Extra trucks incur an additional round-trip approach leg to the depot
  if (trucksNeeded > 1) {
    totalKm += (trucksNeeded - 1) * 14;
  }

  const distanceKm = Math.round(totalKm * 10) / 10;
  const fuelCostAed = Math.round(distanceKm * FUEL_AED_PER_KM);
  const driverCostAed = trucksNeeded * DRIVER_COST_PER_TRUCK_AED;
  const truckOverheadAed = trucksNeeded * TRUCK_OVERHEAD_PER_TRUCK_AED;
  const totalOperatingCostAed = fuelCostAed + driverCostAed + truckOverheadAed;

  const estimatedKg = stops.reduce((sum, s) => sum + getStopWeightKg(s), 0);
  const estimatedTonnes = estimatedKg / 1000;
  const payoutRate = buyOrder?.payoutPerTonneAed ?? 280;
  const buyerPayoutAed = Math.round(estimatedTonnes * payoutRate);
  const netAed = buyerPayoutAed - totalOperatingCostAed;

  return {
    stopCount,
    estimatedKg,
    estimatedTonnes,
    distanceKm,
    fuelCostAed,
    driverCostAed,
    truckOverheadAed,
    totalOperatingCostAed,
    buyerPayoutAed,
    trucksNeeded,
    netAed,
  };
}
