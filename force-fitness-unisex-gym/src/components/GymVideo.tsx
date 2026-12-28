import { useState } from 'react';
import type { GymData } from '../types/gym';
import { IMG_LOCAL } from '../data/defaultData';

interface GymVideoProps {
  data: GymData;
}

export function GymVideo({ data }: GymVideoProps) {
  const [playing, setPlaying] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const hasYoutube = Boolean(data.youtubeId && /^[a-zA-Z0-9_-]{6,15}$/.test(data.youtubeId));
  const showFallback = videoError || (!hasYoutube && !data.videoSrc);

  return (
    <section id="gym-video">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Inside Force Fitness</span>
          <h2>Watch the Workout</h2>
          <p>
            Tap play to watch the workout preview right here on the page. Official Force Fitness footage can be
            configured anytime from Supabase.
          </p>
        </div>

        <div className="video-showcase">
          <div className={`video-stage${showFallback ? ' fallback' : ''}${playing ? ' playing' : ''}`} id="videoStage">
            {showFallback ? (
              <div className="video-fallback" id="videoFallback" aria-label="Photo slideshow">
                <img src={IMG_LOCAL.strength_floor} alt="Main training floor" className="ff-slide-anim" />
                <img src={IMG_LOCAL.hero_main} alt="Unisex training space" className="ff-slide-anim" />
                <img src={IMG_LOCAL.battle_ropes} alt="Functional fitness" className="ff-slide-anim" />
                <img src={IMG_LOCAL.cardio_studio} alt="Cardio zone" className="ff-slide-anim" />
              </div>
            ) : hasYoutube && playing ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(data.youtubeId)}?autoplay=1&rel=0`}
                title="Gym workout preview video"
                style={{ width: '100%', height: '100%', border: 0 }}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <>
                <video
                  id="gymVideo"
                  src={playing ? data.videoSrc : undefined}
                  poster={data.videoPoster || IMG_LOCAL.strength_floor}
                  playsInline
                  loop
                  preload="none"
                  controls={playing}
                  autoPlay={playing}
                  aria-label="Gym workout preview video"
                  onError={() => setVideoError(true)}
                />
                {!playing && (
                  <button
                    className="video-play"
                    id="videoPlay"
                    type="button"
                    aria-label="Play video"
                    onClick={() => setPlaying(true)}
                  >
                    ▶
                  </button>
                )}
              </>
            )}
          </div>
          <div className="video-note" id="videoNote">
            {showFallback
              ? 'Photo slideshow preview of Force Fitness Unisex Gym.'
              : 'Preview footage only (free stock video) — not footage of this gym. Add the gym\'s own MP4 or YouTube video when available.'}
          </div>
        </div>
      </div>
    </section>
  );
}
