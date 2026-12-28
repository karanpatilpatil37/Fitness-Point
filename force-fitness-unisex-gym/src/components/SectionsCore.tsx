import { useState } from 'react';
import type { GymData } from '../types/gym';
import { BENEFITS_DATA, IMG_LOCAL, IMG_POS } from '../data/defaultData';
import { HiLongAbout, HiLongFacilities, HiLongPrograms } from './HiLongBlocks';

interface SectionsCoreProps {
  data: GymData;
}

function CardPhoto({ src, fallbackKey, alt }: { src?: string; fallbackKey: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  const resolved = !failed && src ? src : IMG_LOCAL[fallbackKey] || IMG_LOCAL.gym;

  return (
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      style={{ objectPosition: IMG_POS[fallbackKey] || 'center center' }}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

export function SectionsCore({ data }: SectionsCoreProps) {
  return (
    <>
      {/* ABOUT */}
      <section id="about">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">About Us</span>
            <h2>More Than a Gym. A Lifestyle.</h2>
            <p id="aboutSub">{data.tagline}</p>
            <div className="demo-note">Live Supabase Sync • Member login available</div>
          </div>

          <HiLongAbout />

          <div className="about-wrap">
            <div className="about-media" id="aboutMedia">
              <CardPhoto fallbackKey="strength_floor" alt="Force Fitness gym floor with racks and benches" />
            </div>
            <div>
              <p className="en-long" id="aboutText" style={{ color: 'var(--muted)', marginBottom: 18 }}>
                {data.about}
              </p>
              <div className="pills" id="aboutPills">
                {data.highlights.map((h) => (
                  <span key={h} className="pill">
                    {h}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FACILITIES */}
      <section id="facilities" style={{ background: 'var(--bg-soft)' }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Facilities</span>
            <h2>Everything You Need to Succeed</h2>
            <p className="en-long">
              Explore sample gym facilities designed to support strength, stamina and everyday wellness.
            </p>
          </div>

          <HiLongFacilities />

          <div className="grid grid-3" id="facilitiesGrid">
            {data.facilities.map((x, idx) => (
              <article key={`${x.name}-${idx}`} className="card image-card">
                <div className="card-photo">
                  <CardPhoto src={x.imageUrl} fallbackKey={x.image || 'gymL'} alt={x.name} />
                </div>
                <div className="card-copy">
                  <div className="icon">{x.icon || '🏋️'}</div>
                  <h3>{x.name}</h3>
                  <p>{x.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section id="benefits">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Why Train With Us</span>
            <h2>Benefits of Fitness</h2>
            <p>Consistent training supports strength, mobility, energy, and overall well-being.</p>
          </div>
          <div className="grid grid-3">
            {BENEFITS_DATA.map((b) => (
              <div key={b.title} className="card">
                <div className="icon">{b.icon}</div>
                <h3>{b.title}</h3>
                <p>{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROGRAMS */}
      <section id="programs" style={{ background: 'var(--bg-soft)' }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Training Programs</span>
            <h2>Programs Built Around You</h2>
            <p className="en-long">Choose a sample training focus matched to your current fitness level.</p>
          </div>

          <HiLongPrograms />

          <div className="grid grid-3" id="programsGrid">
            {data.programs.map((x, idx) => (
              <article key={`${x.name}-${idx}`} className="card image-card">
                <div className="card-photo">
                  <CardPhoto src={x.imageUrl} fallbackKey={x.image || 'gymR'} alt={x.name} />
                </div>
                <div className="card-copy">
                  <div className="icon">{x.icon || '🎯'}</div>
                  <h3>{x.name}</h3>
                  <p>{x.desc}</p>
                  <p style={{ marginTop: 12, color: '#ff6873', fontWeight: 700 }}>{x.level}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
