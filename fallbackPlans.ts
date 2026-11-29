function getAqiBand(aqi: number, isHi: boolean): { band: string; risk: 'Low' | 'Moderate' | 'High' | 'Severe' } {
  if (aqi <= 50) return { band: isHi ? 'अच्छी (Good)' : 'Good', risk: 'Low' };
  if (aqi <= 100) return { band: isHi ? 'संतोषजनक (Satisfactory)' : 'Satisfactory', risk: 'Low' };
  if (aqi <= 200) return { band: isHi ? 'मध्यम (Moderate)' : 'Moderate', risk: 'Moderate' };
  if (aqi <= 300) return { band: isHi ? 'खराब (Poor)' : 'Poor', risk: 'High' };
  if (aqi <= 400) return { band: isHi ? 'बहुत खराब (Very Poor)' : 'Very Poor', risk: 'High' };
  return { band: isHi ? 'गंभीर (Severe)' : 'Severe', risk: 'Severe' };
}

function formatCommuteLabel(commute: string, isHi: boolean): string {
  const map: Record<string, [string, string]> = {
    walk: ['walking', 'पैदल चलने'],
    cycle: ['cycling', 'साइकिल चलाने'],
    'two-wheeler': ['two-wheeler riding', 'दोपहिया वाहन'],
    car: ['car travel', 'कार यात्रा'],
    bus: ['bus commute', 'बस यात्रा'],
    metro: ['metro commute', 'मेट्रो यात्रा'],
    local_train: ['local train commute', 'लोकल ट्रेन यात्रा'],
    wfh: ['working from home', 'घर से काम'],
  };
  const pair = map[commute] || [commute || 'daily travel', commute || 'दैनिक यात्रा'];
  return isHi ? pair[1] : pair[0];
}

function formatCommuteList(profile: any, isHi: boolean): string {
  const modes: string[] =
    Array.isArray(profile?.commuteModes) && profile.commuteModes.length > 0
      ? profile.commuteModes
      : [String(profile?.commute || 'car')];
  return modes.map((m) => formatCommuteLabel(m, isHi)).join(' + ');
}

export function buildFallbackFamilyRaw(profile: any) {
  const isHi = profile.language === 'hi';
  const aqi = Number(profile.aqi) || 100;
  const outdoorAqi = Number(profile.outdoorAqi ?? aqi);
  const city = String(profile.city || 'Delhi');
  const adults = Number(profile.adults ?? 2);
  const children = Number(profile.children ?? 0);
  const elderly = Number(profile.elderly ?? 0);
  const floorLevel = Number(profile.floorLevel ?? 0);
  const homeType = profile.homeType === 'apartment' ? (isHi ? 'अपार्टमेंट' : 'apartment') : (isHi ? 'मकान' : 'house');
  const windowType = String(profile.windowType || 'standard');
  const cooling = String(profile.cooling || 'fan');
  const cookingFuel = String(profile.cookingFuel || 'lpg');
  const commuteModes: string[] =
    Array.isArray(profile.commuteModes) && profile.commuteModes.length > 0
      ? profile.commuteModes
      : [String(profile.commute || 'car')];
  const commute = commuteModes[0];
  const commuteSummaryEn = formatCommuteList(profile, false);
  const hasLocalTrain = commuteModes.includes('local_train');
  const budget = String(profile.budget || 'Medium');
  const outdoorHours = String(profile.outdoorHours || 'medium');
  const surroundings = String(profile.surroundings || 'green');
  const hasIndoorSmoke = Boolean(profile.indoorSmoke);

  const { band, risk } = getAqiBand(aqi, isHi);
  const hasAsthma = Boolean(profile.conditions?.asthma);
  const hasHeart = Boolean(profile.conditions?.heart);
  const hasPregnancy = Boolean(profile.conditions?.pregnancy);
  const hasAllergies = Boolean(profile.conditions?.allergies);
  const hasVulnerable =
    children > 0 || elderly > 0 || hasAsthma || hasHeart || hasPregnancy || hasAllergies;

  const isCleanAir = aqi <= 100;
  const isModerateAir = aqi > 100 && aqi <= 200;
  const isPollutedAir = aqi > 200;

  const isChulha = cookingFuel === 'chulha';
  const isInduction = cookingFuel === 'induction';
  const hasPurifier = cooling === 'purifier';
  const hasAc = cooling === 'ac';
  const isLeakyWindows = windowType === 'leaky';
  const isWfh = commuteModes.length === 1 && commuteModes[0] === 'wfh';
  const isOpenCommute = commuteModes.some((m) => m === 'walk' || m === 'cycle' || m === 'two-wheeler' || m === 'local_train');
  const isCar = commuteModes.includes('car');
  const floorTextEn = floorLevel === 0 ? 'ground floor' : `floor ${floorLevel}`;
  const floorTextHi = floorLevel === 0 ? 'ग्राउंड फ्लोर' : `${floorLevel}वीं मंजिल`;

  const conditionTagsEn: string[] = [];
  if (hasAsthma) conditionTagsEn.push('asthma/breathing');
  if (hasHeart) conditionTagsEn.push('heart sensitivity');
  if (hasPregnancy) conditionTagsEn.push('pregnancy');
  if (hasAllergies) conditionTagsEn.push('dust/cough allergy');

  const summary = isHi
    ? `${city} की बाहरी हवा ${outdoorAqi} और आपके घर के इनपुट के आधार पर आपका अनुमानित प्रभाव स्कोर ${aqi} (${band}) है। आपके परिवार (${adults} वयस्क, ${children} बच्चे, ${elderly} बुजुर्ग) और ${floorTextHi} ${homeType} के लिए ${isCleanAir ? 'यह हवा बाहर टहलने और वेंटिलेशन के लिए सुरक्षित है।' : 'सटीक सुरक्षा और स्वच्छ हवा के उपाय नीचे दिए गए हैं।'}`
    : `Based on ${city}'s live outdoor air (${outdoorAqi}) and your home & exposure inputs (${adults} adults, ${children} children, ${elderly} seniors, ${floorTextEn} ${homeType}, ${windowType} windows, ${cookingFuel.toUpperCase()} cooking, ${cooling}, ${commuteSummaryEn}, ${surroundings === 'construction' ? 'near construction dust' : surroundings === 'traffic' ? 'main road traffic' : 'quiet/green area'}, ${outdoorHours === 'high' ? '3+ hrs outdoors' : outdoorHours === 'low' ? '<1 hr outdoors' : '1–3 hrs outdoors'}${hasIndoorSmoke ? ', indoor incense/coils' : ''}), your predicted exposure score is ${aqi} (${band}). ${
        isCleanAir
          ? 'Air risk is low—normal daily activities and natural cross-ventilation are safe.'
          : isModerateAir
          ? 'Risk is moderate—most activities are fine with smart timing and indoor dust control.'
          : 'Exposure is elevated—use the timed outdoor windows and indoor protection steps below.'
      }`;

  const key_precautions = isCleanAir
    ? isHi
      ? [
          `${city} में हवा संतोषजनक (${aqi}) है — सुबह और शाम की सैर सुरक्षित है।`,
          'ताजी हवा के लिए सुबह और दोपहर में खिड़कियां खोलकर क्रॉस-वेंटिलेशन करें।',
          isChulha
            ? 'खाना बनाते समय धुआं बाहर निकालने के लिए खिड़की या एग्जॉस्ट चालू रखें।'
            : 'खाना बनाते समय एग्जॉस्ट फैन चलाएं और सूखी झाड़ू की जगह गीला पोंछा लगाएं।',
        ]
      : [
          `Air in ${city} is ${band} (${aqi}) — morning and evening outdoor walks are safe for your household.`,
          `Open windows during morning and afternoon for natural cross-ventilation in your ${floorTextEn} ${homeType}.`,
          isChulha
            ? 'Ventilate cooking smoke outdoors and consider switching from chulha to LPG or induction.'
            : `Keep indoor air fresh by running your kitchen exhaust during ${cookingFuel.toUpperCase()} cooking and wet-mopping dust.`,
        ]
    : isModerateAir
    ? isHi
      ? [
          `${city} में मध्यम प्रदूषण (${aqi}) है — भारी व्यायाम भीड़भाड़ वाली सड़कों से दूर करें।`,
          hasPurifier
            ? 'रात में मुख्य कमरे में HEPA प्यूरीफायर चलाएं।'
            : 'दोपहर में 20–30 मिनट खिड़कियां खोलें और रोज गीला पोंछा लगाएं।',
          isOpenCommute
            ? 'ट्रैफिक में जाते समय हल्का N95 मास्क साथ रखें।'
            : 'खाना बनाते समय रसोई का एग्जॉस्ट फैन चालू रखें।',
        ]
      : [
          `Air in ${city} is Moderate (${aqi}) — enjoy outdoor errands in parks or low-traffic hours.`,
          hasPurifier
            ? 'Run your HEPA purifier on low/auto overnight in bedrooms.'
            : 'Cross-ventilate for 20–30 minutes at midday and wet-mop floors to keep indoor dust low.',
          isOpenCommute
            ? `Carry an N95 mask for busy traffic stretches during ${formatCommuteLabel(commute, false)}.`
            : 'Run your kitchen exhaust fan while cooking to prevent indoor PM2.5 spikes.',
        ]
    : isHi
    ? [
        `${city} में हवा खराब (${aqi}) है — सुबह 6–9 और शाम 6 बजे के बाद बाहर टहलने से बचें।`,
        hasPurifier
          ? 'बेडरूम में HEPA प्यूरीफायर चलाएं और दरवाजे-खिड़कियां बंद रखें।'
          : isLeakyWindows
          ? 'खिड़कियों की ढीली दरारों को गीले तौलिये या टेप से बंद करें और गीला पोंछा लगाएं।'
          : 'झाड़ू की जगह गीला पोंछा लगाएं और खिड़कियां बंद रखें।',
        'बाहर निकलते समय अच्छी फिट वाला N95 मास्क जरूर पहनें।',
      ]
    : [
        `Air in ${city} is ${band} (${aqi}) — avoid outdoor exercise before 10 AM and after 6 PM.`,
        hasPurifier
          ? 'Run your HEPA purifier continuously in bedrooms with windows and doors closed.'
          : isLeakyWindows
          ? 'Seal leaky window/door gaps with draft stoppers or rolled towels and wet-mop daily.'
          : 'Wet-mop floors daily instead of dry sweeping and keep exterior windows shut during peak smog.',
        isWfh
          ? 'Since you work from home, keep your workspace closed during morning/evening peaks and wear an N95 for errands.'
          : `Wear a snug N95/FFP2 mask during your ${formatCommuteLabel(commute, false)}.`,
      ];

  const vulnerable_members_note = hasVulnerable
    ? isHi
      ? `संवेदनशील सदस्यों (${conditionTagsEn.length ? conditionTagsEn.join(', ') : 'बच्चे/बुजुर्ग'}) के लिए नियमित दवाएं पास रखें। सांस फूलने पर डॉक्टर से मिलें।`
      : `Note for sensitive members (${conditionTagsEn.length ? conditionTagsEn.join(', ') : 'children/seniors'}): keep regular inhalers or allergy medications accessible, and consult a doctor if anyone feels breathless or wheezy.`
    : isCleanAir
    ? isHi
      ? `आज ${city} में हवा साफ है; सामान्य दैनिक गतिविधियां बिना किसी रोक के की जा सकती हैं।`
      : `All ${adults} adults in your ${city} home can follow normal outdoor routines today; keep indoor dust and cooking smoke controlled.`
    : isHi
    ? 'बाहर निकलते समय धुएं से बचने के लिए N95 मास्क का उपयोग करें।'
    : 'Use a well-fitted N95/FFP2 mask during outdoor travel in heavy traffic.';

  // Matches SafeWindowSlot: { time_range, outdoor_safety, reason, suggested_activity }
  const safe_windows = [
    {
      time_range: isHi ? 'सुबह (6:00 – 10:00 AM)' : 'Early Morning (6:00 – 10:00 AM)',
      outdoor_safety: isCleanAir ? 'OK' : isModerateAir ? 'Limit' : 'Avoid',
      reason: isCleanAir
        ? isHi
          ? 'सुबह की हवा साफ और ताजी है।'
          : `At AQI ${aqi}, morning air in ${city} is clean and safe for outdoor activity.`
        : isModerateAir
        ? isHi
          ? 'सुबह हल्की धुंध हो सकती है; मुख्य सड़कों से दूर रहें।'
          : 'Light morning haze near busy roads; parks are safer.'
        : isHi
        ? 'ठंडी हवा में धुआं जमीन के पास जमा रहता है।'
        : 'Cold air traps fine PM2.5 near ground level.',
      suggested_activity: isCleanAir
        ? isHi
          ? 'बाहर टहलें और खिड़कियां खोलें'
          : 'Morning walk & open windows for fresh air'
        : isModerateAir
        ? isHi
          ? 'पार्क में हल्की सैर करें'
          : 'Light walk in a park away from traffic'
        : isHi
        ? 'घर के अंदर योग या स्ट्रेचिंग करें'
        : 'Keep exercise indoors & keep windows closed',
    },
    {
      time_range: isHi ? 'दोपहर (12:00 – 4:00 PM)' : 'Midday (12:00 – 4:00 PM)',
      outdoor_safety: aqi > 350 ? 'Limit' : 'OK',
      reason: isHi
        ? 'दोपहर में धूप से हवा ऊपर उठती है और बाहर का प्रदूषण कम रहता है।'
        : 'Midday warmth disperses pollutants, making air cleaner than morning or night.',
      suggested_activity: isCleanAir
        ? isHi
          ? 'क्रॉस-वेंटिलेशन और बाहर के काम'
          : 'Natural cross-ventilation & outdoor errands'
        : isHi
        ? '15–20 मिनट खिड़कियां खोलें और जरूरी काम निपटाएं'
        : 'Open windows 15–20 min for fresh air & run essential errands',
    },
    {
      time_range: isHi ? 'शाम और रात (6:00 PM – रात)' : 'Evening & Night (6:00 PM onwards)',
      outdoor_safety: isCleanAir ? 'OK' : isModerateAir ? 'Limit' : 'Avoid',
      reason: isCleanAir
        ? isHi
          ? 'शाम को हवा सामान्य है; भीड़भाड़ वाले ट्रैफिक से बचें।'
          : 'Evening air remains safe; just avoid standing near heavy traffic.'
        : isHi
        ? 'शाम के ट्रैफिक और ठंडी हवा से स्मॉग बढ़ता है।'
        : 'Evening traffic peaks and cooling air cause smog levels to rise.',
      suggested_activity: isCleanAir
        ? isHi
          ? 'शांत गली या पार्क में टहलें'
          : 'Evening stroll in quiet streets or parks'
        : isHi
        ? 'दरवाजे-खिड़कियां बंद रखें और घर के अंदर रहें'
        : 'Close exterior windows & stay indoors',
    },
  ];

  const routine_items = [
    {
      id: 'r1',
      time_slot: 'morning',
      action: isCleanAir
        ? isHi
          ? 'सुबह 20–30 मिनट बाहर टहलें और घर की खिड़कियां खोलें'
          : 'Take a 20–30 min morning walk & air out your rooms'
        : isHi
        ? 'सुबह की सैर घर के अंदर हल्के योग से बदलें'
        : 'Replace morning walk with 20-min indoor stretching or yoga',
      why: isCleanAir
        ? `With ${city} at AQI ${aqi} (${band}), morning outdoor movement and fresh air improve lung and heart health.`
        : 'Morning smog traps fine PM2.5 near ground level; exercising indoors cuts inhaled dose by roughly 40–60%.',
      impact_level: 'High',
      estimated_effect: isCleanAir ? 'Fresh indoor air & healthy activity' : 'approx. 40–60% lower morning PM2.5 exposure',
      exposure_reduction_pct_min: isCleanAir ? 8 : 15,
      exposure_reduction_pct_max: isCleanAir ? 15 : 25,
      co2e_kg_month: 0,
      cost: 'Free',
      effort: 'Easy',
      steps: isCleanAir
        ? ['Open opposite windows for 20 minutes', 'Enjoy a morning walk in a park or quiet lane']
        : ['Clear a small indoor space', 'Do 15–20 minutes of gentle yoga or indoor walking', 'Wait until midday before stepping out'],
    },
    {
      id: 'r2',
      time_slot: 'afternoon',
      action: isCleanAir
        ? 'Keep cross-ventilation active during midday'
        : 'Air out rooms briefly between 1 PM and 3 PM only',
      why: 'Midday warmth disperses pollutants and clears indoor CO2 and cooking humidity.',
      impact_level: 'Medium',
      estimated_effect: 'approx. 15–25% better indoor air freshness',
      exposure_reduction_pct_min: 8,
      exposure_reduction_pct_max: 15,
      co2e_kg_month: 0,
      cost: 'Free',
      effort: 'Easy',
      steps: isCleanAir
        ? ['Keep balcony or opposite windows cracked open', 'Wipe window sills if dusty']
        : ['Open opposite windows for 15 minutes between 1–3 PM', 'Close them before 4 PM'],
    },
    {
      id: 'r3',
      time_slot: 'evening',
      action: isPollutedAir
        ? `Wear a snug N95/FFP2 mask during ${commuteSummaryEn}`
        : hasLocalTrain
        ? `Avoid standing near open train doors & heavy traffic during ${commuteSummaryEn}`
        : `Avoid heavy-traffic roads during evening ${commuteSummaryEn}`,
      why: isPollutedAir
        ? 'A well-fitted N95 blocks roughly 85–95% of fine PM2.5 particles outdoors.'
        : `Even at AQI ${aqi}, roadside exhaust spikes are 2–3x higher right next to bumper-to-bumper traffic.`,
      impact_level: isPollutedAir ? 'High' : 'Medium',
      estimated_effect: isPollutedAir ? 'approx. 80–95% lower inhaled PM2.5' : 'approx. 25–40% less roadside exhaust exposure',
      exposure_reduction_pct_min: isPollutedAir ? 18 : 10,
      exposure_reduction_pct_max: isPollutedAir ? 30 : 18,
      co2e_kg_month: 0,
      cost: isPollutedAir ? 'Low' : 'Free',
      effort: 'Easy',
      steps: isPollutedAir
        ? ['Pinch the nose bridge strip snugly', 'Check for air leaks around cheeks']
        : ['Use side streets instead of main highways when walking/riding', 'Keep car AC on recirculate in traffic jams'],
    },
  ];

  const indoor_hacks = [
    {
      id: 'i1',
      action: 'Wet-mop floors instead of dry sweeping',
      why: 'Dry sweeping kicks settled dust back into breathing height; wet mopping cuts indoor dust by roughly 25–40%.',
      impact_level: 'High',
      estimated_effect: 'approx. 25–40% lower resuspended indoor dust',
      exposure_reduction_pct_min: 12,
      exposure_reduction_pct_max: 22,
      co2e_kg_month: 0,
      cost: 'Free',
      effort: 'Easy',
      steps: ['Use a damp mop or microfiber cloth', 'Wipe window sills and tables', 'Avoid dry feather dusters'],
    },
    {
      id: 'i2',
      action: 'Avoid incense, candles, and mosquito coils indoors',
      why: 'Indoor smoke from coils and incense spikes room PM2.5 even when outdoor air is clean.',
      impact_level: 'High',
      estimated_effect: 'approx. 30–50% lower indoor smoke peaks',
      exposure_reduction_pct_min: 14,
      exposure_reduction_pct_max: 24,
      co2e_kg_month: 1,
      cost: 'Free',
      effort: 'Easy',
      steps: ['Use mosquito nets on beds and windows', 'Keep any incense strictly outdoors'],
    },
    {
      id: 'i3',
      action: hasPurifier
        ? 'Keep HEPA air purifier running in the main bedroom'
        : hasAc
        ? 'Clean AC mesh filters every 2 weeks & use recirculate mode'
        : isLeakyWindows
        ? 'Seal leaky window & door gaps with draft stoppers'
        : 'Keep bathroom & kitchen exhaust fans dust-free for airflow',
      why: hasPurifier
        ? 'Running HEPA continuously in a closed room can cut indoor PM2.5 by roughly 50–75%.'
        : hasAc
        ? 'Clean AC filters trap coarse dust and keep indoor air circulating cleanly.'
        : 'Good exhaust & gap control keeps outdoor dust from settling indoors.',
      impact_level: hasPurifier ? 'High' : 'Medium',
      estimated_effect: hasPurifier ? 'approx. 50–75% lower bedroom PM2.5' : 'approx. 15–30% cleaner indoor circulation',
      exposure_reduction_pct_min: hasPurifier ? 20 : 8,
      exposure_reduction_pct_max: hasPurifier ? 35 : 16,
      co2e_kg_month: 0,
      cost: hasPurifier || hasAc ? 'Free' : budget === 'Low' ? 'Free' : 'Low',
      effort: 'Easy',
      steps: hasPurifier
        ? ['Place purifier 1 foot away from walls', 'Clean pre-filter every 2 weeks']
        : ['Wash AC/exhaust mesh with mild soap', 'Dry completely before reinstalling'],
    },
    {
      id: 'i4',
      action: isInduction
        ? 'Keep cooking lids on & run exhaust to clear steam'
        : `Run kitchen exhaust fan while cooking with ${cookingFuel.toUpperCase()}`,
      why: 'Cooking fumes (especially frying/tadka) create sharp indoor PM2.5 spikes; exhausting them cuts kitchen exposure.',
      impact_level: 'Medium',
      estimated_effect: 'approx. 30–45% lower cooking PM2.5',
      exposure_reduction_pct_min: 8,
      exposure_reduction_pct_max: 15,
      co2e_kg_month: 0,
      cost: 'Free',
      effort: 'Easy',
      steps: ['Turn on exhaust 2 minutes before cooking', 'Keep lids on simmering pots', 'Leave fan on 10 minutes after'],
    },
  ];

  const greener_swaps = [
    {
      id: 's1',
      action: isCar
        ? 'Swap 2 solo car trips a week for Metro, bus, or carpool'
        : 'Combine errands into one trip to cut road emissions',
      why: 'Cutting tailpipe trips lowers local street-level NO2 and PM2.5 for your neighborhood.',
      impact_level: 'Medium',
      estimated_effect: 'approx. 15–30 kg CO2e saved/month',
      exposure_reduction_pct_min: 4,
      exposure_reduction_pct_max: 8,
      co2e_kg_month: 22,
      cost: 'Free',
      effort: 'Moderate',
      steps: ['Coordinate a weekly carpool with neighbors or coworkers', 'Batch grocery and pharmacy errands'],
    },
    {
      id: 's2',
      action: isChulha
        ? 'Switch from solid fuel/Chulha to LPG or induction'
        : 'Set vehicle AC to "Recirculate" in heavy traffic',
      why: isChulha
        ? 'Clean cooking fuels eliminate up to 80–90% of indoor black carbon and smoke.'
        : 'Recirculate mode prevents exhaust fumes from the vehicle ahead from entering your cabin.',
      impact_level: isChulha ? 'High' : 'Medium',
      estimated_effect: isChulha ? 'approx. 70–90% cleaner kitchen air' : 'approx. 35–50% lower cabin smog',
      exposure_reduction_pct_min: 8,
      exposure_reduction_pct_max: 14,
      co2e_kg_month: isChulha ? 35 : 5,
      cost: isChulha ? 'Medium' : 'Free',
      effort: 'Easy',
      steps: isChulha
        ? ['Use LPG/induction for indoor meals', 'Never burn wood or biomass indoors']
        : ['Press the cabin recirculate button in traffic jams', 'Replace car cabin filter every 6 months'],
    },
    {
      id: 's3',
      action: 'Never burn leaves/waste & report local burning',
      why: 'One open trash or leaf fire can spike PM2.5 across an entire residential block.',
      impact_level: 'Medium',
      estimated_effect: 'Prevents local neighborhood smoke spikes',
      exposure_reduction_pct_min: 5,
      exposure_reduction_pct_max: 10,
      co2e_kg_month: 12,
      cost: 'Free',
      effort: 'Easy',
      steps: ['Compost dry garden leaves instead of burning', 'Report open burning on your municipal app'],
    },
  ];

  // Matches SimulatorLever: { id, label, description, exposure_reduction_pct, co2e_kg_month, cost_inr_estimate }
  const what_if_simulator = {
    baseline_description: `Baseline daily routine in ${city} at AQI ${aqi} (${homeType}, ${floorTextEn})`,
    levers: [
      {
        id: 'l1',
        label: isPollutedAir ? 'Wear snug N95 mask outdoors' : 'Avoid heavy roadside traffic',
        description: 'During commute & outdoor errands',
        exposure_reduction_pct: isPollutedAir ? 20 : 12,
        co2e_kg_month: 0,
        cost_inr_estimate: isPollutedAir ? '₹150/mo' : '₹0',
      },
      {
        id: 'l2',
        label: 'Wet mopping + zero indoor smoke',
        description: 'Cuts resuspended dust & incense/coil PM2.5',
        exposure_reduction_pct: 16,
        co2e_kg_month: 1,
        cost_inr_estimate: '₹0',
      },
      {
        id: 'l3',
        label: 'Carpool or Metro 2 days/week',
        description: 'Cuts tailpipe emissions & CO2e',
        exposure_reduction_pct: 6,
        co2e_kg_month: 22,
        cost_inr_estimate: 'Saves ₹400/mo',
      },
    ],
  };

  // Matches HomeZoneItem: { zone, top_risks: string[], quick_fixes: Array<{ fix, why, cost }> }
  const home_zones = [
    {
      zone: 'Bedroom',
      top_risks: [
        isPollutedAir ? 'Outdoor smog seeping through window gaps overnight' : 'Settled dust on bedding and curtains',
        'Trapped CO2 when doors stay closed all night',
      ],
      quick_fixes: [
        {
          fix: hasPurifier
            ? 'Run HEPA purifier on low/medium overnight'
            : isCleanAir
            ? 'Open windows for 20 min in the morning for fresh air'
            : 'Keep windows closed & seal bottom door gaps with a towel',
          why: hasPurifier
            ? 'Keeps sleeping air clean for 7–8 hours'
            : isCleanAir
            ? 'Flushes out overnight CO2 buildup'
            : 'Blocks outdoor smog seepage while sleeping',
          cost: 'Free',
        },
        {
          fix: 'Wash bedsheets weekly and damp-wipe window sills',
          why: 'Removes trapped dust mites and outdoor PM2.5 particles',
          cost: 'Free',
        },
      ],
    },
    {
      zone: 'Kitchen',
      top_risks: [
        `Cooking oil aerosols and ${cookingFuel.toUpperCase()} fumes during frying/tadka`,
        'Lingering steam and fine particles spreading to living areas',
      ],
      quick_fixes: [
        {
          fix: 'Turn on exhaust fan or chimney 2 min before cooking',
          why: 'Pulls smoke out immediately before it spreads indoors',
          cost: 'Free',
        },
        {
          fix: 'Cover pots with lids while boiling or simmering',
          why: 'Cuts indoor moisture and cooking aerosol buildup',
          cost: 'Free',
        },
      ],
    },
    {
      zone: 'Living room',
      top_risks: [
        'Resuspended floor dust from dry sweeping',
        'Indoor smoke from incense sticks, candles, or mosquito coils',
      ],
      quick_fixes: [
        {
          fix: 'Wet-mop floors daily instead of dry sweeping',
          why: 'Traps dust instead of kicking it back into the air',
          cost: 'Free',
        },
        {
          fix: 'Replace mosquito coils & incense with nets or smokeless options',
          why: 'Prevents sharp indoor PM2.5 spikes',
          cost: 'Free',
        },
      ],
    },
    {
      zone: 'Entrance',
      top_risks: [
        'Street dust and vehicle soot tracked indoors on shoes',
        isLeakyWindows ? 'Drafts entering under the main door' : 'Dust settling near doorway',
      ],
      quick_fixes: [
        {
          fix: 'Keep outdoor shoes on a rack outside or at the entrance',
          why: 'Stops outdoor heavy dust from spreading through the house',
          cost: 'Free',
        },
        {
          fix: 'Place a washable doormat and wipe entry tiles daily',
          why: 'Catches grit before it enters living spaces',
          cost: 'Free',
        },
      ],
    },
  ];

  // Matches SwapComparisonItem: { current_habit, greener_alternative, exposure_or_emission_change, monthly_cost_change, why }
  const swap_comparisons = [
    {
      current_habit: 'Dry sweeping floors with a broom',
      greener_alternative: 'Daily wet mopping with a damp cloth',
      exposure_or_emission_change: 'approx. 25–40% less indoor dust',
      monthly_cost_change: '₹0 (Free)',
      why: 'Wet mopping traps settled PM2.5 instead of tossing it back into breathing height.',
    },
    {
      current_habit: isChulha ? 'Cooking on wood/chulha indoors' : 'Burning mosquito coils or incense indoors',
      greener_alternative: isChulha ? 'LPG or induction cooking' : 'Mosquito nets & smoke-free rooms',
      exposure_or_emission_change: 'approx. 50–80% lower indoor smoke',
      monthly_cost_change: isChulha ? 'Varies by fuel' : 'Saves ₹100–₹200/mo',
      why: 'Eliminating indoor combustion is the fastest way to keep rooms breathable.',
    },
  ];

  // Matches GuidedDecisionHelperModule: questions: { id, question, options[] }, recommendations: { match_option, recommendation, why, what_to_look_for[], what_to_avoid[] }
  const decision_helpers = [
    {
      title: 'Protective Equipment Guide',
      topic: 'mask',
      questions: [
        {
          id: 'q1',
          question: 'Where do you spend the most time outdoors?',
          options: ['Busy traffic commute', 'Quiet neighborhood walks'],
        },
      ],
      recommendations: [
        {
          match_option: 'Busy traffic commute',
          recommendation: isCleanAir
            ? 'Keep an N95/FFP2 mask handy for dusty roadwork or bumper-to-bumper traffic.'
            : 'Wear a snug N95 or FFP2 mask on every commute.',
          why: 'Roadside PM2.5 is 2–3x higher than background city levels.',
          what_to_look_for: ['ISI / NIOSH N95 or FFP2 mark', 'Adjustable metal nose clip', 'Snug seal with no cheek gaps'],
          what_to_avoid: ['Thin cloth scarves', 'Loose surgical masks', 'Damaged or wet masks'],
        },
        {
          match_option: 'Quiet neighborhood walks',
          recommendation: isCleanAir
            ? `At AQI ${aqi} in ${city}, healthy adults can walk mask-free in parks and quiet lanes.`
            : 'Walk only at midday (12–4 PM) and wear an N95 if AQI exceeds 200.',
          why: 'Quiet parks have far lower tailpipe exhaust than main roads.',
          what_to_look_for: ['Midday sunlight hours', 'Green parks away from highways'],
          what_to_avoid: ['Exercising right next to main roads', 'Walking outdoors after sunset when smog is > 200'],
        },
      ],
    },
  ];

  // Matches MythFactCard: { myth, fact, why }
  const myths_vs_facts = [
    {
      myth: 'A cloth scarf or surgical mask blocks fine smog.',
      fact: 'PM2.5 particles pass right through cloth gaps. Only a well-fitted N95/FFP2 filters them effectively.',
      why: 'PM2.5 is 30 times thinner than a human hair and slips around loose edges.',
    },
    {
      myth: 'Houseplants alone can clean polluted indoor air.',
      fact: 'Plants have only a modest effect on PM2.5; wet mopping, exhaust fans, and ventilation timing make the real difference.',
      why: 'You would need dozens of plants per square meter to match one exhaust fan or HEPA filter.',
    },
  ];

  // Matches CommunityNudgeIdea: { idea, who_can_start_it, why_it_multiplies_impact }
  const community_nudges = [
    {
      idea: `Ask your ${city} apartment society/RWA to ban leaf and garbage burning.`,
      who_can_start_it: 'Any resident or RWA committee member',
      why_it_multiplies_impact: 'Stopping one open fire protects hundreds of nearby homes from toxic smoke.',
    },
    {
      idea: 'Start a neighborhood WhatsApp carpool group for office & school runs.',
      who_can_start_it: 'Parents or daily commuters in your block',
      why_it_multiplies_impact: 'Fewer cars on your street directly lowers local exhaust right outside your windows.',
    },
  ];

  return {
    aqi_band: band,
    risk_level: risk,
    summary,
    key_precautions,
    vulnerable_members_note,
    safe_windows,
    routine_items,
    indoor_hacks,
    greener_swaps,
    what_if_simulator,
    home_zones,
    swap_comparisons,
    decision_helpers,
    myths_vs_facts,
    impact_summary: {
      exposure_reduction_percent_range: hasPurifier ? '40% – 65%' : '25% – 45%',
      co2e_saved_kg_per_month_range: isCar ? '20 – 40 kg' : '10 – 25 kg',
      explanation: `Estimated range for your ${floorTextEn} ${homeType} in ${city} (AQI ${aqi}) combining indoor dust/smoke control and ${commuteSummaryEn} precautions.`,
      assumptions: [
        isCleanAir
          ? 'Using natural cross-ventilation and keeping cooking/indoor smoke low'
          : 'Keeping windows closed during morning/evening peaks',
        'Consistent wet mopping and kitchen exhaust use',
      ],
    },
    community_nudges,
    follow_up_chips: [
      `What is the safest time to step out in ${city} today?`,
      'How many days can I reuse an N95 mask?',
      'How to keep indoor air clean without an expensive purifier?',
    ],
  };
}

export function buildFallbackCommunityRaw(communityProfile: any) {
  const isHi = communityProfile.language === 'hi';
  const city = String(communityProfile.city || 'Delhi');
  const aqi = Number(communityProfile.aqi) || 300;
  const type = String(communityProfile.communityType || 'Apartment Society / RWA');
  const { band, risk } = getAqiBand(aqi, isHi);

  return {
    aqi_band: band,
    risk_level: risk,
    pledge: isHi
      ? `हम ${city} के ${type} के सदस्य मिलकर धुआं मुक्त और स्वच्छ हवा के लिए काम करने की शपथ लेते हैं।`
      : `We at ${type} in ${city} pledge to cut local smoke, dust, and tailpipe emissions together.`,
    commitments: [
      'Zero open leaf or waste burning',
      'Cover & mist all maintenance dust',
      'Encourage carpooling and EV/public transit',
    ],
    weekly_actions: [
      {
        week_or_day: 'Week 1',
        action: 'Enforce zero leaf/trash burning & set up a compost bin',
        owner: 'RWA Committee & Security',
        why: 'Eliminates acute local PM2.5 spikes across the campus.',
      },
      {
        week_or_day: 'Week 2',
        action: 'Switch grounds sweeping to damp sweeping / morning misting',
        owner: 'Maintenance Staff',
        why: 'Prevents coarse and fine road dust from becoming airborne.',
      },
      {
        week_or_day: 'Week 3',
        action: 'Launch a WhatsApp carpool & metro-shuttle roster',
        owner: 'Resident Volunteers',
        why: 'Reduces daily vehicle trips and gate-area exhaust.',
      },
    ],
    starter_checklist: [
      'Post zero-burning notices at all gates',
      'Provide N95 masks to security & housekeeping staff',
      'Place leaf-compost bins in common garden areas',
    ],
    transit_roster_idea: 'Shared morning commute slots to the nearest Metro station and business hubs',
    roster_sample_slots: [
      { slot: '8:15 AM', route: 'Main Gate → Nearest Metro', capacity: '4 riders' },
      { slot: '9:00 AM', route: 'Main Gate → Central Business Hub', capacity: '3 riders' },
    ],
    greening_ideas: [
      'Plant dense native hedges along boundary walls to trap dust',
      'Cover bare soil patches with grass or mulch',
    ],
    dust_and_burning_rules: [
      'Require green tarps and water misting for any repair work',
      'Maintain backup generators and limit idle engine running at gates',
    ],
    reporting_tips: [
      'Photo-document open burning or uncovered construction dust and report on your municipal 311 / Sameer app',
    ],
    community_impact: {
      exposure_reduction_range: '20% – 40%',
      co2e_saved_range: '150 – 400 kg/month',
      explanation: `Collective dust control, zero burning, and shared rides in ${city} (AQI ${aqi}) reduce local neighborhood hotspots.`,
    },
    shareable_summary: `🌿 *${type} (${city}) Clean Air Plan*\nCurrent AQI: ${aqi}\n1. Zero leaf/waste burning\n2. Damp sweeping & dust misting\n3. Join our morning carpool roster`,
    follow_up_chips: [
      'Which masks should we buy for security & cleaning staff?',
      'How do we start a low-cost leaf compost pit?',
    ],
  };
}

export function buildFallbackChatReply(
  message: string,
  profile: any,
  liveMentionedCity?: {
    city: string;
    aqi: number;
    pm2_5: number | null;
    pm10: number | null;
    no2: number | null;
    so2: number | null;
    o3: number | null;
    co: number | null;
  } | null
) {
  const isHi = profile?.language === 'hi';
  const targetCity = liveMentionedCity?.city || String(profile?.city || 'your city');
  const targetAqi = liveMentionedCity ? liveMentionedCity.aqi : Number(profile?.aqi) || 100;
  const city = targetCity;
  const aqi = targetAqi;
  const adults = Number(profile?.adults ?? 2);
  const children = Number(profile?.children ?? 0);
  const elderly = Number(profile?.elderly ?? 0);
  const floorLevel = Number(profile?.floorLevel ?? 0);
  const homeType = profile?.homeType === 'apartment' ? 'apartment' : 'house';
  const cookingFuel = String(profile?.cookingFuel || 'lpg').toUpperCase();
  const cooling = String(profile?.cooling || 'fan');
  const commute = formatCommuteLabel(String(profile?.commute || 'car'), false);
  const { band } = getAqiBand(aqi, isHi);
  const q = message.toLowerCase().trim();

  let answer = '';
  let whyItMatters = '';
  let nextStep = '';
  let needsDoctor = false;

  const hasAny = (...words: string[]) => words.some((w) => q.includes(w));

  if (liveMentionedCity) {
    const pmParts: string[] = [];
    if (liveMentionedCity.pm2_5 !== null) pmParts.push(`PM2.5: ${liveMentionedCity.pm2_5} µg/m³`);
    if (liveMentionedCity.pm10 !== null) pmParts.push(`PM10: ${liveMentionedCity.pm10} µg/m³`);
    const statsNote = pmParts.length > 0 ? ` (${pmParts.join(', ')})` : '';

    answer = `In ${city}, the live outdoor air quality score right now is ${aqi} (${band})${statsNote}. ${
      aqi <= 100
        ? `Air in ${city} is safe for morning/evening walks and opening windows for natural cross-ventilation.`
        : aqi <= 200
        ? `Air in ${city} is moderate—normal errands are fine, though sensitive groups should avoid heavy roadside exercise.`
        : `Air in ${city} is polluted—avoid early morning/late evening outdoor exercise, keep windows shut during peaks, and wear a snug N95 outdoors.`
    }`;
    whyItMatters = `Local pollutant levels in ${city} directly determine whether you should open windows (AQI ≤ 100) or keep rooms sealed (AQI > 200).`;
    nextStep = `Click "← Edit Inputs" and enter "${city}" to generate a full personalized report and 6-pollutant breakdown for ${city}.`;
  } else if (hasAny('breath', 'chest', 'asthma', 'wheez', 'inhaler', 'doctor', 'emergency', 'सांस', 'सीने', 'अस्थमा')) {
    needsDoctor = true;
    answer = isHi
      ? `${city} में हवा का स्तर (${aqi}) होने पर सांस फूलना, घरघराहट या सीने में दर्द को हल्के में न लें। तुरंत अंदर आराम करें और अपना इनहेलर या डॉक्टर की दी हुई दवा लें।`
      : `At AQI ${aqi} in ${city}, treat breathlessness, wheezing, or chest pain seriously. Move indoors immediately, rest, and use your prescribed inhaler or medication.`;
    whyItMatters = 'Fine PM2.5 particles irritate airways and can trigger acute flare-ups.';
    nextStep = 'Contact a doctor or visit urgent care promptly if symptoms do not settle quickly.';
  } else if (hasAny('hi', 'hello', 'hey', 'namaste', 'help', 'what can you do', 'नमस्ते')) {
    answer = `Hello! I'm AeroPulse AI for ${city} (currently AQI ${aqi} · ${band}). I'm tuned to your ${homeType} (floor ${floorLevel}), ${adults} adults, ${children} children, ${elderly} seniors, ${cookingFuel} kitchen, and ${commute}. Ask me anything about outdoor timing, masks, indoor air, or your report!`;
    whyItMatters = 'Tailoring advice to your exact city AQI and home setup avoids guesswork.';
    nextStep = 'Try asking "Is it safe to open windows today?" or "How can we cut indoor dust?"';
  } else if (hasAny('mask', 'n95', 'ffp2', 'kn95', 'cloth', 'surgical', 'मास्क')) {
    answer =
      aqi <= 100
        ? `In ${city} today (AQI ${aqi} · ${band}), air is satisfactory, so healthy adults don't need a mask for normal walks. Keep an N95/FFP2 handy for dusty roadwork or heavy traffic, and you can reuse one for 3–5 days.`
        : `A snug N95 or FFP2 mask is best because it filters 85–95% of fine PM2.5 particles (cloth and surgical masks do not). If kept dry and clean, you can reuse an N95 for roughly 3–5 days (20–30 hours).`;
    whyItMatters = 'Cloth and surgical masks leave gaps that let fine smog particles slip straight into your lungs.';
    nextStep = 'Store your N95 in a clean paper bag between uses and replace it once straps loosen.';
  } else if (hasAny('incense', 'agarbatti', 'dhoop', 'coil', 'mosquito', 'candle', 'अगरबत्ती', 'मच्छर', 'कॉइल')) {
    answer = `No—burning incense (agarbatti), dhoop, candles, or mosquito coils indoors is not safe for air quality. Even one coil or incense stick can push indoor PM2.5 higher than a polluted outdoor street.`;
    whyItMatters = 'Indoor combustion releases concentrated ultrafine particles in a closed room with nowhere to disperse.';
    nextStep = 'Switch to window/bed mosquito nets or smokeless plug-ins, and keep any incense outdoors.';
  } else if (hasAny('purifier', 'hepa', 'box fan', 'machine', 'costly', 'expensive', 'filter', 'diy', 'प्यूरीफायर')) {
    answer =
      cooling === 'purifier'
        ? `Since you already have an air purifier in your ${city} ${homeType}, run it on medium/auto in your main bedroom with doors and windows shut, and clean the outer pre-filter every 2 weeks.`
        : `You don't need a costly purifier to cut indoor dust! Wet-mopping daily, sealing leaky door/window gaps, running your kitchen exhaust, and stopping indoor incense/coils can cut indoor PM2.5 by 25–45%. If you want a budget filter, a simple box-fan with a MERV-13 filter is a lower-cost DIY option.`;
    whyItMatters = 'Stopping indoor dust and smoke sources first makes every room cleaner for free.';
    nextStep = 'Start today with daily wet mopping and sealing any leaky door/window gaps.';
  } else if (hasAny('plant', 'tulsi', 'snake', 'money plant', 'पौधे')) {
    answer = `Indoor plants like snake plant or money plant are nice for greenery, but be honest: their effect on PM2.5 smog is very modest. You would need dozens of plants per room to equal one exhaust fan or wet-mop routine.`;
    whyItMatters = 'Relying only on plants can give a false sense of security while fine dust stays in the air.';
    nextStep = 'Keep your plants dust-free by wiping their leaves weekly, and rely on wet mopping and ventilation timing for real air cleaning.';
  } else if (hasAny('cook', 'kitchen', 'chulha', 'lpg', 'induction', 'chimney', 'exhaust', 'tadka', 'fry', 'रसोई', 'खाना')) {
    answer = `In your ${cookingFuel} kitchen, always turn on your exhaust fan or chimney 2 minutes before cooking, keep lids on simmering pots, and leave the fan on for 10 minutes after finishing.`;
    whyItMatters = 'Frying and tadka create sharp indoor PM2.5 and NO2 spikes right at breathing height.';
    nextStep = 'Keep the kitchen door slightly closed from bedrooms while frying so fumes go straight out the exhaust.';
  } else if (hasAny('mop', 'sweep', 'broom', 'dust', 'seal', 'gap', 'crack', 'towel', 'पोंछा', 'झाड़ू', 'धूल')) {
    answer = `Yes—wet mopping really works! Dry sweeping with a broom kicks settled PM2.5 back into the air at breathing height, whereas a damp mop or microfiber cloth traps dust and removes it. For leaky gaps, rolled damp towels or cheap foam weather-stripping tape work great.`;
    whyItMatters = 'Resuspended floor dust is one of the biggest hidden sources of indoor particle exposure.';
    nextStep = 'Swap your morning dry broom sweep for a quick damp mop and wipe window sills.';
  } else if (hasAny('car', 'ac', 'recirculat', 'bike', 'two-wheeler', 'metro', 'bus', 'traffic', 'commute', 'कार')) {
    answer = `For your ${commute} in ${city} (AQI ${aqi}): if you're in a car, keep the AC on "Recirculate" in heavy traffic so exhaust from vehicles ahead stays out. If you're on a two-wheeler, bike, or walking, stick to side streets and wear an N95 whenever AQI > 100.`;
    whyItMatters = 'Roadside pollution right behind vehicles can be 2–3x higher than the city average.';
    nextStep = 'Check your car cabin air filter every 6 months or switch 2 trips a week to Metro/carpool.';
  } else if (hasAny('night', 'sleep', 'bed', 'bedtime', 'overnight', 'रात', 'सोने')) {
    answer =
      aqi <= 100
        ? `Tonight in ${city} (AQI ${aqi} · ${band}), keep your bedroom cross-ventilated if you're in a quiet area, wash your face/hands before bed, and keep bedding dust-free. If you're near a main road or construction, close the road-facing window.`
        : `Tonight in ${city} (AQI ${aqi} · ${band}), keep all exterior windows and balcony doors closed before sleeping—nighttime cooling traps smog close to the ground. ${
            cooling === 'purifier'
              ? 'Run your HEPA purifier on low/sleep mode in the bedroom with the door closed.'
              : 'Place a rolled damp towel at the bottom door gap and avoid burning any mosquito coils or incense in the bedroom.'
          }`;
    whyItMatters =
      'You spend 7–8 continuous hours breathing bedroom air while sleeping, and outdoor smog typically peaks late at night.';
    nextStep =
      cooling === 'purifier'
        ? 'Close bedroom windows and switch your HEPA purifier to sleep mode 30 minutes before bed.'
        : 'Close bedroom windows, use a mosquito net instead of coils, and wipe bedside dust with a damp cloth.';
  } else if (hasAny('exercise', 'workout', 'gym', 'run', 'jog', 'yoga', 'sport', 'व्यायाम', 'योग')) {
    answer =
      aqi <= 100
        ? `At AQI ${aqi} (${band}) in ${city}, outdoor jogging, cycling, and sports are safe—just pick a park or quiet lane away from heavy traffic.`
        : `At AQI ${aqi} (${band}) in ${city}, shift heavy cardio, running, and workouts indoors. During exercise you breathe 5–10x more air, which pulls deep PM2.5 into your lungs if done outdoors.`;
    whyItMatters = 'Deep breathing during exercise bypasses nasal filtering and draws fine particles deeper into airways.';
    nextStep = aqi <= 100 ? 'Exercise in a green park during morning or midday.' : 'Do yoga, stretching, or home workouts indoors today.';
  } else if (hasAny('baby', 'kid', 'child', 'school', 'play', 'बच्च', 'स्कूल')) {
    answer =
      aqi <= 100
        ? `In ${city} (AQI ${aqi} · ${band}), children can safely play outdoors and attend school activities normally.`
        : `At AQI ${aqi} (${band}) in ${city}, limit outdoor playground time to midday (12–4 PM) if AQI is under 300, and keep kids indoors for play when AQI exceeds 300. Send a snug kids-size N95/KF94 mask for school commutes.`;
    whyItMatters = 'Children breathe faster per kg of body weight than adults, so polluted air affects developing lungs more.';
    nextStep = 'Check that school buses/vans keep windows up in heavy traffic and keep classrooms ventilated only at midday.';
  } else if (hasAny('senior', 'elderly', 'parent', 'grand', 'old', 'बुजुर्ग')) {
    answer =
      aqi <= 100
        ? `In ${city} (AQI ${aqi} · ${band}), seniors can enjoy gentle morning or evening walks in quiet parks.`
        : `For seniors in ${city} (AQI ${aqi} · ${band}), replace early morning and late evening walks with indoor walking or light stretching, and keep regular heart/breathing medications close by.`;
    whyItMatters = 'Older adults are more sensitive to PM2.5-triggered blood pressure and breathing flare-ups.';
    nextStep = 'If going out is essential, choose midday (12–4 PM) and wear a comfortable N95/FFP2 mask.';
  } else if (hasAny('rain', 'weather', 'humid', 'wind', 'winter', 'summer', 'मौसम', 'बारिश')) {
    answer = `Weather strongly shapes ${city}'s air (currently AQI ${aqi} · ${band}): brisk wind and rain wash PM2.5 out of the air, while calm, cold nights trap smoke near ground level.`;
    whyItMatters = 'Calm winter evenings and temperature inversions can double local AQI even without extra traffic.';
    nextStep = 'Check your AeroPulse live score before opening windows—open them on breezy afternoons and seal up on calm cold nights.';
  } else if (hasAny('water', 'food', 'diet', 'drink', 'tea', 'steam', 'खाना', 'पानी')) {
    answer = `Staying well hydrated with water, warm fluids, and vitamin-C/antioxidant-rich fruits and vegetables supports your airways, though food alone cannot block PM2.5—reducing the air you inhale is still #1.`;
    whyItMatters = 'Hydration keeps airway mucus thin so your lungs can clear trapped dust more easily.';
    nextStep = 'Combine good hydration with clean indoor air (wet mopping, exhaust fans, and N95 outdoors when AQI > 100).';
  } else if (hasAny('walk', 'window', 'open', 'ventilat', 'time', 'morning', 'evening', 'afternoon', 'सैर', 'खिड़क', 'समय')) {
    answer =
      aqi <= 100
        ? `In ${city} (AQI ${aqi} · ${band}), air quality is satisfactory, so morning, midday, and evening walks are all safe—and opening windows for 20–30 minutes of cross-ventilation is encouraged!`
        : `In ${city} (AQI ${aqi} · ${band}), midday between 12 PM and 4 PM is the safest window for brief outdoor errands or 15 minutes of cross-ventilation. Avoid early morning and late evening walks${children > 0 || elderly > 0 ? ', especially for children and seniors' : ''}.`;
    whyItMatters =
      aqi <= 100
        ? 'Natural cross-ventilation clears indoor CO2 and cooking humidity.'
        : 'Temperature inversions trap smog near ground level during cold mornings and nights.';
    nextStep =
      aqi <= 100
        ? 'Open opposite windows today to refresh indoor air.'
        : 'Shift outdoor walks to midday and close exterior windows before 4 PM.';
  } else if (hasAny('aqi', 'score', 'pm2.5', 'pm10', 'smog', 'report', 'plan', 'summary')) {
    answer = `${city}'s current Air Quality Score is ${aqi} (${band} on India's 0–500 NAQI scale). ${
      aqi <= 100
        ? 'This means air is generally safe for outdoor activity and natural ventilation.'
        : aqi <= 200
        ? 'Sensitive groups should take it easy outdoors during peak traffic.'
        : 'Fine PM2.5 levels are high, so timed indoor routines, wet mopping, and N95 masks outdoors give the biggest protection.'
    }`;
    whyItMatters = 'Knowing your exact AQI band tells you whether to open windows (≤ 100) or keep them sealed (> 200).';
    nextStep = 'Check the Timing and Actions sections in your report for today’s exact steps.';
  } else {
    answer = `Regarding "${message.trim()}" for your ${homeType} in ${city} (AQI ${aqi} · ${band}): ${
      aqi <= 100
        ? `air quality is satisfactory today, so natural cross-ventilation, normal outdoor routines, wet-mopping dust, and running your ${cookingFuel} kitchen exhaust are all you need.`
        : `at ${aqi} AQI, focus on keeping windows shut during morning/night peaks, wet-mopping floor dust, running your ${cookingFuel} exhaust while cooking, and wearing an N95 during ${commute} travel.`
    }`;
    whyItMatters = `Your ${homeType} (${floorLevel === 0 ? 'ground floor' : `floor ${floorLevel}`}) and ${commute} routine directly shape how much PM2.5 you breathe.`;
    nextStep =
      aqi <= 100
        ? 'Open opposite windows for 20 minutes today to refresh indoor air.'
        : 'Keep bedroom windows sealed tonight and check the Actions tab above for your full step-by-step plan.';
  }

  return {
    answer,
    why_it_matters: whyItMatters,
    next_step: nextStep,
    needs_doctor: needsDoctor,
    suggested_chips: [
      `What is the safest time to go out in ${city} today?`,
      'Are incense sticks or mosquito coils safe indoors?',
      'How to keep indoor air clean without an expensive purifier?',
    ],
  };
}
