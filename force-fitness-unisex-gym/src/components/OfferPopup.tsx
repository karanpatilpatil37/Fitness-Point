import { useEffect, useState } from 'react';
import type { GymData } from '../types/gym';

interface OfferPopupProps {
  data: GymData;
  onClaim: () => void;
}

const DISMISS_KEY = 'ff_offer_popup_dismissed_v1';

export function OfferPopup({ data, onClaim }: OfferPopupProps) {
  const [open, setOpen] = useState(false);

  const offerText = data.offerBannerText || data.sectionOffers[0] || '';

  useEffect(() => {
    if (!offerText) return;
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === offerText) return;
    } catch {
      // ignore storage errors
    }
    const timer = window.setTimeout(() => setOpen(true), 2400);
    return () => window.clearTimeout(timer);
  }, [offerText]);

  const dismiss = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, offerText);
    } catch {
      // ignore storage errors
    }
  };

  if (!open || !offerText) return null;

  return (
    <div className="ff-offer-toast" role="dialog" aria-label="Special Offer">
      <button type="button" className="ff-offer-close" aria-label="Close offer" onClick={dismiss}>
        ✕
      </button>
      <span className="eyebrow" style={{ marginBottom: 6 }}>
        Special Offer
      </span>
      <p className="ff-offer-text">{offerText}</p>
      <div className="ff-offer-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            dismiss();
            onClaim();
          }}
        >
          Book Free Trial
        </button>
        <a
          href="#plans"
          className="btn btn-ghost"
          onClick={() => {
            dismiss();
          }}
        >
          View Plans
        </a>
      </div>
    </div>
  );
}
