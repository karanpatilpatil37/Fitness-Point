import { useState } from 'react';

interface HeaderProps {
  brand: string;
  loggedIn: boolean;
  canInstall: boolean;
  onInstall: () => void;
  onOpenAuth: () => void;
  activeSection: string;
}

export function Header({
  brand,
  loggedIn,
  canInstall,
  onInstall,
  onOpenAuth,
  activeSection,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const rawBrand = String(brand || 'Force Fitness Unisex Gym').trim();
  const shortBrand = rawBrand.replace(/\s+Unisex\s+Gym$/i, '').trim() || rawBrand;
  const subLabel = /unisex\s+gym/i.test(rawBrand) ? 'UNISEX GYM' : 'FITNESS STUDIO';

  return (
    <header>
      <div className="container nav">
        <a href="#home" className="brand" aria-label="Force Fitness Unisex Gym Home">
          <img id="brandLogo" src="./logo.png" alt="Force Fitness Unisex Gym Logo" />
          <span id="brandName">
            {shortBrand}
            <small>{subLabel}</small>
          </span>
        </a>

        <nav className="nav-links" aria-label="Primary">
          <a href="#about" className={activeSection === 'about' ? 'active' : undefined}>About</a>
          <a href="#facilities" className={activeSection === 'facilities' ? 'active' : undefined}>Facilities</a>
          <a href="#programs" className={activeSection === 'programs' ? 'active' : undefined}>Programs</a>
          <a href="#plans" className={activeSection === 'plans' ? 'active' : undefined}>Plans</a>
          <a href="#trainers" className={activeSection === 'trainers' ? 'active' : undefined}>Trainers</a>
          <a href="#gallery" className={activeSection === 'gallery' ? 'active' : undefined}>Gallery</a>
          <a href="#tools" className={activeSection === 'tools' ? 'active' : undefined}>Tools</a>
          <a href="#contact" className={activeSection === 'contact' ? 'active' : undefined}>Contact</a>
        </nav>

        <button type="button" className="btn btn-ghost nav-login" id="memberLoginBtn" onClick={onOpenAuth}>
          {loggedIn ? 'My Dashboard' : 'Member Login'}
        </button>
        <a href="#plans" className="btn btn-primary nav-cta">
          Join Now
        </a>
        <button
          type="button"
          className="hamburger"
          id="hamburger"
          aria-label="Open menu"
          aria-expanded={mobileOpen}
          aria-controls="mobileMenu"
          onClick={() => setMobileOpen((v) => !v)}
        >
          <span></span>
        </button>
      </div>

      <div className={`mobile-menu${mobileOpen ? ' open' : ''}`} id="mobileMenu">
        <a href="#about" onClick={() => setMobileOpen(false)}>About</a>
        <a href="#facilities" onClick={() => setMobileOpen(false)}>Facilities</a>
        <a href="#programs" onClick={() => setMobileOpen(false)}>Programs</a>
        <a href="#schedule" onClick={() => setMobileOpen(false)}>Batch Timetable</a>
        <a href="#plans" onClick={() => setMobileOpen(false)}>Membership Plans</a>
        <a href="#transformations" onClick={() => setMobileOpen(false)}>Progress Focus</a>
        <a href="#trainers" onClick={() => setMobileOpen(false)}>Trainers</a>
        <a href="#gallery" onClick={() => setMobileOpen(false)}>Gallery</a>
        <a href="#reviews" onClick={() => setMobileOpen(false)}>Reviews</a>
        <a href="#tools" onClick={() => setMobileOpen(false)}>Smart Tools</a>
        <a href="#visit" onClick={() => setMobileOpen(false)}>Book a Visit</a>
        <a href="#hours" onClick={() => setMobileOpen(false)}>Timings</a>
        <a href="#location" onClick={() => setMobileOpen(false)}>Location</a>
        <a href="#contact" onClick={() => setMobileOpen(false)}>Contact</a>
        <a href="#faq" onClick={() => setMobileOpen(false)}>FAQ</a>
        {canInstall && (
          <button
            type="button"
            className="mobile-login-btn"
            onClick={() => {
              setMobileOpen(false);
              onInstall();
            }}
          >
            📲 Install ForceFit App
          </button>
        )}
        <button
          type="button"
          className="mobile-login-btn"
          id="memberLoginBtnMobile"
          onClick={() => {
            setMobileOpen(false);
            onOpenAuth();
          }}
        >
          {loggedIn ? 'My Dashboard' : 'Member Login'}
        </button>
        <a href="#plans" className="btn btn-primary" onClick={() => setMobileOpen(false)}>
          Join Now
        </a>
      </div>
    </header>
  );
}
