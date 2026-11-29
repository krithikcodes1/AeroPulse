import React, { useEffect, useRef, useState } from 'react';
import { DEMO_PROFILE_DELHI, DEMO_PROFILE_LUCKNOW, INDIAN_CITIES } from '../data/constants';
import { FamilyProfile } from '../types/cleanAir';
import {
  AlertCircle,
  Bike,
  Bus,
  Car,
  Check,
  Flame,
  Footprints,
  HeartPulse,
  Home,
  Laptop,
  Leaf,
  Loader2,
  MapPin,
  Search,
  Sparkles,
  Sprout,
  TrainFront,
  UserCheck,
  Users,
  Wind,
} from 'lucide-react';

interface ProfileFormProps {
  profile: FamilyProfile;
  onChange: (updated: FamilyProfile) => void;
  onSubmit: (profileToGenerate: FamilyProfile) => void;
  isLoading: boolean;
  wideLayout?: boolean;
  onTrackLocation?: () => void;
  isLocating?: boolean;
  isTrackingLocation?: boolean;
  locationError?: string | null;
}

const DEMO_BENGALURU: FamilyProfile = {
  city: 'Bengaluru',
  aqi: 85,
  adults: 2,
  children: 0,
  elderly: 0,
  conditions: { asthma: false, heart: false, pregnancy: false, allergies: false },
  commute: 'cycle',
  homeType: 'apartment',
  floorLevel: 3,
  windowType: 'standard',
  cooling: 'fan',
  cookingFuel: 'induction',
  indoorPlants: true,
  budget: 'Low',
  language: 'en',
};

export const ProfileForm: React.FC<ProfileFormProps> = ({
  profile,
  onChange,
  onSubmit,
  isLoading,
  onTrackLocation,
  isLocating = false,
  isTrackingLocation = false,
  locationError = null,
}) => {
  const [cityError, setCityError] = useState<string | null>(null);
  const lastPredictedCityRef = useRef<string>('');
  const latestProfileRef = useRef(profile);
  latestProfileRef.current = profile;

  const isHi = profile.language === 'hi';

  // Auto-predict live AQI in the background when city changes
  useEffect(() => {
    const cityTrimmed = profile.city.trim();
    if (cityTrimmed.length < 2) return;
    if (lastPredictedCityRef.current.toLowerCase() === cityTrimmed.toLowerCase()) return;

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/city-aqi?city=${encodeURIComponent(cityTrimmed)}`);
        if (res.ok) {
          const data = await res.json();
          if (typeof data.aqi === 'number') {
            lastPredictedCityRef.current = cityTrimmed;
            onChange({ ...latestProfileRef.current, aqi: data.aqi });
          }
        }
      } catch {
        // Keep current score silently if offline
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [profile.city, onChange]);

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.city || profile.city.trim().length < 2) {
      setCityError(
        isHi ? 'कृपया अपने शहर या इलाके का नाम लिखें।' : 'Please enter your city or neighbourhood.'
      );
      return;
    }
    setCityError(null);
    onSubmit(profile);
  };

  const applySample = (sample: FamilyProfile) => {
    setCityError(null);
    onChange(sample);
    onSubmit(sample);
  };

  const hasChildren = profile.children > 0;
  const hasElderly = profile.elderly > 0;
  const hasAsthma = profile.conditions.asthma;
  const hasAllergies = profile.conditions.allergies;

  const commuteOptions: Array<{
    key: FamilyProfile['commute'];
    label: string;
    labelHi: string;
    icon: React.ReactNode;
  }> = [
    { key: 'car', label: 'Car', labelHi: 'कार', icon: <Car className="w-4 h-4" /> },
    { key: 'two-wheeler', label: '2-Wheeler', labelHi: 'बाइक', icon: <Bike className="w-4 h-4" /> },
    { key: 'bus', label: 'Bus', labelHi: 'बस', icon: <Bus className="w-4 h-4" /> },
    { key: 'metro', label: 'Metro', labelHi: 'मेट्रो', icon: <TrainFront className="w-4 h-4" /> },
    { key: 'local_train', label: 'Local Train', labelHi: 'लोकल ट्रेन', icon: <TrainFront className="w-4 h-4" /> },
    { key: 'walk', label: 'Walk / Cycle', labelHi: 'पैदल / साइकिल', icon: <Footprints className="w-4 h-4" /> },
    { key: 'wfh', label: 'Work from Home', labelHi: 'घर से काम', icon: <Laptop className="w-4 h-4" /> },
  ];

  const selectedCommutes: FamilyProfile['commute'][] =
    profile.commuteModes && profile.commuteModes.length > 0
      ? profile.commuteModes
      : [profile.commute];

  const toggleCommuteMode = (mode: FamilyProfile['commute']) => {
    const exists = selectedCommutes.includes(mode);
    let next: FamilyProfile['commute'][];
    if (exists) {
      if (selectedCommutes.length === 1) return; // keep at least one selected
      next = selectedCommutes.filter((m) => m !== mode);
    } else {
      next = [...selectedCommutes, mode];
    }
    onChange({
      ...profile,
      commute: next[0],
      commuteModes: next,
    });
  };

  return (
    <form
      onSubmit={validateAndSubmit}
      aria-label="Clean Air Setup"
      className="bg-[#f8fcf9]/90 dark:bg-[#0c2119]/80 backdrop-blur-xl border border-emerald-900/12 dark:border-emerald-400/20 shadow-lg rounded-3xl p-5 sm:p-7 space-y-6"
    >
      {/* Card Header: Nature Identity + Language Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-emerald-900/10 dark:border-emerald-400/15">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-2xl bg-emerald-600/15 dark:bg-emerald-400/15 border border-emerald-600/25 dark:border-emerald-400/25 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
            <Sprout className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-emerald-950 dark:text-emerald-50 font-display leading-tight">
              {isHi ? 'आपका स्वच्छ हवा चेक' : 'Daily Air & Home Check'}
            </h2>
            <p className="text-xs text-emerald-800/70 dark:text-emerald-200/70">
              {isHi ? 'आपके शहर और घर के अनुसार आसान सुझाव' : 'Personalised to your local air and home environment'}
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-full p-0.5 bg-emerald-950/5 dark:bg-emerald-950/60 border border-emerald-900/15 dark:border-emerald-400/20 text-xs">
          <button
            type="button"
            onClick={() => onChange({ ...profile, language: 'en' })}
            className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
              profile.language === 'en'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'text-emerald-800/70 dark:text-emerald-200/70'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...profile, language: 'hi' })}
            className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
              profile.language === 'hi'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'text-emerald-800/70 dark:text-emerald-200/70'
            }`}
          >
            हिंदी
          </button>
        </div>
      </div>

      {/* Section 1: Location Search */}
      <div className="space-y-3">
        <label
          htmlFor="city-input"
          className="text-sm font-semibold text-emerald-950 dark:text-emerald-100 flex items-center gap-2"
        >
          <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{isHi ? 'आपका शहर या इलाका' : 'Where are you breathing today?'}</span>
        </label>

        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl border border-emerald-900/15 dark:border-emerald-400/25 bg-white/80 dark:bg-[#071510]/85 focus-within:border-emerald-500 transition-colors">
          <Search className="w-4 h-4 text-emerald-600/70 dark:text-emerald-400/70 shrink-0" />
          <input
            id="city-input"
            list="indian-cities-list"
            type="text"
            value={profile.city}
            onChange={(e) => {
              setCityError(null);
              onChange({ ...profile, city: e.target.value });
            }}
            placeholder={isHi ? 'शहर का नाम लिखें...' : 'Type your city or neighbourhood...'}
            className="flex-1 bg-transparent py-2 text-sm sm:text-base text-emerald-950 dark:text-emerald-50 placeholder:text-emerald-800/45 dark:placeholder:text-emerald-200/40 focus:outline-none min-w-0"
          />
          {onTrackLocation && (
            <button
              type="button"
              onClick={onTrackLocation}
              disabled={isLocating}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                isTrackingLocation
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 border-emerald-600/25 dark:border-emerald-400/30 hover:border-emerald-500'
              }`}
            >
              {isLocating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <span
                  className={`w-2 h-2 rounded-full ${
                    isTrackingLocation ? 'bg-lime-300 animate-pulse' : 'bg-emerald-500'
                  }`}
                />
              )}
              <span>
                {isLocating
                  ? isHi
                    ? 'खोज रहे हैं...'
                    : 'Locating...'
                  : isTrackingLocation
                  ? isHi
                    ? 'लाइव लोकेशन'
                    : 'Tracking live'
                  : isHi
                  ? 'लोकेशन चुनें'
                  : 'Detect location'}
              </span>
            </button>
          )}
        </div>

        <datalist id="indian-cities-list">
          {INDIAN_CITIES.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <span className="text-[11px] font-semibold tracking-wide uppercase text-emerald-800/60 dark:text-emerald-300/60">
            {isHi ? 'त्वरित उदाहरण:' : 'Quick presets:'}
          </span>
          {[
            { label: isHi ? 'दिल्ली · परिवार' : 'Delhi · Family', sample: DEMO_PROFILE_DELHI },
            { label: isHi ? 'लखनऊ · बुजुर्ग' : 'Lucknow · Seniors', sample: DEMO_PROFILE_LUCKNOW },
            { label: isHi ? 'बेंगलुरु · साइकिल' : 'Bengaluru · Cyclist', sample: DEMO_BENGALURU },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={isLoading}
              onClick={() => applySample(item.sample)}
              className="px-3 py-1 rounded-full text-xs font-medium border border-emerald-900/15 dark:border-emerald-400/20 bg-emerald-50/70 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 hover:border-emerald-500 transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>

        {cityError && (
          <p role="alert" className="text-xs text-red-500 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{cityError}</span>
          </p>
        )}
        {locationError && (
          <p role="alert" className="text-xs text-amber-500 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{locationError}</span>
          </p>
        )}
      </div>

      {/* Section 2: Household & Care (4 Organic Pill-Cards) */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-950 dark:text-emerald-100">
          <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{isHi ? 'घर के सदस्य और स्वास्थ्य' : 'Household & Care'}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            {
              active: hasChildren,
              icon: <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
              title: isHi ? 'बच्चे (<12)' : 'Kids (<12)',
              onClick: () =>
                onChange({
                  ...profile,
                  children: hasChildren ? 0 : 1,
                  adults: Math.max(1, profile.adults || 2),
                }),
            },
            {
              active: hasElderly,
              icon: <UserCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />,
              title: isHi ? 'बुजुर्ग (60+)' : 'Seniors (60+)',
              onClick: () =>
                onChange({
                  ...profile,
                  elderly: hasElderly ? 0 : 1,
                  adults: Math.max(1, profile.adults || 2),
                }),
            },
            {
              active: hasAsthma,
              icon: <HeartPulse className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
              title: isHi ? 'अस्थमा / सांस' : 'Asthma / Heart',
              onClick: () =>
                onChange({
                  ...profile,
                  conditions: { ...profile.conditions, asthma: !hasAsthma },
                }),
            },
            {
              active: hasAllergies,
              icon: <Leaf className="w-4 h-4 text-lime-600 dark:text-lime-400" />,
              title: isHi ? 'धूल से एलर्जी' : 'Dust Allergy',
              onClick: () =>
                onChange({
                  ...profile,
                  conditions: { ...profile.conditions, allergies: !hasAllergies },
                }),
            },
          ].map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={card.onClick}
              aria-pressed={card.active}
              className={`px-3 py-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                card.active
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-950 dark:text-emerald-50 shadow-xs'
                  : 'border-emerald-900/12 dark:border-emerald-400/15 bg-white/60 dark:bg-[#071510]/60 text-emerald-900/80 dark:text-emerald-100/80 hover:border-emerald-500/50'
              }`}
            >
              <span className="flex items-center gap-2 text-xs font-semibold truncate">
                {card.icon}
                <span className="truncate">{card.title}</span>
              </span>
              {card.active && (
                <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Section 3: Daily Travel (Multi-Select Organic Wrap Pills) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-950 dark:text-emerald-100">
            <Car className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{isHi ? 'रोज की यात्रा' : 'Daily Travel'}</span>
          </div>
          <span className="text-[11px] text-emerald-800/60 dark:text-emerald-300/60">
            {isHi ? 'एक से अधिक चुन सकते हैं' : 'Select all that apply'}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {commuteOptions.map((opt) => {
            const active =
              selectedCommutes.includes(opt.key) ||
              (opt.key === 'walk' && selectedCommutes.includes('cycle'));
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleCommuteMode(opt.key)}
                className={`px-3.5 py-2 rounded-xl border inline-flex items-center gap-2 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                    : 'border-emerald-900/12 dark:border-emerald-400/15 bg-white/60 dark:bg-[#071510]/60 text-emerald-900/80 dark:text-emerald-100/80 hover:border-emerald-500/50'
                }`}
              >
                {opt.icon}
                <span>{isHi ? opt.labelHi : opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 4: Home Environment & Kitchen */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <div className="p-3.5 rounded-2xl border border-emerald-900/10 dark:border-emerald-400/15 bg-white/50 dark:bg-[#071510]/50 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900/75 dark:text-emerald-200/80">
            <Home className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{isHi ? 'घर और खिड़कियां' : 'Home & Windows'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { k: 'apartment', l: isHi ? 'फ्लैट' : 'Apartment' },
                { k: 'house', l: isHi ? 'मकान' : 'House' },
              ] as const
            ).map((h) => (
              <button
                key={h.k}
                type="button"
                onClick={() => onChange({ ...profile, homeType: h.k })}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  profile.homeType === h.k
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'border-emerald-900/15 dark:border-emerald-400/20 text-emerald-900/80 dark:text-emerald-200/80'
                }`}
              >
                {h.l}
              </button>
            ))}
            {(
              [
                { k: 'sealed', l: isHi ? 'बंद' : 'Sealed' },
                { k: 'standard', l: isHi ? 'सामान्य' : 'Standard' },
                { k: 'leaky', l: isHi ? 'खुली दरारें' : 'Leaky' },
              ] as const
            ).map((w) => (
              <button
                key={w.k}
                type="button"
                onClick={() => onChange({ ...profile, windowType: w.k })}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  profile.windowType === w.k
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'border-emerald-900/15 dark:border-emerald-400/20 text-emerald-900/80 dark:text-emerald-200/80'
                }`}
              >
                {w.l}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl border border-emerald-900/10 dark:border-emerald-400/15 bg-white/50 dark:bg-[#071510]/50 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900/75 dark:text-emerald-200/80">
            <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{isHi ? 'रसोई और हवा' : 'Cooking & Indoor Air'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { k: 'lpg', l: 'LPG' },
                { k: 'induction', l: isHi ? 'इंडक्शन' : 'Induction' },
                { k: 'chulha', l: isHi ? 'चूल्हा' : 'Chulha' },
              ] as const
            ).map((f) => (
              <button
                key={f.k}
                type="button"
                onClick={() => onChange({ ...profile, cookingFuel: f.k })}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  profile.cookingFuel === f.k
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'border-emerald-900/15 dark:border-emerald-400/20 text-emerald-900/80 dark:text-emerald-200/80'
                }`}
              >
                {f.l}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...profile,
                  cooling: profile.cooling === 'purifier' ? 'fan' : 'purifier',
                })
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1 ${
                profile.cooling === 'purifier'
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'border-emerald-900/15 dark:border-emerald-400/20 text-emerald-900/80 dark:text-emerald-200/80'
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>{isHi ? 'प्यूरीफायर' : 'HEPA Purifier'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section 5: Surroundings, Outdoor Time & Indoor Habits for Most Accurate Readings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-3.5 rounded-2xl border border-emerald-900/10 dark:border-emerald-400/15 bg-white/50 dark:bg-[#071510]/50 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900/75 dark:text-emerald-200/80">
            <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{isHi ? 'आसपास का माहौल और मंजिल' : 'Surroundings & Floor'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { k: 'green', l: isHi ? 'शांत / हरा' : 'Quiet / Green' },
                { k: 'traffic', l: isHi ? 'मुख्य सड़क' : 'Main Road' },
                { k: 'construction', l: isHi ? 'निर्माण धूल' : 'Construction Dust' },
              ] as const
            ).map((s) => (
              <button
                key={s.k}
                type="button"
                onClick={() => onChange({ ...profile, surroundings: s.k })}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  (profile.surroundings || 'green') === s.k
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'border-emerald-900/15 dark:border-emerald-400/20 text-emerald-900/80 dark:text-emerald-200/80'
                }`}
              >
                {s.l}
              </button>
            ))}
            {(
              [
                { v: 0, l: isHi ? 'ग्राउंड' : 'Ground' },
                { v: 2, l: isHi ? '1–3 मंजिल' : 'Floor 1–3' },
                { v: 6, l: isHi ? '4+ मंजिल' : 'Floor 4+' },
              ] as const
            ).map((fl) => {
              const active =
                fl.v === 0
                  ? profile.floorLevel === 0
                  : fl.v === 2
                  ? profile.floorLevel >= 1 && profile.floorLevel <= 3
                  : profile.floorLevel >= 4;
              return (
                <button
                  key={fl.v}
                  type="button"
                  onClick={() => onChange({ ...profile, floorLevel: fl.v })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'border-emerald-900/15 dark:border-emerald-400/20 text-emerald-900/80 dark:text-emerald-200/80'
                  }`}
                >
                  {fl.l}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl border border-emerald-900/10 dark:border-emerald-400/15 bg-white/50 dark:bg-[#071510]/50 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900/75 dark:text-emerald-200/80">
            <Wind className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{isHi ? 'बाहर का समय और घर की आदतें' : 'Outdoor Time & Habits'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { k: 'low', l: isHi ? '< 1 घंटा' : '< 1 hr/day' },
                { k: 'medium', l: isHi ? '1–3 घंटे' : '1–3 hrs/day' },
                { k: 'high', l: isHi ? '3+ घंटे' : '3+ hrs/day' },
              ] as const
            ).map((oh) => (
              <button
                key={oh.k}
                type="button"
                onClick={() => onChange({ ...profile, outdoorHours: oh.k })}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  (profile.outdoorHours || 'medium') === oh.k
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'border-emerald-900/15 dark:border-emerald-400/20 text-emerald-900/80 dark:text-emerald-200/80'
                }`}
              >
                {oh.l}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onChange({ ...profile, indoorSmoke: !profile.indoorSmoke })}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                profile.indoorSmoke
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'border-emerald-900/15 dark:border-emerald-400/20 text-emerald-900/80 dark:text-emerald-200/80'
              }`}
            >
              {isHi ? 'अगरबत्ती / कॉइल' : 'Incense / Coils'}
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...profile, indoorPlants: !profile.indoorPlants })}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                profile.indoorPlants
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'border-emerald-900/15 dark:border-emerald-400/20 text-emerald-900/80 dark:text-emerald-200/80'
              }`}
            >
              {isHi ? 'घर में पौधे' : 'Indoor Plants'}
            </button>
          </div>
        </div>
      </div>

      {/* Primary CTA */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 hover:from-emerald-600 hover:to-teal-500 text-white font-bold text-base shadow-md hover:shadow-lg disabled:opacity-60 transition-all flex items-center justify-center gap-2 min-h-[52px] cursor-pointer"
      >
        <Sparkles className="w-5 h-5 shrink-0" />
        <span>
          {isLoading
            ? isHi
              ? 'रिपोर्ट तैयार हो रही है...'
              : 'Generating your report...'
            : isHi
            ? 'मेरी स्वच्छ हवा रिपोर्ट देखें'
            : 'Get My Clean Air Report'}
        </span>
      </button>
    </form>
  );
};
