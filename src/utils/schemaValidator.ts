import {
  ActionChecklistModule,
  ChecklistItem,
  CommunityPlanModule,
  FamilyPlanModule,
  SimulatorLever,
  UniversalCommunityEnvelope,
  UniversalPlanEnvelope,
  WhatIfSimulatorModule,
} from '../types/cleanAir';

const KNOWN_FAMILY_MODULE_TYPES = new Set([
  'risk_overview',
  'safe_window_timeline',
  'action_checklist',
  'what_if_simulator',
  'home_zone_planner',
  'swap_comparison',
  'guided_decision_helper',
  'myth_vs_fact',
  'impact_summary',
  'community_nudge',
]);

const KNOWN_COMMUNITY_MODULE_TYPES = new Set([
  'pledge_board',
  'weekly_action_planner',
  'roster_builder',
  'rules_and_reporting',
  'community_impact',
  'shareable_summary',
]);

export function validatePlanEnvelope(data: any): UniversalPlanEnvelope {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid JSON structure: response is not an object.');
  }
  if (!data.meta || typeof data.meta.city !== 'string' || typeof data.meta.aqi !== 'number') {
    throw new Error('Invalid JSON structure: missing valid meta envelope.');
  }
  if (!Array.isArray(data.modules) || data.modules.length === 0) {
    throw new Error('Invalid JSON structure: modules array is empty or missing.');
  }

  // Safely skip unknown module types
  const validModules: FamilyPlanModule[] = data.modules.filter(
    (m: any) => m && typeof m.type === 'string' && KNOWN_FAMILY_MODULE_TYPES.has(m.type)
  );

  if (validModules.length === 0) {
    throw new Error('No recognized interactive modules returned in plan.');
  }

  return {
    meta: {
      city: data.meta.city,
      aqi: Number(data.meta.aqi),
      aqi_band: String(data.meta.aqi_band || 'Poor'),
      risk_level: (['Low', 'Moderate', 'High', 'Severe'].includes(data.meta.risk_level)
        ? data.meta.risk_level
        : 'High') as any,
      language: data.meta.language === 'hi' ? 'hi' : 'en',
      air_stats: data.meta.air_stats || null,
    },
    modules: validModules,
    follow_up_chips: Array.isArray(data.follow_up_chips)
      ? data.follow_up_chips.map(String)
      : [],
  };
}

export function validateCommunityEnvelope(data: any): UniversalCommunityEnvelope {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid JSON structure: community response is not an object.');
  }
  if (!data.meta || !Array.isArray(data.modules)) {
    throw new Error('Invalid JSON structure: missing meta or modules array.');
  }

  const validModules: CommunityPlanModule[] = data.modules.filter(
    (m: any) => m && typeof m.type === 'string' && KNOWN_COMMUNITY_MODULE_TYPES.has(m.type)
  );

  if (validModules.length === 0) {
    throw new Error('No recognized community modules returned.');
  }

  return {
    meta: {
      city: String(data.meta.city || 'Delhi'),
      aqi: Number(data.meta.aqi || 300),
      aqi_band: String(data.meta.aqi_band || 'Very Poor'),
      risk_level: (['Low', 'Moderate', 'High', 'Severe'].includes(data.meta.risk_level)
        ? data.meta.risk_level
        : 'High') as any,
      language: data.meta.language === 'hi' ? 'hi' : 'en',
      air_stats: data.meta.air_stats || null,
    },
    modules: validModules,
    follow_up_chips: Array.isArray(data.follow_up_chips)
      ? data.follow_up_chips.map(String)
      : [],
  };
}

export interface LiveImpactMetrics {
  totalTips: number;
  adoptedTipsCount: number;
  completionPct: number;
  exposureReductionMin: number;
  exposureReductionMax: number;
  co2eSavedMin: number;
  co2eSavedMax: number;
  activeLeversCount: number;
  cleanerAirHoursPerWeek: number;
  treeSeedlingsEquivalent: number;
}

/**
 * Calculates live PM2.5 exposure reduction and monthly CO2e savings
 * using diminishing returns: 1 - product(1 - r_i) and weighted scaling.
 */
export function calculateLiveImpact(
  plan: UniversalPlanEnvelope | null,
  checkedIds: Set<string>,
  activeLeverIds: Set<string>
): LiveImpactMetrics {
  if (!plan) {
    return {
      totalTips: 0,
      adoptedTipsCount: 0,
      completionPct: 0,
      exposureReductionMin: 0,
      exposureReductionMax: 0,
      co2eSavedMin: 0,
      co2eSavedMax: 0,
      activeLeversCount: 0,
      cleanerAirHoursPerWeek: 0,
      treeSeedlingsEquivalent: 0,
    };
  }

  const allChecklistItems: ChecklistItem[] = [];
  let simulatorLevers: SimulatorLever[] = [];

  for (const mod of plan.modules) {
    if (mod.type === 'action_checklist') {
      allChecklistItems.push(...(mod as ActionChecklistModule).items);
    } else if (mod.type === 'what_if_simulator') {
      simulatorLevers = (mod as WhatIfSimulatorModule).levers || [];
    }
  }

  const totalTips = allChecklistItems.length;
  const checkedItems = allChecklistItems.filter((item) => checkedIds.has(item.id));
  const adoptedTipsCount = checkedItems.length;
  const completionPct = totalTips > 0 ? Math.round((adoptedTipsCount / totalTips) * 100) : 0;

  // Diminishing returns calculation: 1 - product(1 - r_i)
  // Scale each individual checklist item modestly so 10 checked items stay realistic (max ~72%)
  let remainingExposureMin = 1.0;
  let remainingExposureMax = 1.0;
  let totalCo2e = 0;

  for (const item of checkedItems) {
    const weight = item.impact_level === 'High' ? 0.45 : item.impact_level === 'Medium' ? 0.3 : 0.18;
    const rMin = Math.min(0.45, Math.max(0.02, (Number(item.exposure_reduction_pct_min) || 8) / 100) * weight);
    const rMax = Math.min(0.6, Math.max(0.04, (Number(item.exposure_reduction_pct_max) || 16) / 100) * weight);
    remainingExposureMin *= 1 - rMin;
    remainingExposureMax *= 1 - rMax;
    totalCo2e += Math.max(0, Number(item.co2e_kg_month) || 0);
  }

  const activeLevers = simulatorLevers.filter((l) => activeLeverIds.has(l.id));
  for (const lever of activeLevers) {
    const r = Math.min(0.55, Math.max(0.03, (Number(lever.exposure_reduction_pct) || 15) / 100));
    remainingExposureMin *= 1 - r * 0.75;
    remainingExposureMax *= 1 - r;
    totalCo2e += Math.max(0, Number(lever.co2e_kg_month) || 0);
  }

  const exposureReductionMin = Math.min(75, Math.round((1 - remainingExposureMin) * 100));
  const exposureReductionMax = Math.min(85, Math.max(exposureReductionMin, Math.round((1 - remainingExposureMax) * 100)));

  const co2eSavedMin = Math.round(totalCo2e * 0.85);
  const co2eSavedMax = Math.round(totalCo2e * 1.15);

  const avgExposureReduction = (exposureReductionMin + exposureReductionMax) / 2;
  const cleanerAirHoursPerWeek = Math.round((avgExposureReduction / 100) * 112); // out of ~112 waking hours/week
  const treeSeedlingsEquivalent = Math.max(
    0,
    Math.round(((co2eSavedMin + co2eSavedMax) / 2) / 1.8)
  );

  return {
    totalTips,
    adoptedTipsCount,
    completionPct,
    exposureReductionMin,
    exposureReductionMax,
    co2eSavedMin,
    co2eSavedMax,
    activeLeversCount: activeLevers.length,
    cleanerAirHoursPerWeek,
    treeSeedlingsEquivalent,
  };
}
