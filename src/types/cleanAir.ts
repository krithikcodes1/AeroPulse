export type Language = 'en' | 'hi';
export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Severe';
export type ImpactLevel = 'High' | 'Medium' | 'Low';
export type CostLevel = 'Free' | 'Low' | 'Medium' | 'High';
export type EffortLevel = 'Easy' | 'Moderate' | 'Hard';

export type CommuteMode =
  | 'walk'
  | 'cycle'
  | 'two-wheeler'
  | 'car'
  | 'bus'
  | 'metro'
  | 'local_train'
  | 'wfh';

export interface FamilyProfile {
  city: string;
  aqi: number;
  adults: number;
  children: number;
  elderly: number;
  conditions: {
    asthma: boolean;
    heart: boolean;
    pregnancy: boolean;
    allergies: boolean;
  };
  commute: CommuteMode;
  commuteModes?: CommuteMode[];
  homeType: 'house' | 'apartment';
  floorLevel: number;
  windowType: 'sealed' | 'standard' | 'leaky';
  cooling: 'ac' | 'purifier' | 'fan' | 'none';
  cookingFuel: 'lpg' | 'induction' | 'png' | 'chulha';
  indoorPlants: boolean;
  outdoorHours?: 'low' | 'medium' | 'high';
  surroundings?: 'green' | 'traffic' | 'construction';
  indoorSmoke?: boolean;
  budget: 'Low' | 'Medium' | 'High';
  language: Language;
}

export interface CommunityProfile {
  communityType: 'apartment_society' | 'school' | 'neighborhood_rwa' | 'office';
  memberCount: number;
  topConcern:
    | 'vehicle_emissions'
    | 'waste_burning'
    | 'construction_dust'
    | 'firecrackers'
    | 'biomass_cooking';
  city: string;
  aqi: number;
  language: Language;
  customFocus?: string;
}

export interface AirStats {
  outdoor_aqi: number;
  household_score: number;
  pm2_5: number | null;
  pm10: number | null;
  no2: number | null;
  so2: number | null;
  o3: number | null;
  co: number | null;
}

export interface PlanMeta {
  city: string;
  aqi: number;
  aqi_band: string;
  risk_level: RiskLevel;
  language: Language;
  air_stats?: AirStats | null;
}

export interface RiskOverviewModule {
  type: 'risk_overview';
  title: string;
  summary: string;
  risk_level: RiskLevel;
  key_precautions: string[];
  vulnerable_members_note: string;
}

export interface SafeWindowSlot {
  time_range: string;
  outdoor_safety: 'Avoid' | 'Limit' | 'OK';
  reason: string;
  suggested_activity: string;
}

export interface SafeWindowTimelineModule {
  type: 'safe_window_timeline';
  title: string;
  slots: SafeWindowSlot[];
}

export interface ChecklistItem {
  id: string;
  time_slot?: 'morning' | 'afternoon' | 'evening';
  action: string;
  why: string;
  impact_level: ImpactLevel;
  estimated_effect: string;
  exposure_reduction_pct_min: number;
  exposure_reduction_pct_max: number;
  co2e_kg_month: number;
  cost: CostLevel;
  effort: EffortLevel;
  steps: string[];
}

export interface ActionChecklistModule {
  type: 'action_checklist';
  title: string;
  category: 'routine' | 'indoor' | 'swap';
  items: ChecklistItem[];
}

export interface SimulatorLever {
  id: string;
  label: string;
  description: string;
  exposure_reduction_pct: number;
  co2e_kg_month: number;
  cost_inr_estimate: string;
}

export interface WhatIfSimulatorModule {
  type: 'what_if_simulator';
  title: string;
  baseline_description: string;
  levers: SimulatorLever[];
}

export interface HomeZoneQuickFix {
  fix: string;
  why: string;
  cost: CostLevel;
}

export interface HomeZoneItem {
  zone: 'Bedroom' | 'Kitchen' | 'Living room' | "Kids' room" | 'Entrance';
  top_risks: string[];
  quick_fixes: HomeZoneQuickFix[];
}

export interface HomeZonePlannerModule {
  type: 'home_zone_planner';
  title: string;
  zones: HomeZoneItem[];
}

export interface SwapComparisonItem {
  current_habit: string;
  greener_alternative: string;
  exposure_or_emission_change: string;
  monthly_cost_change: string;
  why: string;
}

export interface SwapComparisonModule {
  type: 'swap_comparison';
  title: string;
  comparisons: SwapComparisonItem[];
}

export interface GuidedDecisionQuestion {
  id: string;
  question: string;
  options: string[];
}

export interface GuidedDecisionRecommendation {
  match_option: string;
  recommendation: string;
  why: string;
  what_to_look_for: string[];
  what_to_avoid: string[];
}

export interface GuidedDecisionHelperModule {
  type: 'guided_decision_helper';
  title: string;
  topic: 'mask' | 'purifier' | 'cooking_fuel' | 'commute';
  questions: GuidedDecisionQuestion[];
  recommendations: GuidedDecisionRecommendation[];
}

export interface MythFactCard {
  myth: string;
  fact: string;
  why: string;
}

export interface MythVsFactModule {
  type: 'myth_vs_fact';
  title: string;
  cards: MythFactCard[];
}

export interface ImpactSummaryModule {
  type: 'impact_summary';
  title: string;
  exposure_reduction_percent_range: string;
  co2e_saved_kg_per_month_range: string;
  explanation: string;
  assumptions: string[];
}

export interface CommunityNudgeIdea {
  idea: string;
  who_can_start_it: string;
  why_it_multiplies_impact: string;
}

export interface CommunityNudgeModule {
  type: 'community_nudge';
  title: string;
  ideas: CommunityNudgeIdea[];
  cta_text: string;
}

export type FamilyPlanModule =
  | RiskOverviewModule
  | SafeWindowTimelineModule
  | ActionChecklistModule
  | WhatIfSimulatorModule
  | HomeZonePlannerModule
  | SwapComparisonModule
  | GuidedDecisionHelperModule
  | MythVsFactModule
  | ImpactSummaryModule
  | CommunityNudgeModule;

export interface UniversalPlanEnvelope {
  meta: PlanMeta;
  modules: FamilyPlanModule[];
  follow_up_chips: string[];
}

// Community Mode Modules
export interface PledgeBoardModule {
  type: 'pledge_board';
  title: string;
  pledge_text: string;
  commitments: Array<{ id: string; text: string }>;
}

export interface WeeklyActionItem {
  id: string;
  action: string;
  owner: string;
  why: string;
}

export interface WeeklyActionPlannerModule {
  type: 'weekly_action_planner';
  title: string;
  starter_checklist: string[];
  weeks: Array<{
    label: string;
    actions: WeeklyActionItem[];
  }>;
}

export interface RosterBuilderModule {
  type: 'roster_builder';
  title: string;
  idea: string;
  sample_slots: string[];
}

export interface RulesAndReportingModule {
  type: 'rules_and_reporting';
  title: string;
  rules: string[];
  greening_ideas: string[];
  reporting_tips: string[];
}

export interface CommunityImpactModule {
  type: 'community_impact';
  title: string;
  estimate_range: string;
  explanation: string;
  assumptions: string[];
}

export interface ShareableSummaryModule {
  type: 'shareable_summary';
  title: string;
  text: string;
}

export type CommunityPlanModule =
  | PledgeBoardModule
  | WeeklyActionPlannerModule
  | RosterBuilderModule
  | RulesAndReportingModule
  | CommunityImpactModule
  | ShareableSummaryModule;

export interface UniversalCommunityEnvelope {
  meta: PlanMeta;
  modules: CommunityPlanModule[];
  follow_up_chips: string[];
}

export interface StructuredChatReply {
  answer: string;
  why_it_matters: string;
  next_step: string;
  suggested_chips: string[];
  needs_doctor: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  structured?: StructuredChatReply;
  isStreaming?: boolean;
  contextLabel?: string;
}
