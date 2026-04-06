import React, { useState, useEffect, useRef, useCallback } from 'react';
import './ChatBot.css';

// ──────────────────────────────────────────────────────────────
// LANGUAGE DETECTION (Unicode script ranges)
// ──────────────────────────────────────────────────────────────
const detectLanguage = (text) => {
  if (!text || text.trim().length < 2) return null;
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te'; // Telugu
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn'; // Kannada
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta'; // Tamil
  if (/[\u0900-\u097F]/.test(text)) return 'hi'; // Hindi
  return 'en';
};

const LANG_LABELS = { en:'English', hi:'हिंदी', te:'తెలుగు', kn:'ಕನ್ನಡ', ta:'தமிழ்' };
const LANG_VOICES = { en:['en-IN','en-US'], hi:['hi-IN'], te:['te-IN'], kn:['kn-IN'], ta:['ta-IN'] };
const LANG_RECOG  = { en:'en-IN', hi:'hi-IN', te:'te-IN', kn:'kn-IN', ta:'ta-IN' };

// ──────────────────────────────────────────────────────────────
// HEALTH KNOWLEDGE BASE
// Each condition has: diet, exercise, medicine, vitals, keywords
// ──────────────────────────────────────────────────────────────
const CONDITIONS = [
  {
    id: 'diabetes',
    keywords: ['diabetes','diabetic','sugar','blood sugar','insulin','glucose','మధుమేహం','शुगर','मधुमेह'],
    title: '🩺 Diabetes Management Plan',
    vitals: { hr:'70–90 bpm', bp:'Below 130/80 mmHg', temp:'36.5–37.5 °C' },
    diet: [
      '🥗 Eat high-fiber foods: oats, lentils, beans, vegetables',
      '🚫 Avoid white rice, white bread, sugary drinks & sweets',
      '🫐 Include low-GI fruits: berries, apples, guava, papaya',
      '🥦 Eat leafy greens: spinach, fenugreek, bitter gourd (karela)',
      '🥚 Protein-rich meals: eggs, chicken, tofu, paneer',
      '💧 Drink 8–10 glasses of water daily',
      '⏰ Eat small meals every 3–4 hours — avoid skipping meals',
    ],
    exercise: [
      '🚶 30 min brisk walking daily — most effective for blood sugar control',
      '🏊 Swimming 3x/week for low-impact cardio',
      '🧘 Yoga: Mandukasana, Ardha Matsyendrasana help regulate insulin',
      '🚴 Cycling 20 min/day improves insulin sensitivity',
      '💪 Resistance training with light weights 2–3x/week',
      '⚠️ Check blood sugar before and after exercise',
      '🛑 Stop if you feel dizzy or shaky — carry glucose tablets',
    ],
    medicine: [
      '💊 Metformin (first-line) — reduces liver glucose production',
      '💊 Glipizide / Glibenclamide — stimulates insulin secretion',
      '💊 Insulin injections if Type-1 or advanced Type-2',
      '💊 SGLT2 inhibitors (Dapagliflozin) — newer class, also protects kidneys',
      '⚠️ ALL medications MUST be prescribed by your endocrinologist',
      '🩸 Monitor HbA1c every 3 months — target below 7%',
    ],
  },
  {
    id: 'hypertension',
    keywords: ['hypertension','high blood pressure','bp','high bp','pressure','రక్తపోటు','उच्च रक्तचाप','ரத்த அழுத்தம்'],
    title: '❤️ Hypertension (High BP) Management Plan',
    vitals: { hr:'60–80 bpm', bp:'Target Below 130/80 mmHg', temp:'36.5–37.5 °C' },
    diet: [
      '🥗 Follow DASH Diet: fruits, vegetables, whole grains',
      '🚫 Restrict salt/sodium to less than 2g/day — avoid pickles & chips',
      '🫐 Eat potassium-rich foods: bananas, sweet potatoes, oranges',
      '🥗 Include magnesium foods: almonds, spinach, avocado',
      '🐟 Omega-3 fats: salmon, flaxseeds, walnuts',
      '☕ Limit caffeine and alcohol completely',
      '🧄 Garlic and beetroot juice naturally help lower BP',
    ],
    exercise: [
      '🚶 45 min aerobic walking 5 days/week',
      '🏊 Swimming or water aerobics — gentle on joints',
      '🧘 Deep breathing & meditation 15 min daily — reduces cortisol',
      '🚴 Cycling at moderate pace 30 min/day',
      '🛑 Avoid heavy weight lifting — increases BP spikes',
      '📏 Monitor BP before and after exercise sessions',
      '💤 Get 7–8 hours sleep — poor sleep raises BP significantly',
    ],
    medicine: [
      '💊 ACE Inhibitors: Enalapril, Lisinopril — relax blood vessels',
      '💊 ARBs: Losartan, Telmisartan — protect kidneys too',
      '💊 Calcium Channel Blockers: Amlodipine — reduce heart workload',
      '💊 Diuretics: Hydrochlorothiazide — remove excess fluid',
      '💊 Beta-blockers: Atenolol, Metoprolol — slow heart rate',
      '⚠️ Never stop medication suddenly — consult your cardiologist',
      '📊 Measure BP at home twice daily: morning and evening',
    ],
  },
  {
    id: 'cardiac',
    keywords: ['heart','cardiac','chest pain','heart attack','coronary','heart disease','heart failure','హృదయ','दिल','இதய'],
    title: '💓 Cardiac Health Management Plan',
    vitals: { hr:'60–100 bpm (stay consistent)', bp:'Below 120/80 mmHg', temp:'36.5–37.5 °C' },
    diet: [
      '🐟 Omega-3 rich foods: fish, walnuts, flaxseeds daily',
      '🥗 Mediterranean diet: olive oil, legumes, whole grains',
      '🚫 Zero trans fats: no fried fast food, margarine, packaged snacks',
      '🥦 Antioxidant vegetables: broccoli, tomatoes, bell peppers',
      '🫐 Berries: blueberries, strawberries — reduce arterial stiffness',
      '🧄 Garlic: natural blood thinner and BP reducer',
      '🚫 Limit red meat to once a week — avoid processed meats',
    ],
    exercise: [
      '🚶 30 min gentle walking daily — most heart-safe exercise',
      '🧘 Cardiac yoga: Pranayama (breathing), gentle stretches',
      '🏊 Supervised swimming — excellent low-stress cardio',
      '⚠️ Start with a cardiac stress test before any new exercise',
      '🛑 Stop immediately if: chest pain, shortness of breath, dizziness',
      '📅 Cardiac rehab program recommended after any heart event',
      '💤 Sleep 7–9 hours — poor sleep doubles cardiac risk',
    ],
    medicine: [
      '💊 Aspirin 75mg daily — prevents clot formation',
      '💊 Statins: Atorvastatin, Rosuvastatin — lower LDL cholesterol',
      '💊 Beta-Blockers: Carvedilol, Metoprolol — reduce heart workload',
      '💊 ACE Inhibitors: Ramipril — protect heart muscle',
      '💊 Nitrates: Isosorbide — for angina/chest pain relief',
      '🚨 EMERGENCY: Chew 325mg Aspirin if chest pain strikes + call 112',
      '⚠️ Strict cardiologist supervision required for all medications',
    ],
  },
  {
    id: 'fever',
    keywords: ['fever','temperature','high temperature','viral','flu','cold','జ్వరం','बुखार','காய்ச்சல்'],
    title: '🌡️ Fever & Viral Illness Recovery Plan',
    vitals: { hr:'May rise to 100–120 bpm with fever', bp:'Usually Normal', temp:'Target: Bring Below 38°C' },
    diet: [
      '💧 Hydration is #1 — drink 3–4 litres of fluids daily',
      '🍵 Ginger-honey-lemon tea: anti-inflammatory and soothing',
      '🍲 Warm soups: chicken broth, dal, vegetable soup',
      '🍌 Easily digestible foods: banana, rice, toast, boiled potatoes',
      '🍊 Vitamin C: oranges, guava, amla boost immune response',
      '🌿 Tulsi (Holy Basil) kadha: natural antiviral remedy',
      '🚫 Avoid heavy, fried, spicy foods — hard to digest during fever',
    ],
    exercise: [
      '🛏️ Complete bed rest until fever drops below 38°C',
      '🚶 Light walking indoors only when feeling better',
      '🧘 Very gentle breathing exercises (Anulom Vilom)',
      '🚫 NO intense exercise during fever — weakens immune system',
      '💤 Sleep 10+ hours — body heals during deep sleep',
      '✅ Resume normal activity 2–3 days after fever breaks completely',
    ],
    medicine: [
      '💊 Paracetamol (Crocin/Dolo) 500–1000mg every 6 hours for fever',
      '💊 Ibuprofen (Brufen) — reduces fever AND inflammation',
      '💊 ORS Sachets — prevents dehydration from sweating',
      '💊 Vitamin C 500mg + Zinc 10mg — boost immunity',
      '💊 If bacterial: antibiotics only on doctor\'s prescription',
      '🚨 Go to ER if: fever above 103°F, difficulty breathing, seizures',
      '⚠️ Do NOT use aspirin for fever in children under 18',
    ],
  },
  {
    id: 'obesity',
    keywords: ['obesity','overweight','weight loss','fat','bmi','అధిక బరువు','मोटापा','உடல் பருமன்'],
    title: '⚖️ Weight Management Plan',
    vitals: { hr:'60–85 bpm target', bp:'Below 130/80 mmHg', temp:'36.5–37.5 °C' },
    diet: [
      '🥗 Calorie deficit of 500 kcal/day = 0.5 kg weight loss per week',
      '🥦 Fill half your plate with non-starchy vegetables',
      '🍗 Lean protein: chicken breast, fish, eggs, legumes — reduces hunger',
      '🚫 Cut liquid calories: soda, juice, alcohol — invisible calories',
      '🌾 Whole grains over refined: brown rice, oats, whole wheat',
      '⏰ Intermittent Fasting (16:8) — proven effective for fat loss',
      '🍽️ Use smaller plates — psychological trick that reduces intake 20%',
    ],
    exercise: [
      '🏃 HIIT (High Intensity Interval Training) 3x/week — burns fat fast',
      '🚶 10,000 steps/day — use a pedometer to track',
      '💪 Strength training 3x/week — builds muscle, increases metabolism',
      '🏊 Swimming — burns high calories with zero joint impact',
      '🚴 Cycling 45 min/day at moderate intensity',
      '📏 Track body measurements monthly, not just weight',
      '🧘 Yoga for stress management — stress causes weight gain via cortisol',
    ],
    medicine: [
      '💊 Orlistat — blocks fat absorption in the gut (prescription)',
      '💊 Metformin — sometimes used off-label for insulin resistance',
      '💊 GLP-1 Agonists: Semaglutide (Ozempic) — newest & most effective',
      '⚠️ Weight loss medications only for BMI >30 with comorbidities',
      '🌿 Supplements: Green tea extract, conjugated linoleic acid (limited evidence)',
      '🩺 Consult a bariatric specialist if BMI exceeds 40',
      '⚠️ No medication replaces diet + exercise — they only assist',
    ],
  },
  {
    id: 'asthma',
    keywords: ['asthma','breathing','shortness of breath','respiratory','wheeze','lung','ఆస్తమా','अस्थमा','ஆஸ்துமா'],
    title: '🫁 Asthma & Respiratory Health Plan',
    vitals: { hr:'60–100 bpm', bp:'Normal Range', temp:'36.5–37.5 °C | SpO₂ Must Stay Above 95%' },
    diet: [
      '🍎 Anti-inflammatory diet: fruits, vegetables, whole grains',
      '🐟 Omega-3s: salmon, sardines, walnuts — reduce airway inflammation',
      '🚫 Avoid known allergens: dairy, shellfish, eggs (if allergic)',
      '🧄 Garlic and ginger: natural anti-inflammatory effects',
      '🫐 Vitamin C foods: guava, bell peppers, kiwi — protect lung tissue',
      '🚫 Avoid sulfites: wine, dried fruits, processed meats',
      '💧 Stay well hydrated — thins mucus secretions',
    ],
    exercise: [
      '🏊 Swimming: BEST exercise for asthma — warm humid air helps',
      '🚶 Brisk walking 30 min/day in clean air (avoid peak pollution hours)',
      '🧘 Pranayama breathing exercises: Buteyko method, pursed lip breathing',
      '🚴 Cycling (indoors on bad air quality days)',
      '⚠️ Always carry rescue inhaler (Salbutamol) during exercise',
      '🛑 Avoid exercising in cold, dry air or high pollen days',
      '📱 Check AQI (Air Quality Index) before outdoor exercise',
    ],
    medicine: [
      '💊 Salbutamol (Ventolin) inhaler — fast-acting rescue bronchodilator',
      '💊 Budesonide inhaler — daily controller to reduce inflammation',
      '💊 Montelukast — daily tablet for mild-moderate asthma control',
      '💊 Ipratropium — for COPD or exercise-induced bronchospasm',
      '💊 Oral Prednisolone — short course during severe exacerbations',
      '🚨 If peak flow below 50% or no inhaler relief — GO TO ER IMMEDIATELY',
      '📋 Keep an asthma action plan written and share with family',
    ],
  },
  {
    id: 'anxiety',
    keywords: ['anxiety','stress','mental health','depression','panic','worry','tension','ఆందోళన','तनाव','மன அழுத்தம்'],
    title: '🧠 Mental Wellness & Anxiety Management Plan',
    vitals: { hr:'Anxiety can spike to 100–140 bpm', bp:'May rise temporarily', temp:'36.5–37.5 °C' },
    diet: [
      '🎣 Omega-3 rich foods: salmon, walnuts — proven to reduce anxiety',
      '🌿 Magnesium foods: dark chocolate, spinach, almonds — natural relaxant',
      '🫐 Antioxidant berries: blueberries, strawberries — protect brain cells',
      '🚫 Limit caffeine — worsens anxiety and disrupts sleep',
      '🚫 Zero alcohol — depressant that worsens mood long-term',
      '🥛 Probiotics (curd/yogurt) — gut-brain axis improves mood',
      '🍫 Dark chocolate 70%+ — small amount boosts serotonin naturally',
    ],
    exercise: [
      '🏃 Aerobic exercise 30 min/day — releases endorphins naturally',
      '🧘 Mindfulness meditation: 15–20 min daily — proven to reduce anxiety by 40%',
      '🌿 Nature walks: spending time in green spaces lowers cortisol',
      '🧗 Engaging hobbies: art, music, gardening — distracts anxious mind',
      '💪 Yoga: Shavasana, Balasana, Viparita Karani — activates rest mode',
      '📱 5-4-3-2-1 grounding technique during panic attacks',
      '📓 Journaling: write worries down — externalizes internal stress',
    ],
    medicine: [
      '💊 SSRIs: Sertraline, Escitalopram — first-line for anxiety/depression',
      '💊 SNRIs: Venlafaxine — good for both anxiety and physical symptoms',
      '💊 Buspirone — non-addictive, specifically for anxiety',
      '💊 Propranolol — beta-blocker for physical anxiety symptoms (tremor, racing heart)',
      '💊 Benzodiazepines (Alprazolam) — short-term only, risk of dependence',
      '🌿 Ashwagandha 300–600mg: adaptogen with strong clinical evidence',
      '⚠️ Psychotherapy (CBT) is as effective as medication — ideally combine both',
    ],
  },
  {
    id: 'cholesterol',
    keywords: ['cholesterol','triglycerides','lipid','ldl','hdl','కొలెస్ట్రాల్','कोलेस्ट्रॉल','கொலஸ்ட்ரால்'],
    title: '🩸 Cholesterol Management Plan',
    vitals: { hr:'60–100 bpm', bp:'Below 130/80 mmHg', temp:'36.5–37.5 °C' },
    diet: [
      '🌾 Soluble fiber: oats, barley, flaxseeds — binds LDL and removes it',
      '🐟 Fatty fish 2x/week: salmon, mackerel — raises healthy HDL',
      '🫒 Olive oil instead of butter/ghee for cooking',
      '🥑 Avocado: rich in monounsaturated fats — lowers LDL',
      '🧄 Garlic: contains allicin — clinically shown to reduce total cholesterol',
      '🚫 Zero trans fats: no fast food, packaged cookies, margarine',
      '🍫 Dark chocolate (in moderation) — raises HDL slightly',
    ],
    exercise: [
      '🏃 150 min moderate cardio/week: walking, jogging, cycling',
      '💪 Strength training 2x/week — raises HDL (good cholesterol)',
      '🚶 After-meal 15 min walk — reduces triglyceride spikes',
      '🧘 Yoga reduces stress-related cholesterol elevation',
      '📊 Retest lipid profile every 3 months while managing cholesterol',
    ],
    medicine: [
      '💊 Statins: Atorvastatin, Rosuvastatin — most effective, taken at night',
      '💊 Ezetimibe — blocks cholesterol absorption in intestine',
      '💊 Fibrates: Fenofibrate — specifically lowers triglycerides',
      '💊 Niacin (Vitamin B3) — raises HDL significantly',
      '🌿 Fish oil 1–2g/day: omega-3 supplements to lower triglycerides',
      '⚠️ Statins require liver function tests every 6 months',
    ],
  },
  {
    id: 'covid',
    keywords: ['covid','covid-19','corona','post covid','long covid','కోవిడ్','कोविड','கோவிட்'],
    title: '🦠 COVID-19 Recovery Plan',
    vitals: { hr:'May stay elevated 90–110 bpm for weeks', bp:'Monitor daily', temp:'Target Below 37.5°C | SpO₂ Must Stay Above 94%' },
    diet: [
      '🍊 Vitamin C 1000mg/day: citrus, guava, amla — boosts immunity',
      '🌿 Vitamin D 2000IU/day: egg yolk, fortified milk, sunlight',
      '🧄 Zinc-rich foods: pumpkin seeds, chickpeas, meat — for immune T-cells',
      '🥗 Anti-inflammatory: turmeric milk (golden milk) daily',
      '💧 3–4 litres of fluids — clears respiratory tract',
      '🍲 High protein meals: eggs, fish, chicken, lentils — rebuild muscle',
      '🚫 Avoid alcohol completely — suppresses immune system severely',
    ],
    exercise: [
      '🛏️ Complete rest during active infection — ZERO exercise',
      '🧘 Day 10+ (no fever 48h): 10 min slow breathing exercises',
      '🚶 Week 3: 15 min gentle walks, stop if breathless',
      '📅 Week 4+: Gradually increase duration by 5 min each week',
      '⚠️ Post-COVID fatigue: never exercise to exhaustion — pacing is key',
      '🩺 Cardiac clearance needed if chest pain/palpitations persist',
      '📊 Monitor SpO₂ with pulse oximeter during all exercise',
    ],
    medicine: [
      '💊 Paracetamol for fever — avoid NSAIDs unless prescribed',
      '💊 Molnupiravir or Paxlovid — antivirals within 5 days of symptoms (prescription)',
      '💊 Low-dose aspirin if advised by doctor — blood clot prevention',
      '💊 Ivermectin: NOT proven effective — do not self-medicate',
      '💉 Stay up to date with COVID vaccinations and boosters',
      '🌿 Vitamin D + C + Zinc supplementation widely recommended',
      '🚨 Go to ER if SpO₂ drops below 93% or breathing very difficult',
    ],
  },
  {
    id: 'general',
    keywords: [],
    title: '🏥 General Health Wellness Plan',
    vitals: { hr:'60–100 bpm', bp:'Below 120/80 mmHg', temp:'36.1–37.2 °C' },
    diet: [
      '🥗 Balanced diet: 50% vegetables & fruits, 25% protein, 25% whole grains',
      '💧 Drink 8 glasses of water daily',
      '🚫 Limit processed foods, sugar, and saturated fats',
      '🐟 Include omega-3s and fiber-rich foods weekly',
      '⏰ Eat regular meals — never skip breakfast',
    ],
    exercise: [
      '🚶 150 min moderate activity per week minimum',
      '💪 2 strength sessions per week',
      '🧘 Daily stretching or yoga for flexibility and stress relief',
      '😴 7–9 hours of quality sleep every night',
    ],
    medicine: [
      '💊 Annual health checkup — blood panel, BP, diabetes screening',
      '🌿 Vitamin D + B12 if vegetarian or living in low-sun area',
      '💉 Stay up to date with vaccinations',
      '⚠️ Never self-medicate — always consult a doctor',
    ],
  },
];

// ──────────────────────────────────────────────────────────────
// MATCH CONDITION FROM USER TEXT
// ──────────────────────────────────────────────────────────────
const matchCondition = (text) => {
  const lower = text.toLowerCase();
  for (const cond of CONDITIONS) {
    if (cond.id === 'general') continue;
    if (cond.keywords.some(kw => lower.includes(kw))) return cond;
  }
  return null;
};

// ──────────────────────────────────────────────────────────────
// FORMAT STRUCTURED RESPONSE
// ──────────────────────────────────────────────────────────────
const formatConditionResponse = (cond) => {
  return {
    type: 'structured',
    title: cond.title,
    vitals: cond.vitals,
    diet: cond.diet,
    exercise: cond.exercise,
    medicine: cond.medicine,
  };
};

// ──────────────────────────────────────────────────────────────
// SIMPLE GREETING / MISC REPLIES
// ──────────────────────────────────────────────────────────────
const getSimpleReply = (text, lang) => {
  const lower = text.toLowerCase();
  if (/hi|hello|hey|namaskar|namaste|నమస్కారం|ಹಲೋ|வணக்கம்|नमस्ते/.test(lower))
    return "👋 Hello! I'm your **Aegis Health Assistant**. Tell me your health concern and I'll give you a complete **Diet Plan 🥗, Exercise Plan 🏋️, and Medicine Plan 💊** with the recommended vital readings for it!";
  if (/help|what can|assist/.test(lower))
    return "🤖 I can help with:\n• **Diabetes** 🩺\n• **Hypertension / High BP** ❤️\n• **Cardiac / Heart issues** 💓\n• **Fever / Flu** 🌡️\n• **Obesity / Weight loss** ⚖️\n• **Asthma / Breathing** 🫁\n• **Anxiety / Stress** 🧠\n• **Cholesterol** 🩸\n• **COVID Recovery** 🦠\n\nJust tell me your condition!";
  if (/thank|thanks|धन्यवाद|ధన్యవాదాలు/.test(lower))
    return "😊 You're welcome! Stay healthy and take care. Remember to always follow up with your doctor!";
  return null;
};

// ──────────────────────────────────────────────────────────────
// SPEECH SYNTHESIS
// ──────────────────────────────────────────────────────────────
function speak(text, lang) {
  if (!('speechSynthesis' in window)) return;
  // Strip markdown and emoji for cleaner TTS
  const clean = text.replace(/[*_#`✅⚠️🚨💊🥗🏋️🌡️🩺❤️💓🫁🧠🩸🦠⚖️]/g, '').replace(/\n/g, '. ');
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(clean.slice(0, 300)); // limit length
  const locales = LANG_VOICES[lang] || LANG_VOICES.en;
  const voices  = window.speechSynthesis.getVoices();
  const matched = voices.find(v => locales.some(l => v.lang.startsWith(l.split('-')[0])));
  if (matched) utter.voice = matched;
  utter.lang  = locales[0];
  utter.rate  = 0.95;
  window.speechSynthesis.speak(utter);
}

const nowTime = () => new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });

// ──────────────────────────────────────────────────────────────
// STRUCTURED RESPONSE RENDERER
// ──────────────────────────────────────────────────────────────
function StructuredResponse({ data }) {
  const [tab, setTab] = useState('diet');
  const tabs = [
    { id:'diet',     label:'🥗 Diet' },
    { id:'exercise', label:'🏋️ Exercise' },
    { id:'medicine', label:'💊 Medicine' },
    { id:'vitals',   label:'📊 Vitals' },
  ];

  return (
    <div className="structured-response">
      <div className="sr-title">{data.title}</div>

      {/* Tabs */}
      <div className="sr-tabs">
        {tabs.map(t => (
          <button key={t.id} className={`sr-tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="sr-content">
        {tab === 'diet' && (
          <ul className="sr-list">
            {data.diet.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        )}
        {tab === 'exercise' && (
          <ul className="sr-list">
            {data.exercise.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        )}
        {tab === 'medicine' && (
          <ul className="sr-list">
            {data.medicine.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        )}
        {tab === 'vitals' && (
          <div className="sr-vitals">
            <div className="sr-vital-card">
              <div className="sr-vital-icon">❤️</div>
              <div className="sr-vital-label">Heart Rate</div>
              <div className="sr-vital-value">{data.vitals.hr}</div>
            </div>
            <div className="sr-vital-card">
              <div className="sr-vital-icon">🩺</div>
              <div className="sr-vital-label">Blood Pressure</div>
              <div className="sr-vital-value">{data.vitals.bp}</div>
            </div>
            <div className="sr-vital-card">
              <div className="sr-vital-icon">🌡️</div>
              <div className="sr-vital-label">Temperature</div>
              <div className="sr-vital-value">{data.vitals.temp}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
// CHAT BUBBLE (handles both plain text and structured)
// ──────────────────────────────────────────────────────────────
function ChatBubble({ msg }) {
  return (
    <div className={`chat-bubble-row ${msg.from}`}>
      <div className={`chat-bubble-avatar ${msg.from}`}>
        {msg.from === 'bot' ? '🤖' : '👤'}
      </div>
      <div style={{ maxWidth:'85%' }}>
        {msg.from === 'bot' && msg.lang && msg.lang !== 'en' && (
          <div className="lang-tag">{LANG_LABELS[msg.lang]}</div>
        )}
        <div className={`chat-bubble ${msg.from}`}>
          {msg.structured
            ? <StructuredResponse data={msg.structured}/>
            : <span style={{ whiteSpace:'pre-line' }}>{msg.text}</span>
          }
        </div>
        <div className="chat-bubble-time">{msg.time}</div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
// MAIN CHATBOT COMPONENT
// ──────────────────────────────────────────────────────────────
export default function ChatBot() {
  const [open, setOpen]         = useState(false);
  const [messages, setMessages] = useState([{
    id: 1, from: 'bot', time: nowTime(), lang: 'en',
    text: "👋 Hi! I'm your **Aegis Health Assistant**.\n\nTell me your health condition and I'll give you a personal:\n🥗 **Diet Plan**\n🏋️ **Exercise Plan**\n💊 **Medicine Plan**\n📊 **Vital Signs Target**\n\nI understand English, हिंदी, తెలుగు, ಕನ್ನಡ & தமிழ்!"
  }]);
  const [input, setInput]       = useState('');
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [detectedLang, setDetectedLang] = useState('en');
  const [unread, setUnread]     = useState(1);

  const bottomRef  = useRef(null);
  const recognRef  = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  useEffect(() => { if (open) setUnread(0); }, [open]);

  const sendMessage = useCallback((text) => {
    if (!text.trim()) return;
    const lang = detectLanguage(text) || detectedLang;
    setDetectedLang(lang);

    const userMsg = { id: Date.now(), from: 'user', text: text.trim(), time: nowTime(), lang };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setThinking(true);

    setTimeout(() => {
      const condition = matchCondition(text);
      let botMsg;

      if (condition) {
        const structured = formatConditionResponse(condition);
        botMsg = {
          id: Date.now() + 1, from: 'bot', time: nowTime(), lang,
          structured,
          text: condition.title, // for TTS
        };
        speak(`Here is the ${condition.title.replace(/[^\w\s]/g, '')} plan`, lang);
      } else {
        const simple = getSimpleReply(text, lang);
        const reply  = simple || "🤔 I can help with health conditions like Diabetes, Hypertension, Cardiac issues, Fever, Obesity, Asthma, Anxiety, Cholesterol, or COVID recovery. Please describe your health concern!";
        botMsg = { id: Date.now() + 1, from: 'bot', text: reply, time: nowTime(), lang };
        speak(reply, lang);
      }

      setMessages(prev => [...prev, botMsg]);
      setThinking(false);
      if (!open) setUnread(n => n + 1);
    }, 900 + Math.random() * 600);
  }, [detectedLang, open]);

  const handleMic = useCallback(() => {
    if (listening) { recognRef.current?.stop(); setListening(false); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Please use Chrome for voice input.'); return; }
    const r = new SR();
    r.lang = LANG_RECOG[detectedLang] || 'en-IN';
    r.continuous = false;
    r.onstart  = () => setListening(true);
    r.onend    = () => setListening(false);
    r.onerror  = () => setListening(false);
    r.onresult = (e) => {
      const t = e.results[0][0].transcript;
      setDetectedLang(detectLanguage(t) || detectedLang);
      sendMessage(t);
    };
    recognRef.current = r;
    r.start();
  }, [listening, detectedLang, sendMessage]);

  const clearChat = () => setMessages([{
    id: Date.now(), from: 'bot', lang: 'en', time: nowTime(),
    text: "✅ Chat cleared! Tell me your health concern for a personalized plan."
  }]);

  return (
    <>
      {/* FAB */}
      <button className="chatbot-fab" onClick={() => setOpen(o => !o)}
        aria-label="Open AI Health Assistant">
        {open
          ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
          : <span style={{ fontSize:26 }}>🤖</span>
        }
        {!open && unread > 0 && <span className="chatbot-badge">{unread}</span>}
      </button>

      {/* Window */}
      {open && (
        <div className="chatbot-window">
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar">🤖</div>
              <div className="chatbot-header-text">
                <h4>Aegis Health Assistant</h4>
                <p><span className="chatbot-online-dot"/> Diet · Exercise · Medicine</p>
              </div>
            </div>
            <div className="chatbot-header-actions">
              <button className="chat-icon-btn" title="Clear chat" onClick={clearChat}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 6h18M19 6l-1 14H6L5 6M10 11v6M14 11v6M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2"/>
                </svg>
              </button>
              <button className="chat-icon-btn" title="Close" onClick={() => setOpen(false)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Quick topic pills */}
          <div className="lang-detect-bar" style={{ flexWrap:'wrap', gap:6, padding:'8px 14px' }}>
            {['Diabetes','High BP','Heart','Fever','Obesity','Asthma','Anxiety','COVID'].map(t => (
              <button key={t} onClick={() => sendMessage(t.toLowerCase())}
                style={{ background:'rgba(0,210,255,0.1)', border:'1px solid rgba(0,210,255,0.2)', color:'#00d2ff',
                  borderRadius:6, padding:'3px 10px', fontSize:11, cursor:'pointer', fontFamily:'inherit' }}>
                {t}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="chatbot-messages">
            {messages.map(msg => <ChatBubble key={msg.id} msg={msg}/>)}
            {thinking && (
              <div className="chat-bubble-row bot">
                <div className="chat-bubble-avatar bot">🤖</div>
                <div className="typing-indicator">
                  <div className="typing-dot"/><div className="typing-dot"/><div className="typing-dot"/>
                </div>
              </div>
            )}
            <div ref={bottomRef}/>
          </div>

          {/* Input */}
          <div className="chatbot-input-area">
            <button className={`chat-mic-btn ${listening ? 'listening' : ''}`}
              onClick={handleMic} title={listening ? 'Listening…' : 'Voice input'}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="2" width="6" height="12" rx="3"/>
                <path d="M5 10a7 7 0 0014 0M12 19v3M9 22h6"/>
              </svg>
            </button>
            <textarea className="chat-input" rows={1}
              placeholder={listening ? '🎙 Listening…' : 'Type a condition (e.g. "I have diabetes")…'}
              value={input}
              onChange={e => { setInput(e.target.value); const l=detectLanguage(e.target.value); if(l) setDetectedLang(l); }}
              onKeyDown={e => { if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMessage(input);}}}
            />
            <button className="chat-send-btn" onClick={() => sendMessage(input)}
              disabled={!input.trim()||thinking}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
