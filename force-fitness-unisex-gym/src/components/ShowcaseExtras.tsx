import { useEffect, useMemo, useRef, useState } from 'react';
import type { GymData } from '../types/gym';
import { buildWhatsappUrl, getIstNow } from '../lib/supabase';
import BEFORE_IMG from '../assets/images/journey_day_one_1798439611813.jpg';
import AFTER_IMG from '../assets/images/journey_stronger_1798439612809.jpg';
/* ==================== 1. ANIMATED STATS STRIP ==================== */
interface StatConfig {
  target: number;
  suffix: string;
  label: string;
  sub: string;
}

const STATS: StatConfig[] = [
  { target: 500, suffix: '+', label: 'Active Members', sub: 'Men & women training daily' },
  { target: 25, suffix: '+', label: 'Pro Machines', sub: 'Strength, racks & cardio' },
  { target: 10, suffix: ' hrs', label: 'Daily Open', sub: 'Morning & evening batches' },
  { target: 4, suffix: '+', label: 'Coach Guides', sub: 'Form & goal support' },
];

export function StatsStrip() {
  const wrapRef = useRef<HTMLElement | null>(null);
  const [started, setStarted] = useState(false);
  const [vals, setVals] = useState<number[]>(() => STATS.map(() => 0));

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVals(STATS.map((s) => s.target));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    const duration = 1100;
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVals(STATS.map((s) => Math.round(s.target * eased)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [started]);

  return (
    <section className="ff-stats-band" ref={wrapRef} aria-label="Gym highlights">
      <div className="container">
        <div className="ff-stats-grid">
          {STATS.map((s, idx) => (
            <div key={s.label} className="ff-stat-item">
              <div className="ff-stat-num">
                {vals[idx]}
                <span>{s.suffix}</span>
              </div>
              <strong>{s.label}</strong>
              <small>{s.sub}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ==================== 2. LIVE BATCH & CLASS TIMETABLE ==================== */
type BatchFilter = 'all' | 'morning' | 'evening' | 'strength' | 'cardio';

interface BatchSlot {
  id: string;
  title: string;
  period: 'morning' | 'evening';
  category: 'strength' | 'cardio';
  timeLabel: string;
  startMin: number;
  endMin: number;
  focus: string;
  level: string;
  coach: string;
}

const BATCHES: BatchSlot[] = [
  {
    id: 'm1',
    title: 'Early Strength & Compound Lifts',
    period: 'morning',
    category: 'strength',
    timeLabel: '6:00 AM – 7:30 AM',
    startMin: 360,
    endMin: 450,
    focus: 'Squats, presses, progressive overload',
    level: 'All Levels',
    coach: 'Strength Coach',
  },
  {
    id: 'm2',
    title: 'Fat Loss & HIIT Cardio',
    period: 'morning',
    category: 'cardio',
    timeLabel: '7:30 AM – 9:00 AM',
    startMin: 450,
    endMin: 540,
    focus: 'Treadmill intervals, battle ropes, stamina',
    level: 'Beginner Friendly',
    coach: 'Cardio Coach',
  },
  {
    id: 'm3',
    title: 'Open Floor & Guided Mobility',
    period: 'morning',
    category: 'cardio',
    timeLabel: '9:00 AM – 11:00 AM',
    startMin: 540,
    endMin: 660,
    focus: 'Core stability, stretching, posture form',
    level: 'All Levels',
    coach: 'Wellness Coach',
  },
  {
    id: 'e1',
    title: 'Evening Beginner Orientation',
    period: 'evening',
    category: 'cardio',
    timeLabel: '5:00 PM – 6:30 PM',
    startMin: 1020,
    endMin: 1110,
    focus: 'Machine guidance, warm-ups & basic plan',
    level: 'Beginner',
    coach: 'Fitness Guide',
  },
  {
    id: 'e2',
    title: 'Hypertrophy & Free Weights',
    period: 'evening',
    category: 'strength',
    timeLabel: '6:30 PM – 8:30 PM',
    startMin: 1110,
    endMin: 1230,
    focus: 'Dumbbells, cables & muscle-building splits',
    level: 'Intermediate',
    coach: 'Strength Coach',
  },
  {
    id: 'e3',
    title: 'Night Conditioning & Core',
    period: 'evening',
    category: 'strength',
    timeLabel: '8:30 PM – 10:00 PM',
    startMin: 1230,
    endMin: 1320,
    focus: 'Circuit training, abs & recovery stretch',
    level: 'All Levels',
    coach: 'Cardio Coach',
  },
];

const BATCH_TABS: Array<{ id: BatchFilter; label: string }> = [
  { id: 'all', label: 'All Batches' },
  { id: 'morning', label: 'Morning' },
  { id: 'evening', label: 'Evening' },
  { id: 'strength', label: 'Strength' },
  { id: 'cardio', label: 'Cardio & Core' },
];

export function BatchSchedule({ data }: { data: GymData }) {
  const [filter, setFilter] = useState<BatchFilter>('all');
  const [ist, setIst] = useState(() => getIstNow());

  useEffect(() => {
    const id = window.setInterval(() => setIst(getIstNow()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const isSunday = ist.day === 'Sunday';

  const visible = useMemo(() => {
    if (filter === 'all') return BATCHES;
    if (filter === 'morning' || filter === 'evening') return BATCHES.filter((b) => b.period === filter);
    return BATCHES.filter((b) => b.category === filter);
  }, [filter]);

  return (
    <section id="schedule" style={{ background: 'var(--bg-soft)' }}>
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Daily Batches</span>
          <h2>Live Batch Timetable</h2>
          <p>
            Monday to Saturday flexible sessions (Sunday closed). Tap any batch to reserve your trial slot on WhatsApp.
          </p>
        </div>

        <div className="ff-filter-bar" role="tablist" aria-label="Filter batches">
          {BATCH_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              className={`ff-filter-btn${filter === tab.id ? ' active' : ''}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="ff-batch-grid">
          {visible.map((b) => {
            const isLive = !isSunday && ist.mins >= b.startMin && ist.mins < b.endMin;
            const waUrl = buildWhatsappUrl(
              data.whatsapp,
              `Hello Force Fitness Unisex Gym,\nI would like to join / try the "${b.title}" batch (${b.timeLabel}). Please confirm availability.`,
            );
            return (
              <article key={b.id} className={`card ff-batch-card${isLive ? ' live' : ''}`}>
                <div className="ff-batch-top">
                  <span className="ff-batch-time">{b.timeLabel}</span>
                  {isLive ? (
                    <span className="ff-live-pill">● Live Now</span>
                  ) : (
                    <span className="ff-period-tag">{b.period === 'morning' ? 'Morning' : 'Evening'}</span>
                  )}
                </div>
                <h3>{b.title}</h3>
                <p>{b.focus}</p>
                <div className="ff-batch-meta">
                  <span>{b.level}</span>
                  <span>•</span>
                  <span>{b.coach}</span>
                </div>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-wa"
                  style={{ width: '100%', marginTop: 12 }}
                >
                  Book This Batch
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ==================== 3. INTERACTIVE TRANSFORMATION SLIDER ==================== */
const BEFORE_IMG = '/src/assets/images/journey_day_one_1798439611813.jpg';
const AFTER_IMG = '/src/assets/images/journey_stronger_1798439612809.jpg';

export function TransformationSlider() {
  const [pos, setPos] = useState(52);
  const dragging = useRef(false);
  const frameRef = useRef<HTMLDivElement | null>(null);

  const updateFromClientX = (clientX: number) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(4, Math.min(96, Math.round(pct))));
  };

  return (
    <section id="transformations">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Training Journey</span>
          <h2>Before &amp; After Progress Focus</h2>
          <p>
            Drag the slider left or right to preview how consistent strength training, cardio, and nutrition transform
            posture and fitness over time.
          </p>
        </div>

        <div className="ff-ba-layout">
          <div
            ref={frameRef}
            className="ff-ba-stage"
            onPointerDown={(e) => {
              dragging.current = true;
              (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
              updateFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!dragging.current) return;
              updateFromClientX(e.clientX);
            }}
            onPointerUp={() => {
              dragging.current = false;
            }}
            onPointerCancel={() => {
              dragging.current = false;
            }}
          >
            <img src={AFTER_IMG} alt="Consistent training focus result preview" className="ff-ba-img" draggable={false} />
            <div className="ff-ba-before" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <img src={BEFORE_IMG} alt="Day one starting point preview" className="ff-ba-img" draggable={false} />
            </div>
            <span className="ff-ba-label left">Day 1</span>
            <span className="ff-ba-label right">Stronger</span>
            <div className="ff-ba-handle" style={{ left: `${pos}%` }} aria-hidden="true">
              <div className="ff-ba-knob">↔</div>
            </div>
          </div>

          <div className="ff-ba-controls">
            <label htmlFor="baRange">Slide to compare progress focus</label>
            <input
              id="baRange"
              type="range"
              min={4}
              max={96}
              value={pos}
              aria-label="Compare before and after"
              onChange={(e) => setPos(Number(e.target.value))}
            />
            <div className="ff-ba-points">
              <div className="ff-ba-point">
                <strong>Structured Splits</strong>
                <span>Progressive overload plans tailored to beginners and intermediates.</span>
              </div>
              <div className="ff-ba-point">
                <strong>Cardio &amp; Nutrition</strong>
                <span>Sustainable calorie guidance and fat-loss conditioning sessions.</span>
              </div>
              <div className="ff-ba-point">
                <strong>Real Accountability</strong>
                <span>Morning and evening coach support right on Koradi Road, Nagpur.</span>
              </div>
            </div>
            <p className="video-note" style={{ padding: '10px 0 0', textAlign: 'left' }}>
              Illustrative sample visual — real member transformations can be uploaded anytime with consent.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ==================== 4. REVIEWS CAROUSEL ==================== */
interface ReviewCard {
  name: string;
  tag: string;
  rating: number;
  text: string;
}

const REVIEWS: ReviewCard[] = [
  {
    name: 'Morning Batch Member',
    tag: 'Strength & Fat Loss',
    rating: 5,
    text: 'Clean unisex space near Shivgiri Chowk with well-maintained racks and supportive guidance for beginners.',
  },
  {
    name: 'Evening Batch Member',
    tag: 'Muscle Building',
    rating: 5,
    text: 'Flexible 5–10 PM timings make it easy to stay consistent after work. Great atmosphere and friendly members.',
  },
  {
    name: 'Women Fitness Member',
    tag: 'Cardio & Toning',
    rating: 5,
    text: 'Safe, welcoming environment for women and men alike. Equipment is organized and coaches explain proper form.',
  },
  {
    name: 'Transformation Member',
    tag: 'Personal Guidance',
    rating: 5,
    text: 'Simple workout planning, honest feedback, and convenient Koradi Road location keep my routine on track.',
  },
];

export function ReviewsCarousel({ data }: { data: GymData }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setIdx((n) => (n + 1) % REVIEWS.length), 4800);
    return () => window.clearInterval(id);
  }, [paused]);

  const googleReviewsUrl = data.googlePlaceId
    ? `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(data.googlePlaceId)}`
    : data.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.address)}`;

  const active = REVIEWS[idx];

  return (
    <section id="reviews" style={{ background: 'var(--bg-soft)' }}>
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Community Feedback</span>
          <h2>Why Members Love Training Here</h2>
          <p>Sample member highlights — verify live ratings and public reviews directly on Google Maps.</p>
        </div>

        <div
          className="ff-review-shell"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <button
            type="button"
            className="ff-rev-arrow"
            aria-label="Previous review"
            onClick={() => setIdx((n) => (n - 1 + REVIEWS.length) % REVIEWS.length)}
          >
            ‹
          </button>

          <article className="card ff-review-card" key={idx}>
            <div className="ff-stars" aria-label={`${active.rating} out of 5 stars`}>
              {'★'.repeat(active.rating)}
            </div>
            <p className="ff-review-quote">“{active.text}”</p>
            <div className="ff-review-author">
              <strong>{active.name}</strong>
              <span>{active.tag}</span>
            </div>
          </article>

          <button
            type="button"
            className="ff-rev-arrow"
            aria-label="Next review"
            onClick={() => setIdx((n) => (n + 1) % REVIEWS.length)}
          >
            ›
          </button>
        </div>

        <div className="ff-rev-dots" role="tablist" aria-label="Review slides">
          {REVIEWS.map((r, i) => (
            <button
              key={r.name}
              type="button"
              role="tab"
              aria-selected={i === idx}
              aria-label={`Show review ${i + 1}`}
              className={`ff-rev-dot${i === idx ? ' active' : ''}`}
              onClick={() => setIdx(i)}
            />
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: 18 }}>
          <a href={googleReviewsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            Google Photos &amp; Reviews
          </a>
        </div>
      </div>
    </section>
  );
}
