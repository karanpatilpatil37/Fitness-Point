import type { GymData } from '../types/gym';

interface AnnouncementBarProps {
  data: GymData;
  dismissed: boolean;
  onDismiss: () => void;
}

export function AnnouncementBar({ data, dismissed, onDismiss }: AnnouncementBarProps) {
  if (dismissed) return null;

  const parts: string[] = [];
  if (data.isMaintenance) {
    parts.push('Notice: Gym website content is being updated. Call or WhatsApp us for live details.');
  } else {
    if (data.showAnnouncement && data.announcementText) parts.push(data.announcementText);
    if (data.offerBannerText) parts.push(data.offerBannerText);
    data.sectionAnnouncements.forEach((txt) => {
      if (txt && !parts.includes(txt)) parts.push(txt);
    });
    data.sectionOffers.forEach((txt) => {
      if (txt && !parts.includes(txt)) parts.push(txt);
    });
  }

  if (parts.length === 0) return null;

  return (
    <div className="announce" id="announce" role="status">
      <span id="announceText">{parts.join('  •  ')}</span>
      <a href="#contact">Enquire</a>
      <button type="button" id="announceClose" onClick={onDismiss} aria-label="Close announcement">
        ✕
      </button>
    </div>
  );
}
