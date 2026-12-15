export interface DistrictDemographic {
  district: string;
  region: 'Uttarandhra' | 'Godavari Delta' | 'Coastal Andhra' | 'Rayalaseema';
  pop2011Lakh: number; // Calibrated to Residuary AP 2011 Census total (~495.77 lakh = 4.958 Cr)
  popNowLakh: number; // Illustrative 2026 estimated population (~538.4 lakh = 5.38 Cr)
  urbanPct: number;
  literacyPct: number; // Census baseline %
  areaKm2: number;
  currentMlaSeats: number; // Exact count from apElectoral.ts (sum = 175)
}

export const AP_POPULATION_SUMMARY = {
  census2011TotalCrore: 4.958,
  census2011Exact: 49577103,
  projected2026Crore: 5.384,
  growthSince2011Pct: 8.6,
  currentMlaTotal: 175,
  reorgActMlaTarget: 225,
  currentMpTotal: 25,
  note: '2011 Census totals reflect reorganized Residuary Andhra Pradesh (4,95,77,103) allocated proportionally across the 28-district boundary map; 2026 figures and 225-seat delimitation outputs are illustrative projection models.',
};

export const DISTRICT_DEMOGRAPHICS: DistrictDemographic[] = [
  { district: 'Alluri Sitharama Raju', region: 'Uttarandhra', pop2011Lakh: 6.18, popNowLakh: 6.62, urbanPct: 9.2, literacyPct: 49.8, areaKm2: 8140, currentMlaSeats: 2 },
  { district: 'Anakapalli', region: 'Uttarandhra', pop2011Lakh: 17.27, popNowLakh: 18.65, urbanPct: 26.8, literacyPct: 64.9, areaKm2: 4292, currentMlaSeats: 7 },
  { district: 'Anantapur', region: 'Rayalaseema', pop2011Lakh: 22.41, popNowLakh: 24.30, urbanPct: 30.4, literacyPct: 64.2, areaKm2: 10205, currentMlaSeats: 8 },
  { district: 'Annamayya', region: 'Rayalaseema', pop2011Lakh: 16.97, popNowLakh: 18.25, urbanPct: 23.5, literacyPct: 64.5, areaKm2: 7954, currentMlaSeats: 7 },
  { district: 'Bapatla', region: 'Coastal Andhra', pop2011Lakh: 15.87, popNowLakh: 16.92, urbanPct: 21.8, literacyPct: 68.1, areaKm2: 3829, currentMlaSeats: 6 },
  { district: 'Chittoor', region: 'Rayalaseema', pop2011Lakh: 18.73, popNowLakh: 20.18, urbanPct: 27.6, literacyPct: 71.2, areaKm2: 6855, currentMlaSeats: 6 },
  { district: 'Dr. B.R. Ambedkar Konaseema', region: 'Godavari Delta', pop2011Lakh: 17.19, popNowLakh: 18.24, urbanPct: 18.4, literacyPct: 74.1, areaKm2: 2083, currentMlaSeats: 7 },
  { district: 'East Godavari', region: 'Godavari Delta', pop2011Lakh: 18.32, popNowLakh: 19.95, urbanPct: 36.2, literacyPct: 72.8, areaKm2: 2561, currentMlaSeats: 7 },
  { district: 'Eluru', region: 'Coastal Andhra', pop2011Lakh: 20.05, popNowLakh: 21.48, urbanPct: 24.1, literacyPct: 71.6, areaKm2: 6679, currentMlaSeats: 6 },
  { district: 'Guntur', region: 'Coastal Andhra', pop2011Lakh: 20.91, popNowLakh: 23.45, urbanPct: 49.5, literacyPct: 72.4, areaKm2: 2443, currentMlaSeats: 7 },
  { district: 'Kakinada', region: 'Godavari Delta', pop2011Lakh: 20.92, popNowLakh: 22.84, urbanPct: 35.8, literacyPct: 70.5, areaKm2: 3019, currentMlaSeats: 7 },
  { district: 'Krishna', region: 'Coastal Andhra', pop2011Lakh: 17.35, popNowLakh: 18.58, urbanPct: 28.4, literacyPct: 73.1, areaKm2: 3775, currentMlaSeats: 7 },
  { district: 'Kurnool', region: 'Rayalaseema', pop2011Lakh: 22.72, popNowLakh: 25.12, urbanPct: 33.8, literacyPct: 60.4, areaKm2: 7977, currentMlaSeats: 7 },
  { district: 'Markapuram', region: 'Coastal Andhra', pop2011Lakh: 11.44, popNowLakh: 12.18, urbanPct: 17.4, literacyPct: 58.9, areaKm2: 6810, currentMlaSeats: 4 },
  { district: 'NTR', region: 'Coastal Andhra', pop2011Lakh: 22.19, popNowLakh: 24.85, urbanPct: 55.2, literacyPct: 75.8, areaKm2: 3316, currentMlaSeats: 7 },
  { district: 'Nandyal', region: 'Rayalaseema', pop2011Lakh: 17.82, popNowLakh: 19.16, urbanPct: 22.9, literacyPct: 61.1, areaKm2: 9682, currentMlaSeats: 7 },
  { district: 'Palnadu', region: 'Coastal Andhra', pop2011Lakh: 20.42, popNowLakh: 21.95, urbanPct: 24.7, literacyPct: 62.6, areaKm2: 7298, currentMlaSeats: 7 },
  { district: 'Parvathipuram Manyam', region: 'Uttarandhra', pop2011Lakh: 9.25, popNowLakh: 9.85, urbanPct: 14.5, literacyPct: 57.6, areaKm2: 3659, currentMlaSeats: 4 },
  { district: 'Polavaram', region: 'Godavari Delta', pop2011Lakh: 4.10, popNowLakh: 4.42, urbanPct: 10.5, literacyPct: 53.4, areaKm2: 4112, currentMlaSeats: 2 },
  { district: 'Prakasam', region: 'Coastal Andhra', pop2011Lakh: 11.58, popNowLakh: 12.42, urbanPct: 23.6, literacyPct: 65.8, areaKm2: 7512, currentMlaSeats: 4 },
  { district: 'Sri Potti Sriramulu Nellore', region: 'Coastal Andhra', pop2011Lakh: 24.69, popNowLakh: 27.15, urbanPct: 33.4, literacyPct: 69.8, areaKm2: 10441, currentMlaSeats: 8 },
  { district: 'Sri Sathya Sai', region: 'Rayalaseema', pop2011Lakh: 18.40, popNowLakh: 19.95, urbanPct: 24.9, literacyPct: 62.8, areaKm2: 8925, currentMlaSeats: 6 },
  { district: 'Srikakulam', region: 'Uttarandhra', pop2011Lakh: 21.91, popNowLakh: 23.15, urbanPct: 17.8, literacyPct: 62.4, areaKm2: 4591, currentMlaSeats: 8 },
  { district: 'Tirupati', region: 'Rayalaseema', pop2011Lakh: 21.96, popNowLakh: 24.55, urbanPct: 38.7, literacyPct: 72.1, areaKm2: 8231, currentMlaSeats: 7 },
  { district: 'Visakhapatnam', region: 'Uttarandhra', pop2011Lakh: 19.59, popNowLakh: 22.85, urbanPct: 81.4, literacyPct: 78.6, areaKm2: 1048, currentMlaSeats: 6 },
  { district: 'Vizianagaram', region: 'Uttarandhra', pop2011Lakh: 19.31, popNowLakh: 20.68, urbanPct: 22.6, literacyPct: 59.8, areaKm2: 4122, currentMlaSeats: 7 },
  { district: 'West Godavari', region: 'Godavari Delta', pop2011Lakh: 17.80, popNowLakh: 18.92, urbanPct: 26.5, literacyPct: 75.2, areaKm2: 2178, currentMlaSeats: 7 },
  { district: 'YSR Kadapa', region: 'Rayalaseema', pop2011Lakh: 20.60, popNowLakh: 22.15, urbanPct: 34.2, literacyPct: 68.4, areaKm2: 11228, currentMlaSeats: 7 },
];

export type DelimitationModel = 'reorg-225' | 'population-2026' | 'urban-growth';

/**
 * Predicts seat allocation across AP's 28 districts expanding from 175 -> 225 seats
 * under Section 26 of the AP Reorganisation Act, 2014 using largest-remainder apportionment.
 */
export function allocateDelimitationSeats(
  model: DelimitationModel,
  totalTargetSeats = 225
): Array<DistrictDemographic & { projectedSeats: number; delta: number }> {
  const weights = DISTRICT_DEMOGRAPHICS.map((d) => {
    if (model === 'population-2026') return d.popNowLakh;
    if (model === 'urban-growth') return d.popNowLakh * (1 + (d.urbanPct / 100) * 0.25);
    // Balanced statutory 2011 census + geographic floor protection (minimum 2 seats)
    return d.pop2011Lakh;
  });

  const sumWeights = weights.reduce((s, w) => s + w, 0);
  const quotas = weights.map((w) => (w / sumWeights) * totalTargetSeats);
  const floors = quotas.map((q) => Math.max(2, Math.floor(q)));
  let allocated = floors.reduce((s, f) => s + f, 0);

  // Adjust remainders cleanly to hit exact totalTargetSeats (225)
  const order = quotas
    .map((q, idx) => ({ idx, rem: q - floors[idx] }))
    .sort((a, b) => b.rem - a.rem);

  let cursor = 0;
  while (allocated < totalTargetSeats && cursor < order.length) {
    floors[order[cursor].idx] += 1;
    allocated += 1;
    cursor += 1;
  }
  cursor = order.length - 1;
  while (allocated > totalTargetSeats && cursor >= 0) {
    if (floors[order[cursor].idx] > 2) {
      floors[order[cursor].idx] -= 1;
      allocated -= 1;
    }
    cursor -= 1;
  }

  return DISTRICT_DEMOGRAPHICS.map((d, idx) => ({
    ...d,
    projectedSeats: floors[idx],
    delta: floors[idx] - d.currentMlaSeats,
  }));
}
