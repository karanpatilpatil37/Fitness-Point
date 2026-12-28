import { useEffect, useMemo, useRef, useState } from 'react';
import type { GalleryItem, GymData } from '../types/gym';
import { IMG_LOCAL, IMG_POS } from '../data/defaultData';
import { buildWhatsappUrl } from '../lib/supabase';

interface TrainersGalleryRulesProps {
  data: GymData;
}

type GalleryFilter = 'all' | 'floor' | 'cardio' | 'strength' | 'coaching';

function categoryOf(item: GalleryItem): Exclude<GalleryFilter, 'all'> {
  const txt = `${item.key} ${item.caption}`.toLowerCase();
  if (/cardio|treadmill|stamina|run|track/.test(txt)) return 'cardio';
  if (/strength|back|weight|rope|functional|dumbbell|rack/.test(txt)) return 'strength';
  if (/coach|woman|personal|yoga|core|mobility|progress|tape/.test(txt)) return 'coaching';
  return 'floor';
}

const FILTERS: Array<{ id: GalleryFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'floor', label: 'Floor' },
  { id: 'cardio', label: 'Cardio' },
  { id: 'strength', label: 'Strength' },
  { id: 'coaching', label: 'Coaching' },
];

export function TrainersGalleryRules({ data }: TrainersGalleryRulesProps) {
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [lbIndex, setLbIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const visibleGallery = useMemo(() => {
    if (filter === 'all') return data.gallery;
    const filtered = data.gallery.filter((item) => categoryOf(item) === filter);
    return filtered.length ? filtered : data.gallery;
  }, [data.gallery, filter]);

  const count = visibleGallery.length;

  const stepLightbox = (d: number) => {
    setLbIndex((cur) => (cur === null || count === 0 ? null : (cur + d + count) % count));
  };

  useEffect(() => {
    if (lbIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLbIndex(null);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  });

  const active = lbIndex !== null ? visibleGallery[lbIndex] : null;
  const activeSrc = active ? active.imageUrl || IMG_LOCAL[active.key] || IMG_LOCAL.gym : '';

  const [selectedTrainer, setSelectedTrainer] = useState<number | null>(null);
  const activeTrainer = selectedTrainer !== null ? data.trainers[selectedTrainer] : null;
  const activeTrainerWa = activeTrainer
    ? buildWhatsappUrl(
        data.whatsapp,
        `Hello Force Fitness Unisex Gym,\nI would like to book a consultation with ${activeTrainer.name} (${activeTrainer.role}).`,
      )
    : '';

  return (
    <>
      {/* TRAINERS */}
      <section id="trainers" style={{ background: 'var(--bg-soft)' }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Our Team</span>
            <h2>Meet Our Trainers</h2>
            <p>Tap any coach card to view training focus, timings, and book a consultation.</p>
          </div>
          <div className="grid grid-4" id="trainersGrid">
            {data.trainers.map((x, idx) => (
              <article
                key={`${x.name}-${idx}`}
                className="card trainer-card ff-trainer-click"
                role="button"
                tabIndex={0}
                aria-label={`View profile for ${x.name}`}
                onClick={() => setSelectedTrainer(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedTrainer(idx);
                  }
                }}
              >
                <div className="photo">
                  <img
                    src={x.imageUrl || IMG_LOCAL[x.image || 't_strength'] || IMG_LOCAL.t_strength}
                    alt={`Trainer portrait — ${x.role}`}
                    loading="lazy"
                    style={{ objectPosition: IMG_POS[x.image] || 'center 18%' }}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = IMG_LOCAL.t_strength;
                    }}
                  />
                </div>
                <div className="body">
                  <h3>{x.name}</h3>
                  <p style={{ color: '#ff6873', fontWeight: 700, margin: '6px 0' }}>{x.role}</p>
                  <p>{x.bio}</p>
                  <span className="ff-trainer-more">View Profile →</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {activeTrainer && (
        <div
          className="ff-overlay open"
          role="dialog"
          aria-modal="true"
          aria-label={`Trainer profile — ${activeTrainer.name}`}
          onClick={() => setSelectedTrainer(null)}
        >
          <div className="ff-modal ff-trainer-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="ff-close"
              aria-label="Close trainer profile"
              onClick={() => setSelectedTrainer(null)}
            >
              ✕
            </button>
            <div className="ff-tm-layout">
              <div className="ff-tm-photo">
                <img
                  src={activeTrainer.imageUrl || IMG_LOCAL[activeTrainer.image || 't_strength'] || IMG_LOCAL.t_strength}
                  alt={activeTrainer.name}
                  style={{ objectPosition: IMG_POS[activeTrainer.image] || 'center 18%' }}
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="ff-tm-body">
                <span className="eyebrow">{activeTrainer.role}</span>
                <h3>{activeTrainer.name}</h3>
                <p>{activeTrainer.bio}</p>
                <div className="ff-kv">
                  <span>Available Batches</span>
                  <span>6–11 AM • 5–10 PM</span>
                </div>
                <div className="ff-kv">
                  <span>Guidance</span>
                  <span>Form, Nutrition &amp; Splits</span>
                </div>
                <div className="ff-plan-actions" style={{ marginTop: 18 }}>
                  <a href={activeTrainerWa} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
                    💬 Book PT on WhatsApp
                  </a>
                  <button type="button" className="btn btn-ghost" onClick={() => setSelectedTrainer(null)}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GALLERY */}
      <section id="gallery">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Gallery</span>
            <h2>Inside Our Gym</h2>
            <p>Tap any photo to view it full screen.</p>
          </div>

          <div className="ff-filter-bar" role="tablist" aria-label="Filter gallery photos">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filter === f.id}
                className={`ff-filter-btn${filter === f.id ? ' active' : ''}`}
                onClick={() => {
                  setFilter(f.id);
                  setLbIndex(null);
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="gallery-grid" id="galleryGrid">
            {visibleGallery.map((item, idx) => (
              <div
                key={`${item.caption}-${idx}-${filter}`}
                className="gallery-item ff-in-view"
                tabIndex={0}
                role="button"
                aria-label={`Open photo: ${item.caption}`}
                onClick={() => setLbIndex(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setLbIndex(idx);
                  }
                }}
              >
                <img
                  src={item.imageUrl || IMG_LOCAL[item.key] || IMG_LOCAL.gym}
                  alt={`${item.caption} — Force Fitness`}
                  loading="lazy"
                  style={{ objectPosition: IMG_POS[item.key] || 'center center' }}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = IMG_LOCAL.gym;
                  }}
                />
                <span className="gallery-caption">{item.caption}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RULES */}
      <section id="rules" style={{ background: 'var(--bg-soft)' }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Gym Rules</span>
            <h2>A Safe &amp; Respectful Space</h2>
            <p>Simple guidelines to help everyone train comfortably.</p>
          </div>
          <div className="rules" id="rulesList">
            {data.rules.map((r, i) => (
              <div key={`${i}-${r.slice(0, 12)}`} className="rule">
                <div className="num">{i + 1}</div>
                <p>{r}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LIGHTBOX */}
      <div
        className={`lightbox${lbIndex !== null ? ' open' : ''}`}
        id="lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="Photo preview"
        onClick={() => setLbIndex(null)}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1);
          touchStartX.current = null;
        }}
      >
        <button
          className="lb-nav prev"
          id="lbPrev"
          type="button"
          aria-label="Previous photo"
          onClick={(e) => {
            e.stopPropagation();
            stepLightbox(-1);
          }}
        >
          ‹
        </button>
        <div className="content" onClick={(e) => e.stopPropagation()}>
          <button
            className="close"
            id="lightboxClose"
            type="button"
            aria-label="Close"
            onClick={() => setLbIndex(null)}
          >
            ✕
          </button>
          {active && (
            <>
              <div id="lightboxBody">
                <img src={activeSrc} alt={`${active.caption} — Force Fitness`} referrerPolicy="no-referrer" />
              </div>
              <div className="lb-cap" id="lbCap">
                <b>{active.caption}</b> · {(lbIndex ?? 0) + 1} / {count}
              </div>
            </>
          )}
        </div>
        <button
          className="lb-nav next"
          id="lbNext"
          type="button"
          aria-label="Next photo"
          onClick={(e) => {
            e.stopPropagation();
            stepLightbox(1);
          }}
        >
          ›
        </button>
      </div>
    </>
  );
}
