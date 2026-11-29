import React, { useState } from 'react';
import {
  DEMO_PROFILE_DELHI,
  DEMO_PROFILE_LUCKNOW,
  INDIAN_CITIES,
  UI_STRINGS,
  getAqiBandInfo,
} from '../data/constants';
import { FamilyProfile } from '../types/cleanAir';
import {
  AlertCircle,
  Car,
  Flame,
  Home,
  Minus,
  Plus,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';

interface ProfileFormProps {
  profile: FamilyProfile;
  onChange: (updated: FamilyProfile) => void;
  onSubmit: (profileToGenerate: FamilyProfile) => void;
  isLoading: boolean;
}

export const ProfileForm: React.FC<ProfileFormProps> = ({
  profile,
  onChange,
  onSubmit,
  isLoading,
}) => {
  const [errors, setErrors] = useState<{ city?: string; aqi?: string; members?: string }>({});
  const t = UI_STRINGS[profile.language];
  const aqiInfo = getAqiBandInfo(profile.aqi);
  const isHi = profile.language === 'hi';

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { city?: string; aqi?: string; members?: string } = {};

    if (!profile.city || profile.city.trim().length < 2) {
      newErrors.city = isHi
        ? 'कृपया अपने शहर या इलाके का नाम लिखें।'
        : 'Please type or tap your city name.';
    }
    if (isNaN(profile.aqi) || profile.aqi < 0 || profile.aqi > 500) {
      newErrors.aqi = isHi
        ? 'हवा का स्कोर 0 और 500 के बीच होना चाहिए।'
        : 'Air score must be between 0 and 500.';
    }
    const totalMembers =
      (Number(profile.adults) || 0) +
      (Number(profile.children) || 0) +
      (Number(profile.elderly) || 0);
    if (totalMembers < 1) {
      newErrors.members = isHi
        ? 'घर में कम से कम 1 सदस्य होना चाहिए।'
        : 'Please add at least 1 person in your home.';
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      onSubmit(profile);
    }
  };

  const applyDemoProfile = (demo: FamilyProfile) => {
    setErrors({});
    onChange(demo);
    onSubmit(demo);
  };

  return (
    <form
      onSubmit={validateAndSubmit}
      aria-label={t.profileHeading}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-6"
    >
      {/* Header & Language Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          {t.profileHeading}
        </h2>
        <div
          role="group"
          aria-label={t.languageLabel}
          className="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
        >
          <button
            type="button"
            onClick={() => onChange({ ...profile, language: 'en' })}
            className={`px-3.5 py-1.5 text-sm font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer ${
              profile.language === 'en'
                ? 'bg-white dark:bg-slate-900 text-teal-800 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...profile, language: 'hi' })}
            className={`px-3.5 py-1.5 text-sm font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer ${
              profile.language === 'hi'
                ? 'bg-white dark:bg-slate-900 text-teal-800 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            हिंदी
          </button>
        </div>
      </div>

      {/* One-Click Demo Profiles */}
      <div className="space-y-2.5">
        <span className="block text-sm font-bold text-slate-700 dark:text-slate-300">
          {t.demoProfilesLabel}
        </span>
        <div className="grid grid-cols-1 gap-2.5">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => applyDemoProfile(DEMO_PROFILE_DELHI)}
            className="w-full text-left px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-teal-600 dark:hover:border-teal-400 transition-colors flex items-center justify-between gap-3 min-h-[54px] cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-600"
          >
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t.demoDelhi}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {isHi
                  ? '2 वयस्क · 1 बच्चा (अस्थमा) · 12वीं मंजिल फ्लैट · कार'
                  : '2 adults, 1 child with asthma · 12th floor flat · Car & Gas stove'}
              </div>
            </div>
            <span className="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-bold shrink-0">
              {isHi ? 'चुनें →' : 'Try This →'}
            </span>
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => applyDemoProfile(DEMO_PROFILE_LUCKNOW)}
            className="w-full text-left px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-teal-600 dark:hover:border-teal-400 transition-colors flex items-center justify-between gap-3 min-h-[54px] cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-600"
          >
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t.demoLucknow}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {isHi
                  ? '2 बुजुर्ग · ग्राउंड फ्लोर मकान · चूल्हा · कम खर्च वाले उपाय'
                  : '2 seniors · Ground floor house · Chulha stove · Low-cost tips'}
              </div>
            </div>
            <span className="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-bold shrink-0">
              {isHi ? 'चुनें →' : 'Try This →'}
            </span>
          </button>
        </div>
      </div>

      {/* City Input with Large Tap Chips */}
      <div className="space-y-2">
        <label
          htmlFor="city-input"
          className="block text-sm font-bold text-slate-800 dark:text-slate-200"
        >
          {t.cityLabel}
        </label>
        <input
          id="city-input"
          list="indian-cities-list"
          type="text"
          value={profile.city}
          onChange={(e) => {
            setErrors({ ...errors, city: undefined });
            onChange({ ...profile, city: e.target.value });
          }}
          placeholder={isHi ? 'शहर का नाम लिखें (जैसे दिल्ली, लखनऊ)...' : 'Type city name (e.g. Delhi, Lucknow, Mumbai)...'}
          className="w-full px-4 py-3 text-base rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-[48px] focus-visible:outline-2 focus-visible:outline-teal-600"
        />
        <datalist id="indian-cities-list">
          {INDIAN_CITIES.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {isHi ? 'या नीचे दिए गए शहर के नाम पर टैप करें:' : 'Or tap your city below:'}
        </div>
        <div className="flex flex-wrap gap-2">
          {['Delhi', 'Noida', 'Gurugram', 'Lucknow', 'Kanpur', 'Patna', 'Kolkata', 'Mumbai'].map(
            (city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  setErrors({ ...errors, city: undefined });
                  onChange({ ...profile, city });
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors min-h-[36px] cursor-pointer ${
                  profile.city.toLowerCase() === city.toLowerCase()
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-200'
                }`}
              >
                {city}
              </button>
            )
          )}
        </div>
        {errors.city && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1.5 pt-1 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errors.city}</span>
          </p>
        )}
      </div>

      {/* Air Quality Score (AQI) with Simple One-Tap Presets + Plain Meaning */}
      <div className="space-y-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60">
        <div className="space-y-1">
          <label
            htmlFor="aqi-number"
            className="block text-sm font-bold text-slate-800 dark:text-slate-200"
          >
            {t.aqiLabel}
          </label>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {isHi
              ? 'कम नंबर = साफ हवा। ज्यादा नंबर = ज्यादा धुआं और धूल।'
              : 'Lower number = cleaner air. Higher number = more smoke and dust.'}
          </p>
        </div>

        {/* Plain-language Status Box */}
        <div
          className={`p-3 rounded-xl border ${aqiInfo.badgeBgClass} ${aqiInfo.badgeTextClass} space-y-1`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold">
              {isHi ? aqiInfo.labelHi : aqiInfo.labelEn}
            </span>
            <span className="text-base font-bold tabular-nums">
              {isHi ? 'स्कोर:' : 'Score:'} {profile.aqi} / 500
            </span>
          </div>
          <p className="text-xs leading-relaxed">
            {isHi ? aqiInfo.plainMeaningHi : aqiInfo.plainMeaningEn}
          </p>
        </div>

        {/* Quick 1-Tap Air Condition Buttons for Seniors */}
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {isHi ? 'बाहर का मौसम कैसा दिख रहा है? (एक चुनें):' : 'How does the air look outside? (Tap one):'}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {[
              { val: 45, labelEn: 'Clear & Fresh (45)', labelHi: 'बिल्कुल साफ (45)' },
              { val: 90, labelEn: 'Normal Day (90)', labelHi: 'सामान्य हवा (90)' },
              { val: 160, labelEn: 'Hazy / Dusty (160)', labelHi: 'हल्की धूल (160)' },
              { val: 260, labelEn: 'Smoky Air (260)', labelHi: 'धुआं / खराब (260)' },
              { val: 360, labelEn: 'Heavy Smog (360)', labelHi: 'गहरा स्मॉग (360)' },
              { val: 450, labelEn: 'Severe Smog (450)', labelHi: 'खतरनाक धुंध (450)' },
            ].map((preset) => (
              <button
                key={preset.val}
                type="button"
                onClick={() => {
                  setErrors({ ...errors, aqi: undefined });
                  onChange({ ...profile, aqi: preset.val });
                }}
                className={`px-2.5 py-2 rounded-lg border text-xs font-semibold text-left transition-colors min-h-[40px] cursor-pointer ${
                  Math.abs(profile.aqi - preset.val) <= 25
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-slate-900'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                {isHi ? preset.labelHi : preset.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Slider & Number input for fine adjustment */}
        <div className="flex items-center gap-3 pt-1">
          <input
            id="aqi-slider"
            type="range"
            min={0}
            max={500}
            step={5}
            aria-label="Air Score Slider"
            value={Math.min(500, Math.max(0, profile.aqi || 0))}
            onChange={(e) => {
              setErrors({ ...errors, aqi: undefined });
              onChange({ ...profile, aqi: Number(e.target.value) });
            }}
            style={{ accentColor: aqiInfo.hex }}
            className="w-full h-3 rounded-lg cursor-pointer"
          />
          <input
            id="aqi-number"
            type="number"
            min={0}
            max={500}
            value={profile.aqi}
            onChange={(e) => {
              setErrors({ ...errors, aqi: undefined });
              onChange({ ...profile, aqi: Number(e.target.value) });
            }}
            className="w-20 px-2.5 py-2 text-base font-bold text-center tabular-nums rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 min-h-[44px]"
          />
        </div>
        {errors.aqi && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errors.aqi}</span>
          </p>
        )}
      </div>

      {/* Household Members with Easy +/- Buttons */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-200">
          <Users className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span>{t.householdLabel}</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {(
            [
              { key: 'adults', label: t.adults, val: profile.adults },
              { key: 'children', label: t.children, val: profile.children },
              { key: 'elderly', label: t.elderly, val: profile.elderly },
            ] as const
          ).map((member) => (
            <div
              key={member.key}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
            >
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {member.label}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Decrease ${member.label}`}
                  onClick={() => {
                    setErrors({ ...errors, members: undefined });
                    onChange({
                      ...profile,
                      [member.key]: Math.max(0, member.val - 1),
                    });
                  }}
                  className="w-10 h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-base font-bold tabular-nums">
                  {member.val}
                </span>
                <button
                  type="button"
                  aria-label={`Increase ${member.label}`}
                  onClick={() => {
                    setErrors({ ...errors, members: undefined });
                    onChange({
                      ...profile,
                      [member.key]: Math.min(15, member.val + 1),
                    });
                  }}
                  className="w-10 h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
        {errors.members && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errors.members}</span>
          </p>
        )}
      </div>

      {/* Health Concerns Checkboxes (Larger Tap Targets) */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-200">
          <ShieldAlert className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span>{t.healthSensitivities}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {(
            [
              { key: 'asthma', label: t.asthma },
              { key: 'heart', label: t.heart },
              { key: 'pregnancy', label: t.pregnancy },
              { key: 'allergies', label: t.allergies },
            ] as const
          ).map((item) => {
            const checked = profile.conditions[item.key];
            return (
              <label
                key={item.key}
                className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-sm font-semibold cursor-pointer transition-colors min-h-[48px] ${
                  checked
                    ? 'bg-teal-50 dark:bg-teal-950/70 border-teal-600 text-teal-950 dark:text-teal-100'
                    : 'bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) =>
                    onChange({
                      ...profile,
                      conditions: {
                        ...profile.conditions,
                        [item.key]: e.target.checked,
                      },
                    })
                  }
                  className="w-5 h-5 accent-teal-600 rounded shrink-0"
                />
                <span>{item.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Commute */}
      <div className="space-y-2">
        <label
          htmlFor="commute-select"
          className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-200"
        >
          <Car className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span>{t.commuteLabel}</span>
        </label>
        <select
          id="commute-select"
          value={profile.commute}
          onChange={(e) => onChange({ ...profile, commute: e.target.value as any })}
          className="w-full px-3.5 py-3 text-sm font-medium rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-[48px]"
        >
          <option value="walk">{isHi ? 'पैदल चलना (Walking)' : 'Walking'}</option>
          <option value="cycle">{isHi ? 'साइकिल (Bicycle)' : 'Bicycle'}</option>
          <option value="two-wheeler">{isHi ? 'स्कूटर / बाइक (Two-wheeler)' : 'Scooter / Motorcycle'}</option>
          <option value="car">{isHi ? 'कार (Car)' : 'Car'}</option>
          <option value="bus">{isHi ? 'बस / ऑटो (Bus)' : 'Bus / Shared Auto'}</option>
          <option value="metro">{isHi ? 'मेट्रो / लोकल ट्रेन (Metro/Train)' : 'Metro / Local Train'}</option>
          <option value="wfh">{isHi ? 'ज्यादातर घर पर रहते हैं (Stay at Home)' : 'Mostly Stay / Work at Home'}</option>
        </select>
      </div>

      {/* Home & Kitchen Setup */}
      <div className="space-y-3.5 pt-3 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-200">
          <Home className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <span>{t.homeSetupLabel}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="home-type" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {t.homeType}
            </label>
            <select
              id="home-type"
              value={profile.homeType}
              onChange={(e) => onChange({ ...profile, homeType: e.target.value as any })}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 min-h-[46px]"
            >
              <option value="apartment">{isHi ? 'फ्लैट / अपार्टमेंट' : 'Flat / Apartment'}</option>
              <option value="house">{isHi ? 'अलग मकान (Independent House)' : 'Independent House'}</option>
            </select>
          </div>
          <div>
            <label htmlFor="floor-level" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {t.floorLevel}
            </label>
            <input
              id="floor-level"
              type="number"
              min={0}
              max={60}
              value={profile.floorLevel}
              onChange={(e) => onChange({ ...profile, floorLevel: Math.max(0, Number(e.target.value)) })}
              className="w-full px-3 py-2.5 text-sm font-bold tabular-nums rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 min-h-[46px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <div>
            <label htmlFor="window-type" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {t.windowType}
            </label>
            <select
              id="window-type"
              value={profile.windowType}
              onChange={(e) => onChange({ ...profile, windowType: e.target.value as any })}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 min-h-[46px]"
            >
              <option value="sealed">{isHi ? 'पूरी तरह बंद रहती हैं (कोई दरार नहीं)' : 'Close tightly (No gaps)'}</option>
              <option value="standard">{isHi ? 'सामान्य खिड़कियां (थोड़ी हवा आती है)' : 'Normal windows (Small gaps)'}</option>
              <option value="leaky">{isHi ? 'दरारें हैं / बाहर की हवा अंदर आती है' : 'Have gaps / Outside air leaks in'}</option>
            </select>
          </div>

          <div>
            <label htmlFor="cooling-type" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {t.cooling}
            </label>
            <select
              id="cooling-type"
              value={profile.cooling}
              onChange={(e) => onChange({ ...profile, cooling: e.target.value as any })}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 min-h-[46px]"
            >
              <option value="purifier">{isHi ? 'हवा साफ करने की मशीन (Air Purifier)' : 'We have an Air Purifier machine'}</option>
              <option value="ac">{isHi ? 'एसी और पंखा (कोई प्यूरीफायर नहीं)' : 'AC & Fans (No air purifier)'}</option>
              <option value="fan">{isHi ? 'केवल पंखा या कूलर (Fan only)' : 'Ceiling Fans / Cooler only'}</option>
              <option value="none">{isHi ? 'इनमें से कोई नहीं' : 'None of these'}</option>
            </select>
          </div>

          <div>
            <label htmlFor="cooking-fuel" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              <span className="inline-flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-teal-600" />
                {t.cookingFuel}
              </span>
            </label>
            <select
              id="cooking-fuel"
              value={profile.cookingFuel}
              onChange={(e) => onChange({ ...profile, cookingFuel: e.target.value as any })}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 min-h-[46px]"
            >
              <option value="lpg">{isHi ? 'गैस सिलेंडर (LPG)' : 'Gas Cylinder (LPG)'}</option>
              <option value="png">{isHi ? 'पाइप वाली रसोई गैस (PNG)' : 'Piped Kitchen Gas (PNG)'}</option>
              <option value="induction">{isHi ? 'बिजली का चूल्हा / इंडक्शन' : 'Electric / Induction Stove'}</option>
              <option value="chulha">{isHi ? 'लकड़ी, उपले या कोयले का चूल्हा' : 'Wood, Dung, or Coal Chulha'}</option>
            </select>
          </div>

          <label className="flex items-center gap-3 px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold cursor-pointer min-h-[48px]">
            <input
              type="checkbox"
              checked={profile.indoorPlants}
              onChange={(e) => onChange({ ...profile, indoorPlants: e.target.checked })}
              className="w-5 h-5 accent-teal-600 rounded"
            />
            <span>{t.indoorPlants}</span>
          </label>
        </div>
      </div>

      {/* Budget Segmented Control */}
      <div className="space-y-2">
        <span className="block text-sm font-bold text-slate-800 dark:text-slate-200">
          {t.budgetLabel}
        </span>
        <div
          role="group"
          aria-label={t.budgetLabel}
          className="grid grid-cols-3 gap-2 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
        >
          {(
            [
              { id: 'Low', labelEn: 'Free / Low', labelHi: 'मुफ्त / कम खर्च' },
              { id: 'Medium', labelEn: 'Moderate', labelHi: 'मध्यम खर्च' },
              { id: 'High', labelEn: 'Any Budget', labelHi: 'कोई भी बजट' },
            ] as const
          ).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => onChange({ ...profile, budget: b.id })}
              className={`py-2.5 px-2 text-xs sm:text-sm font-bold rounded-lg transition-colors min-h-[44px] cursor-pointer ${
                profile.budget === b.id
                  ? 'bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              {isHi ? b.labelHi : b.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Submit CTA */}
      <button
        type="submit"
        disabled={isLoading}
        style={{ backgroundColor: aqiInfo.hex }}
        className="w-full py-3.5 px-5 rounded-xl text-white font-bold text-base shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity flex items-center justify-center gap-2 min-h-[54px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
      >
        <Sparkles className="w-5 h-5 shrink-0" />
        <span>{isLoading ? t.generatingBtn : t.generateBtn}</span>
      </button>
    </form>
  );
};
