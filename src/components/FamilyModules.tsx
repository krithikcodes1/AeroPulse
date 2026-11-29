import React, { useState } from 'react';
import {
  ActionChecklistModule,
  ChecklistItem,
  CommunityNudgeModule,
  GuidedDecisionHelperModule,
  HomeZonePlannerModule,
  ImpactSummaryModule,
  Language,
  MythVsFactModule,
  PlanMeta,
  RiskOverviewModule,
  SafeWindowTimelineModule,
  SwapComparisonModule,
  WhatIfSimulatorModule,
} from '../types/cleanAir';
import { LiveImpactMetrics } from '../utils/schemaValidator';
import { UI_STRINGS, getAqiBandInfo } from '../data/constants';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Home,
  Info,
  Leaf,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Sunrise,
  Sunset,
  TrendingDown,
  Users,
  Wind,
} from 'lucide-react';

export interface ModuleActionProps {
  meta: PlanMeta;
  language: Language;
  checkedItemIds: Set<string>;
  onToggleChecklistItem: (id: string) => void;
  activeLeverIds: Set<string>;
  onToggleLever: (id: string) => void;
  liveImpact: LiveImpactMetrics;
  onAskAiAboutModule: (moduleTitle: string, contextSummary: string) => void;
  onTakeToCommunity: (idea: string) => void;
  onMarkModuleInteracted: (moduleKey: string) => void;
}

// 1. RISK OVERVIEW MODULE
export const RiskOverviewCard: React.FC<{
  module: RiskOverviewModule;
  props: ModuleActionProps;
}> = ({ module, props }) => {
  const [showPrecautions, setShowPrecautions] = useState(true);
  const aqiInfo = getAqiBandInfo(props.meta.aqi);
  const isHi = props.language === 'hi';
  const isHighOrSevere =
    module.risk_level === 'High' ||
    module.risk_level === 'Severe' ||
    props.meta.aqi > 250;

  // SVG gauge math (0-500 scale)
  const radius = 56;
  const circumference = Math.PI * radius; // semi-circle
  const pct = Math.min(1, Math.max(0, props.meta.aqi / 500));
  const strokeDashoffset = circumference * (1 - pct);

  const plainRiskLabel = (level: string) => {
    if (level === 'Severe') return isHi ? 'बहुत अधिक खतरा (Severe)' : 'Very High Health Risk';
    if (level === 'High') return isHi ? 'अधिक सावधानी जरूरी (High)' : 'High Caution Needed';
    if (level === 'Moderate') return isHi ? 'थोड़ी सावधानी रखें (Moderate)' : 'Moderate Caution';
    return isHi ? 'कम खतरा (Low)' : 'Low Risk Today';
  };

  return (
    <div
      className={`rounded-2xl border p-5 transition-colors ${
        isHighOrSevere
          ? 'bg-red-50/60 dark:bg-red-950/25 border-red-300 dark:border-red-900/70'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="relative w-36 h-24 flex flex-col items-center justify-end shrink-0">
            <svg viewBox="0 0 140 85" className="w-36 h-24 overflow-visible">
              <path
                d="M 14 72 A 56 56 0 0 1 126 72"
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                strokeLinecap="round"
                className="text-slate-200 dark:text-slate-800"
              />
              <path
                d="M 14 72 A 56 56 0 0 1 126 72"
                fill="none"
                stroke={aqiInfo.hex}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute bottom-1 text-center">
              <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white leading-none">
                {props.meta.aqi}
              </div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-0.5">
                {isHi ? 'हवा का स्कोर (0-500)' : 'Air Score (0-500)'}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-bold border ${aqiInfo.badgeBgClass} ${aqiInfo.badgeTextClass}`}
              >
                <Wind className="w-4 h-4" />
                <span>
                  {props.meta.city} · {isHi ? aqiInfo.labelHi : aqiInfo.labelEn}
                </span>
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-bold border ${
                  isHighOrSevere
                    ? 'bg-red-100 dark:bg-red-950 text-red-900 dark:text-red-200 border-red-300 dark:border-red-800'
                    : 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-800'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>{plainRiskLabel(module.risk_level)}</span>
              </span>
            </div>
            <p className="text-base text-slate-800 dark:text-slate-100 leading-relaxed max-w-2xl">
              {module.summary}
            </p>
          </div>
        </div>
      </div>

      {module.vulnerable_members_note && (
        <div className="mt-4 p-4 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
            {module.vulnerable_members_note}
          </p>
        </div>
      )}

      {module.key_precautions && module.key_precautions.length > 0 && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => {
              setShowPrecautions(!showPrecautions);
              props.onMarkModuleInteracted('risk_overview');
            }}
            aria-expanded={showPrecautions}
            className="flex items-center justify-between w-full text-left text-sm font-bold text-slate-800 dark:text-slate-200 py-2 hover:text-teal-700 cursor-pointer"
          >
            <span>
              {isHi
                ? `आज घर के सदस्यों के लिए सबसे जरूरी सावधानियां (${module.key_precautions.length})`
                : `Most Important Safety Steps for Your Family Today (${module.key_precautions.length})`}
            </span>
            {showPrecautions ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          {showPrecautions && (
            <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {module.key_precautions.map((prec, idx) => (
                <li
                  key={idx}
                  className="text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-3 flex items-start gap-2.5 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                  <span>{prec}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

// 2. SAFE WINDOW TIMELINE MODULE
export const SafeWindowTimelineCard: React.FC<{
  module: SafeWindowTimelineModule;
  props: ModuleActionProps;
}> = ({ module, props }) => {
  const currentHour = new Date().getHours();
  const findCurrentSlotIndex = () => {
    if (!module.slots || module.slots.length === 0) return 0;
    const idx = Math.min(module.slots.length - 1, Math.floor(currentHour / (24 / module.slots.length)));
    return idx;
  };

  const [selectedIdx, setSelectedIdx] = useState<number>(findCurrentSlotIndex());
  const currentIdx = findCurrentSlotIndex();
  const isHi = props.language === 'hi';
  const activeSlot = module.slots?.[selectedIdx] || module.slots?.[0];

  const getSafetyStyle = (safety: 'Avoid' | 'Limit' | 'OK') => {
    if (safety === 'Avoid') {
      return {
        shortLabel: isHi ? 'बाहर न जाएं' : 'Stay Indoors',
        label: isHi ? 'बाहर जाने से बचें (Stay Indoors)' : 'Stay Indoors — Heavy Smog Outside',
        icon: AlertTriangle,
        bg: 'bg-red-50 dark:bg-red-950/50 border-red-300 dark:border-red-800 text-red-900 dark:text-red-200',
      };
    }
    if (safety === 'Limit') {
      return {
        shortLabel: isHi ? 'सावधानी रखें' : 'Be Careful',
        label: isHi ? 'केवल जरूरी काम से बाहर जाएं (Be Careful)' : 'Go Out Only if Needed (Wear Mask)',
        icon: Clock,
        bg: 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200',
      };
    }
    return {
      shortLabel: isHi ? 'बेहतर समय' : 'Better Air',
      label: isHi ? 'हवा थोड़ी साफ रहती है (Better Time)' : 'Better Time for Short Walk or Opening Windows',
      icon: CheckCircle2,
      bg: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200',
    };
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        {isHi
          ? 'नीचे दिए गए किसी भी समय पर टैप करें और जानें कि उस समय खिड़कियां खोलना या बाहर टहलना सुरक्षित है या नहीं। (यह सामान्य सर्दियों का पैटर्न है)'
          : 'Tap any time of day below to check if it is safe to go for a walk or open your windows briefly. (Based on usual daily smog patterns)'}
      </p>

      {/* Horizontal 24-hour strip */}
      <div
        role="tablist"
        aria-label={module.title}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5"
      >
        {(module.slots || []).map((slot, idx) => {
          const style = getSafetyStyle(slot.outdoor_safety);
          const Icon = style.icon;
          const isSelected = idx === selectedIdx;
          const isNow = idx === currentIdx;

          return (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setSelectedIdx(idx);
                props.onMarkModuleInteracted('safe_window_timeline');
              }}
              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer min-h-[92px] flex flex-col justify-between ${
                style.bg
              } ${
                isSelected
                  ? 'ring-2 ring-teal-600 dark:ring-teal-400 shadow-xs'
                  : 'opacity-85 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-sm font-bold tabular-nums">{slot.time_range}</span>
                {isNow && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-900 text-white dark:bg-white dark:text-slate-900">
                    {isHi ? 'अभी' : 'Now'}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-xs font-bold truncate">{style.shortLabel}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Detail Box for selected slot */}
      {activeSlot && (
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                {activeSlot.time_range}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-sm font-bold text-teal-700 dark:text-teal-300">
                {getSafetyStyle(activeSlot.outdoor_safety).label}
              </span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong className="text-slate-900 dark:text-white">
                {isHi ? 'ऐसा क्यों:' : 'Why:'}
              </strong>{' '}
              {activeSlot.reason}
            </p>
          </div>
          <div className="sm:text-right shrink-0 bg-white dark:bg-slate-900 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isHi ? 'इस समय क्या करें:' : 'What to do at this time:'}
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {activeSlot.suggested_activity}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 3. ACTION CHECKLIST MODULE
export const ActionChecklistCard: React.FC<{
  module: ActionChecklistModule;
  props: ModuleActionProps;
}> = ({ module, props }) => {
  const [filter, setFilter] = useState<'all' | 'free' | 'high' | 'easy'>('all');
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});
  const t = UI_STRINGS[props.language];
  const isHi = props.language === 'hi';

  const filteredItems = (module.items || []).filter((item) => {
    if (filter === 'free') return item.cost === 'Free';
    if (filter === 'high') return item.impact_level === 'High';
    return true;
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (filter === 'easy') {
      const order = { Easy: 0, Moderate: 1, Hard: 2 };
      return (order[a.effort] ?? 1) - (order[b.effort] ?? 1);
    }
    const impactOrder = { High: 0, Medium: 1, Low: 2 };
    return (impactOrder[a.impact_level] ?? 1) - (impactOrder[b.impact_level] ?? 1);
  });

  const renderImpactBadge = (level: 'High' | 'Medium' | 'Low') => {
    if (level === 'High') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="w-4 h-4" />
          <span>{isHi ? 'सबसे ज्यादा फायदेमंद (Big Benefit)' : 'Big Health Benefit'}</span>
        </span>
      );
    }
    if (level === 'Medium') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300">
          <TrendingDown className="w-4 h-4" />
          <span>{isHi ? 'अच्छा फायदा (Good Benefit)' : 'Good Benefit'}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-400">
        <Info className="w-4 h-4" />
        <span>{isHi ? 'सहायक उपाय (Helpful Extra)' : 'Helpful Extra'}</span>
      </span>
    );
  };

  const renderPlainCost = (cost: string) => {
    if (cost === 'Free') return isHi ? 'मुफ्त (₹0)' : 'Free (₹0)';
    if (cost === 'Low') return isHi ? 'कम खर्च' : 'Low Cost';
    if (cost === 'Medium') return isHi ? 'मध्यम खर्च' : 'Medium Cost';
    return isHi ? 'अधिक खर्च' : 'Higher Cost';
  };

  const renderTipCard = (item: ChecklistItem) => {
    const isChecked = props.checkedItemIds.has(item.id);
    const isExpanded = !!expandedSteps[item.id];

    return (
      <div
        key={item.id}
        className={`rounded-xl border p-4 transition-all ${
          isChecked
            ? 'bg-teal-50/60 dark:bg-teal-950/35 border-teal-600'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2 flex-1">
            {/* Simple plain metadata line */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              {renderImpactBadge(item.impact_level)}
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {t.approxLabel} {item.estimated_effect}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {isHi ? 'खर्च:' : 'Cost:'}{' '}
                <strong className="text-slate-900 dark:text-white">{renderPlainCost(item.cost)}</strong>
              </span>
            </div>

            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
              {item.action}
            </h4>

            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong className="text-slate-900 dark:text-white">{t.whyItMatters}</strong>{' '}
              {item.why}
            </p>
          </div>

          {/* Large, Easy-to-Tap Checkbox Button */}
          <button
            type="button"
            role="checkbox"
            aria-checked={isChecked}
            onClick={() => {
              props.onToggleChecklistItem(item.id);
              props.onMarkModuleInteracted(`action_checklist_${module.category}`);
            }}
            className={`px-4 py-2.5 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-colors min-h-[46px] ${
              isChecked
                ? 'bg-teal-700 text-white border-teal-700'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-700 hover:border-teal-600'
            }`}
          >
            <span
              className={`w-5 h-5 rounded flex items-center justify-center border ${
                isChecked
                  ? 'bg-white text-teal-700 border-white'
                  : 'bg-white dark:bg-slate-900 border-slate-400 dark:border-slate-500'
              }`}
            >
              {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </span>
            <span>{isChecked ? (isHi ? 'चुना गया ✓' : 'Chosen ✓') : t.illDoThis}</span>
          </button>
        </div>

        {/* Step-by-step instructions expander */}
        {item.steps && item.steps.length > 0 && (
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                setExpandedSteps((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
              }
              aria-expanded={isExpanded}
              className="text-sm font-bold text-teal-700 dark:text-teal-300 hover:underline flex items-center gap-1.5 cursor-pointer"
            >
              <span>{t.showMeHow}</span>
              {isExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {item.effort === 'Easy'
                ? isHi
                  ? 'करने में बहुत आसान'
                  : 'Very Easy to Do'
                : isHi
                ? `मेहनत: ${item.effort}`
                : `Effort: ${item.effort}`}
            </span>
          </div>
        )}

        {isExpanded && item.steps && (
          <ol className="mt-3 space-y-2 pl-5 list-decimal text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl leading-relaxed">
            {item.steps.map((step, sIdx) => (
              <li key={sIdx}>{step}</li>
            ))}
          </ol>
        )}
      </div>
    );
  };

  const isRoutine = module.category === 'routine';
  const morningItems = sortedItems.filter(
    (i) => !i.time_slot || i.time_slot.toLowerCase() === 'morning'
  );
  const afternoonItems = sortedItems.filter(
    (i) => i.time_slot && i.time_slot.toLowerCase() === 'afternoon'
  );
  const eveningItems = sortedItems.filter(
    (i) => i.time_slot && i.time_slot.toLowerCase() === 'evening'
  );

  return (
    <div className="space-y-4">
      {/* Simple Filter Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Filter tips"
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
        >
          {(
            [
              { id: 'all', label: t.filterAll },
              { id: 'free', label: t.filterFree },
              { id: 'high', label: t.filterHighImpact },
              { id: 'easy', label: t.filterEasy },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[38px] ${
                filter === f.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {sortedItems.length === 0 ? (
        <div className="p-6 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-sm text-slate-600">
          {isHi
            ? 'इस श्रेणी में कोई उपाय नहीं है। कृपया "सभी उपाय दिखाएं" पर टैप करें।'
            : 'No steps match this filter. Tap "Show All Steps" above.'}
        </div>
      ) : isRoutine && (afternoonItems.length > 0 || eveningItems.length > 0) ? (
        <div className="space-y-6">
          {morningItems.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-800 dark:text-amber-300">
                <Sunrise className="w-5 h-5" />
                <span>{isHi ? 'सुबह क्या करें (Morning)' : 'In the Morning'}</span>
              </div>
              <div className="grid grid-cols-1 gap-3.5">{morningItems.map(renderTipCard)}</div>
            </div>
          )}
          {afternoonItems.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-sky-800 dark:text-sky-300">
                <Sun className="w-5 h-5" />
                <span>{isHi ? 'दोपहर में क्या करें (Afternoon)' : 'In the Afternoon'}</span>
              </div>
              <div className="grid grid-cols-1 gap-3.5">{afternoonItems.map(renderTipCard)}</div>
            </div>
          )}
          {eveningItems.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-indigo-800 dark:text-indigo-300">
                <Sunset className="w-5 h-5" />
                <span>{isHi ? 'शाम और रात को क्या करें (Evening)' : 'In the Evening & Night'}</span>
              </div>
              <div className="grid grid-cols-1 gap-3.5">{eveningItems.map(renderTipCard)}</div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">{sortedItems.map(renderTipCard)}</div>
      )}
    </div>
  );
};

// 4. WHAT-IF SIMULATOR MODULE (Plain language: "Try Changes & See How Much Smoke You Block")
export const WhatIfSimulatorCard: React.FC<{
  module: WhatIfSimulatorModule;
  props: ModuleActionProps;
}> = ({ module, props }) => {
  const isHi = props.language === 'hi';
  const levers = module.levers || [];

  let remaining = 1.0;
  let monthlyCo2e = 0;
  for (const lever of levers) {
    if (props.activeLeverIds.has(lever.id)) {
      const r = Math.min(0.65, Math.max(0.05, (Number(lever.exposure_reduction_pct) || 15) / 100));
      remaining *= 1 - r;
      monthlyCo2e += Number(lever.co2e_kg_month) || 0;
    }
  }
  const combinedReductionPct = Math.round((1 - remaining) * 100);
  const afterExposurePct = Math.max(15, 100 - combinedReductionPct);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        {isHi
          ? 'नीचे दिए गए किसी भी बदलाव को चालू (ON) करके देखें कि उससे आपके घर के अंदर धुआं और धूल कितनी कम हो सकती है:'
          : 'Tap any option below to see how much indoor smoke and dust you can block before spending money:'}
      </p>

      {/* Simple Before vs After Bar Visual */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3.5">
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm font-bold">
            <span className="text-slate-700 dark:text-slate-300">
              {isHi ? 'अभी घर में आने वाला धुआं और धूल' : 'Smoke & Dust Reaching You Today'}
            </span>
            <span className="tabular-nums text-slate-900 dark:text-white">100%</span>
          </div>
          <div className="w-full h-3.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div className="h-full bg-red-500 w-full rounded-full" />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-sm font-bold">
            <span className="text-teal-800 dark:text-teal-300">
              {isHi
                ? 'नीचे चुने गए बदलावों के बाद'
                : 'Smoke & Dust Left After Your Changes'}
            </span>
            <span className="tabular-nums text-teal-800 dark:text-teal-300">
              {afterExposurePct}% ({isHi ? `लगभग ${combinedReductionPct}% कम धुआं` : `roughly ${combinedReductionPct}% cleaner air`})
            </span>
          </div>
          <div className="w-full h-3.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              style={{ width: `${afterExposurePct}%` }}
              className="h-full bg-teal-600 transition-all duration-300 rounded-full"
            />
          </div>
        </div>
      </div>

      {/* Levers Toggles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {levers.map((lever) => {
          const active = props.activeLeverIds.has(lever.id);
          return (
            <button
              key={lever.id}
              type="button"
              role="switch"
              aria-checked={active}
              onClick={() => {
                props.onToggleLever(lever.id);
                props.onMarkModuleInteracted('what_if_simulator');
              }}
              className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                active
                  ? 'bg-teal-50/80 dark:bg-teal-950/50 border-teal-600 ring-1 ring-teal-600'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <div className="space-y-1.5">
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {lever.label}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {lever.description}
                </p>
                <div className="text-xs font-bold text-teal-700 dark:text-teal-300 pt-1">
                  {isHi
                    ? `लगभग ${lever.exposure_reduction_pct}% कम धूल/धुआं · अनुमानित खर्च: ${lever.cost_inr_estimate}`
                    : `Blocks roughly ${lever.exposure_reduction_pct}% dust/smoke · Est. cost: ${lever.cost_inr_estimate}`}
                </div>
              </div>
              <div
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 mt-1 ${
                  active ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    active ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// 5. HOME ZONE PLANNER MODULE (Room-by-Room Guide)
export const HomeZonePlannerCard: React.FC<{
  module: HomeZonePlannerModule;
  props: ModuleActionProps;
}> = ({ module, props }) => {
  const [selectedZoneIdx, setSelectedZoneIdx] = useState(0);
  const zones = module.zones || [];
  const activeZone = zones[selectedZoneIdx] || zones[0];
  const isHi = props.language === 'hi';

  const translateZoneName = (zone: string) => {
    if (!isHi) return zone;
    if (zone === 'Bedroom') return 'सोने का कमरा (Bedroom)';
    if (zone === 'Kitchen') return 'रसोई घर (Kitchen)';
    if (zone === 'Living room') return 'बैठक / हॉल (Living Room)';
    if (zone === "Kids' room") return 'बच्चों का कमरा (Kids Room)';
    if (zone === 'Entrance') return 'मुख्य दरवाजा (Entrance)';
    return zone;
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        {isHi
          ? 'अपने घर के किसी भी कमरे पर टैप करें और देखें कि वहां की हवा साफ रखने के लिए क्या करें:'
          : 'Tap any room in your home below to see simple ways to keep that room free of smoke and dust:'}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Room buttons */}
        <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5">
          {zones.map((z, idx) => {
            const isSelected = idx === selectedZoneIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSelectedZoneIdx(idx);
                  props.onMarkModuleInteracted('home_zone_planner');
                }}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[88px] ${
                  isSelected
                    ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-teal-500'
                }`}
              >
                <Home className={`w-5 h-5 ${isSelected ? 'text-teal-100' : 'text-teal-600'}`} />
                <div>
                  <div className="text-sm font-bold mt-2">{translateZoneName(z.zone)}</div>
                  <div
                    className={`text-xs ${
                      isSelected ? 'text-teal-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {z.quick_fixes?.length || 0} {isHi ? 'आसान उपाय' : 'easy tips'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Room Details */}
        {activeZone && (
          <div className="lg:col-span-7 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2.5">
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                {translateZoneName(activeZone.zone)}
              </h4>
            </div>

            <div className="space-y-1.5">
              <div className="text-sm font-bold text-red-700 dark:text-red-400">
                {isHi ? 'इस कमरे में धुआं या धूल कहां से आती है:' : 'Where dust or smoke comes from in this room:'}
              </div>
              <ul className="list-disc pl-5 text-sm text-slate-700 dark:text-slate-200 space-y-1">
                {(activeZone.top_risks || []).map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-1">
              <div className="text-sm font-bold text-teal-800 dark:text-teal-300">
                {isHi ? 'आसान समाधान:' : 'What you can do today:'}
              </div>
              <div className="space-y-2.5">
                {(activeZone.quick_fixes || []).map((qf, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {qf.fix}
                      </span>
                      <span className="text-xs font-semibold text-teal-700 dark:text-teal-300 shrink-0">
                        {qf.cost === 'Free' ? (isHi ? 'मुफ्त (₹0)' : 'Free (₹0)') : qf.cost}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{qf.why}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// 6. SWAP COMPARISON MODULE
export const SwapComparisonCard: React.FC<{
  module: SwapComparisonModule;
  props: ModuleActionProps;
}> = ({ module, props }) => {
  const isHi = props.language === 'hi';
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {(module.comparisons || []).map((comp, idx) => (
        <div
          key={idx}
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between space-y-3"
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-red-50/70 dark:bg-red-950/30 border border-red-200/70 dark:border-red-900/50">
              <div className="text-xs font-bold text-red-700 dark:text-red-400">
                {isHi ? 'पुरानी आदत' : 'Usual Habit'}
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1">
                {comp.current_habit}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                {isHi ? 'बेहतर आदत' : 'Better Choice'}
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1">
                {comp.greener_alternative}
              </div>
            </div>
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{comp.why}</p>

          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span className="text-teal-700 dark:text-teal-300">
              {comp.exposure_or_emission_change}
            </span>
            <span>{comp.monthly_cost_change}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

// 7. GUIDED DECISION HELPER MODULE
export const GuidedDecisionHelperCard: React.FC<{
  module: GuidedDecisionHelperModule;
  props: ModuleActionProps;
}> = ({ module, props }) => {
  const questions = module.questions || [];
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const isHi = props.language === 'hi';

  const selectedValues = Object.values(answers);
  const matchedRec =
    (module.recommendations || []).find((rec) =>
      selectedValues.some(
        (ans) =>
          ans.toLowerCase().includes((rec.match_option || '').toLowerCase()) ||
          (rec.match_option || '').toLowerCase().includes(ans.toLowerCase())
      )
    ) || module.recommendations?.[0];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {questions.map((q, qIdx) => (
          <div
            key={q.id || qIdx}
            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2.5"
          >
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {qIdx + 1}. {q.question}
            </div>
            <div className="flex flex-wrap gap-2">
              {(q.options || []).map((opt) => {
                const isSelected = answers[q.id] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, [q.id]: opt }));
                      props.onMarkModuleInteracted(`decision_${module.topic}`);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer min-h-[40px] ${
                      isSelected
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-teal-500'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {matchedRec && (
        <div className="p-4 rounded-xl bg-teal-50/70 dark:bg-teal-950/35 border border-teal-300 dark:border-teal-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
              {isHi ? 'आपके लिए सबसे सही सुझाव' : 'Best Choice for Your Family'}
            </span>
            {Object.keys(answers).length > 0 && (
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isHi ? 'फिर से चुनें' : 'Start Over'}</span>
              </button>
            )}
          </div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            {matchedRec.recommendation}
          </h4>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{matchedRec.why}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            <div className="text-sm space-y-1">
              <div className="font-bold text-emerald-800 dark:text-emerald-400">
                {isHi ? 'खरीदते समय क्या देखें:' : 'What to look for:'}
              </div>
              <ul className="list-disc pl-5 text-slate-700 dark:text-slate-200 space-y-1">
                {(matchedRec.what_to_look_for || []).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="text-sm space-y-1">
              <div className="font-bold text-red-700 dark:text-red-400">
                {isHi ? 'किन चीजों से बचें:' : 'What to avoid:'}
              </div>
              <ul className="list-disc pl-5 text-slate-700 dark:text-slate-200 space-y-1">
                {(matchedRec.what_to_avoid || []).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 8. MYTH VS FACT MODULE
export const MythVsFactCard: React.FC<{
  module: MythVsFactModule;
  props: ModuleActionProps;
}> = ({ module, props }) => {
  const [flippedIndices, setFlippedIndices] = useState<Record<number, boolean>>({});
  const isHi = props.language === 'hi';

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600 dark:text-slate-300">
        {isHi
          ? 'अक्सर लोग प्रदूषण के बारे में इन गलतफहमियों पर विश्वास कर लेते हैं। सच जानने के लिए किसी भी कार्ड पर टैप करें:'
          : 'Many people believe these common misunderstandings about smog. Tap any card below to see the real truth:'}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {(module.cards || []).map((card, idx) => {
          const isFlipped = !!flippedIndices[idx];
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setFlippedIndices((prev) => ({ ...prev, [idx]: !prev[idx] }));
                props.onMarkModuleInteracted('myth_vs_fact');
              }}
              className={`text-left p-4 rounded-xl border transition-all cursor-pointer min-h-[160px] flex flex-col justify-between ${
                isFlipped
                  ? 'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-500 dark:border-emerald-700'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 hover:border-teal-500'
              }`}
            >
              {!isFlipped ? (
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase text-red-700 dark:text-red-400">
                    {isHi ? 'गलतफहमी (Myth)' : 'Common Misbelief'}
                  </span>
                  <p className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    “{card.myth}”
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase text-emerald-800 dark:text-emerald-400">
                    {isHi ? 'सच्चाई (Real Truth)' : 'The Real Truth'}
                  </span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {card.fact}
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    {card.why}
                  </p>
                </div>
              )}

              <div className="text-xs font-bold text-teal-700 dark:text-teal-300 pt-3">
                {isFlipped
                  ? isHi
                    ? '← वापस पलटें'
                    : '← Tap to flip back'
                  : isHi
                  ? 'सच्चाई जानने के लिए यहां टैप करें →'
                  : 'Tap here to see the truth →'}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// 9. IMPACT SUMMARY DASHBOARD MODULE (Plain language, senior-friendly)
export const ImpactSummaryCard: React.FC<{
  module: ImpactSummaryModule;
  props: ModuleActionProps;
}> = ({ module, props }) => {
  const [showAssumptions, setShowAssumptions] = useState(false);
  const { liveImpact } = props;
  const isHi = props.language === 'hi';

  const avgReduction = Math.round(
    (liveImpact.exposureReductionMin + liveImpact.exposureReductionMax) / 2
  );
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.min(1, avgReduction / 100));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Less Harmful Smoke & Dust Breathed In */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-24 h-24 -rotate-90">
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
                className="text-slate-200 dark:text-slate-700"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#0d9488"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute text-center">
              <div className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                {liveImpact.adoptedTipsCount > 0 || liveImpact.activeLeversCount > 0
                  ? `${liveImpact.exposureReductionMin}–${liveImpact.exposureReductionMax}%`
                  : '0%'}
              </div>
              <div className="text-[11px] text-slate-500">
                {isHi ? 'कम धुआं' : 'less smoke'}
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {isHi
                ? 'सांस में जाने वाले धुएं और धूल में कमी'
                : 'Less Smoke & Dust Breathed In'}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              {isHi
                ? `सभी उपाय अपनाने पर: लगभग ${module.exposure_reduction_percent_range}`
                : `If you follow all steps: roughly ${module.exposure_reduction_percent_range}`}
            </div>
            <div className="text-xs font-bold text-teal-700 dark:text-teal-300 pt-0.5 tabular-nums">
              ~{liveImpact.cleanerAirHoursPerWeek}{' '}
              {isHi ? 'घंटे हर हफ्ते साफ हवा' : 'hours of cleaner breathing per week'}
            </div>
          </div>
        </div>

        {/* Card 2: Smoke & Vehicle Pollution Prevented */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-3">
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {isHi ? 'हर महीने रोका गया धुआं और प्रदूषण' : 'Monthly Smoke & Pollution Prevented'}
            </div>
            <div className="text-xl font-bold tabular-nums text-teal-700 dark:text-teal-300 mt-1">
              {liveImpact.co2eSavedMin}–{liveImpact.co2eSavedMax} kg
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              {isHi
                ? `पूरी योजना से बचत: लगभग ${module.co2e_saved_kg_per_month_range}`
                : `Full plan savings: roughly ${module.co2e_saved_kg_per_month_range}`}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                style={{
                  width: `${Math.min(100, Math.max(8, liveImpact.co2eSavedMax * 2))}%`,
                }}
                className="h-full bg-emerald-600 transition-all duration-300 rounded-full"
              />
            </div>
            <div className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold flex items-center gap-1.5 tabular-nums">
              <Leaf className="w-4 h-4 shrink-0" />
              <span>
                {isHi
                  ? `लगभग ${liveImpact.treeSeedlingsEquivalent} नए पेड़ लगाने के बराबर फायदा`
                  : `Like planting roughly ${liveImpact.treeSeedlingsEquivalent} young trees`}
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Chosen Daily Steps */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-3">
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {isHi ? 'आपके द्वारा चुने गए उपाय' : 'Daily Steps You Selected'}
            </div>
            <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-1">
              {liveImpact.adoptedTipsCount}{' '}
              <span className="text-base font-normal text-slate-500">
                / {liveImpact.totalTips}
              </span>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              {isHi
                ? 'जैसे-जैसे आप ऊपर सूची में उपाय चुनते हैं, यह अनुमान अपने-आप अपडेट होता है।'
                : 'Updates automatically as you tick "I\'ll do this" on the steps above.'}
            </div>
          </div>

          <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              style={{ width: `${liveImpact.completionPct}%` }}
              className="h-full bg-teal-600 transition-all duration-300 rounded-full"
            />
          </div>
        </div>
      </div>

      {/* How we estimated this expander */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <button
          type="button"
          onClick={() => setShowAssumptions(!showAssumptions)}
          aria-expanded={showAssumptions}
          className="w-full flex items-center justify-between text-left text-sm font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Info className="w-4 h-4 text-teal-600 shrink-0" />
            <span>
              {isHi
                ? 'हमने यह हिसाब कैसे लगाया? (सरल जानकारी)'
                : 'How we calculated these numbers (In simple words)'}
            </span>
          </span>
          {showAssumptions ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showAssumptions && (
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-200 space-y-2 leading-relaxed">
            <p>{module.explanation}</p>
            {module.assumptions && module.assumptions.length > 0 && (
              <ul className="list-disc pl-5 space-y-1">
                {module.assumptions.map((a, idx) => (
                  <li key={idx}>{a}</li>
                ))}
              </ul>
            )}
            <p className="italic text-slate-500 text-xs">
              {isHi
                ? 'नोट: ये संख्याएं एक सरल अनुमान हैं और आपके घर के कमरों व बाहरी मौसम पर निर्भर करती हैं।'
                : 'Note: These numbers are approximate estimates and depend on your room size, windows, and daily weather.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// 10. COMMUNITY NUDGE MODULE
export const CommunityNudgeCard: React.FC<{
  module: CommunityNudgeModule;
  props: ModuleActionProps;
}> = ({ module, props }) => {
  const isHi = props.language === 'hi';
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {(module.ideas || []).map((item, idx) => (
        <div
          key={idx}
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 flex flex-col justify-between space-y-3"
        >
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-teal-700 dark:text-teal-300">
              {isHi ? 'कौन शुरू कर सकता है:' : 'Who can start this:'} {item.who_can_start_it}
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              {item.idea}
            </h4>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {item.why_it_multiplies_impact}
            </p>
          </div>

          <button
            type="button"
            onClick={() => props.onTakeToCommunity(item.idea)}
            className="w-full py-2.5 px-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px]"
          >
            <Users className="w-4 h-4" />
            <span>{isHi ? 'पड़ोसियों के लिए योजना बनाएं' : 'Plan This With Neighbors'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

// MODULE REGISTRY MAP
export const FAMILY_MODULE_REGISTRY: Record<
  string,
  React.FC<{ module: any; props: ModuleActionProps }>
> = {
  risk_overview: RiskOverviewCard,
  safe_window_timeline: SafeWindowTimelineCard,
  action_checklist: ActionChecklistCard,
  what_if_simulator: WhatIfSimulatorCard,
  home_zone_planner: HomeZonePlannerCard,
  swap_comparison: SwapComparisonCard,
  guided_decision_helper: GuidedDecisionHelperCard,
  myth_vs_fact: MythVsFactCard,
  impact_summary: ImpactSummaryCard,
  community_nudge: CommunityNudgeCard,
};
