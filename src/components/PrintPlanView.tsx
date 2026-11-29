import React from 'react';
import {
  ActionChecklistModule,
  ChecklistItem,
  FamilyProfile,
  SafeWindowTimelineModule,
  UniversalPlanEnvelope,
} from '../types/cleanAir';
import { LiveImpactMetrics } from '../utils/schemaValidator';
import { UI_STRINGS, getAqiBandInfo } from '../data/constants';

interface PrintPlanViewProps {
  profile: FamilyProfile;
  plan: UniversalPlanEnvelope | null;
  checkedItemIds: Set<string>;
  liveImpact: LiveImpactMetrics;
}

export const PrintPlanView: React.FC<PrintPlanViewProps> = ({
  profile,
  plan,
  checkedItemIds,
  liveImpact,
}) => {
  if (!plan) return null;
  const isHi = profile.language === 'hi';
  const t = UI_STRINGS[profile.language];
  const aqiInfo = getAqiBandInfo(profile.aqi);

  const timelineMod = plan.modules.find(
    (m) => m.type === 'safe_window_timeline'
  ) as SafeWindowTimelineModule | undefined;

  const checklistModules = plan.modules.filter(
    (m) => m.type === 'action_checklist'
  ) as ActionChecklistModule[];

  const allItems: ChecklistItem[] = checklistModules.flatMap((m) => m.items || []);
  const itemsToPrint =
    checkedItemIds.size > 0
      ? allItems.filter((item) => checkedItemIds.has(item.id))
      : allItems.slice(0, 8);

  return (
    <div className="hidden print-only print-container p-6 space-y-5 text-slate-900 bg-white">
      <div className="border-b-2 border-slate-900 pb-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">
            Clean Air Coach — {isHi ? 'परिवार स्वच्छ वायु योजना' : 'Household Clean Air Fridge Plan'}
          </h1>
          <p className="text-xs text-slate-600">
            Breathe smarter. Together. · {profile.city} · Indian AQI {profile.aqi} ({aqiInfo.labelEn})
          </p>
        </div>
        <div className="text-right text-xs">
          <div className="font-bold">
            {isHi ? 'अनुमानित PM2.5 बचाव:' : 'Est. PM2.5 Reduction:'} approx.{' '}
            {liveImpact.exposureReductionMin}–{liveImpact.exposureReductionMax}%
          </div>
          <div>
            {isHi ? 'मासिक CO₂e बचत:' : 'Est. Monthly CO₂e Saved:'} approx.{' '}
            {liveImpact.co2eSavedMin}–{liveImpact.co2eSavedMax} kg
          </div>
        </div>
      </div>

      {/* 24-Hour Safe Window Timeline */}
      {timelineMod && timelineMod.slots && (
        <div className="print-break-inside-avoid space-y-2">
          <h2 className="text-sm font-bold uppercase tracking-wider">
            {timelineMod.title}
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {timelineMod.slots.map((slot, idx) => (
              <div key={idx} className="border border-slate-300 rounded p-2 text-xs">
                <div className="font-bold">
                  {slot.time_range} — [{slot.outdoor_safety}]
                </div>
                <div className="text-slate-700">{slot.suggested_activity}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Checked Action Items */}
      <div className="print-break-inside-avoid space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider">
          {checkedItemIds.size > 0
            ? isHi
              ? `चुने गए दैनिक उपाय (${itemsToPrint.length})`
              : `My Committed Daily Actions (${itemsToPrint.length})`
            : isHi
            ? 'प्रमुख अनुशंसित उपाय'
            : 'Top Recommended Household Actions'}
        </h2>
        <div className="grid grid-cols-1 gap-2">
          {itemsToPrint.map((item) => (
            <div
              key={item.id}
              className="border border-slate-300 rounded p-2.5 text-xs flex items-start justify-between gap-4"
            >
              <div>
                <div className="font-bold">
                  [✓] {item.action}{' '}
                  <span className="font-normal text-slate-600">
                    ({item.impact_level} Impact · Cost: {item.cost} · approx. {item.estimated_effect})
                  </span>
                </div>
                <div className="text-slate-700 mt-0.5">{item.why}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Persistent Medical Safety Disclaimer */}
      <div className="pt-3 border-t border-slate-300 text-[10pt] font-medium text-slate-700">
        {t.safetyFooter}
      </div>
    </div>
  );
};
