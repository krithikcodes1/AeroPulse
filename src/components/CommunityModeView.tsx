import React, { useState } from 'react';
import {
  CommunityImpactModule,
  CommunityPlanModule,
  CommunityProfile,
  PledgeBoardModule,
  RosterBuilderModule,
  RulesAndReportingModule,
  ShareableSummaryModule,
  UniversalCommunityEnvelope,
  WeeklyActionPlannerModule,
} from '../types/cleanAir';
import { INDIAN_CITIES, LOADING_MESSAGES, getAqiBandInfo } from '../data/constants';
import {
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Leaf,
  MessageSquarePlus,
  Plus,
  Printer,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';

interface CommunityModeViewProps {
  communityProfile: CommunityProfile;
  onChangeProfile: (updated: CommunityProfile) => void;
  communityPlan: UniversalCommunityEnvelope | null;
  onGenerateCommunityPlan: (profile: CommunityProfile) => void;
  isLoading: boolean;
  error: string | null;
  onAskAi: (title: string, context: string) => void;
}

export const CommunityModeView: React.FC<CommunityModeViewProps> = ({
  communityProfile,
  onChangeProfile,
  communityPlan,
  onGenerateCommunityPlan,
  isLoading,
  error,
  onAskAi,
}) => {
  const isHi = communityProfile.language === 'hi';
  const aqiInfo = getAqiBandInfo(communityProfile.aqi);

  // Shared in-memory states for interactive community modules
  const [signedCommitments, setSignedCommitments] = useState<Set<string>>(new Set());
  const [hasUserSignedPledge, setHasUserSignedPledge] = useState(false);
  const [completedWeeklyTasks, setCompletedWeeklyTasks] = useState<Set<string>>(new Set());
  const [completedStarterItems, setCompletedStarterItems] = useState<Set<number>>(new Set());
  const [activeWeekIdx, setActiveWeekIdx] = useState(0);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'rules' | 'greening' | 'reporting'>('rules');

  // Editable in-memory roster rows
  const [rosterRows, setRosterRows] = useState<
    Array<{ id: string; slot: string; route: string; coordinator: string; seats: string }>
  >([
    {
      id: '1',
      slot: '08:00 AM Morning Drop',
      route: 'Gate 1 → Metro Station / Cyber Hub',
      coordinator: 'Block A Volunteer',
      seats: '4 seats',
    },
    {
      id: '2',
      slot: '08:30 AM School Pool',
      route: 'Tower C → DPS / Central School Corridor',
      coordinator: 'Parent Group Lead',
      seats: '6 seats',
    },
    {
      id: '3',
      slot: '06:30 PM Evening Return',
      route: 'Metro Gate 2 → Main Society Entrance',
      coordinator: 'RWA Transit Desk',
      seats: '4 seats',
    },
  ]);

  const [newSlot, setNewSlot] = useState('');
  const [newRoute, setNewRoute] = useState('');
  const [newCoordinator, setNewCoordinator] = useState('');

  const handleAddRosterRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlot.trim() || !newRoute.trim()) return;
    setRosterRows((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        slot: newSlot.trim(),
        route: newRoute.trim(),
        coordinator: newCoordinator.trim() || (isHi ? 'निवासी स्वयंसेवक' : 'Resident Volunteer'),
        seats: '3-4 seats',
      },
    ]);
    setNewSlot('');
    setNewRoute('');
    setNewCoordinator('');
  };

  const handleCopySummary = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedWhatsApp(true);
      setTimeout(() => setCopiedWhatsApp(false), 2500);
    } catch {
      setCopiedWhatsApp(true);
    }
  };

  // Renderers for the 6 Community Mode modules
  const renderPledgeBoard = (mod: PledgeBoardModule) => {
    const baseDemoSignatures = Math.max(12, Math.round(communityProfile.memberCount * 0.28));
    const totalSigned = baseDemoSignatures + (hasUserSignedPledge ? 1 : 0);

    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{mod.title}</h3>
          <span className="text-xs font-semibold text-teal-700 dark:text-teal-300 tabular-nums">
            {totalSigned} {isHi ? 'निवासियों ने हस्ताक्षर किए (डेमो काउंटर)' : 'residents signed (in-memory demo)'}
          </span>
        </div>

        <blockquote className="p-4 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800/80 text-sm font-medium text-slate-800 dark:text-slate-200">
          “{mod.pledge_text}”
        </blockquote>

        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {isHi ? 'शपथ के लिए अपनी प्रतिबद्धताएं चुनें:' : 'Tick commitments to sign the community pledge:'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(mod.commitments || []).map((c) => {
              const checked = signedCommitments.has(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => {
                    const next = new Set(signedCommitments);
                    if (next.has(c.id)) next.delete(c.id);
                    else next.add(c.id);
                    setSignedCommitments(next);
                    if (next.size > 0) setHasUserSignedPledge(true);
                  }}
                  className={`text-left p-3 rounded-xl border text-xs font-medium flex items-start gap-2.5 cursor-pointer transition-colors ${
                    checked
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-teal-500'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 mt-0.5 ${
                      checked ? 'bg-white text-teal-700 border-white' : 'border-slate-400'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span>{c.text}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderWeeklyActionPlanner = (mod: WeeklyActionPlannerModule) => {
    const weeks = mod.weeks || [];
    const currentWeek = weeks[activeWeekIdx] || weeks[0];
    const allTasks = weeks.flatMap((w) => w.actions || []);
    const progressPct =
      allTasks.length > 0
        ? Math.round((completedWeeklyTasks.size / allTasks.length) * 100)
        : 0;

    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{mod.title}</h3>
          <span className="text-xs font-semibold text-teal-700 dark:text-teal-300 tabular-nums">
            {completedWeeklyTasks.size} / {allTasks.length} {isHi ? 'कार्य पूरे' : 'actions completed'} ({progressPct}%)
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            style={{ width: `${progressPct}%` }}
            className="h-full bg-teal-600 transition-all duration-300"
          />
        </div>

        {/* Week tabs */}
        {weeks.length > 0 && (
          <div
            role="tablist"
            className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          >
            {weeks.map((w, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={idx === activeWeekIdx}
                onClick={() => setActiveWeekIdx(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  idx === activeWeekIdx
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>
        )}

        {/* Active week tasks */}
        {currentWeek && (
          <div className="space-y-2.5">
            {(currentWeek.actions || []).map((act) => {
              const done = completedWeeklyTasks.has(act.id);
              return (
                <div
                  key={act.id}
                  className={`p-3.5 rounded-xl border transition-colors flex items-start justify-between gap-3 ${
                    done
                      ? 'bg-teal-50/50 dark:bg-teal-950/30 border-teal-500/70'
                      : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {isHi ? 'जिम्मेदार (Owner):' : 'Owner:'}{' '}
                      <strong className="text-teal-700 dark:text-teal-300 uppercase">
                        {act.owner}
                      </strong>
                    </div>
                    <div
                      className={`text-sm font-bold text-slate-900 dark:text-white ${
                        done ? 'line-through' : ''
                      }`}
                    >
                      {act.action}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{act.why}</p>
                  </div>

                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    onClick={() => {
                      const next = new Set(completedWeeklyTasks);
                      if (next.has(act.id)) next.delete(act.id);
                      else next.add(act.id);
                      setCompletedWeeklyTasks(next);
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold shrink-0 cursor-pointer ${
                      done
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {done ? (isHi ? 'पूर्ण ✓' : 'Done ✓') : isHi ? 'पूरा करें' : 'Mark Done'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Low-cost starter checklist */}
        {mod.starter_checklist && mod.starter_checklist.length > 0 && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {isHi ? 'कम लागत वाली शुरुआती चेकलिस्ट (Starter Checklist)' : 'Low-Cost Starter Checklist'}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {mod.starter_checklist.map((item, idx) => {
                const checked = completedStarterItems.has(idx);
                return (
                  <label
                    key={idx}
                    className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = new Set(completedStarterItems);
                        if (next.has(idx)) next.delete(idx);
                        else next.add(idx);
                        setCompletedStarterItems(next);
                      }}
                      className="w-4 h-4 accent-teal-600 rounded"
                    />
                    <span className={checked ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}>
                      {item}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderRosterBuilder = (mod: RosterBuilderModule) => {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{mod.title}</h3>
          <button
            type="button"
            onClick={() => onAskAi(mod.title, mod.idea)}
            className="text-xs font-semibold text-teal-700 dark:text-teal-300 hover:underline flex items-center gap-1"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>{isHi ? 'AI से पूछें' : 'Ask AI'}</span>
          </button>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300">{mod.idea}</p>

        {/* Editable Roster Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <th className="py-2.5 px-3 font-semibold">{isHi ? 'समय स्लॉट' : 'Time Slot'}</th>
                <th className="py-2.5 px-3 font-semibold">{isHi ? 'रूट / कॉरिडोर' : 'Route / Corridor'}</th>
                <th className="py-2.5 px-3 font-semibold">{isHi ? 'समन्वयक' : 'Coordinator'}</th>
                <th className="py-2.5 px-3 font-semibold text-right">{isHi ? 'हटाएं' : 'Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {rosterRows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-white tabular-nums">
                    {row.slot}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{row.route}</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{row.coordinator}</td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => setRosterRows((prev) => prev.filter((r) => r.id !== row.id))}
                      aria-label="Remove slot"
                      className="text-slate-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add row form */}
        <form onSubmit={handleAddRosterRow} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          <input
            type="text"
            value={newSlot}
            onChange={(e) => setNewSlot(e.target.value)}
            placeholder={isHi ? 'समय (जैसे 09:00 AM)' : 'Time (e.g. 09:00 AM)'}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
          <input
            type="text"
            value={newRoute}
            onChange={(e) => setNewRoute(e.target.value)}
            placeholder={isHi ? 'रूट (जैसे Gate 2 → Metro)' : 'Route (e.g. Gate 2 → Metro)'}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
          <input
            type="text"
            value={newCoordinator}
            onChange={(e) => setNewCoordinator(e.target.value)}
            placeholder={isHi ? 'समन्वयक का नाम' : 'Coordinator Name'}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
          />
          <button
            type="submit"
            className="px-3 py-2 rounded-lg bg-slate-900 dark:bg-teal-600 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isHi ? 'स्लॉट जोड़ें' : 'Add Roster Slot'}</span>
          </button>
        </form>
      </div>
    );
  };

  const renderRulesAndReporting = (mod: RulesAndReportingModule) => {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">{mod.title}</h3>

        {/* Accordion 1: Dust & Waste Burning Rules */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <button
            type="button"
            onClick={() => setOpenAccordion('rules')}
            aria-expanded={openAccordion === 'rules'}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/70 flex items-center justify-between text-left text-xs font-bold text-slate-900 dark:text-white"
          >
            <span>
              {isHi
                ? `1. निर्माण धूल और कचरा जलाने के नियम (${mod.rules?.length || 0})`
                : `1. Construction Dust & Zero-Burning Bylaws (${mod.rules?.length || 0})`}
            </span>
            {openAccordion === 'rules' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {openAccordion === 'rules' && (
            <ul className="p-4 space-y-2 text-xs text-slate-700 dark:text-slate-300 list-disc pl-8">
              {(mod.rules || []).map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Accordion 2: Common-Area Greening Ideas */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <button
            type="button"
            onClick={() => setOpenAccordion('greening')}
            aria-expanded={openAccordion === 'greening'}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/70 flex items-center justify-between text-left text-xs font-bold text-slate-900 dark:text-white"
          >
            <span>
              {isHi
                ? `2. साझा क्षेत्र हरियाली और डस्ट बफर (${mod.greening_ideas?.length || 0})`
                : `2. Common-Area Greening & Dust Buffers (${mod.greening_ideas?.length || 0})`}
            </span>
            {openAccordion === 'greening' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {openAccordion === 'greening' && (
            <ul className="p-4 space-y-2 text-xs text-slate-700 dark:text-slate-300 list-disc pl-8">
              {(mod.greening_ideas || []).map((g, i) => (
                <li key={i}>{g}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Accordion 3: Escalation & Reporting Tips */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <button
            type="button"
            onClick={() => setOpenAccordion('reporting')}
            aria-expanded={openAccordion === 'reporting'}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/70 flex items-center justify-between text-left text-xs font-bold text-slate-900 dark:text-white"
          >
            <span>
              {isHi
                ? `3. शिकायत और रिपोर्टिंग गाइड (${mod.reporting_tips?.length || 0})`
                : `3. Civic Reporting & Escalation Protocol (${mod.reporting_tips?.length || 0})`}
            </span>
            {openAccordion === 'reporting' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {openAccordion === 'reporting' && (
            <ul className="p-4 space-y-2 text-xs text-slate-700 dark:text-slate-300 list-disc pl-8">
              {(mod.reporting_tips || []).map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  };

  const renderCommunityImpact = (mod: CommunityImpactModule) => {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{mod.title}</h3>
          <span className="text-xs font-bold text-teal-700 dark:text-teal-300">
            {isHi ? 'अनुमानित प्रभाव:' : 'Estimated Range:'} {mod.estimate_range}
          </span>
        </div>
        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          {mod.explanation}
        </p>
        {mod.assumptions && mod.assumptions.length > 0 && (
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
            <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
              {isHi ? 'प्रमुख आधार (Assumptions):' : 'Key Assumptions:'}
            </div>
            <ul className="list-disc pl-4 space-y-0.5">
              {mod.assumptions.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  const renderShareableSummary = (mod: ShareableSummaryModule) => {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{mod.title}</h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopySummary(mod.text)}
              className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {copiedWhatsApp ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>
                {copiedWhatsApp
                  ? isHi
                    ? 'व्हाट्सएप के लिए कॉपी हो गया!'
                    : 'Copied for WhatsApp!'
                  : isHi
                  ? 'व्हाट्सएप सारांश कॉपी करें'
                  : 'Copy shareable summary'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isHi ? 'प्रिंट / PDF' : 'Print Notice'}</span>
            </button>
          </div>
        </div>

        <pre className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
          {mod.text}
        </pre>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Community Configuration Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onGenerateCommunityPlan(communityProfile);
        }}
        className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <Building2 className="w-5 h-5 text-teal-600" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {isHi ? 'समुदाय विवरण (Community Setup)' : 'Community Action Setup'}
          </h2>
        </div>

        {communityProfile.customFocus && (
          <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-300 dark:border-teal-800 text-xs text-teal-900 dark:text-teal-200">
            <div className="font-bold">
              {isHi ? 'चुना गया समुदाय विचार:' : 'Selected Community Idea:'}
            </div>
            <div className="mt-0.5">{communityProfile.customFocus}</div>
          </div>
        )}

        <div>
          <label htmlFor="comm-type" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            {isHi ? 'समुदाय का प्रकार' : 'Community Type'}
          </label>
          <select
            id="comm-type"
            value={communityProfile.communityType}
            onChange={(e) =>
              onChangeProfile({ ...communityProfile, communityType: e.target.value as any })
            }
            className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 min-h-[44px]"
          >
            <option value="apartment_society">
              {isHi ? 'अपार्टमेंट सोसायटी (Apartment Society)' : 'Apartment Society / Complex'}
            </option>
            <option value="school">{isHi ? 'स्कूल (School)' : 'School / Campus'}</option>
            <option value="neighborhood_rwa">
              {isHi ? 'मोहल्ला / RWA (Neighborhood)' : 'Neighborhood / RWA'}
            </option>
            <option value="office">{isHi ? 'कार्यालय (Office)' : 'Office / Workplace'}</option>
          </select>
        </div>

        <div>
          <label htmlFor="comm-count" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            {isHi ? 'लोगों / निवासियों की संख्या' : 'Number of People / Residents'}
          </label>
          <input
            id="comm-count"
            type="number"
            min={5}
            max={50000}
            value={communityProfile.memberCount}
            onChange={(e) =>
              onChangeProfile({
                ...communityProfile,
                memberCount: Math.max(5, Number(e.target.value)),
              })
            }
            className="w-full px-3 py-2.5 text-sm tabular-nums rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 min-h-[44px]"
          />
        </div>

        <div>
          <label htmlFor="comm-concern" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            {isHi ? 'प्रमुख प्रदूषण समस्या' : 'Top Local Pollution Concern'}
          </label>
          <select
            id="comm-concern"
            value={communityProfile.topConcern}
            onChange={(e) =>
              onChangeProfile({ ...communityProfile, topConcern: e.target.value as any })
            }
            className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 min-h-[44px]"
          >
            <option value="waste_burning">
              {isHi ? 'कचरा / पत्तियां जलाना (Waste Burning)' : 'Garbage / Leaf / Waste Burning'}
            </option>
            <option value="vehicle_emissions">
              {isHi ? 'वाहनों का धुआं (Vehicle Emissions)' : 'Vehicle Emissions & Gate Congestion'}
            </option>
            <option value="construction_dust">
              {isHi ? 'निर्माण धूल (Construction Dust)' : 'Construction & Road Dust'}
            </option>
            <option value="firecrackers">
              {isHi ? 'पटाखों का धुआं (Firecrackers)' : 'Firecrackers & Festival Smoke'}
            </option>
            <option value="biomass_cooking">
              {isHi ? 'कोयला / लकड़ी जलाना (Biomass/Winter Bonfires)' : 'Biomass Cooking & Guard Bonfires'}
            </option>
          </select>
        </div>

        <div>
          <label htmlFor="comm-city" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            {isHi ? 'शहर (City)' : 'City / Area'}
          </label>
          <input
            id="comm-city"
            list="indian-cities-list"
            type="text"
            value={communityProfile.city}
            onChange={(e) => onChangeProfile({ ...communityProfile, city: e.target.value })}
            className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 min-h-[44px]"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="comm-aqi" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isHi ? 'वर्तमान AQI' : 'Current Local AQI'}
            </label>
            <span className={`px-2 py-0.5 text-xs font-bold rounded border ${aqiInfo.badgeBgClass} ${aqiInfo.badgeTextClass} tabular-nums`}>
              {communityProfile.aqi} · {isHi ? aqiInfo.labelHi : aqiInfo.labelEn}
            </span>
          </div>
          <input
            id="comm-aqi"
            type="range"
            min={0}
            max={500}
            step={5}
            value={communityProfile.aqi}
            onChange={(e) => onChangeProfile({ ...communityProfile, aqi: Number(e.target.value) })}
            style={{ accentColor: aqiInfo.hex }}
            className="w-full"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          style={{ backgroundColor: aqiInfo.hex }}
          className="w-full py-3 px-4 rounded-xl text-white font-semibold text-sm shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity flex items-center justify-center gap-2 min-h-[48px] cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>
            {isLoading
              ? isHi
                ? 'समुदाय योजना बन रही है...'
                : 'Building Community Plan...'
              : isHi
              ? 'समुदाय कार्य योजना बनाएं'
              : 'Generate Community Action Plan'}
          </span>
        </button>
      </form>

      {/* Right Column: Community Plan Modules */}
      <div className="lg:col-span-8 space-y-5">
        {isLoading ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4">
            <div className="w-10 h-10 rounded-full border-3 border-teal-600 border-t-transparent animate-spin mx-auto" />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {LOADING_MESSAGES[communityProfile.language][1]}
            </p>
            <div className="space-y-2 max-w-md mx-auto">
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded animate-pulse w-5/6 mx-auto" />
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 rounded-2xl p-6 text-center space-y-3">
            <p className="text-sm font-semibold text-red-800 dark:text-red-200">{error}</p>
            <button
              type="button"
              onClick={() => onGenerateCommunityPlan(communityProfile)}
              className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold cursor-pointer"
            >
              {isHi ? 'पुनः प्रयास करें (Retry)' : 'Retry Community Plan'}
            </button>
          </div>
        ) : !communityPlan ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
            <Users className="w-10 h-10 text-teal-600 mx-auto" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isHi
                ? 'सामूहिक कदम से प्रदूषण पर कई गुना प्रभाव पड़ता है'
                : 'Collective Action Multiplies Clean Air Impact'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
              {isHi
                ? 'अपनी सोसायटी, स्कूल, RWA या ऑफिस के लिए साप्ताहिक कार्य योजना, कारपूल रोस्टर, धूल नियम और व्हाट्सएप सारांश तैयार करने के लिए बाईं ओर के बटन पर क्लिक करें।'
                : 'Configure your apartment society, school, RWA, or office on the left and click Generate to create a pledge board, weekly action checklist with owners, carpool roster, and WhatsApp summary.'}
            </p>
            <button
              type="button"
              onClick={() => onGenerateCommunityPlan(communityProfile)}
              className="px-4 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-semibold cursor-pointer"
            >
              {isHi ? 'अभी समुदाय योजना बनाएं' : 'Generate Sample Community Plan Now'}
            </button>
          </div>
        ) : (
          communityPlan.modules.map((mod: CommunityPlanModule, idx: number) => {
            switch (mod.type) {
              case 'pledge_board':
                return <div key={idx}>{renderPledgeBoard(mod)}</div>;
              case 'weekly_action_planner':
                return <div key={idx}>{renderWeeklyActionPlanner(mod)}</div>;
              case 'roster_builder':
                return <div key={idx}>{renderRosterBuilder(mod)}</div>;
              case 'rules_and_reporting':
                return <div key={idx}>{renderRulesAndReporting(mod)}</div>;
              case 'community_impact':
                return <div key={idx}>{renderCommunityImpact(mod)}</div>;
              case 'shareable_summary':
                return <div key={idx}>{renderShareableSummary(mod)}</div>;
              default:
                return null;
            }
          })
        )}
      </div>
    </div>
  );
};
