import { useState } from 'react';
import type { GymData } from '../types/gym';
import { WORKOUT_EXERCISES, WORKOUT_SPLITS } from '../data/defaultData';
import { buildWhatsappUrl, formatInr } from '../lib/supabase';

interface FitnessToolsProps {
  data: GymData;
  onNotify?: (msg: string) => void;
}

interface CalResult {
  bmr: number;
  tdee: number;
  target: number;
  protein: number;
  carbs: number;
  fat: number;
  water: string;
  goalTxt: string;
  note: string;
}

export function FitnessTools({ data, onNotify }: FitnessToolsProps) {
  // Quick BMI
  const [bmiH, setBmiH] = useState('');
  const [bmiW, setBmiW] = useState('');
  const [bmiVal, setBmiVal] = useState<number | null>(null);
  const [bmiOut, setBmiOut] = useState('Your BMI result will appear here.');

  // Smart Tools tabs
  const [activeTab, setActiveTab] = useState<'cal' | 'plan'>('cal');

  // Calorie & Macro
  const [sex, setSex] = useState<'m' | 'f'>('m');
  const [age, setAge] = useState('');
  const [calH, setCalH] = useState('');
  const [calW, setCalW] = useState('');
  const [act, setAct] = useState('1.55');
  const [goal, setGoal] = useState<'lose' | 'maintain' | 'gain'>('lose');
  const [calErr, setCalErr] = useState('');
  const [calRes, setCalRes] = useState<CalResult | null>(null);

  // Workout Planner
  const [plGoal, setPlGoal] = useState<'fat' | 'muscle' | 'general'>('muscle');
  const [plLevel, setPlLevel] = useState<'beg' | 'int'>('beg');
  const [plDays, setPlDays] = useState<3 | 4 | 5>(4);
  const [planOut, setPlanOut] = useState<{
    summary: string;
    days: Array<{ d: string; label: string; items: string[] }>;
    rest: string[];
    waUrl: string;
  } | null>(null);

  const calcBmi = () => {
    const h = Number(bmiH);
    const w = Number(bmiW);
    if (!h || !w || h < 80 || h > 250 || w < 20 || w > 300) {
      setBmiVal(null);
      setBmiOut('Please enter a valid height (80–250 cm) and weight (20–300 kg).');
      return;
    }
    const bmi = w / (h / 100) ** 2;
    setBmiVal(bmi);
    const category =
      bmi < 18.5
        ? 'Below the usual adult reference range'
        : bmi < 25
          ? 'Within the usual adult reference range'
          : bmi < 30
            ? 'Above the usual adult reference range'
            : 'High BMI range';
    setBmiOut(`Your BMI: ${bmi.toFixed(1)} — ${category}. BMI is a rough screening measure, not a diagnosis.`);
  };

  const calcCal = () => {
    const a = Number(age);
    const h = Number(calH);
    const w = Number(calW);
    const ac = Number(act);
    if (!(a >= 18 && a <= 80) || !(h >= 120 && h <= 230) || !(w >= 30 && w <= 250)) {
      setCalRes(null);
      setCalErr('Please enter valid values: age 18–80, height 120–230 cm, weight 30–250 kg.');
      return;
    }
    setCalErr('');
    const bmr = 10 * w + 6.25 * h - 5 * a + (sex === 'm' ? 5 : -161);
    const tdee = bmr * ac;
    let target = tdee * { lose: 0.85, maintain: 1, gain: 1.1 }[goal];
    let note = '';
    const floor = sex === 'm' ? 1500 : 1200;
    if (target < floor) {
      target = floor;
      note =
        'Your target was raised to a safe minimum. Very low-calorie diets should only be followed under professional supervision.';
    }
    const protein = Math.round(w * 1.8);
    const fat = Math.round((target * 0.25) / 9);
    const carbs = Math.max(0, Math.round((target - protein * 4 - fat * 9) / 4));
    const water = (w * 0.035).toFixed(1);
    const goalTxt = {
      lose: 'about 15% below maintenance for gradual fat loss',
      maintain: 'equal to maintenance',
      gain: 'about 10% above maintenance for lean muscle gain',
    }[goal];
    setCalRes({ bmr, tdee, target, protein, carbs, fat, water, goalTxt, note });
  };

  const calcPlan = () => {
    const sets = plLevel === 'beg' ? 3 : plGoal === 'muscle' ? 4 : 3;
    const reps = { fat: '12–15', muscle: '8–12', general: '10–12' }[plGoal];
    const plan = WORKOUT_SPLITS[plDays].map(([d, rawKey, rawLabel]) => {
      const key = rawKey || (plGoal === 'fat' ? 'cardio' : 'lower');
      const label = rawLabel || (plGoal === 'fat' ? 'Cardio + Core' : 'Lower Body');
      const base = WORKOUT_EXERCISES[key] || [];
      let list = base.slice(0, key === 'cardio' || plLevel === 'int' ? base.length : 5);
      if (plGoal === 'fat' && key !== 'cardio') list = [...list, 'Finisher: brisk walk / cycle|10–15 min'];
      const items = list.map((x) => {
        const [p, fixed] = x.split('|');
        return fixed ? `${p} — ${fixed}` : `${p} — ${sets} × ${reps}`;
      });
      return { d, label, items };
    });
    const trained = plan.map((p) => p.d);
    const rest = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].filter((d) => !trained.includes(d));
    const gl = { fat: 'Fat loss', muscle: 'Muscle gain', general: 'General fitness' }[plGoal];
    const ll = plLevel === 'beg' ? 'Beginner' : 'Intermediate';
    setPlanOut({
      summary: `${gl} · ${ll} · ${plDays} days/week`,
      days: plan,
      rest,
      waUrl: buildWhatsappUrl(
        data.whatsapp,
        `Hello Force Fitness, I generated a sample plan on your website: ${gl}, ${ll}, ${plDays} days/week. Can a trainer help me with it?`,
      ),
    });
  };

  return (
    <>
      {/* BMI CALCULATOR */}
      <section id="bmi" style={{ background: 'var(--bg-soft)' }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Fitness Tool</span>
            <h2>Quick BMI Calculator</h2>
            <p>
              Enter your height and weight to get a general BMI estimate. This is informational, not a medical
              diagnosis.
            </p>
          </div>
          <div className="bmi-card">
            <div className="field">
              <label htmlFor="bmiHeight">Height (cm)</label>
              <input
                id="bmiHeight"
                type="number"
                min={80}
                max={250}
                placeholder="e.g. 170"
                value={bmiH}
                onChange={(e) => setBmiH(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="bmiWeight">Weight (kg)</label>
              <input
                id="bmiWeight"
                type="number"
                min={20}
                max={300}
                placeholder="e.g. 70"
                value={bmiW}
                onChange={(e) => setBmiW(e.target.value)}
              />
            </div>
            <button className="btn btn-primary" id="bmiCalculate" type="button" onClick={calcBmi}>
              Calculate BMI
            </button>
            <div className="bmi-result" id="bmiResult" aria-live="polite">
              {bmiOut}
            </div>
            {bmiVal !== null && (
              <div className="ff-bmi-scale-wrap">
                <div className="ff-bmi-track" aria-hidden="true">
                  <div
                    className="ff-bmi-pin"
                    style={{
                      left: `${Math.min(98, Math.max(2, ((bmiVal - 14) / (36 - 14)) * 100))}%`,
                    }}
                  />
                </div>
                <div className="ff-bmi-legend">
                  <span>Underweight (&lt;18.5)</span>
                  <span>Normal (18.5–24.9)</span>
                  <span>Overweight (25–29.9)</span>
                  <span>High (30+)</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SMART TOOLS */}
      <section id="tools">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Smart Tools</span>
            <h2>Plan Your Fitness Journey</h2>
            <p>
              Free calorie &amp; macro calculator and a sample weekly workout plan. These are general estimates — your
              trainer can fine-tune them for you.
            </p>
          </div>

          <div className="tabs" role="tablist" aria-label="Fitness tools">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'cal'}
              onClick={() => setActiveTab('cal')}
            >
              🔥 Calorie &amp; Macros
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'plan'}
              onClick={() => setActiveTab('plan')}
            >
              🗓️ Workout Planner
            </button>
          </div>

          {activeTab === 'cal' && (
            <div className="tool-panel" id="tab-cal" role="tabpanel">
              <div className="tool-grid">
                <div className="field">
                  <label htmlFor="calSex">Sex</label>
                  <select id="calSex" value={sex} onChange={(e) => setSex(e.target.value as 'm' | 'f')}>
                    <option value="m">Male</option>
                    <option value="f">Female</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="calAge">Age (18–80)</label>
                  <input
                    id="calAge"
                    type="number"
                    inputMode="numeric"
                    min={18}
                    max={80}
                    placeholder="e.g. 28"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="calH">Height (cm)</label>
                  <input
                    id="calH"
                    type="number"
                    inputMode="decimal"
                    placeholder="e.g. 170"
                    value={calH}
                    onChange={(e) => setCalH(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="calW">Weight (kg)</label>
                  <input
                    id="calW"
                    type="number"
                    inputMode="decimal"
                    placeholder="e.g. 70"
                    value={calW}
                    onChange={(e) => setCalW(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="calAct">Activity level</label>
                  <select id="calAct" value={act} onChange={(e) => setAct(e.target.value)}>
                    <option value="1.2">Sedentary (desk job)</option>
                    <option value="1.375">Light (1–3 days/week)</option>
                    <option value="1.55">Moderate (3–5 days/week)</option>
                    <option value="1.725">Active (6–7 days/week)</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="calGoal">Goal</label>
                  <select
                    id="calGoal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value as 'lose' | 'maintain' | 'gain')}
                  >
                    <option value="lose">Fat Loss</option>
                    <option value="maintain">Maintain</option>
                    <option value="gain">Muscle Gain</option>
                  </select>
                </div>
              </div>
              <button className="btn btn-primary" id="calGo" type="button" onClick={calcCal}>
                Calculate
              </button>

              <div className={`tool-out${calRes ? ' has' : ''}`} id="calOut">
                {calErr && <p className="tool-err">{calErr}</p>}
                {calRes && (
                  <>
                    <div className="res-grid">
                      <div className="res">
                        <strong>{formatInr(calRes.bmr).slice(1)}</strong>
                        <span>BMR kcal</span>
                      </div>
                      <div className="res">
                        <strong>{formatInr(calRes.tdee).slice(1)}</strong>
                        <span>Maintenance kcal</span>
                      </div>
                      <div className="res main">
                        <strong>{formatInr(calRes.target).slice(1)}</strong>
                        <span>Daily target kcal</span>
                      </div>
                      <div className="res">
                        <strong>{calRes.protein} g</strong>
                        <span>Protein</span>
                      </div>
                      <div className="res">
                        <strong>{calRes.carbs} g</strong>
                        <span>Carbs</span>
                      </div>
                      <div className="res">
                        <strong>{calRes.fat} g</strong>
                        <span>Fat</span>
                      </div>
                    </div>
                    <p>
                      Target is {calRes.goalTxt}. Aim for roughly <b>{calRes.water} L</b> of water daily.
                    </p>
                    {calRes.note && <p className="tool-note">{calRes.note}</p>}
                    <p className="tool-note">
                      General estimate only, not medical or dietary advice. Check with a doctor or qualified
                      nutritionist if you have a health condition.
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          {activeTab === 'plan' && (
            <div className="tool-panel" id="tab-plan" role="tabpanel">
              <div className="tool-grid">
                <div className="field">
                  <label htmlFor="plGoal">Goal</label>
                  <select
                    id="plGoal"
                    value={plGoal}
                    onChange={(e) => setPlGoal(e.target.value as 'fat' | 'muscle' | 'general')}
                  >
                    <option value="fat">Fat loss</option>
                    <option value="muscle">Muscle gain</option>
                    <option value="general">General fitness</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="plLevel">Level</label>
                  <select
                    id="plLevel"
                    value={plLevel}
                    onChange={(e) => setPlLevel(e.target.value as 'beg' | 'int')}
                  >
                    <option value="beg">Beginner</option>
                    <option value="int">Intermediate</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="plDays">Days per week</label>
                  <select
                    id="plDays"
                    value={plDays}
                    onChange={(e) => setPlDays(Number(e.target.value) as 3 | 4 | 5)}
                  >
                    <option value={3}>3 days / week</option>
                    <option value={4}>4 days / week</option>
                    <option value={5}>5 days / week</option>
                  </select>
                </div>
              </div>
              <button className="btn btn-primary" id="plGo" type="button" onClick={calcPlan}>
                Generate Plan
              </button>

              <div className={`tool-out${planOut ? ' has' : ''}`} id="plOut">
                {planOut && (
                  <>
                    <p style={{ marginBottom: 12 }}>
                      <b>{planOut.summary}</b>
                    </p>
                    <div className="week">
                      {planOut.days.map((p) => (
                        <div key={`${p.d}-${p.label}`} className="day-card">
                          <h4>
                            <em>{p.d}</em>
                            {p.label}
                          </h4>
                          <ol>
                            {p.items.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ol>
                        </div>
                      ))}
                    </div>
                    <div className="rest-line">
                      Rest / light walking: {planOut.rest.join(', ')}. Warm up 5–10 min before and stretch after every
                      session. Rest 60–90 seconds between sets.
                    </div>
                    <div className="ff-plan-actions">
                      <a className="btn btn-wa" id="plWa" href={planOut.waUrl} target="_blank" rel="noopener noreferrer">
                        💬 Ask a trainer about this plan
                      </a>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={async () => {
                          const text = [
                            `Force Fitness Sample Workout Plan (${planOut.summary})`,
                            '',
                            ...planOut.days.map(
                              (d) => `${d.d} — ${d.label}\n${d.items.map((it, i) => `  ${i + 1}. ${it}`).join('\n')}`,
                            ),
                            '',
                            `Rest / light walking: ${planOut.rest.join(', ')}`,
                          ].join('\n');
                          try {
                            await navigator.clipboard.writeText(text);
                            onNotify?.('Workout plan copied!');
                          } catch {
                            onNotify?.('Copy failed — try WhatsApp link.');
                          }
                        }}
                      >
                        📋 Copy Plan
                      </button>
                    </div>
                    <p className="tool-note">
                      Sample plan for healthy adults. Start light, focus on form, and stop if you feel pain or
                      dizziness. Ask a gym trainer to adjust it to your body and goals.
                    </p>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
