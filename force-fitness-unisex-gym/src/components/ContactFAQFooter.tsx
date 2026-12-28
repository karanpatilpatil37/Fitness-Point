import { useState, type FormEvent } from 'react';
import type { GymData, LangMode, ThemeMode } from '../types/gym';
import { buildWhatsappUrl, downloadVCard, saveInquiry, SITE_URL } from '../lib/supabase';

interface ContactFAQFooterProps {
  data: GymData;
  lang: LangMode;
  theme: ThemeMode;
  selectedPlan: string;
  onChangeSelectedPlan: (val: string) => void;
  onToggleTheme: () => void;
  onToggleLang: () => void;
  showBackToTop: boolean;
  onNotify: (msg: string) => void;
  online: boolean;
  showIOSGuide: boolean;
  onCloseIOSGuide: () => void;
}

export function ContactFAQFooter({
  data,
  lang,
  theme,
  selectedPlan,
  onChangeSelectedPlan,
  onToggleTheme,
  onToggleLang,
  showBackToTop,
  onNotify,
  online,
  showIOSGuide,
  onCloseIOSGuide,
}: ContactFAQFooterProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [company, setCompany] = useState('');
  const [bad, setBad] = useState<{ name?: boolean; phone?: boolean; message?: boolean }>({});
  const [busy, setBusy] = useState(false);
  const [formMsg, setFormMsg] = useState<{ cls: string; text: string } | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const phoneHref = `tel:${String(data.phone || '').replace(/[^\d+]/g, '')}`;
  const genericWaUrl = buildWhatsappUrl(
    data.whatsapp,
    'Hello, I would like to know more about Force Fitness Unisex Gym.',
  );
  const draftWaUrl = buildWhatsappUrl(
    data.whatsapp,
    `Hello Force Fitness Unisex Gym,\nName: ${name.trim() || '—'}\nPhone: ${phone.trim() || '—'}\n${
      selectedPlan ? `Interested in: ${selectedPlan}\n` : ''
    }Message: ${message.trim() || 'I would like to know more about membership.'}`,
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (company || busy) return;
    const digits = phone.replace(/\D/g, '');
    const flags: typeof bad = {};
    if (name.trim().length < 2) flags.name = true;
    if (!/^[+\d()\-\s]{7,20}$/.test(phone.trim()) || digits.length < 7) flags.phone = true;
    if (message.trim().length < 3) flags.message = true;
    setBad(flags);
    if (Object.keys(flags).length > 0) return;

    setBusy(true);
    setFormMsg(null);
    const res = await saveInquiry({
      name,
      phone,
      plan: selectedPlan || null,
      message,
    });
    setBusy(false);

    if (res.ok) {
      setFormMsg({ cls: 'form-msg ok', text: '✓ Enquiry saved. Our team will contact you soon.' });
      setName('');
      setPhone('');
      setMessage('');
      onChangeSelectedPlan('');
      onNotify('Enquiry saved.');
    } else {
      setFormMsg({ cls: 'form-msg fail', text: res.message || 'Could not save online right now.' });
    }
  };

  const handleShare = async () => {
    const url = window.location.href || SITE_URL;
    if (navigator.share) {
      try {
        await navigator.share({ title: data.brand, text: `${data.brand} — ${data.tagline}`, url });
        return;
      } catch {
        // cancelled
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      onNotify('Link copied!');
    } catch {
      onNotify(url);
    }
  };

  return (
    <>
      {/* CONTACT */}
      <section id="contact">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Contact Us</span>
            <h2>Get in Touch</h2>
            <p>Have a question? Reach out to us — we&apos;ll be happy to help.</p>
          </div>

          <div className="contact-wrap">
            <div>
              <div className="contact-item">
                <div className="ci-icon">📞</div>
                <div>
                  <small>Call Us</small>
                  <a id="contactPhone" href={phoneHref}>
                    {data.phone || 'Phone number not published'}
                  </a>
                </div>
              </div>
              <div className="contact-item">
                <div className="ci-icon">💬</div>
                <div>
                  <small>WhatsApp</small>
                  <a id="contactWhatsapp" href={genericWaUrl} target="_blank" rel="noopener noreferrer">
                    +{data.whatsapp}
                  </a>
                </div>
              </div>
              <div className="contact-item">
                <div className="ci-icon">✉️</div>
                <div>
                  <small>Email</small>
                  <a id="contactEmail" href={data.email ? `mailto:${data.email}` : '#contact'}>
                    {data.email || 'Email not published'}
                  </a>
                </div>
              </div>
              <div className="contact-item">
                <div className="ci-icon">📍</div>
                <div>
                  <small>Address</small>
                  <span id="contactAddress">{data.address}</span>
                </div>
              </div>
              <div className="hero-actions" style={{ marginTop: 6 }}>
                <a id="callBtn" href={phoneHref} className="btn btn-primary">
                  📞 Call Now
                </a>
                <a id="waBtn" href={genericWaUrl} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
                  💬 WhatsApp
                </a>
              </div>
              <div className="contact-extra">
                <button
                  type="button"
                  onClick={() => {
                    downloadVCard(data);
                    onNotify('Contact card saved.');
                  }}
                >
                  Save Contact
                </button>
                <button type="button" onClick={handleShare}>
                  Share Gym
                </button>
              </div>
            </div>

            <div>
              <form className="enquiry" id="enquiryForm" onSubmit={handleSubmit} noValidate>
                <div className={`field${bad.name ? ' invalid' : ''}`} data-field="name">
                  <label htmlFor="enqName">Your Name</label>
                  <input
                    id="enqName"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={80}
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <div className="err">Please enter your name.</div>
                </div>
                <div className={`field${bad.phone ? ' invalid' : ''}`} data-field="phone">
                  <label htmlFor="enqPhone">Phone Number</label>
                  <input
                    id="enqPhone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    maxLength={20}
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  <div className="err">Please enter a valid phone number.</div>
                </div>
                <div className="field">
                  <label htmlFor="enqPlan">Interested In</label>
                  <select
                    id="enqPlan"
                    name="plan"
                    value={selectedPlan}
                    onChange={(e) => onChangeSelectedPlan(e.target.value)}
                  >
                    <option value="">Not sure yet</option>
                    {data.plans.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name} ({p.price})
                      </option>
                    ))}
                  </select>
                </div>
                <div className={`field${bad.message ? ' invalid' : ''}`} data-field="message">
                  <label htmlFor="enqMessage">Message</label>
                  <textarea
                    id="enqMessage"
                    name="message"
                    maxLength={800}
                    required
                    placeholder="Ask about membership, timings, or training…"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <div className="err">Please enter your message.</div>
                </div>
                {/* Honeypot */}
                <input
                  type="text"
                  name="company"
                  id="enqCompany"
                  tabIndex={-1}
                  autoComplete="off"
                  style={{ position: 'absolute', left: -9999, opacity: 0 }}
                  aria-hidden="true"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
                <div className="form-actions">
                  <a href={draftWaUrl} target="_blank" rel="noopener noreferrer" className="btn btn-wa" id="enqWa">
                    💬 Send on WhatsApp
                  </a>
                  <button type="submit" className="btn btn-ghost" disabled={busy}>
                    {busy ? 'Saving…' : 'Save Enquiry'}
                  </button>
                </div>
                {formMsg && (
                  <div className={formMsg.cls} id="formMsg" role="status" aria-live="polite">
                    {formMsg.text}
                  </div>
                )}
                <small style={{ display: 'block', color: 'var(--muted)', marginTop: 8 }}>
                  “Send on WhatsApp” opens WhatsApp with your message ready for the gym. “Save Enquiry” sends your
                  details securely to the gym.
                </small>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ background: 'var(--bg-soft)' }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">FAQ</span>
            <h2>Frequently Asked Questions</h2>
            <p>Quick answers to common questions.</p>
          </div>
          <div className="faq-list" id="faqList">
            {data.faqs.map(([q, a], idx) => {
              const open = openFaq === idx;
              return (
                <div key={`${idx}-${q.slice(0, 12)}`} className={`faq-item${open ? ' open' : ''}`}>
                  <button
                    type="button"
                    className="faq-q"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? null : idx)}
                  >
                    <span>{q}</span>
                    <span>{open ? '−' : '+'}</span>
                  </button>
                  {open && <div className="faq-a">{a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="brand" style={{ marginBottom: 12 }}>
                <img id="footerLogo" src="./logo.png" alt="Force Fitness Unisex Gym Logo" />
                <span>
                  Force Fitness<small>UNISEX GYM</small>
                </span>
              </div>
              <p id="footerTagline">{data.tagline}</p>
              <div className="ff-kt-card">
                <div className="ff-kt-logo-wrap">
                  <img
                    src="./assets/aistudio/Gemini_Generated_Image_13b63d1e03d1a97e_c9fcb486.png"
                    alt="KT Web & Apk Tech Logo"
                    loading="lazy"
                  />
                </div>
                <div className="ff-kt-info">
                  <strong>KT Web &amp; Apk Tech</strong>
                  <span>
                    45, Kirtidhar Housing Society,
                    <br />
                    Arya Nagar, Koradi Road,
                    <br />
                    Nagpur, Maharashtra, India
                  </span>
                  <a href="tel:+919022078840">📞 +91 90220 78840</a>
                </div>
              </div>
            </div>
            <div>
              <h4>Quick Links</h4>
              <a href="#about">About Us</a>
              <a href="#facilities">Facilities</a>
              <a href="#programs">Programs</a>
              <a href="#plans">Membership Plans</a>
              <a href="#gallery">Gallery</a>
            </div>
            <div>
              <h4>Contact</h4>
              <a id="footerPhone" href={phoneHref}>
                {data.phone || 'Phone'}
              </a>
              <a id="footerEmail" href={data.email ? `mailto:${data.email}` : '#contact'}>
                {data.email || 'Email'}
              </a>
              <a id="footerWa" href={genericWaUrl} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
              <a id="footerAddressLink" href="#location">
                {data.address}
              </a>
            </div>
          </div>
          <div className="footer-bottom">
            © <span id="year">{new Date().getFullYear()}</span> <span id="footerBrand">{data.brand}</span>. All rights
            reserved.
          </div>
        </div>
      </footer>

      {/* Mobile sticky action bar */}
      <div className="mobile-bar">
        <a id="mobileCall" href={phoneHref} className="btn btn-primary">
          📞 Call Now
        </a>
        <a id="mobileWa" href={genericWaUrl} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
          💬 WhatsApp
        </a>
      </div>

      {/* Back to top */}
      <button
        type="button"
        className={`to-top${showBackToTop ? ' show' : ''}`}
        id="toTop"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        ↑
      </button>

      {/* WhatsApp floating button */}
      <a
        className="wa-float"
        id="waFloat"
        href={genericWaUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
      >
        💬 Chat on WhatsApp
      </a>

      {/* Original Floating Bar: Day/Night + Language side-by-side */}
      <div className="float-bar">
        <button
          type="button"
          className="theme-float"
          id="themeBtn"
          aria-label="Day / Night mode"
          aria-checked={theme === 'light'}
          onClick={onToggleTheme}
        >
          {theme === 'light' ? '🌙 Night mode' : '☀️ Day mode'}
        </button>
        <button
          type="button"
          className="lang-float"
          id="langFloat"
          aria-label="Switch language"
          onClick={onToggleLang}
        >
          {lang === 'hi' ? 'English' : 'हिन्दी'}
        </button>
      </div>

      {/* Offline Banner */}
      {!online && (
        <div className="ff-offline-banner" role="alert">
          {lang === 'hi' ? 'ऑफ़लाइन मोड — सेव की गई सामग्री दिख रही है' : 'Offline mode — showing cached content'}
        </div>
      )}

      {/* iOS Safari Install Guide */}
      {showIOSGuide && (
        <div className="ff-ios-backdrop" role="dialog" aria-modal="true" onClick={onCloseIOSGuide}>
          <div className="ff-ios-card" onClick={(e) => e.stopPropagation()}>
            <h3>Install ForceFit</h3>
            <p>
              On Safari, tap the <strong>Share</strong> icon in the toolbar, then select{' '}
              <strong>Add to Home Screen</strong>.
            </p>
            <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={onCloseIOSGuide}>
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
