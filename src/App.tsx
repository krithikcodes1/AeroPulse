/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  ActionChecklistModule,
  ChatMessage,
  CommunityProfile,
  FamilyPlanModule,
  FamilyProfile,
  UniversalCommunityEnvelope,
  UniversalPlanEnvelope,
} from './types/cleanAir';
import {
  DEFAULT_COMMUNITY_PROFILE,
  DEMO_PROFILE_DELHI,
  LOADING_MESSAGES,
  UI_STRINGS,
  getAqiBandInfo,
} from './data/constants';
import {
  calculateLiveImpact,
  validateCommunityEnvelope,
  validatePlanEnvelope,
} from './utils/schemaValidator';
import { ProfileForm } from './components/ProfileForm';
import { FAMILY_MODULE_REGISTRY, ModuleActionProps } from './components/FamilyModules';
import { CommunityModeView } from './components/CommunityModeView';
import { ChatPanel } from './components/ChatPanel';
import { PrintPlanView } from './components/PrintPlanView';
import { AboutModal } from './components/AboutModal';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  MessageSquare,
  MessageSquarePlus,
  Moon,
  Pin,
  Printer,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Sun,
  Users,
  Wind,
} from 'lucide-react';

export default function App() {
  // In-memory theme state initialized from system preference (no localStorage)
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Senior-friendly Large Text mode toggle
  const [isLargeText, setIsLargeText] = useState<boolean>(false);
  useEffect(() => {
    const root = document.documentElement;
    if (isLargeText) {
      root.classList.add('large-text-mode');
    } else {
      root.classList.remove('large-text-mode');
    }
  }, [isLargeText]);

  // Primary navigation mode: 'family' | 'community'
  const [activeMainTab, setActiveMainTab] = useState<'family' | 'community'>('family');
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);

  // Family Profile State (defaults to Delhi Family Demo Profile)
  const [profile, setProfile] = useState<FamilyProfile>(DEMO_PROFILE_DELHI);
  const [plan, setPlan] = useState<UniversalPlanEnvelope | null>(null);
  const [isPlanLoading, setIsPlanLoading] = useState<boolean>(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState<number>(0);

  // 3-Tab Action Checklist Switcher ('routine' | 'indoor' | 'swap')
  const [activeActionTab, setActiveActionTab] = useState<'routine' | 'indoor' | 'swap'>('routine');

  // Interactive shared in-memory states for Family Plan
  const [checkedItemIds, setCheckedItemIds] = useState<Set<string>>(new Set());
  const [activeLeverIds, setActiveLeverIds] = useState<Set<string>>(new Set());
  const [pinnedModuleKeys, setPinnedModuleKeys] = useState<Set<string>>(new Set());
  const [collapsedModuleKeys, setCollapsedModuleKeys] = useState<Set<string>>(new Set());
  const [interactedModuleKeys, setInteractedModuleKeys] = useState<Set<string>>(new Set());

  // Community Mode State
  const [communityProfile, setCommunityProfile] = useState<CommunityProfile>(
    DEFAULT_COMMUNITY_PROFILE
  );
  const [communityPlan, setCommunityPlan] = useState<UniversalCommunityEnvelope | null>(null);
  const [isCommunityLoading, setIsCommunityLoading] = useState<boolean>(false);
  const [communityError, setCommunityError] = useState<string | null>(null);

  // Follow-up Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatStreaming, setIsChatStreaming] = useState<boolean>(false);
  const [chatContextLabel, setChatContextLabel] = useState<string | null>(null);
  const [chatContextDetail, setChatContextDetail] = useState<string | null>(null);

  const t = UI_STRINGS[profile.language];
  const isHi = profile.language === 'hi';
  const aqiInfo = getAqiBandInfo(profile.aqi);

  // Sync dynamic AQI accent CSS custom properties
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--aqi-accent', aqiInfo.hex);
    root.style.setProperty('--aqi-accent-soft', aqiInfo.softBg);
    root.style.setProperty('--aqi-accent-border', aqiInfo.borderHex);
  }, [aqiInfo]);

  // Rotate friendly loading message while Gemini generates
  useEffect(() => {
    if (!isPlanLoading && !isCommunityLoading) return;
    const interval = setInterval(() => {
      setLoadingMsgIdx((prev) => (prev + 1) % 4);
    }, 2600);
    return () => clearInterval(interval);
  }, [isPlanLoading, isCommunityLoading]);

  // Safety Advisory Rule (Step 6):
  // If AQI > 300, OR household includes children, elderly, pregnant, or respiratory/heart patients with AQI > 200
  const showRedSafetyAdvisory = useMemo(() => {
    if (profile.aqi > 300) return true;
    const hasVulnerable =
      profile.children > 0 ||
      profile.elderly > 0 ||
      profile.conditions.asthma ||
      profile.conditions.heart ||
      profile.conditions.pregnancy;
    return hasVulnerable && profile.aqi > 200;
  }, [profile]);

  // Calculate live impact metrics from checked checklist items + active simulator levers
  const liveImpact = useMemo(
    () => calculateLiveImpact(plan, checkedItemIds, activeLeverIds),
    [plan, checkedItemIds, activeLeverIds]
  );

  // Generate Personalized Family Plan (server handles JSON retry and Flash model failover)
  const handleGeneratePlan = async (targetProfile: FamilyProfile) => {
    setIsPlanLoading(true);
    setPlanError(null);
    setLoadingMsgIdx(0);

    try {
      const res = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: targetProfile }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      const validated = validatePlanEnvelope(data);
      setPlan(validated);

      // Pre-check top free/easy tips so the Impact Dashboard immediately demonstrates live calculation
      const initialChecked = new Set<string>();
      for (const m of validated.modules) {
        if (m.type === 'action_checklist' && m.items?.length > 0) {
          initialChecked.add(m.items[0].id);
        }
      }
      setCheckedItemIds(initialChecked);
      setActiveLeverIds(new Set());
      setInteractedModuleKeys(new Set(['risk_overview']));
    } catch (err: any) {
      setPlanError(
        err?.message ||
          (targetProfile.language === 'hi'
            ? 'योजना बनाने में समस्या आई। कृपया पुनः प्रयास करें।'
            : 'Could not generate your plan right now. Please try again.')
      );
    } finally {
      setIsPlanLoading(false);
    }
  };

  // Generate Community Mode Plan (server handles JSON retry and Flash model failover)
  const handleGenerateCommunityPlan = async (targetCommProfile: CommunityProfile) => {
    setIsCommunityLoading(true);
    setCommunityError(null);

    try {
      const res = await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ communityProfile: targetCommProfile }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      const validated = validateCommunityEnvelope(data);
      setCommunityPlan(validated);
    } catch (err: any) {
      setCommunityError(
        err?.message ||
          (targetCommProfile.language === 'hi'
            ? 'समुदाय योजना बनाने में त्रुटि हुई। कृपया पुनः प्रयास करें।'
            : 'Unable to generate community plan. Please retry.')
      );
    } finally {
      setIsCommunityLoading(false);
    }
  };

  // Send message to streaming Follow-Up Chat endpoint
  const handleSendChatMessage = async (userText: string, overrideContext?: { label: string; detail: string }) => {
    if (!userText.trim() || isChatStreaming) return;

    const contextLabel = overrideContext?.label ?? chatContextLabel ?? undefined;
    const contextDetail = overrideContext?.detail ?? chatContextDetail ?? undefined;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: userText,
      contextLabel,
    };
    const assistantMsgId = `a_${Date.now() + 1}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      isStreaming: true,
    };

    const updatedHistory = [...chatMessages, userMsg];
    setChatMessages([...updatedHistory, assistantPlaceholder]);
    setIsChatStreaming(true);
    setChatContextLabel(null);
    setChatContextDetail(null);

    const riskModule = plan?.modules.find((m) => m.type === 'risk_overview') as any;
    const planSummaryText = riskModule?.summary || `City: ${profile.city}, AQI: ${profile.aqi}`;

    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: updatedHistory.map((m) => ({ role: m.role, content: m.content })),
          profile,
          planSummary: planSummaryText,
          moduleContext: contextDetail,
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error('Failed to connect to Clean Air Coach chat stream.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulatedText = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split('\n\n');
        buffer = parts.pop() || '';

        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.replace(/^data:\s*/, '');
          try {
            const event = JSON.parse(jsonStr);
            if (event.type === 'chunk' && event.text) {
              accumulatedText += event.text;
              setChatMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, content: accumulatedText } : m
                )
              );
            } else if (event.type === 'done' && event.structured) {
              setChatMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        content: accumulatedText,
                        structured: event.structured,
                        isStreaming: false,
                      }
                    : m
                )
              );
            } else if (event.type === 'error') {
              throw new Error(event.error);
            }
          } catch {
            // ignore partial SSE chunk parse
          }
        }
      }
    } catch (err: any) {
      setChatMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                content:
                  err?.message ||
                  (isHi
                    ? 'क्षमा करें, अभी उत्तर प्राप्त नहीं हो सका। कृपया पुनः प्रयास करें।'
                    : 'Sorry, I could not complete that answer. Please try asking again.'),
                isStreaming: false,
              }
            : m
        )
      );
    } finally {
      setIsChatStreaming(false);
    }
  };

  // Handler for "Ask AI about this" button on any module
  const handleAskAiAboutModule = (moduleTitle: string, contextSummary: string) => {
    setChatContextLabel(moduleTitle);
    setChatContextDetail(`${moduleTitle}: ${contextSummary}`);
    setIsMobileChatOpen(true);
    const question = isHi
      ? `"${moduleTitle}" के बारे में हमारे परिवार के लिए सबसे महत्वपूर्ण सलाह क्या है?`
      : `Regarding "${moduleTitle}", what is the single most effective step for our household today?`;
    handleSendChatMessage(question, {
      label: moduleTitle,
      detail: `${moduleTitle}: ${contextSummary}`,
    });
  };

  // Handler for "Take this to my community" CTA in Community Nudge module
  const handleTakeToCommunity = (idea: string) => {
    const updatedComm: CommunityProfile = {
      ...communityProfile,
      city: profile.city,
      aqi: profile.aqi,
      language: profile.language,
      customFocus: idea,
    };
    setCommunityProfile(updatedComm);
    setActiveMainTab('community');
    handleGenerateCommunityPlan(updatedComm);
  };

  // Toggle functions for shared in-memory state
  const toggleChecklistItem = (id: string) => {
    setCheckedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleLever = (id: string) => {
    setActiveLeverIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const togglePinModule = (key: string) => {
    setPinnedModuleKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleCollapseModule = (key: string) => {
    setCollapsedModuleKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const markModuleInteracted = (key: string) => {
    setInteractedModuleKeys((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  };

  // Prepare ordered modules (combining the 3 action_checklist categories into a unified 3-tab section, plus all other modules, respecting pinned favorites)
  const getModuleKey = (mod: FamilyPlanModule, idx: number) => {
    if (mod.type === 'action_checklist') return `action_checklist_${mod.category}`;
    if (mod.type === 'guided_decision_helper') return `decision_${mod.topic}`;
    return `${mod.type}_${idx}`;
  };

  const checklistModules = useMemo(() => {
    if (!plan) return [];
    return plan.modules.filter((m) => m.type === 'action_checklist') as ActionChecklistModule[];
  }, [plan]);

  const nonChecklistModules = useMemo(() => {
    if (!plan) return [];
    // Keep one representative slot for 'action_checklist' right after 'safe_window_timeline'
    const list: Array<{ key: string; title: string; module: FamilyPlanModule | 'UNIFIED_CHECKLIST' }> = [];
    let checklistInserted = false;

    plan.modules.forEach((mod, idx) => {
      if (mod.type === 'action_checklist') {
        if (!checklistInserted) {
          checklistInserted = true;
          list.push({
            key: 'action_checklist_tabs',
            title: isHi ? '3. आपके परिवार के लिए आसान दैनिक उपाय' : '3. Your Daily Steps to Stay Safe',
            module: 'UNIFIED_CHECKLIST',
          });
        }
      } else {
        list.push({
          key: getModuleKey(mod, idx),
          title: (mod as any).title || mod.type,
          module: mod,
        });
      }
    });

    // Sort pinned modules to the top while preserving relative order
    return [...list].sort((a, b) => {
      const aPinned = pinnedModuleKeys.has(a.key) ? 0 : 1;
      const bPinned = pinnedModuleKeys.has(b.key) ? 0 : 1;
      return aPinned - bPinned;
    });
  }, [plan, pinnedModuleKeys, isHi]);

  const moduleActionProps: ModuleActionProps = {
    meta: plan?.meta || {
      city: profile.city,
      aqi: profile.aqi,
      aqi_band: aqiInfo.band,
      risk_level: profile.aqi > 300 ? 'Severe' : 'High',
      language: profile.language,
    },
    language: profile.language,
    checkedItemIds,
    onToggleChecklistItem: toggleChecklistItem,
    activeLeverIds,
    onToggleLever: toggleLever,
    liveImpact,
    onAskAiAboutModule: handleAskAiAboutModule,
    onTakeToCommunity: handleTakeToCommunity,
    onMarkModuleInteracted: markModuleInteracted,
  };

  // Plan Progress Ring SVG math
  const ringRadius = 18;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - liveImpact.completionPct / 100);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="no-print sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveMainTab('family');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 font-display"
          >
            {t.appName}
          </a>

          {/* Zone 2: 4 concise single-line text navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="flex items-center gap-4 sm:gap-6 text-sm font-medium text-slate-600 dark:text-slate-300 overflow-x-auto no-scrollbar"
          >
            <button
              type="button"
              onClick={() => setActiveMainTab('family')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeMainTab === 'family'
                  ? 'border-teal-600 text-slate-900 dark:text-white font-bold'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.familyTab}
            </button>
            <button
              type="button"
              onClick={() => setActiveMainTab('community')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeMainTab === 'community'
                  ? 'border-teal-600 text-slate-900 dark:text-white font-bold'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.communityTab}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="py-1 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.printPlan}
            </button>
            <button
              type="button"
              onClick={() => setIsAboutOpen(true)}
              className="py-1 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.aboutBtn}
            </button>
          </nav>

          {/* Zone 3: 1 primary action (Theme toggle) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsDark(!isDark)}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="px-3.5 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer min-h-[40px]"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Subheader Strip: Tagline, Plain Air Status, Senior Large Text Button, and Progress Ring */}
      <div className="no-print bg-white dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-bold text-teal-700 dark:text-teal-300">
              {t.tagline}
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              ·
            </span>
            <span className="text-sm text-slate-700 dark:text-slate-300 tabular-nums">
              {profile.city} · {isHi ? 'हवा का स्तर:' : 'Outside Air:'}{' '}
              <strong>{isHi ? aqiInfo.labelHi : aqiInfo.labelEn}</strong> ({profile.aqi})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* One-Click Large Text Toggle for Older Adults */}
            <button
              type="button"
              onClick={() => setIsLargeText(!isLargeText)}
              aria-pressed={isLargeText}
              className={`px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer min-h-[38px] flex items-center gap-1.5 ${
                isLargeText
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-teal-600'
              }`}
            >
              <span>A+</span>
              <span>
                {isLargeText
                  ? isHi
                    ? 'बड़े अक्षर चालू हैं ✓'
                    : 'Large Text ON ✓'
                  : isHi
                  ? 'बड़े अक्षर (Large Text)'
                  : 'Large Text for Easy Reading'}
              </span>
            </button>

            {plan && activeMainTab === 'family' && (
              <div className="flex items-center gap-2.5">
                <div className="relative w-11 h-11 flex items-center justify-center">
                  <svg viewBox="0 0 44 44" className="w-11 h-11 -rotate-90">
                    <circle
                      cx="22"
                      cy="22"
                      r={ringRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      className="text-slate-200 dark:text-slate-800"
                    />
                    <circle
                      cx="22"
                      cy="22"
                      r={ringRadius}
                      fill="none"
                      stroke={aqiInfo.hex}
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringOffset}
                      className="transition-all duration-300"
                    />
                  </svg>
                  <span className="absolute text-xs font-bold tabular-nums">
                    {liveImpact.completionPct}%
                  </span>
                </div>
                <div className="text-xs">
                  <div className="font-bold text-slate-900 dark:text-white leading-tight">
                    {t.planProgress}
                  </div>
                  <div className="text-slate-600 dark:text-slate-400 tabular-nums">
                    {liveImpact.adoptedTipsCount}/{liveImpact.totalTips} {t.adoptedLabel} ·{' '}
                    {isHi ? 'लगभग' : 'roughly'} {liveImpact.exposureReductionMin}–
                    {liveImpact.exposureReductionMax}% {isHi ? 'कम धुआं' : 'less smoke'}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Prominent Red Health Advisory Banner when AQI > 300 or Vulnerable Members with AQI > 200 (Step 6) */}
      {showRedSafetyAdvisory && (
        <div
          role="alert"
          className="no-print bg-red-600 dark:bg-red-900 text-white border-b border-red-700"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex items-start sm:items-center justify-between gap-3 text-sm">
            <div className="flex items-start sm:items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" />
              <p className="font-semibold leading-relaxed">{t.advisoryBannerHigh}</p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-red-800/90 text-xs font-bold whitespace-nowrap shrink-0 tabular-nums">
              {isHi ? 'स्कोर' : 'Score'} {profile.aqi}
            </span>
          </div>
        </div>
      )}

      {/* Main Responsive Content Container (capped around 1440px) */}
      <main className="no-print flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeMainTab === 'community' ? (
          <CommunityModeView
            communityProfile={communityProfile}
            onChangeProfile={setCommunityProfile}
            communityPlan={communityPlan}
            onGenerateCommunityPlan={handleGenerateCommunityPlan}
            isLoading={isCommunityLoading}
            error={communityError}
            onAskAi={handleAskAiAboutModule}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Left Sidebar: Profile Form (5 cols on tablet, 3 cols on desktop) */}
            <div className="md:col-span-5 lg:col-span-3">
              <ProfileForm
                profile={profile}
                onChange={setProfile}
                onSubmit={handleGeneratePlan}
                isLoading={isPlanLoading}
              />
            </div>

            {/* Center Area: Plan Modules, Sticky Module Navigator, 3-Tab Action Center, and Impact Dashboard */}
            <div className="md:col-span-7 lg:col-span-6 space-y-5">
              {isPlanLoading ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-5"
                >
                  <div
                    style={{ borderColor: aqiInfo.hex, borderTopColor: 'transparent' }}
                    className="w-12 h-12 rounded-full border-3 animate-spin mx-auto"
                  />
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {LOADING_MESSAGES[profile.language][loadingMsgIdx]}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {profile.city} · {isHi ? aqiInfo.labelHi : aqiInfo.labelEn} ({profile.aqi})
                    </p>
                  </div>
                  {/* Skeleton placeholders */}
                  <div className="space-y-3 max-w-lg mx-auto pt-2">
                    <div className="h-20 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
                    <div className="grid grid-cols-3 gap-2">
                      <div className="h-16 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
                      <div className="h-16 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
                      <div className="h-16 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
                    </div>
                    <div className="h-28 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
                  </div>
                </div>
              ) : planError ? (
                <div
                  role="alert"
                  className="bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 rounded-2xl p-6 text-center space-y-3"
                >
                  <AlertTriangle className="w-9 h-9 text-red-600 mx-auto" />
                  <h3 className="text-lg font-bold text-red-900 dark:text-red-200">
                    {isHi ? 'अभी योजना तैयार नहीं हो सकी' : 'Could Not Load Your Plan Yet'}
                  </h3>
                  <p className="text-sm text-red-800 dark:text-red-200 max-w-md mx-auto leading-relaxed">
                    {planError}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleGeneratePlan(profile)}
                    className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer min-h-[46px]"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>{isHi ? 'फिर से कोशिश करें (Try Again)' : 'Try Again'}</span>
                  </button>
                </div>
              ) : !plan ? (
                /* Clear, Friendly Step-by-Step Welcome Card */
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-5">
                  <div className="w-14 h-14 rounded-2xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-teal-600 flex items-center justify-center mx-auto">
                    <Wind className="w-7 h-7" />
                  </div>
                  <div className="space-y-2 max-w-lg mx-auto">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      {isHi
                        ? 'अपने परिवार को धुएं और प्रदूषण से बचाने के आसान उपाय जानें'
                        : 'Simple Daily Steps to Protect Your Family From Smog'}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {isHi
                        ? 'बाईं ओर अपने शहर और परिवार की जानकारी देखें, फिर नीचे दिए गए बड़े बटन पर टैप करें। आपको सुबह से रात तक की आसान दिनचर्या, खिड़कियां खोलने का सही समय और घर की हवा साफ रखने के घरेलू उपाय मिलेंगे।'
                        : 'Check your city and family details on the left, then tap the large button below. You will get an easy morning-to-night routine, the safest times to go outside, and low-cost ways to keep your rooms clean.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => handleGeneratePlan(profile)}
                      style={{ backgroundColor: aqiInfo.hex }}
                      className="px-6 py-3.5 rounded-xl text-white text-base font-bold flex items-center gap-2 cursor-pointer shadow-xs min-h-[52px]"
                    >
                      <Sparkles className="w-5 h-5" />
                      <span>{t.generateBtn}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Sticky Horizontal Section Jump Bar */}
                  <nav
                    aria-label="Jump to Plan Sections"
                    className="sticky top-16 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar shadow-xs"
                  >
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0 pl-1">
                      {isHi ? 'सीधे जाएं:' : 'Jump to:'}
                    </span>
                    {nonChecklistModules.map((item) => {
                      const hasInteracted = interactedModuleKeys.has(item.key);
                      const isPinned = pinnedModuleKeys.has(item.key);
                      return (
                        <a
                          key={item.key}
                          href={`#mod-${item.key}`}
                          className="px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/60 text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors"
                        >
                          {hasInteracted && (
                            <Check className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 stroke-[3]" />
                          )}
                          {isPinned && <Pin className="w-3.5 h-3.5 text-amber-500" />}
                          <span>{item.title}</span>
                        </a>
                      );
                    })}
                  </nav>

                  {/* Render Modules from Registry */}
                  <div className="space-y-5">
                    {nonChecklistModules.map((item) => {
                      const isCollapsed = collapsedModuleKeys.has(item.key);
                      const isPinned = pinnedModuleKeys.has(item.key);

                      if (item.module === 'UNIFIED_CHECKLIST') {
                        const activeChecklistMod =
                          checklistModules.find((m) => m.category === activeActionTab) ||
                          checklistModules[0];

                        return (
                          <section
                            key={item.key}
                            id={`mod-${item.key}`}
                            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 scroll-mt-32"
                          >
                            {/* Module Header with Pin, Ask AI, Collapse */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                {item.title}
                              </h3>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleAskAiAboutModule(
                                      item.title,
                                      activeChecklistMod?.items
                                        ?.map((i) => i.action)
                                        .join('; ') || ''
                                    )
                                  }
                                  className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-bold text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 flex items-center gap-1.5 cursor-pointer min-h-[38px]"
                                >
                                  <MessageSquarePlus className="w-4 h-4" />
                                  <span>{t.askAiBtn}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => togglePinModule(item.key)}
                                  aria-label="Move section to top"
                                  title={isHi ? 'सबसे ऊपर रखें' : 'Pin to top'}
                                  className={`p-2 rounded-xl border text-xs cursor-pointer ${
                                    isPinned
                                      ? 'bg-amber-50 dark:bg-amber-950 border-amber-400 text-amber-600'
                                      : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800'
                                  }`}
                                >
                                  <Pin className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleCollapseModule(item.key)}
                                  aria-expanded={!isCollapsed}
                                  aria-label="Show or hide section"
                                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 cursor-pointer"
                                >
                                  {isCollapsed ? (
                                    <ChevronDown className="w-4 h-4" />
                                  ) : (
                                    <ChevronUp className="w-4 h-4" />
                                  )}
                                </button>
                              </div>
                            </div>

                            {!isCollapsed && (
                              <>
                                {/* Step 2 Three Tabs in Plain Everyday Language */}
                                <div
                                  role="tablist"
                                  aria-label="Plan Categories"
                                  className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                                >
                                  {(
                                    [
                                      {
                                        id: 'routine',
                                        label: isHi
                                          ? '1. सुबह से रात की दिनचर्या'
                                          : '1. Morning to Night Routine',
                                      },
                                      {
                                        id: 'indoor',
                                        label: isHi
                                          ? '2. घर की हवा साफ रखें'
                                          : '2. Keep Home Air Clean',
                                      },
                                      {
                                        id: 'swap',
                                        label: isHi
                                          ? '3. रसोई और सफर के विकल्प'
                                          : '3. Cleaner Travel & Cooking',
                                      },
                                    ] as const
                                  ).map((tab) => (
                                    <button
                                      key={tab.id}
                                      type="button"
                                      role="tab"
                                      aria-selected={activeActionTab === tab.id}
                                      onClick={() => {
                                        setActiveActionTab(tab.id);
                                        markModuleInteracted('action_checklist_tabs');
                                      }}
                                      className={`py-2.5 px-3 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer min-h-[44px] ${
                                        activeActionTab === tab.id
                                          ? 'bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs'
                                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                                      }`}
                                    >
                                      {tab.label}
                                    </button>
                                  ))}
                                </div>

                                {activeChecklistMod && (
                                  <FAMILY_MODULE_REGISTRY.action_checklist
                                    module={activeChecklistMod}
                                    props={moduleActionProps}
                                  />
                                )}
                              </>
                            )}
                          </section>
                        );
                      }

                      const mod = item.module as FamilyPlanModule;
                      const Component = FAMILY_MODULE_REGISTRY[mod.type];
                      if (!Component) return null;

                      return (
                        <section
                          key={item.key}
                          id={`mod-${item.key}`}
                          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 scroll-mt-32"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">
                              {item.title}
                            </h3>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleAskAiAboutModule(item.title, JSON.stringify(mod).slice(0, 300))
                                }
                                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 flex items-center gap-1 cursor-pointer"
                              >
                                <MessageSquarePlus className="w-3.5 h-3.5" />
                                <span>{t.askAiBtn}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => togglePinModule(item.key)}
                                aria-label="Pin module to top"
                                className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                                  isPinned
                                    ? 'bg-amber-50 dark:bg-amber-950 border-amber-400 text-amber-600'
                                    : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800'
                                }`}
                              >
                                <Pin className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleCollapseModule(item.key)}
                                aria-expanded={!isCollapsed}
                                aria-label="Toggle collapse module"
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 cursor-pointer"
                              >
                                {isCollapsed ? (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>

                          {!isCollapsed && <Component module={mod} props={moduleActionProps} />}
                        </section>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Right Sidebar (Desktop): Docked Follow-Up Chat */}
            <div className="hidden lg:block lg:col-span-3">
              <ChatPanel
                profile={profile}
                planSummary={
                  (plan?.modules.find((m) => m.type === 'risk_overview') as any)?.summary || ''
                }
                followUpChips={plan?.follow_up_chips || []}
                messages={chatMessages}
                isStreaming={isChatStreaming}
                activeContextLabel={chatContextLabel}
                onClearContextLabel={() => {
                  setChatContextLabel(null);
                  setChatContextDetail(null);
                }}
                onSendMessage={handleSendChatMessage}
              />
            </div>
          </div>
        )}

        {/* Mobile & Tablet Floating Chat Button + Slide-Up Panel */}
        <div className="lg:hidden">
          {!isMobileChatOpen && (
            <button
              type="button"
              onClick={() => setIsMobileChatOpen(true)}
              style={{ backgroundColor: aqiInfo.hex }}
              className="fixed bottom-14 right-4 z-40 px-4 py-3 rounded-full text-white font-semibold text-xs shadow-lg flex items-center gap-2 min-h-[46px] cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{t.chatTitle}</span>
            </button>
          )}

          {isMobileChatOpen && (
            <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex flex-col justify-end p-2 sm:p-4">
              <div className="w-full max-w-lg mx-auto">
                <ChatPanel
                  profile={profile}
                  planSummary={
                    (plan?.modules.find((m) => m.type === 'risk_overview') as any)?.summary || ''
                  }
                  followUpChips={plan?.follow_up_chips || []}
                  messages={chatMessages}
                  isStreaming={isChatStreaming}
                  activeContextLabel={chatContextLabel}
                  onClearContextLabel={() => {
                    setChatContextLabel(null);
                    setChatContextDetail(null);
                  }}
                  onSendMessage={handleSendChatMessage}
                  onCloseMobileDrawer={() => setIsMobileChatOpen(false)}
                />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Print-Only Fridge-Friendly One-Page Plan */}
      <PrintPlanView
        profile={profile}
        plan={plan}
        checkedItemIds={checkedItemIds}
        liveImpact={liveImpact}
      />

      {/* About Modal */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        language={profile.language}
      />

      {/* Persistent Medical Safety Footer on Every Screen (Step 6) */}
      <footer className="no-print border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-3.5 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <p className="font-medium text-center sm:text-left">{t.safetyFooter}</p>
          <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
            Clean Air Coach · Indian AQI Scale (0–500)
          </span>
        </div>
      </footer>
    </div>
  );
}
