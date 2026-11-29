/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionChecklistModule,
  ChatMessage,
  FamilyPlanModule,
  FamilyProfile,
  UniversalPlanEnvelope,
} from './types/cleanAir';
import {
  DEMO_PROFILE_DELHI,
  LOADING_MESSAGES,
  UI_STRINGS,
  getAqiBandInfo,
} from './data/constants';
import {
  calculateLiveImpact,
  validatePlanEnvelope,
} from './utils/schemaValidator';
import { ProfileForm } from './components/ProfileForm';
import { FAMILY_MODULE_REGISTRY, ModuleActionProps } from './components/FamilyModules';
import { ChatPanel } from './components/ChatPanel';
import { PrintPlanView } from './components/PrintPlanView';
import { AtmosphericBackground } from './components/AtmosphericBackground';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  Leaf,
  Loader2,
  LocateFixed,
  MessageSquare,
  MessageSquarePlus,
  Moon,
  Pin,
  Printer,
  RefreshCw,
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

  // Primary navigation mode: 'family' | 'report'
  const [activeMainTab, setActiveMainTab] = useState<'family' | 'report'>('family');
  const [savedSubmissions, setSavedSubmissions] = useState<any[]>([]);

  const refreshSubmissions = async () => {
    try {
      const res = await fetch('/api/submissions');
      if (res.ok) {
        const data = await res.json();
        setSavedSubmissions(Array.isArray(data.submissions) ? data.submissions : []);
      }
    } catch {
      // Ignore transient history fetch errors
    }
  };

  useEffect(() => {
    refreshSubmissions();
  }, []);
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);

  // Live Location Tracking State
  const [isTrackingLocation, setIsTrackingLocation] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const lastCoordsRef = useRef<{ lat: number; lon: number } | null>(null);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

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

  // Follow-up Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatStreaming, setIsChatStreaming] = useState<boolean>(false);
  const [chatContextLabel, setChatContextLabel] = useState<string | null>(null);
  const [chatContextDetail, setChatContextDetail] = useState<string | null>(null);

  const t = UI_STRINGS[profile.language];
  const isHi = profile.language === 'hi';
  const aqiInfo = getAqiBandInfo(profile.aqi);

  const fetchLocationAqi = async (lat: number, lon: number) => {
    try {
      const res = await fetch(`/api/location-aqi?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`);
      if (!res.ok) throw new Error('Failed to fetch live air quality');
      const data = await res.json();
      setProfile((prev) => ({
        ...prev,
        city: data.city || prev.city,
        aqi: typeof data.aqi === 'number' ? data.aqi : prev.aqi,
      }));
      setLocationError(null);
    } catch {
      setLocationError(
        isHi
          ? 'इस लोकेशन की हवा की जानकारी नहीं मिल सकी।'
          : 'Could not fetch live air quality for your location.'
      );
    } finally {
      setIsLocating(false);
    }
  };

  const handleToggleLocationTracking = () => {
    if (isTrackingLocation) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setIsTrackingLocation(false);
      setIsLocating(false);
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationError(
        isHi
          ? 'आपका ब्राउज़र लोकेशन ट्रैकिंग सपोर्ट नहीं करता।'
          : 'Location tracking is not supported by your browser.'
      );
      return;
    }

    setLocationError(null);
    setIsLocating(true);
    setIsTrackingLocation(true);

    const onPosition = (pos: GeolocationPosition) => {
      const { latitude, longitude } = pos.coords;
      const prev = lastCoordsRef.current;
      const movedEnough =
        !prev ||
        Math.abs(latitude - prev.lat) > 0.01 ||
        Math.abs(longitude - prev.lon) > 0.01;
      if (movedEnough) {
        lastCoordsRef.current = { lat: latitude, lon: longitude };
        fetchLocationAqi(latitude, longitude);
      } else {
        setIsLocating(false);
      }
    };

    const onError = (err: GeolocationPositionError) => {
      setIsLocating(false);
      setIsTrackingLocation(false);
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      if (err.code === err.PERMISSION_DENIED) {
        setLocationError(
          isHi
            ? 'कृपया ब्राउज़र में लोकेशन की अनुमति दें।'
            : 'Please allow location permission in your browser.'
        );
      } else {
        setLocationError(
          isHi
            ? 'लोकेशन नहीं मिल सकी। कृपया शहर का नाम चुनें।'
            : 'Unable to detect your location. You can type your city below.'
        );
      }
    };

    navigator.geolocation.getCurrentPosition(onPosition, onError, {
      enableHighAccuracy: false,
      timeout: 12000,
      maximumAge: 60000,
    });

    watchIdRef.current = navigator.geolocation.watchPosition(onPosition, onError, {
      enableHighAccuracy: false,
      timeout: 15000,
      maximumAge: 60000,
    });
  };

  // Sync dynamic AQI accent CSS custom properties
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--aqi-accent', aqiInfo.hex);
    root.style.setProperty('--aqi-accent-soft', aqiInfo.softBg);
    root.style.setProperty('--aqi-accent-border', aqiInfo.borderHex);
  }, [aqiInfo]);

  // Rotate friendly loading message while generating
  useEffect(() => {
    if (!isPlanLoading) return;
    const interval = setInterval(() => {
      setLoadingMsgIdx((prev) => (prev + 1) % 4);
    }, 2600);
    return () => clearInterval(interval);
  }, [isPlanLoading]);

  // Calculate live impact metrics from checked checklist items + active simulator levers
  const liveImpact = useMemo(
    () => calculateLiveImpact(plan, checkedItemIds, activeLeverIds),
    [plan, checkedItemIds, activeLeverIds]
  );

  // Generate Personalized Family Plan (server handles JSON retry and Flash model failover)
  const handleGeneratePlan = async (targetProfile: FamilyProfile) => {
    setActiveMainTab('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      setProfile((prev) => ({ ...prev, aqi: validated.meta.aqi }));
      setPlan(validated);
      refreshSubmissions();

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

  // Generate Family Plan (with server-side failover & schema validation)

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
        throw new Error('Failed to connect to AeroPulse chat stream.');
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
      if (mod.type === 'what_if_simulator' || mod.type === 'community_nudge') {
        return;
      }
      if (mod.type === 'action_checklist') {
        if (!checklistInserted) {
          checklistInserted = true;
          list.push({
            key: 'action_checklist_tabs',
            title: isHi ? 'अनुशंसित कार्य योजना' : 'Recommended Action Plan',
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
    onTakeToCommunity: () => {},
    onMarkModuleInteracted: markModuleInteracted,
  };

  // Plan Progress Ring SVG math
  const ringRadius = 18;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - liveImpact.completionPct / 100);

  return (
    <div className="relative min-h-screen flex flex-col text-slate-900 dark:text-slate-100">
      <AtmosphericBackground accentHex={aqiInfo.hex} aqi={profile.aqi} isDark={isDark} />

      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="no-print sticky top-0 z-30 bg-white/75 dark:bg-slate-950/75 backdrop-blur-xl border-b border-emerald-950/10 dark:border-emerald-400/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark with environment emblem */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveMainTab('family');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 font-display flex items-center gap-2.5"
          >
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-xs">
              <Leaf className="w-4 h-4" />
            </span>
            <span>{t.appName}</span>
          </a>

          {/* Zone 2: Standardized pill navigation */}
          <nav
            aria-label="Primary Navigation"
            className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 overflow-x-auto no-scrollbar"
          >
            <button
              type="button"
              onClick={() => setActiveMainTab('family')}
              className={`px-3.5 py-1.5 rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeMainTab === 'family'
                  ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-200 border border-emerald-500/30 font-bold'
                  : 'border border-transparent hover:bg-emerald-950/5 dark:hover:bg-emerald-950/50 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.familyTab}
            </button>
            {(plan || isPlanLoading) && (
              <button
                type="button"
                onClick={() => setActiveMainTab('report')}
                className={`px-3.5 py-1.5 rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  activeMainTab === 'report'
                    ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-200 border border-emerald-500/30 font-bold'
                    : 'border border-transparent hover:bg-emerald-950/5 dark:hover:bg-emerald-950/50 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {isHi ? 'वायु रिपोर्ट' : 'Air Report'}
              </button>
            )}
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

      {/* Subheader Strip: Minimal Live Air Status & Location Tracking */}
      <div className="no-print relative z-10 bg-white/55 dark:bg-slate-950/55 backdrop-blur-md border-b border-emerald-950/10 dark:border-emerald-400/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800/80 border border-emerald-950/10 dark:border-emerald-400/20 text-xs sm:text-sm text-slate-700 dark:text-slate-200 tabular-nums">
              <span
                className="w-2 h-2 rounded-full animate-pulse shrink-0"
                style={{ backgroundColor: aqiInfo.hex }}
              />
              <span>
                {profile.city} · {isHi ? 'हवा:' : 'Air:'}{' '}
                <strong>{isHi ? aqiInfo.labelHi : aqiInfo.labelEn}</strong> ({profile.aqi})
              </span>
            </span>
            <button
              type="button"
              onClick={handleToggleLocationTracking}
              disabled={isLocating}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                isTrackingLocation
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white/80 dark:bg-slate-800/80 text-emerald-700 dark:text-emerald-300 border-emerald-950/15 dark:border-emerald-400/25 hover:border-emerald-500'
              }`}
            >
              {isLocating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <LocateFixed className="w-3.5 h-3.5" />
              )}
              <span>
                {isLocating
                  ? isHi
                    ? 'खोज रहे हैं...'
                    : 'Locating...'
                  : isTrackingLocation
                  ? isHi
                    ? 'लाइव लोकेशन चालू'
                    : 'Tracking Live'
                  : isHi
                  ? 'लोकेशन ट्रैक करें'
                  : 'Track Location'}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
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

      {/* Main Responsive Content Container (capped around 1440px) */}
      <main className="no-print relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeMainTab === 'family' ? (
          <div className="max-w-3xl mx-auto py-2">
            <ProfileForm
              profile={profile}
              onChange={setProfile}
              onSubmit={handleGeneratePlan}
              isLoading={isPlanLoading}
              onTrackLocation={handleToggleLocationTracking}
              isLocating={isLocating}
              isTrackingLocation={isTrackingLocation}
              locationError={locationError}
            />
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-5">
            {/* Dedicated Centered User Report Page */}
            <div className="space-y-4">
              {/* Sleek Floating Pill Report Toolbar */}
              <div className="sticky top-16 z-20 bg-white/85 dark:bg-[#0b1f18]/90 backdrop-blur-xl border border-emerald-900/15 dark:border-emerald-400/20 shadow-[0_8px_24px_rgb(0,0,0,0.08)] dark:shadow-[0_8px_28px_rgb(0,0,0,0.4)] rounded-full px-4 py-2 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setActiveMainTab('family')}
                  className="px-3.5 py-1.5 rounded-full border border-emerald-900/15 dark:border-emerald-400/20 bg-white/80 dark:bg-emerald-950/60 hover:border-emerald-500 text-xs font-bold text-emerald-950 dark:text-emerald-100 cursor-pointer transition-colors"
                >
                  {isHi ? '← आकलन बदलें' : '← Edit Assessment'}
                </button>

                {plan && !isPlanLoading && !planError && (
                  <nav aria-label="Report Sections" className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                    {[
                      {
                        key: nonChecklistModules.find((m) => m.key.startsWith('risk_overview'))?.key,
                        label: isHi ? 'सारांश' : 'Overview',
                      },
                      {
                        key: nonChecklistModules.find((m) => m.key.startsWith('safe_window_timeline'))?.key,
                        label: isHi ? 'समय' : 'Schedule',
                      },
                      {
                        key: 'action_checklist_tabs',
                        label: isHi ? 'कार्य योजना' : 'Action Plan',
                      },
                      {
                        key: nonChecklistModules.find((m) => m.key.startsWith('impact_summary'))?.key,
                        label: isHi ? 'प्रभाव' : 'Impact',
                      },
                      {
                        key: 'report_ai_chat',
                        label: 'AeroPulse AI',
                      },
                    ]
                      .filter((p): p is { key: string; label: string } => Boolean(p.key))
                      .map((pill) => (
                        <button
                          key={pill.key}
                          type="button"
                          onClick={() => {
                            if (pill.key === 'report_ai_chat') {
                              setIsMobileChatOpen(true);
                              return;
                            }
                            const el = document.getElementById(`mod-${pill.key}`);
                            el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }}
                          className="px-3.5 py-1.5 rounded-full text-xs font-semibold hover:bg-emerald-600 hover:text-white text-emerald-900 dark:text-emerald-100 whitespace-nowrap shrink-0 transition-all cursor-pointer"
                        >
                          {pill.label}
                        </button>
                      ))}
                  </nav>
                )}
              </div>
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
                  {/* Live Area Air Quality & 6-Pollutant Stats Card */}
                  {plan.meta.air_stats && (
                    <section className="bg-white/85 dark:bg-[#0b1f18]/80 backdrop-blur-xl border border-emerald-900/12 dark:border-emerald-400/15 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-[0_8px_32px_rgb(0,0,0,0.35)] ring-1 ring-inset ring-white/40 dark:ring-emerald-300/10 rounded-3xl p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-emerald-900/10 dark:border-emerald-400/15">
                        <div className="flex items-center gap-3">
                          <span className="w-1.5 h-7 rounded-full bg-gradient-to-b from-emerald-400 to-teal-500 shrink-0" />
                          <div>
                            <h3 className="text-base sm:text-lg font-bold text-emerald-950 dark:text-emerald-50 tracking-tight font-display">
                              {isHi
                                ? `क्षेत्रीय वायु गुणवत्ता विश्लेषण · ${plan.meta.city}`
                                : `Regional Air Quality Metrics · ${plan.meta.city}`}
                            </h3>
                            <p className="text-xs text-emerald-800/70 dark:text-emerald-200/70">
                              {isHi
                                ? 'मानक सुरक्षा सीमाओं के विरुद्ध वास्तविक समय के प्रदूषक स्तर'
                                : 'Real-time pollutant concentrations benchmarked against CPCB/WHO thresholds'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
                          <span className="px-3 py-1.5 rounded-xl bg-emerald-950/5 dark:bg-emerald-950/70 border border-emerald-900/15 dark:border-emerald-400/20 text-emerald-900 dark:text-emerald-100">
                            {isHi ? 'बाहरी AQI:' : 'Outdoor AQI:'} {plan.meta.air_stats.outdoor_aqi}
                          </span>
                          <span
                            className="px-3 py-1.5 rounded-xl text-white"
                            style={{ backgroundColor: aqiInfo.hex }}
                          >
                            {isHi ? 'घर का स्कोर:' : 'Home Score:'} {plan.meta.air_stats.household_score}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                        {[
                          { label: 'PM2.5', val: plan.meta.air_stats.pm2_5, unit: 'µg/m³', limit: 60 },
                          { label: 'PM10', val: plan.meta.air_stats.pm10, unit: 'µg/m³', limit: 100 },
                          { label: 'NO₂', val: plan.meta.air_stats.no2, unit: 'µg/m³', limit: 80 },
                          { label: 'SO₂', val: plan.meta.air_stats.so2, unit: 'µg/m³', limit: 80 },
                          { label: 'O₃', val: plan.meta.air_stats.o3, unit: 'µg/m³', limit: 100 },
                          { label: 'CO', val: plan.meta.air_stats.co, unit: 'mg/m³', limit: 2 },
                        ].map((stat) => {
                          const hasVal = typeof stat.val === 'number';
                          const ratio = hasVal ? (stat.val as number) / stat.limit : 0;
                          const statusColor = !hasVal
                            ? 'bg-slate-400'
                            : ratio <= 0.6
                            ? 'bg-emerald-500'
                            : ratio <= 1.2
                            ? 'bg-amber-500'
                            : 'bg-rose-500';
                          return (
                            <div
                              key={stat.label}
                              className="p-3 rounded-xl border border-emerald-900/10 dark:border-emerald-400/15 bg-white/60 dark:bg-[#071510]/65 space-y-1.5"
                            >
                              <div className="flex items-center justify-between text-xs font-bold text-emerald-900/75 dark:text-emerald-200/80">
                                <span>{stat.label}</span>
                                <span className={`w-2 h-2 rounded-full ${statusColor}`} />
                              </div>
                              <div className="text-base font-bold text-emerald-950 dark:text-white tabular-nums">
                                {hasVal ? stat.val : '—'}{' '}
                                <span className="text-[11px] font-normal opacity-70">{stat.unit}</span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-emerald-950/10 dark:bg-emerald-950 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${statusColor}`}
                                  style={{ width: `${Math.min(100, Math.max(8, ratio * 65))}%` }}
                                />
                              </div>
                              <div className="text-[10px] text-emerald-800/60 dark:text-emerald-300/60">
                                Safe ≤ {stat.limit} {stat.unit}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {/* Render Modules from Registry */}
                  <div className="space-y-4">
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
                            className="bg-white/85 dark:bg-[#0b1f18]/80 backdrop-blur-xl border border-emerald-900/12 dark:border-emerald-400/15 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-[0_8px_32px_rgb(0,0,0,0.35)] ring-1 ring-inset ring-white/40 dark:ring-emerald-300/10 rounded-3xl p-6 space-y-5 scroll-mt-32"
                          >
                            {/* Module Header with Pin, Ask AI, Collapse */}
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-emerald-900/10 dark:border-emerald-400/15">
                              <h3 className="text-base sm:text-lg font-bold text-emerald-950 dark:text-emerald-50 tracking-tight font-display flex items-center gap-2.5">
                                <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-emerald-400 to-teal-500 shrink-0" />
                                <span>{item.title}</span>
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
                          className="bg-white/85 dark:bg-[#0b1f18]/80 backdrop-blur-xl border border-emerald-900/12 dark:border-emerald-400/15 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-[0_8px_32px_rgb(0,0,0,0.35)] ring-1 ring-inset ring-white/40 dark:ring-emerald-300/10 rounded-3xl p-6 space-y-5 scroll-mt-32"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-emerald-900/10 dark:border-emerald-400/15">
                            <h3 className="text-base sm:text-lg font-bold text-emerald-950 dark:text-emerald-50 tracking-tight font-display flex items-center gap-2.5">
                              <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-emerald-400 to-teal-500 shrink-0" />
                              <span>{item.title}</span>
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
          </div>
        )}

        {/* Floating Pop-Up AI Assistant (Desktop & Mobile) */}
        <div>
            {!isMobileChatOpen && (
              <button
                type="button"
                onClick={() => setIsMobileChatOpen(true)}
                className="fixed bottom-6 right-6 z-40 px-4 py-3 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm shadow-xl flex items-center gap-2 min-h-[48px] cursor-pointer transition-all"
              >
                <MessageSquare className="w-4 h-4" />
                <span>{t.chatTitle}</span>
              </button>
            )}

            {isMobileChatOpen && (
              <div className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2rem)] sm:w-[440px] shadow-2xl rounded-2xl">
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

      {/* Persistent Medical Safety Footer on Every Screen (Step 6) */}
      <footer className="no-print relative z-10 border-t border-emerald-950/10 dark:border-emerald-400/15 bg-white/75 dark:bg-slate-950/75 backdrop-blur-md py-3.5 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <p className="font-medium text-center sm:text-left">{t.safetyFooter}</p>
          <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
            AeroPulse · Indian AQI Scale (0–500)
          </span>
        </div>
      </footer>
    </div>
  );
}
