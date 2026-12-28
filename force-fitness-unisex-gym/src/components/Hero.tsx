import { useState } from 'react';
import type { GymData } from '../types/gym';
import { IMG_LOCAL, IMG_POS } from '../data/defaultData';
import { resolveHeroCtaUrl } from '../lib/supabase';

interface HeroProps {
  data: GymData;
  openStatus: { open: boolean; text: string; countdown?: string };
  canInstall: boolean;
  onInstall: () => void;
  onBookTrial: () => void;
}

export function Hero({ data, openStatus, canInstall, onInstall, onBookTrial }: HeroProps) {
  const [imgErr, setImgErr] = useState(false);
  const ctaUrl = resolveHeroCtaUrl(data.heroCtaUrl, data.heroCtaLabel);
  const isExternal = /^https?:\/\//i.test(ctaUrl);
  const isVisitTarget = ctaUrl === '#visit' || /trial|book|visit|free/i.test(data.heroCtaLabel || '');

  const parts = String(data.heroHeadline || 'Train Hard. Stay Strong. Live Better.')
    .split(/(?<=\.)\s+/)
    .filter(Boolean);
  const firstLines = parts.length > 1 ? parts.slice(0, -1) : [];
  const accentLine = parts.length > 0 ? parts[parts.length - 1] : data.heroHeadline;

  return (
    <section id="home" className="hero">
      <div className="container hero-grid">
        <div>
          <span className="badge" id="heroBadge">
            {data.heroBadge}
          </span>
          <span className={`open-badge ${openStatus.open ? 'on' : 'off'}`} id="openStatus">
            <i></i>
            {openStatus.text}
          </span>
          <h1 id="heroHeadline">
            {firstLines.map((line, i) => (
              <span key={i}>
                {line}
                <br />
              </span>
            ))}
            <span>{accentLine}</span>
          </h1>
          <p id="heroIntro">{data.intro}</p>
          <div className="hero-actions">
            <a
              id="heroPrimaryCta"
              href={isVisitTarget ? '#visit' : ctaUrl}
              target={isExternal && !isVisitTarget ? '_blank' : undefined}
              rel={isExternal && !isVisitTarget ? 'noopener noreferrer' : undefined}
              className="btn btn-primary"
              onClick={(e) => {
                if (isVisitTarget) {
                  e.preventDefault();
                  onBookTrial();
                }
              }}
            >
              {data.heroCtaLabel || 'Join Now →'}
            </a>
            <a href="#gym-video" className="btn btn-ghost">
              ▶ Watch Video
            </a>
            {canInstall && (
              <button type="button" onClick={onInstall} className="btn btn-ghost">
                📲 Install App
              </button>
            )}
          </div>
          <div className="stats">
            <div className="stat">
              <strong id="statFacilities">{data.facilities.length}</strong>
              <span>Facilities</span>
            </div>
            <div className="stat">
              <strong id="statPrograms">{data.programs.length}</strong>
              <span>Programs</span>
            </div>
            <div className="stat">
              <strong id="statPlans">{data.plans.length}</strong>
              <span>Plans</span>
            </div>
            <div className="stat">
              <strong>100%</strong>
              <span>Dedication</span>
            </div>
          </div>
        </div>

        <div className="hero-media ff-hero-animated" id="heroMedia">
          {!imgErr ? (
            <img
              src={data.heroImage || IMG_LOCAL.couple}
              alt="Man and woman training with dumbbells at Force Fitness"
              style={{ objectPosition: IMG_POS.couple }}
              className="ff-ken-burns"
              referrerPolicy="no-referrer"
              onError={() => setImgErr(true)}
            />
          ) : (
            <div className="placeholder">Force Fitness Unisex Gym</div>
          )}
        </div>
      </div>
    </section>
  );
}
