import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { DEFAULT_DATA } from './data/defaultData';
import type { GymData, LangMode, MemberRecord, ThemeMode } from './types/gym';
import {
  fetchLiveWebContent,
  fetchMemberProfile,
  getOpenStatus,
  mergeSupabaseContent,
  oneSignalPushLogin,
  oneSignalPushLogout,
  supabase,
} from './lib/supabase';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useHindiAndContrast } from './hooks/useHindiEngine';
import { useScrollReveal } from './hooks/useScrollReveal';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { SectionsCore } from './components/SectionsCore';
import { Plans } from './components/Plans';
import { GymVideo } from './components/GymVideo';
import { TrainersGalleryRules } from './components/TrainersGalleryRules';
import { FitnessTools } from './components/FitnessTools';
import { VisitHoursLocation } from './components/VisitHoursLocation';
import { ContactFAQFooter } from './components/ContactFAQFooter';
import { LampLoginModal } from './components/LampLoginModal';
import { MemberDashboardModal } from './components/MemberDashboardModal';
import { BatchSchedule, ReviewsCarousel, StatsStrip, TransformationSlider } from './components/ShowcaseExtras';
import { OfferPopup } from './components/OfferPopup';

export default function App() {
  const [data, setData] = useState<GymData>(DEFAULT_DATA);
  const [contentTick, setContentTick] = useState(0);
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [lang, setLang] = useState<LangMode>('en');
  const userToggledTheme = useRef(false);
  const userToggledLang = useRef(false);

  const [announceDismissed, setAnnounceDismissed] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('');
  const [openStatus, setOpenStatus] = useState(() => getOpenStatus(DEFAULT_DATA.hours));
  const [activeSection, setActiveSection] = useState('home');
  const [scrollPct, setScrollPct] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const [trialSignal, setTrialSignal] = useState(0);

  const [loginOpen, setLoginOpen] = useState(false);
  const [loginInitialView, setLoginInitialView] = useState<'login' | 'reset' | 'newpass'>('login');
  const [loginMessage, setLoginMessage] = useState('');
  const [member, setMember] = useState<MemberRecord | null>(null);
  const [dashOpen, setDashOpen] = useState(false);

  const online = useOnlineStatus();
  const pwa = usePWAInstall();

  // Exact original Hindi TreeWalker translator + Day-mode contrast guard
  useHindiAndContrast(lang, theme, contentTick);
  useScrollReveal(contentTick);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const handleBookTrial = useCallback(() => {
    const el = document.getElementById('visit');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTrialSignal((n) => n + 1);
    showToast('Free trial selected — pick your date & time slot!');
  }, [showToast]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang === 'hi' ? 'hi' : 'en');
  }, [lang]);

  const syncContent = useCallback(async () => {
    try {
      const { settingsRow, sectionRows } = await fetchLiveWebContent();
      if (settingsRow || sectionRows.length > 0) {
        const merged = mergeSupabaseContent(settingsRow, sectionRows);
        setData(merged.data);
        setOpenStatus(getOpenStatus(merged.data.hours));
        setContentTick((n) => n + 1);
        if (!userToggledTheme.current && merged.preferredTheme) setTheme(merged.preferredTheme);
        if (!userToggledLang.current && merged.preferredLang) setLang(merged.preferredLang);
      }
    } catch {
      // keep default data
    }
  }, []);

  useEffect(() => {
    syncContent();
    const onVis = () => {
      if (document.visibilityState === 'visible') syncContent();
    };
    document.addEventListener('visibilitychange', onVis);

    let channel: ReturnType<typeof supabase.channel> | null = null;
    try {
      channel = supabase
        .channel('ff-web-live-sync')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'web_settings' }, syncContent)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'web_sections' }, syncContent)
        .subscribe();
    } catch {
      // ignore realtime errors
    }

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      if (channel) supabase.removeChannel(channel);
    };
  }, [syncContent]);

  useEffect(() => {
    setOpenStatus(getOpenStatus(data.hours));
    const id = window.setInterval(() => setOpenStatus(getOpenStatus(data.hours)), 60_000);
    return () => window.clearInterval(id);
  }, [data.hours]);

  useEffect(() => {
    const ids = ['home', 'about', 'facilities', 'programs', 'plans', 'trainers', 'gallery', 'tools', 'contact'];
    const onScroll = () => {
      const y = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(total > 0 ? Math.min(100, Math.max(0, (y / total) * 100)) : 0);
      setShowBackToTop(y > 600);
      let current = 'home';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setLoginInitialView('newpass');
        setLoginMessage('');
        setLoginOpen(true);
      }
      if (event === 'SIGNED_OUT') {
        setMember(null);
        setDashOpen(false);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleAuthSuccess = async (user: User) => {
    const profile = await fetchMemberProfile(user.id);
    if (!profile || String(profile.status || '').toLowerCase() !== 'active') {
      await supabase.auth.signOut();
      setLoginInitialView('login');
      setLoginMessage('Your membership account is not activated yet. Please contact Force Fitness Point reception.');
      return;
    }
    setMember(profile);
    setLoginOpen(false);
    setLoginMessage('');
    setDashOpen(true);
    oneSignalPushLogin(profile.id);
  };

  const handleOpenAuth = async () => {
    if (member) {
      setDashOpen(true);
      return;
    }
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        const profile = await fetchMemberProfile(session.user.id);
        if (profile && String(profile.status || '').toLowerCase() === 'active') {
          setMember(profile);
          setDashOpen(true);
          return;
        }
      }
    } catch {
      // show login
    }
    setLoginInitialView('login');
    setLoginMessage('');
    setLoginOpen(true);
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
    oneSignalPushLogout();
    setMember(null);
    setDashOpen(false);
    showToast('Logged out successfully.');
  };

  const handleInstall = async () => {
    const accepted = await pwa.triggerInstall();
    if (accepted) showToast('ForceFit installed!');
  };

  return (
    <>
      <div className="progress" id="progress" style={{ width: `${scrollPct}%` }} aria-hidden="true" />
      <AnnouncementBar
        data={data}
        dismissed={announceDismissed}
        onDismiss={() => setAnnounceDismissed(true)}
      />
      <div className={`toast${toast ? ' show' : ''}`} id="toast" role="status" aria-live="polite">
        {toast || ''}
      </div>

      <Header
        brand={data.brand}
        loggedIn={Boolean(member)}
        canInstall={pwa.canInstall}
        onInstall={handleInstall}
        onOpenAuth={handleOpenAuth}
        activeSection={activeSection}
      />

      <main>
        <Hero
          data={data}
          openStatus={openStatus}
          canInstall={pwa.canInstall}
          onInstall={handleInstall}
          onBookTrial={handleBookTrial}
        />
        <StatsStrip />
        <SectionsCore data={data} />
        <BatchSchedule data={data} />
        <Plans
          data={data}
          onSelectPlan={(planName) => {
            setSelectedPlan(planName);
            showToast(`${planName} selected`);
          }}
        />
        <TransformationSlider />
        <GymVideo data={data} />
        <TrainersGalleryRules data={data} />
        <ReviewsCarousel data={data} />
        <FitnessTools data={data} onNotify={showToast} />
        <VisitHoursLocation data={data} openStatus={openStatus} trialSignal={trialSignal} />
      </main>

      <ContactFAQFooter
        data={data}
        lang={lang}
        theme={theme}
        selectedPlan={selectedPlan}
        onChangeSelectedPlan={setSelectedPlan}
        onToggleTheme={() => {
          userToggledTheme.current = true;
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
        }}
        onToggleLang={() => {
          userToggledLang.current = true;
          setLang((prev) => (prev === 'en' ? 'hi' : 'en'));
        }}
        showBackToTop={showBackToTop}
        onNotify={showToast}
        online={online}
        showIOSGuide={pwa.showIOSGuide}
        onCloseIOSGuide={() => pwa.setShowIOSGuide(false)}
      />

      <LampLoginModal
        open={loginOpen}
        initialView={loginInitialView}
        initialMessage={loginMessage}
        onClose={() => setLoginOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      <MemberDashboardModal
        open={dashOpen}
        member={member}
        onClose={() => setDashOpen(false)}
        onLogout={handleLogout}
      />

      <OfferPopup data={data} onClaim={handleBookTrial} />
    </>
  );
}
