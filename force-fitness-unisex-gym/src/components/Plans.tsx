import { useMemo, useState } from 'react';
import type { GymData, PlanItem } from '../types/gym';
import { buildWhatsappUrl, formatInr, resolveSafeUrl } from '../lib/supabase';
import { HiLongPlans } from './HiLongBlocks';

interface PlansProps {
  data: GymData;
  onSelectPlan: (planName: string) => void;
}

function getMonthlyInfo(plan: PlanItem, allPlans: PlanItem[]): { perMonth: string; save: number } | null {
  const price = Number(String(plan.price).replace(/[^\d]/g, ''));
  const months = parseInt(plan.duration, 10) || 1;
  if (!price) return null;
  const per = price / months;
  const base = allPlans.find((p) => (parseInt(p.duration, 10) || 1) === 1);
  const bp = base ? Number(String(base.price).replace(/[^\d]/g, '')) : 0;
  const save = bp && months > 1 ? Math.round((1 - per / bp) * 100) : 0;
  return { perMonth: formatInr(per), save };
}

export function Plans({ data, onSelectPlan }: PlansProps) {
  const [compareOpen, setCompareOpen] = useState(false);

  const allFeatures = useMemo(() => {
    const set = new Set<string>();
    data.plans.forEach((p) => (p.features || []).forEach((f) => set.add(f)));
    return Array.from(set);
  }, [data.plans]);

  return (
    <section id="plans">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Membership Plans</span>
          <h2>Flexible Membership Plans</h2>
          <p className="en-long">
            Sample demo membership fees are shown below for website testing. Confirm and replace all prices before
            publishing.
          </p>
        </div>

        <HiLongPlans />

        <div className="ff-compare-toggle-wrap">
          <button
            type="button"
            className={`ff-filter-btn${compareOpen ? ' active' : ''}`}
            aria-expanded={compareOpen}
            onClick={() => setCompareOpen((v) => !v)}
          >
            {compareOpen ? 'Hide Comparison' : 'Compare Plans Side-by-Side'}
          </button>
        </div>

        <div className="grid grid-3" id="plansGrid">
          {data.plans.map((x, idx) => {
            const pm = getMonthlyInfo(x, data.plans);
            const href = resolveSafeUrl(x.ctaUrl || '#contact', '#contact');
            const isInternal = href.startsWith('#');
            const waUrl = buildWhatsappUrl(
              data.whatsapp,
              `Hello Force Fitness Unisex Gym,\nI am interested in the "${x.name}" plan (${x.price} / ${x.duration}). Please share joining details.`,
            );

            return (
              <article key={`${x.name}-${idx}`} className="card price-card">
                {x.popular && <span className="badge-offer">{x.badgeText || 'Popular Plan'}</span>}
                <div className="icon">{x.icon || '🏆'}</div>
                <h3>{x.name}</h3>
                <div className="price">{x.price}</div>
                <div className="duration">{x.duration}</div>
                {pm && (
                  <div className="permonth">
                    ≈ {pm.perMonth}/month
                    {pm.save > 0 && <b>Save {pm.save}%</b>}
                  </div>
                )}
                <ul>
                  {(x.features || []).map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <div className="ff-plan-btn-stack">
                  <a
                    href={href}
                    target={isInternal ? undefined : '_blank'}
                    rel={isInternal ? undefined : 'noopener noreferrer'}
                    data-plan={x.name}
                    className={`btn ${x.popular ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ width: '100%' }}
                    onClick={() => {
                      if (isInternal) onSelectPlan(x.name);
                    }}
                  >
                    {x.ctaLabel || 'Enquire Now'}
                  </a>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-wa ff-plan-wa"
                    style={{ width: '100%' }}
                  >
                    💬 WhatsApp Plan
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {compareOpen && data.plans.length > 0 && (
          <div className="ff-compare-wrap" role="region" aria-label="Plan comparison table">
            <table className="ff-compare-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  {data.plans.map((p) => (
                    <th key={p.name}>
                      <div>{p.name}</div>
                      <small>{p.price}</small>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Estimated / month</td>
                  {data.plans.map((p) => {
                    const pm = getMonthlyInfo(p, data.plans);
                    return (
                      <td key={p.name}>
                        {pm ? `${pm.perMonth}${pm.save > 0 ? ` (${pm.save}% off)` : ''}` : '—'}
                      </td>
                    );
                  })}
                </tr>
                {allFeatures.map((feat) => (
                  <tr key={feat}>
                    <td>{feat}</td>
                    {data.plans.map((p) => {
                      const has = (p.features || []).includes(feat);
                      return (
                        <td key={p.name} className={has ? 'ff-has' : 'ff-miss'}>
                          {has ? '✓' : '—'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
