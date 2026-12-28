import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { DEFAULT_DATA, GALLERY_CAPTIONS, IMG_LOCAL } from '../data/defaultData';
import type {
  AttendanceRecord,
  GymData,
  HoursRow,
  MemberRecord,
  PaymentRecord,
  WebSectionRow,
  WebSettingsRow,
} from '../types/gym';

export const SUPABASE_URL = 'https://ckaqerbugcngpqcoagsv.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_DcPyxS36arl0kpugUNeCYQ_CuacgrTi';
export const WEB_SETTING_ID = 'WSET_00001';
export const SITE_URL = 'https://forcefitgym.netlify.app/';

export function getResetRedirectUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${window.location.pathname}`;
  }
  return SITE_URL;
}

// In-memory auth storage keeps member sessions secure in browser memory
const memAuthMap = new Map<string, string>();
const memAuthStorage = {
  getItem: (key: string) => memAuthMap.get(key) ?? null,
  setItem: (key: string, value: string) => {
    memAuthMap.set(key, String(value));
  },
  removeItem: (key: string) => {
    memAuthMap.delete(key);
  },
};

export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    storage: memAuthStorage,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

/** Validates external/hash URLs to block javascript: and data: injection schemes. */
export function resolveSafeUrl(raw: unknown, fallback = '#'): string {
  const s = String(raw ?? '').trim();
  if (!s) return fallback;
  if (s.startsWith('#') || (s.startsWith('/') && !s.startsWith('//'))) return s;
  try {
    const parsed = new URL(s);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.toString();
  } catch {
    return fallback;
  }
  return fallback;
}

/**
 * Smart CTA resolver (matches original index(88).html):
 * Ensures "Book Free Trial" / "Book Visit" buttons always land on #visit
 * even if Supabase has a stale or missing hash like #enquiry or #trial.
 */
export function resolveHeroCtaUrl(rawUrl: unknown, label: unknown): string {
  const u = resolveSafeUrl(rawUrl, '');
  const lbl = String(label || '');
  const looksBooking = /trial|book|visit|free/i.test(lbl) || /trial|book|visit|free/i.test(u);
  if (!u) return looksBooking ? '#visit' : '#plans';
  if (/^https?:\/\//i.test(u)) return u;
  if (/trial|book|free/i.test(lbl) && u.startsWith('#') && u !== '#visit') return '#visit';
  if (u.startsWith('#')) {
    const id = u.slice(1);
    if (/trial|book|visit|free/i.test(id)) return '#visit';
    if (/^enquir/i.test(id)) return '#contact';
    if (typeof document !== 'undefined' && !document.getElementById(id)) {
      return looksBooking ? '#visit' : '#plans';
    }
  }
  return u;
}

export function resolveSafeImage(raw: unknown, fallbackKey = 'gym'): string {
  const s = String(raw ?? '').trim();
  if (s) {
    if (s.startsWith('./')) {
      return s;
    }
    if (s.startsWith('assets/')) {
      return './' + s;
    }
    if (
      s.startsWith('/assets/') ||
      s.startsWith('/images/') ||
      s.startsWith('/src/assets/images/') ||
      s.startsWith('/logo')
    ) {
      return '.' + s;
    }
    try {
      const parsed = new URL(s);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.toString();
    } catch {
      // fall through to local image fallback
    }
  }
  return IMG_LOCAL[fallbackKey] || IMG_LOCAL.gym;
}

export function formatInr(n: number): string {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

export function formatDateIn(val: unknown): string {
  if (!val) return '—';
  const d = new Date(String(val));
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatMoney(val: unknown): string {
  if (val == null || val === '') return '—';
  const n = Number(val);
  if (Number.isFinite(n)) return '₹' + n.toLocaleString('en-IN');
  return '₹' + String(val);
}

export const DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

function toMinutes(timeStr?: string): number | null {
  const m = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(timeStr || '');
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (/pm/i.test(m[3])) h += 12;
  return h * 60 + Number(m[2]);
}

export interface TimeSlot {
  a: number;
  b: number;
  from: string;
  to: string;
}

export function slotsOfRow(row?: HoursRow): TimeSlot[] {
  if (!row) return [];
  return [row[1], row[2]]
    .filter(Boolean)
    .map((range) => {
      const parts = range.split(/[–-]/);
      const a = toMinutes(parts[0]);
      const b = toMinutes(parts[1]);
      return {
        a: a ?? -1,
        b: b ?? -1,
        from: (parts[0] || '').trim(),
        to: (parts[1] || '').trim(),
      };
    })
    .filter((s) => s.a >= 0 && s.b > s.a);
}

export function getIstNow(): { day: string; mins: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const pick = (type: string) => parts.find((p) => p.type === type)?.value || '';
  return {
    day: pick('weekday') || 'Monday',
    mins: (Number(pick('hour')) % 24) * 60 + Number(pick('minute')),
  };
}

export function getIstDateStr(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

export function formatMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

export function formatDurationMins(diff: number): string {
  const mins = Math.max(0, Math.round(diff));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

export function getAvailableSlots(dateStr: string, hours: HoursRow[]): { slots: string[]; emptyMsg: string } {
  if (!dateStr) return { slots: [], emptyMsg: 'Pick a date first' };
  const [y, m, d] = dateStr.split('-').map(Number);
  const dayName = DAYS[new Date(y, m - 1, d).getDay()];
  const row = hours.find((r) => r[0] === dayName);
  const ranges = slotsOfRow(row);
  if (!ranges.length) return { slots: [], emptyMsg: `Gym is closed on ${dayName}` };
  const now = getIstNow();
  const isToday = dateStr === getIstDateStr();
  const out: string[] = [];
  for (const r of ranges) {
    for (let t = r.a; t + 30 <= r.b; t += 30) {
      if (isToday && t <= now.mins + 30) continue;
      out.push(formatMinutes(t));
    }
  }
  return {
    slots: out,
    emptyMsg: out.length ? '' : 'No slots left today',
  };
}

export function getOpenStatus(hours: HoursRow[]): { open: boolean; text: string; countdown: string; day: string } {
  const now = getIstNow();
  const map = new Map(hours.map((r) => [r[0], r]));
  const today = slotsOfRow(map.get(now.day));
  const active = today.find((s) => now.mins >= s.a && now.mins < s.b);
  if (active) {
    return {
      open: true,
      text: `Open now · closes ${active.to}`,
      countdown: `${formatDurationMins(active.b - now.mins)} left in this session`,
      day: now.day,
    };
  }
  const upcoming = today.find((s) => s.a > now.mins);
  if (upcoming) {
    return {
      open: false,
      text: `Closed now · opens ${upcoming.from}`,
      countdown: `Opens in ${formatDurationMins(upcoming.a - now.mins)}`,
      day: now.day,
    };
  }
  const startIdx = DAYS.indexOf(now.day);
  for (let offset = 1; offset <= 7; offset++) {
    const nextDay = DAYS[(startIdx + offset) % 7];
    const slots = slotsOfRow(map.get(nextDay));
    if (slots.length) {
      const minsUntil = offset * 1440 - now.mins + slots[0].a;
      return {
        open: false,
        text: `Closed · opens ${offset === 1 ? 'tomorrow' : nextDay} ${slots[0].from}`,
        countdown: `Opens in ${formatDurationMins(minsUntil)}`,
        day: now.day,
      };
    }
  }
  return { open: false, text: 'Closed', countdown: '', day: now.day };
}

export function buildWhatsappUrl(phone: string, message: string): string {
  const digits = String(phone || DEFAULT_DATA.whatsapp).replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function downloadVCard(data: GymData): void {
  const cleanPhone = String(data.phone || '').replace(/[^\d+]/g, '');
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${data.brand}`,
    `ORG:${data.brand}`,
    `TEL;TYPE=WORK,VOICE:${cleanPhone}`,
    ...(data.email ? [`EMAIL:${data.email}`] : []),
    `ADR;TYPE=WORK:;;${data.address.replace(/[\r\n]+/g, ', ')};;;;`,
    `URL:${SITE_URL}`,
    'END:VCARD',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Force-Fitness-Nagpur.vcf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Merge live Supabase web_settings & web_sections onto default Force Fitness data. */
export function mergeSupabaseContent(
  settingsRow: WebSettingsRow | null,
  sectionRows: WebSectionRow[],
): {
  data: GymData;
  preferredTheme?: 'light' | 'dark';
  preferredLang?: 'en' | 'hi';
} {
  const next: GymData = {
    ...DEFAULT_DATA,
    highlights: [...DEFAULT_DATA.highlights],
    facilities: DEFAULT_DATA.facilities.map((x) => ({ ...x })),
    programs: DEFAULT_DATA.programs.map((x) => ({ ...x })),
    plans: DEFAULT_DATA.plans.map((x) => ({ ...x, features: [...x.features] })),
    trainers: DEFAULT_DATA.trainers.map((x) => ({ ...x })),
    gallery: DEFAULT_DATA.gallery.map((x) => ({ ...x })),
    rules: [...DEFAULT_DATA.rules],
    hours: DEFAULT_DATA.hours.map((x) => [...x] as HoursRow),
    faqs: DEFAULT_DATA.faqs.map((x) => [...x] as [string, string]),
    sectionAnnouncements: [],
    sectionOffers: [],
  };

  let preferredTheme: 'light' | 'dark' | undefined;
  let preferredLang: 'en' | 'hi' | undefined;

  if (settingsRow) {
    const s = settingsRow;
    const liveBrand = (s.site_title || s.brand_name || '').trim();
    if (liveBrand) next.brand = liveBrand;
    if (s.tagline?.trim()) next.tagline = s.tagline.trim();
    if (s.hero_badge?.trim()) next.heroBadge = s.hero_badge.trim();
    if (s.hero_headline?.trim()) next.heroHeadline = s.hero_headline.trim();
    if (s.hero_intro?.trim()) next.intro = s.hero_intro.trim();
    if (s.hero_cta_label?.trim()) next.heroCtaLabel = s.hero_cta_label.trim();
    if (s.hero_cta_url?.trim()) next.heroCtaUrl = resolveSafeUrl(s.hero_cta_url, '#plans');
    if (s.hero_image_url?.trim()) next.heroImage = resolveSafeImage(s.hero_image_url, 'couple');
    if (s.about_text?.trim()) next.about = s.about_text.trim();
    if (s.about_highlights?.trim()) {
      const parsedHighlights = s.about_highlights
        .split(/[,|\r?\n]+/)
        .map((x) => x.trim())
        .filter(Boolean);
      if (parsedHighlights.length) next.highlights = parsedHighlights;
    }

    const morn = s.morning_hours?.trim() || '6:00 AM – 11:00 AM';
    const eve = s.evening_hours?.trim() || '5:00 PM – 10:00 PM';
    const sun = s.sunday_hours?.trim() || 'Closed';
    const buildDayRow = (day: string, override?: string | null): HoursRow => {
      const raw = String(override || '').trim();
      if (!raw) return [day, morn, eve];
      if (/closed/i.test(raw)) return [day, raw, ''];
      const parts = raw.split(/\s*[•|,/]\s*/).filter(Boolean);
      return [day, parts[0] || morn, parts[1] || ''];
    };
    next.hours = [
      buildDayRow('Monday', s.monday_hours),
      buildDayRow('Tuesday', s.tuesday_hours),
      buildDayRow('Wednesday', s.wednesday_hours),
      buildDayRow('Thursday', s.thursday_hours),
      buildDayRow('Friday', s.friday_hours),
      buildDayRow('Saturday', s.saturday_hours),
      ['Sunday', sun, ''],
    ];

    if (s.contact_phone != null) next.phone = String(s.contact_phone).trim() || DEFAULT_DATA.phone;
    if (s.whatsapp_number != null) {
      next.whatsapp = String(s.whatsapp_number).replace(/\D/g, '') || DEFAULT_DATA.whatsapp;
    }
    if (s.contact_email != null) next.email = String(s.contact_email).trim();
    if (s.address?.trim()) next.address = s.address.trim();
    if (s.latitude != null && String(s.latitude).trim()) next.latitude = String(s.latitude).trim();
    if (s.longitude != null && String(s.longitude).trim()) next.longitude = String(s.longitude).trim();
    if (s.google_place_id != null && s.google_place_id.trim()) {
      next.googlePlaceId = s.google_place_id.trim();
    }
    if (s.google_maps_url != null && s.google_maps_url.trim()) {
      next.googleMapsUrl = resolveSafeUrl(s.google_maps_url, '');
    }
    if (s.youtube_id != null) next.youtubeId = s.youtube_id.trim();
    const liveVideo = (s.video_src || s.video_url || '').trim();
    if (liveVideo) next.videoSrc = resolveSafeUrl(liveVideo, DEFAULT_DATA.videoSrc);
    if (s.video_poster?.trim()) next.videoPoster = resolveSafeUrl(s.video_poster, DEFAULT_DATA.videoPoster);

    next.showAnnouncement = Boolean(s.show_announcement);
    next.announcementText = String(s.announcement_text || '').trim();
    next.offerBannerText = String(s.offer_banner_text || '').trim();
    next.isMaintenance = Boolean(s.is_maintenance);

    if (s.default_theme === 'light' || s.default_theme === 'dark') preferredTheme = s.default_theme;
    if (s.default_language === 'hi' || s.default_language === 'en') preferredLang = s.default_language;
  }

  if (Array.isArray(sectionRows) && sectionRows.length > 0) {
    const byType: Record<string, WebSectionRow[]> = {};
    for (const r of sectionRows) {
      if (r.is_active === false) continue;
      const type = String(r.section_type || '').toLowerCase().trim();
      if (!byType[type]) byType[type] = [];
      byType[type].push(r);
    }

    if (byType.hero?.length) {
      const h = byType.hero[0];
      if (h.badge_text?.trim() && !settingsRow?.hero_badge?.trim()) {
        next.heroBadge = h.badge_text.trim();
      }
      if (h.title?.trim() && !settingsRow?.hero_headline?.trim()) {
        next.heroHeadline = h.title.trim();
      }
      const heroBody = String(h.body || h.subtitle || '').trim();
      if (heroBody && !settingsRow?.hero_intro?.trim()) next.intro = heroBody;
      if (h.image_url?.trim() && !settingsRow?.hero_image_url?.trim()) {
        next.heroImage = resolveSafeImage(h.image_url, 'couple');
      }
      if (h.cta_label?.trim()) next.heroCtaLabel = h.cta_label.trim();
      if (h.cta_url?.trim()) next.heroCtaUrl = resolveSafeUrl(h.cta_url, '#plans');
    }

    if (byType.announcement?.length) {
      next.sectionAnnouncements = byType.announcement
        .map((r) => [r.badge_text, r.title, r.subtitle, r.body].map((v) => String(v || '').trim()).filter(Boolean).join(' — '))
        .filter(Boolean);
    }

    if (byType.offer?.length) {
      next.sectionOffers = byType.offer
        .map((r) => [r.badge_text, r.title, r.subtitle, r.price_text].map((v) => String(v || '').trim()).filter(Boolean).join(' — '))
        .filter(Boolean);
    }

    if (byType.facility?.length) {
      const fallbackKeys = ['strength_floor', 'cardio_studio', 'dumbbells_rack', 'battle_ropes', 'personal_coach', 'hero_main'];
      next.facilities = byType.facility.map((r, i) => ({
        name: r.title || 'Facility',
        desc: r.body || r.subtitle || '',
        icon: String(i + 1).padStart(2, '0'),
        image: fallbackKeys[i % fallbackKeys.length],
        imageUrl: r.image_url?.trim() ? resolveSafeImage(r.image_url, fallbackKeys[i % fallbackKeys.length]) : undefined,
      }));
    }

    if (byType.program?.length) {
      const fallbackKeys = ['gymR', 'tape', 'back', 'cardio_studio', 'mobility_zone', 'dumbbells_rack'];
      next.programs = byType.program.map((r, i) => ({
        name: r.title || 'Program',
        desc: r.body || r.subtitle || '',
        level: r.duration_text || r.subtitle || 'All Levels',
        image: fallbackKeys[i % fallbackKeys.length],
        imageUrl: r.image_url?.trim() ? resolveSafeImage(r.image_url, fallbackKeys[i % fallbackKeys.length]) : undefined,
      }));
    }

    if (byType.plan?.length) {
      next.plans = byType.plan.map((r) => {
        const feats = String(r.body || '')
          .split(/\||\r?\n/)
          .map((x) => x.trim())
          .filter(Boolean);
        return {
          name: r.title || 'Plan',
          price: r.price_text || r.subtitle || '₹999',
          duration: r.duration_text || '1 Month',
          popular: Boolean(r.badge_text?.trim()),
          badgeText: r.badge_text?.trim() || 'Popular Plan',
          ctaLabel: r.cta_label?.trim() || 'Enquire Now',
          ctaUrl: resolveSafeUrl(r.cta_url, '#contact'),
          features: feats.length ? feats : ['Gym floor access', 'Trainer support'],
        };
      });
    }

    if (byType.trainer?.length) {
      const fallbackKeys = ['t_strength', 't_cardio', 't_guide', 't_wellness'];
      next.trainers = byType.trainer.map((r, i) => ({
        name: r.title || 'Trainer',
        role: r.duration_text || r.subtitle || 'Fitness Coach',
        initials: r.icon_text?.trim() || String(r.title || 'FF').slice(0, 2).toUpperCase(),
        image: fallbackKeys[i % fallbackKeys.length],
        imageUrl: r.image_url?.trim() ? resolveSafeImage(r.image_url, fallbackKeys[i % fallbackKeys.length]) : undefined,
        bio: r.body || '',
      }));
    }

    if (byType.gallery?.length) {
      next.gallery = byType.gallery.map((r) => ({
        key: 'gym',
        caption: r.title || r.subtitle || GALLERY_CAPTIONS.gym,
        imageUrl: r.image_url?.trim() ? resolveSafeImage(r.image_url, 'gym') : undefined,
      }));
    }

    if (byType.rule?.length) {
      next.rules = byType.rule
        .map((r) => {
          const title = String(r.title || '').trim();
          const body = String(r.body || '').trim();
          return title && body && title !== body ? `${title}: ${body}` : body || title;
        })
        .filter(Boolean);
    }

    if (byType.faq?.length) {
      next.faqs = byType.faq.map((r) => [r.title || 'Question', r.body || r.subtitle || '']);
    }
  }

  return { data: next, preferredTheme, preferredLang };
}

export async function fetchLiveWebContent() {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    Accept: 'application/json',
  };
  const [wsRes, secRes] = await Promise.all([
    fetch(`${SUPABASE_URL}/rest/v1/web_settings?id=eq.${WEB_SETTING_ID}&select=*&limit=1`, {
      headers,
      cache: 'no-store',
    }),
    fetch(`${SUPABASE_URL}/rest/v1/web_sections?is_active=eq.true&select=*&order=sort_order.asc,updated_at.desc`, {
      headers,
      cache: 'no-store',
    }),
  ]);

  let settingsRow: WebSettingsRow | null = null;
  if (wsRes.ok) {
    const arr = await wsRes.json();
    if (Array.isArray(arr) && arr.length) settingsRow = arr[0] as WebSettingsRow;
  }
  if (!settingsRow) {
    const anyWs = await fetch(`${SUPABASE_URL}/rest/v1/web_settings?select=*&limit=1`, {
      headers,
      cache: 'no-store',
    });
    if (anyWs.ok) {
      const arr2 = await anyWs.json();
      if (Array.isArray(arr2) && arr2.length) settingsRow = arr2[0] as WebSettingsRow;
    }
  }

  let sectionRows: WebSectionRow[] = [];
  if (secRes.ok) {
    const arr = await secRes.json();
    if (Array.isArray(arr)) sectionRows = arr as WebSectionRow[];
  }

  return { settingsRow, sectionRows };
}

export async function saveInquiry(payload: {
  name: string;
  phone: string;
  plan?: string | null;
  message: string;
}): Promise<{ ok: boolean; message?: string }> {
  try {
    const { error } = await supabase.from('inquiries').insert({
      full_name: payload.name.trim(),
      mobile: payload.phone.trim(),
      interested_plan: payload.plan || null,
      message: payload.message.trim(),
      status: 'New',
      inquiry_source: 'Website',
    });
    if (error) {
      return {
        ok: false,
        message: 'Could not save enquiry right now. Please try WhatsApp instead.',
      };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      message: 'Network issue. Could not save online — please use WhatsApp.',
    };
  }
}

export async function resolveEmailForLogin(raw: string): Promise<string | null> {
  const input = raw.trim();
  if (input.includes('@')) return input;
  const digits = input.replace(/\D/g, '');
  if (digits.length < 10) return null;
  const { data, error } = await supabase.rpc('ff_login_email_for_phone', {
    p_phone: digits.slice(-10),
  });
  if (error) throw error;
  return typeof data === 'string' && data.trim() ? data.trim() : null;
}

export async function fetchMemberProfile(userId: string): Promise<MemberRecord | null> {
  const { data, error } = await supabase
    .from('members')
    .select('*')
    .eq('auth_user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return (data as MemberRecord) ?? null;
}

export async function fetchMemberAttendance(memberId: string | number): Promise<{
  rows: AttendanceRecord[];
  error: boolean;
}> {
  try {
    const { data, error } = await supabase
      .from('attendance')
      .select('*')
      .eq('member_id', memberId)
      .limit(500);
    if (error) throw error;
    return { rows: (data as AttendanceRecord[]) || [], error: false };
  } catch {
    return { rows: [], error: true };
  }
}

export async function fetchMemberPayments(memberId: string | number): Promise<{
  rows: PaymentRecord[];
  error: boolean;
}> {
  try {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('member_id', memberId)
      .limit(50);
    if (error) throw error;
    return { rows: (data as PaymentRecord[]) || [], error: false };
  } catch {
    return { rows: [], error: true };
  }
}

export function oneSignalPushLogin(memberId: string | number): void {
  const w = window as unknown as { OneSignalDeferred?: Array<(os: { login: (id: string) => unknown }) => unknown> };
  if (!Array.isArray(w.OneSignalDeferred)) return;
  w.OneSignalDeferred.push((OneSignal) => OneSignal.login(String(memberId)));
}

export function oneSignalPushLogout(): void {
  const w = window as unknown as { OneSignalDeferred?: Array<(os: { logout: () => unknown }) => unknown> };
  if (!Array.isArray(w.OneSignalDeferred)) return;
  w.OneSignalDeferred.push((OneSignal) => OneSignal.logout());
}
