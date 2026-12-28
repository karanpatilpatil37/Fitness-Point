import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type { GymData } from '../types/gym';
import { buildWhatsappUrl, getAvailableSlots, getIstDateStr, saveInquiry } from '../lib/supabase';

interface VisitHoursLocationProps {
  data: GymData;
  openStatus: { open: boolean; text: string; countdown?: string; day: string };
  trialSignal: number;
}

export function VisitHoursLocation({ data, openStatus, trialSignal }: VisitHoursLocationProps) {
  const minDate = useMemo(() => getIstDateStr(), []);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [visitType, setVisitType] = useState('Gym tour');
  const [date, setDate] = useState('');
  const slotInfo = useMemo(() => getAvailableSlots(date, data.hours), [date, data.hours]);
  const [time, setTime] = useState('');
  const [bad, setBad] = useState<{ name?: boolean; phone?: boolean; date?: boolean; time?: boolean }>({});
  const [busy, setBusy] = useState(false);
  const [highlight, setHighlight] = useState(false);
  const [msg, setMsg] = useState<{ cls: string; text: string; waUrl?: string } | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);

  // When user clicks "Book Free Trial", pre-select trial, highlight card & focus Name input
  useEffect(() => {
    if (!trialSignal) return;
    setVisitType('Free trial session');
    setHighlight(true);
    const focusTimer = window.setTimeout(() => {
      nameRef.current?.focus({ preventScroll: true });
    }, 550);
    const offTimer = window.setTimeout(() => setHighlight(false), 2200);
    return () => {
      window.clearTimeout(focusTimer);
      window.clearTimeout(offTimer);
    };
  }, [trialSignal]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    const flags: typeof bad = {};
    if (name.trim().length < 2) flags.name = true;
    if (!/^[+\d()\-\s]{7,20}$/.test(phone.trim()) || digits.length < 7) flags.phone = true;
    if (!date) flags.date = true;
    if (!time) flags.time = true;
    setBad(flags);
    if (Object.keys(flags).length > 0) return;

    setBusy(true);
    setMsg({ cls: 'form-msg', text: 'Saving your visit request…' });
    const res = await saveInquiry({
      name,
      phone,
      plan: null,
      message: `Free visit request: ${visitType} on ${date} at ${time}`,
    });
    setBusy(false);

    const waUrl = buildWhatsappUrl(
      data.whatsapp,
      `Hello Force Fitness Unisex Gym,\nFree visit request:\nName: ${name.trim()}\nPhone: ${phone.trim()}\nType: ${visitType}\nDate: ${date}\nTime: ${time}`,
    );

    if (res.ok) {
      setMsg({ cls: 'form-msg ok', text: '✓ Visit request saved. Tap below to confirm on WhatsApp.', waUrl });
      setName('');
      setPhone('');
      setDate('');
      setTime('');
    } else {
      setMsg({
        cls: 'form-msg fail',
        text: res.message || 'Online save failed. Tap below to confirm on WhatsApp.',
        waUrl,
      });
    }
  };

  const [mapMode, setMapMode] = useState<'address' | 'gps'>('address');
  const exactAddr = (
    data.address ||
    'Shivgiri Chowk, Plot No. 1, Koradi Road, Opp. Hanuman Mandir, Om Nagar, Shambhu Nagar, Nagpur, Maharashtra 440014'
  ).trim();
  const lat = String(data.latitude || '21.19874').trim() || '21.19874';
  const lng = String(data.longitude || '79.082746').trim() || '79.082746';

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(exactAddr)}`;
  const photosUrl = data.googlePlaceId
    ? `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(data.googlePlaceId)}`
    : data.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(exactAddr)}`;

  const embedSrc =
    mapMode === 'gps'
      ? `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&t=&z=17&ie=UTF8&iwloc=&output=embed`
      : `https://maps.google.com/maps?q=${encodeURIComponent(exactAddr)}&ll=${encodeURIComponent(`${lat},${lng}`)}&t=&z=17&ie=UTF8&iwloc=&output=embed`;

  const mornText = data.hours[0]?.[1] || '6:00 AM – 11:00 AM';
  const eveText = data.hours[0]?.[2] || '5:00 PM – 10:00 PM';
  const sunText = data.hours[6]?.[1] || 'Closed';

  return (
    <>
      {/* BOOK A VISIT */}
      <section id="visit" style={{ background: 'var(--bg-soft)', scrollMarginTop: '78px' }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Visit Us</span>
            <h2>Book a Free Visit</h2>
            <p>
              Pick a day and time inside the gym&apos;s opening hours. Your request is saved securely and ready for
              WhatsApp confirmation.
            </p>
          </div>

          <form
            className={`visit-card${highlight ? ' ff-visit-pulse' : ''}`}
            id="visitForm"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="visit-grid">
              <div className={`field${bad.name ? ' invalid' : ''}`} data-vf="name">
                <label htmlFor="visName">Your Name</label>
                <input
                  ref={nameRef}
                  id="visName"
                  type="text"
                  autoComplete="name"
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <div className="err">Please enter your name.</div>
              </div>
              <div className={`field${bad.phone ? ' invalid' : ''}`} data-vf="phone">
                <label htmlFor="visPhone">Phone Number</label>
                <input
                  id="visPhone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={20}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <div className="err">Please enter a valid phone number.</div>
              </div>
              <div className="field">
                <label htmlFor="visType">I would like</label>
                <select id="visType" value={visitType} onChange={(e) => setVisitType(e.target.value)}>
                  <option>Gym tour</option>
                  <option>Free trial session</option>
                  <option>Personal training consultation</option>
                </select>
              </div>
              <div className={`field${bad.date ? ' invalid' : ''}`} data-vf="date">
                <label htmlFor="visDate">Date</label>
                <input
                  id="visDate"
                  type="date"
                  min={minDate}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setTime('');
                  }}
                />
                <div className="err">Please choose a date.</div>
              </div>
              <div className={`field${bad.time ? ' invalid' : ''}`} data-vf="time">
                <label htmlFor="visTime">Time slot</label>
                <select id="visTime" value={time} onChange={(e) => setTime(e.target.value)}>
                  <option value="">{slotInfo.slots.length ? 'Select slot' : slotInfo.emptyMsg}</option>
                  {slotInfo.slots.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <div className="err">Please choose a time slot.</div>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? 'Saving…' : 'Book Free Visit'}
            </button>
            {msg && (
              <div style={{ marginTop: 12 }}>
                <div className={msg.cls} id="visMsg" role="status" aria-live="polite">
                  {msg.text}
                </div>
                {msg.waUrl && (
                  <a
                    href={msg.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-wa"
                    style={{ marginTop: 10, display: 'inline-flex' }}
                  >
                    💬 Confirm on WhatsApp
                  </a>
                )}
              </div>
            )}
          </form>
        </div>
      </section>

      {/* HOURS */}
      <section id="hours">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Timings</span>
            <h2>Gym Opening Hours</h2>
            <p id="hoursSubtitle">
              {`Monday to Saturday: ${mornText} • ${eveText}. Sunday: ${sunText}.`}
            </p>
          </div>
          <div className="open-wrap">
            <span className={`open-badge ${openStatus.open ? 'on' : 'off'}`} id="openStatus2">
              <i></i>
              {openStatus.text}
            </span>
            {openStatus.countdown && <span className="ff-countdown">{openStatus.countdown}</span>}
          </div>
          <div className="hours-card" id="hoursCard">
            {data.hours.map(([day, morn, eve]) => {
              const isToday = day === openStatus.day;
              const isClosed = morn.toLowerCase() === 'closed';
              return (
                <div key={day} className={`hours-row${isToday ? ' today' : ''}`} data-day={day}>
                  <span>{day}</span>
                  <span>{isClosed ? 'Closed' : `${morn}${eve ? ` • ${eve}` : ''}`}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* LOCATION */}
      <section id="location" style={{ background: 'var(--bg-soft)' }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Find Us</span>
            <h2>Our Location</h2>
            <p id="locationSub">
              Visit Force Fitness Unisex Gym at Shivgiri Chowk, Koradi Road, Om Nagar, Shambhu Nagar, Nagpur.
            </p>
          </div>
          <div className="location-wrap">
            <div>
              <div className="address-line">
                <div>
                  <strong>Address</strong>
                  <span id="locationAddress">{data.address}</span>
                </div>
              </div>
              <div className="hero-actions">
                <a
                  id="directionsBtn"
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Get Directions
                </a>
                <a
                  id="googlePhotosBtn"
                  href={photosUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost"
                >
                  Google Photos &amp; Reviews
                </a>
              </div>
              <div className="ff-map-switch" role="tablist" aria-label="Map pin view">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mapMode === 'address'}
                  className={`ff-map-btn${mapMode === 'address' ? ' active' : ''}`}
                  onClick={() => setMapMode('address')}
                >
                  Address Pin
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mapMode === 'gps'}
                  className={`ff-map-btn${mapMode === 'gps' ? ' active' : ''}`}
                  onClick={() => setMapMode('gps')}
                >
                  GPS Pin
                </button>
              </div>
              <p className="video-note" style={{ padding: '12px 0 0' }}>
                Google listing photos and reviews open through Google Maps. They are not copied into this website.
              </p>
            </div>
            <div className="map-embed" id="mapEmbed">
              <iframe
                key={mapMode}
                title="Force Fitness Unisex Gym Nagpur map"
                src={embedSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
