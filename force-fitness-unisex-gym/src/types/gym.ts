export type ThemeMode = 'dark' | 'light';
export type LangMode = 'en' | 'hi';

export interface FacilityItem {
  name: string;
  desc: string;
  icon: string;
  image: string;
  imageUrl?: string;
}

export interface ProgramItem {
  name: string;
  desc: string;
  level: string;
  icon?: string;
  image: string;
  imageUrl?: string;
}

export interface PlanItem {
  name: string;
  price: string;
  duration: string;
  popular?: boolean;
  badgeText?: string;
  icon?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  features: string[];
}

export interface TrainerItem {
  name: string;
  role: string;
  initials: string;
  image: string;
  imageUrl?: string;
  bio: string;
}

export interface GalleryItem {
  key: string;
  caption: string;
  imageUrl?: string;
}

export type HoursRow = [day: string, morning: string, evening: string];
export type FaqItem = [question: string, answer: string];

export interface GymData {
  brand: string;
  tagline: string;
  intro: string;
  about: string;
  highlights: string[];
  facilities: FacilityItem[];
  programs: ProgramItem[];
  plans: PlanItem[];
  trainers: TrainerItem[];
  gallery: GalleryItem[];
  rules: string[];
  hours: HoursRow[];
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  faqs: FaqItem[];
  heroBadge: string;
  heroHeadline: string;
  heroCtaLabel: string;
  heroCtaUrl: string;
  heroImage: string;
  latitude: string;
  longitude: string;
  googlePlaceId: string;
  googleMapsUrl: string;
  videoSrc: string;
  videoPoster: string;
  youtubeId: string;
  showAnnouncement: boolean;
  announcementText: string;
  offerBannerText: string;
  sectionAnnouncements: string[];
  sectionOffers: string[];
  isMaintenance: boolean;
}

export interface MemberRecord {
  id: string | number;
  auth_user_id?: string | null;
  member_code?: string | null;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  join_date?: string | null;
  plan?: string | null;
  paid_total?: number | string | null;
  balance?: number | string | null;
  plan_start_date?: string | null;
  plan_end_date?: string | null;
  status?: string | null;
  photo_url?: string | null;
  [key: string]: unknown;
}

export interface PaymentRecord {
  id?: string | number;
  member_id?: string | number;
  pay_date?: string | null;
  amount?: number | string | null;
  method?: string | null;
  receipt_no?: string | null;
}

export interface AttendanceRecord {
  id?: string | number;
  member_id?: string | number;
  att_date?: string | null;
  status?: string | null;
}

export interface WebSettingsRow {
  id?: string;
  site_title?: string | null;
  brand_name?: string | null;
  brand_subtitle?: string | null;
  tagline?: string | null;
  hero_badge?: string | null;
  hero_headline?: string | null;
  hero_subtitle?: string | null;
  hero_intro?: string | null;
  hero_cta_label?: string | null;
  hero_cta_url?: string | null;
  hero_image_url?: string | null;
  hero_image_path?: string | null;
  about_text?: string | null;
  about_highlights?: string | null;
  about_image_url?: string | null;
  about_image_path?: string | null;
  morning_hours?: string | null;
  evening_hours?: string | null;
  monday_hours?: string | null;
  tuesday_hours?: string | null;
  wednesday_hours?: string | null;
  thursday_hours?: string | null;
  friday_hours?: string | null;
  saturday_hours?: string | null;
  sunday_hours?: string | null;
  contact_phone?: string | null;
  whatsapp_number?: string | null;
  contact_email?: string | null;
  address?: string | null;
  latitude?: string | number | null;
  longitude?: string | number | null;
  google_place_id?: string | null;
  google_maps_url?: string | null;
  youtube_id?: string | null;
  video_src?: string | null;
  video_url?: string | null;
  video_path?: string | null;
  video_poster?: string | null;
  show_announcement?: boolean | null;
  announcement_text?: string | null;
  offer_banner_text?: string | null;
  is_maintenance?: boolean | null;
  default_theme?: string | null;
  default_language?: string | null;
  updated_at?: string | null;
}

export interface WebSectionRow {
  id?: string;
  section_type?: string | null;
  is_active?: boolean | null;
  sort_order?: number | null;
  badge_text?: string | null;
  title?: string | null;
  subtitle?: string | null;
  body?: string | null;
  icon_text?: string | null;
  duration_text?: string | null;
  price_text?: string | null;
  cta_label?: string | null;
  cta_url?: string | null;
  image_url?: string | null;
  image_path?: string | null;
  updated_at?: string | null;
}
