import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { resolveEmailForLogin, SITE_URL, supabase } from '../lib/supabase';

const LAMP_THEMES = [
  { n: 'Gold', g: '#ffd36b', d: '#ffb830', s: '#ffe7a3', c: '#fffbe8' },
  { n: 'Ice Blue', g: '#6be0ff', d: '#26aae6', s: '#afe9ff', c: '#effcff' },
  { n: 'Rose Pink', g: '#ff78c8', d: '#e83c96', s: '#ffb9e1', c: '#fff0f8' },
  { n: 'Emerald', g: '#6ef0aa', d: '#1ebe6e', s: '#b4fad2', c: '#effff6' },
  { n: 'Violet', g: '#af8cff', d: '#7850e6', s: '#d2beff', c: '#f6f0ff' },
  { n: 'Coral', g: '#ff8c64', d: '#f05a3c', s: '#ffc3aa', c: '#fff2ec' },
  { n: 'Sky Blue', g: '#6ea0ff', d: '#326ef0', s: '#afc8ff', c: '#eef3ff' },
  { n: 'Lime', g: '#c8f061', d: '#8cc820', s: '#e3f8a5', c: '#fbffec' },
];

type AuthView = 'login' | 'reset' | 'newpass';

interface LampLoginModalProps {
  open: boolean;
  initialView?: AuthView;
  initialMessage?: string;
  onClose: () => void;
  onSuccess: (user: User) => Promise<void> | void;
}

const MAX_ATTEMPTS = 5;
const LOCK_MS = 30_000;

export function LampLoginModal({
  open,
  initialView = 'login',
  initialMessage = '',
  onClose,
  onSuccess,
}: LampLoginModalProps) {
  const [lampOn, setLampOn] = useState(true);
  const [themeIdx, setThemeIdx] = useState(0);
  const [sway, setSway] = useState(false);
  const [yank, setYank] = useState(false);
  const [shake, setShake] = useState(false);
  const [view, setView] = useState<AuthView>(initialView);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ text: string; type: '' | 'err' | 'ok' }>({
    text: initialMessage,
    type: initialMessage ? 'err' : '',
  });
  const [fails, setFails] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);

  const [resetInput, setResetInput] = useState('');
  const [resetMsg, setResetMsg] = useState<{ text: string; type: '' | 'err' | 'ok' }>({ text: '', type: '' });

  const [newPass1, setNewPass1] = useState('');
  const [newPass2, setNewPass2] = useState('');
  const [newMsg, setNewMsg] = useState<{ text: string; type: '' | 'err' | 'ok' }>({ text: '', type: '' });

  const dustRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (open) {
      setView(initialView);
      if (initialMessage) {
        setLampOn(true);
        setStatus({ text: initialMessage, type: 'err' });
      }
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open, initialView, initialMessage]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key.toLowerCase() === 'l' && document.activeElement?.tagName !== 'INPUT') {
        setLampOn((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const playLampTone = (isOn: boolean) => {
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioRef.current) audioRef.current = new AudioCtx();
      const ctx = audioRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const beep = (
        freq: number,
        end: number,
        start: number,
        dur: number,
        vol = 0.06,
        type: OscillatorType = 'sine',
      ) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
        osc.frequency.exponentialRampToValueAtTime(end, ctx.currentTime + start + dur);
        g.gain.setValueAtTime(vol, ctx.currentTime + start);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + dur + 0.02);
      };
      beep(180, 90, 0, 0.05, 0.05, 'square');
      if (isOn) {
        beep(700, 1100, 0.04, 0.16, 0.06);
        beep(1400, 1800, 0.06, 0.1, 0.03, 'triangle');
      } else {
        beep(600, 220, 0.04, 0.16, 0.06);
      }
    } catch {
      // audio unavailable
    }
  };

  useEffect(() => {
    if (!open || !lampOn || !dustRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = dustRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = (canvas.width = canvas.offsetWidth || 340);
    const h = (canvas.height = canvas.offsetHeight || 400);
    const color = LAMP_THEMES[themeIdx].s;
    const parts = Array.from({ length: 48 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.6 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.15,
      vy: 0.05 + Math.random() * 0.2,
      a: 0.2 + Math.random() * 0.6,
    }));
    let raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > h) p.y = 0;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        ctx.globalAlpha = p.a;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [open, lampOn, themeIdx]);

  if (!open) return null;

  const theme = LAMP_THEMES[themeIdx];
  const isLocked = Date.now() < lockedUntil;

  const triggerPull = () => {
    setYank(true);
    setSway(true);
    setTimeout(() => setYank(false), 180);
    setTimeout(() => setSway(false), 1500);
    const next = !lampOn;
    if (next) setThemeIdx((i) => (i + 1) % LAMP_THEMES.length);
    setLampOn(next);
    playLampTone(next);
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 380);
  };

  const handleCaps = (e: KeyboardEvent<HTMLInputElement>) => {
    setCapsOn(Boolean(e.getModifierState && e.getModifierState('CapsLock')));
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (isLocked) {
      setStatus({ text: 'Too many failed attempts. Wait 30 seconds and try again.', type: 'err' });
      return;
    }
    if (!lampOn) setLampOn(true);
    const raw = identifier.trim();
    if (!raw || !password) {
      setStatus({ text: 'Email ya mobile number aur password dono enter karein.', type: 'err' });
      triggerShake();
      return;
    }
    setBusy(true);
    setStatus({ text: '', type: '' });
    try {
      const email = await resolveEmailForLogin(raw);
      if (!email) {
        const nf = fails + 1;
        setFails(nf);
        if (nf >= MAX_ATTEMPTS) setLockedUntil(Date.now() + LOCK_MS);
        setStatus({ text: 'Email ya password galat hai.', type: 'err' });
        triggerShake();
        return;
      }
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        const nf = fails + 1;
        setFails(nf);
        if (nf >= MAX_ATTEMPTS) setLockedUntil(Date.now() + LOCK_MS);
        setStatus({ text: 'Email ya password galat hai.', type: 'err' });
        triggerShake();
        return;
      }
      setFails(0);
      setPassword('');
      await onSuccess(data.user);
    } catch {
      setStatus({ text: 'Network issue. Internet check karke dobara try karein.', type: 'err' });
      triggerShake();
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    const raw = resetInput.trim();
    if (!raw) {
      setResetMsg({ text: 'Registered email ya mobile number likhein.', type: 'err' });
      return;
    }
    setBusy(true);
    setResetMsg({ text: '', type: '' });
    try {
      const email = raw.includes('@') ? raw : await resolveEmailForLogin(raw);
      if (email) {
        await supabase.auth.resetPasswordForEmail(email, { redirectTo: SITE_URL });
      }
    } catch {
      // Uniform answer
    } finally {
      setBusy(false);
    }
    setView('newpass');
    setNewMsg({
      text: 'Agar ye account registered hai, to uske email par reset link bheja gaya hai. Email mein link par click karke naya password banayein.',
      type: 'ok',
    });
  };

  const handleUpdatePass = async () => {
    if (newPass1.length < 8) {
      setNewMsg({ text: 'Password kam se kam 8 characters ka hona chahiye.', type: 'err' });
      return;
    }
    if (newPass1 !== newPass2) {
      setNewMsg({ text: 'Dono passwords match nahi kar rahe.', type: 'err' });
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPass1 });
      if (error) {
        setNewMsg({ text: 'Password update nahi ho paaya. Reset link dobara request karein.', type: 'err' });
        return;
      }
      await supabase.auth.signOut();
      setNewPass1('');
      setNewPass2('');
      setView('login');
      setStatus({ text: 'Password updated. Please login with your new password.', type: 'ok' });
    } catch {
      setNewMsg({ text: 'Network issue. Internet check karke dobara try karein.', type: 'err' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      id="loginPage"
      className={`lamp-login${lampOn ? ' lamp-on' : ''}`}
      style={
        {
          '--glow': theme.g,
          '--glow-deep': theme.d,
          '--glow-soft': theme.s,
          '--glow-core': theme.c,
        } as React.CSSProperties
      }
      role="dialog"
      aria-modal="true"
      aria-label="Member login"
    >
      <button type="button" className="lp-close" id="lpClose" aria-label="Close login page" onClick={onClose}>
        Close ✕
      </button>

      <main className="lp-stage">
        <div className="lp-lamp" id="lamp">
          <div className="lp-cord" />
          <div className={`lp-rig${sway ? ' sway' : ''}`} id="rig">
            <button
              className="lp-lamp-btn"
              id="lampBtn"
              type="button"
              aria-pressed={lampOn}
              aria-label={lampOn ? 'Lamp OFF karein' : 'Lamp ON karein'}
              onClick={triggerPull}
            >
              <span className="lp-shade" />
              <span className="lp-rim" />
              <span className="lp-bulb" />
              <span className="lp-beam" id="beam">
                <canvas id="dust" ref={dustRef} />
              </span>
            </button>
            <div
              className={`lp-pull${yank ? ' pull-now' : ''}`}
              id="pull"
              aria-hidden="true"
              onClick={triggerPull}
            >
              <span className="lp-knob" />
            </div>
          </div>
          <p className="lp-hint">Shade click karein ya cord kheenchein (shortcut: L)</p>
        </div>

        <section className={`lp-box${shake ? ' shake' : ''}`} id="loginBox" aria-label="Login">
          <div className="lp-brand">
            <div className="lp-logo has-logo" id="loginLogoBox">
              <img
                id="loginLogoImg"
                className="lp-logo-img"
                src="./logo.png"
                alt="Force Fitness Logo"
                style={{ display: 'block' }}
              />
            </div>
          </div>

          {view === 'login' && (
            <div className="lp-view" id="lpLoginView">
              <h2 className="lp-title">Member Login</h2>
              <form id="loginForm" onSubmit={handleLogin} noValidate>
                <div className="lp-field" id="fUser">
                  <div className="lp-input">
                    <input
                      type="text"
                      maxLength={120}
                      id="username"
                      placeholder=" "
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                    />
                    <label htmlFor="username">Registered Email ya Mobile Number</label>
                  </div>
                </div>

                <div className="lp-field" id="fPass">
                  <div className="lp-input">
                    <input
                      type={showPass ? 'text' : 'password'}
                      id="password"
                      placeholder=" "
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyUp={handleCaps}
                    />
                    <label htmlFor="password">Password</label>
                    <button
                      type="button"
                      className="lp-eye"
                      id="togglePassword"
                      aria-label={showPass ? 'Password chhupayein' : 'Password dikhayein'}
                      onClick={() => setShowPass((v) => !v)}
                    >
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {capsOn && (
                    <p className="lp-caps" id="lpCaps">
                      Caps Lock ON hai
                    </p>
                  )}
                </div>

                <div className="lp-row">
                  <span />
                  <button
                    type="button"
                    className="lp-link"
                    id="lpForgot"
                    onClick={() => {
                      setView('reset');
                      setResetMsg({ text: '', type: '' });
                    }}
                  >
                    Forgot Password?
                  </button>
                </div>

                <button type="submit" className="lp-btn" id="loginBtn" disabled={busy || isLocked}>
                  <span id="btnText">{busy ? 'Signing in…' : 'Sign In'}</span>
                </button>
                <p
                  className={`lp-status${status.type ? ' ' + status.type : ''}`}
                  id="loginStatus"
                  role="status"
                  aria-live="polite"
                >
                  {status.text}
                </p>
              </form>
            </div>
          )}

          {view === 'reset' && (
            <div className="lp-view" id="lpResetView">
              <h2 className="lp-title">Forgot Password?</h2>
              <p className="lp-note">Registered email enter karein. Password reset link bheja jayega.</p>
              <div className="lp-field">
                <div className="lp-input">
                  <input
                    type="text"
                    id="lpResetEmail"
                    placeholder=" "
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={resetInput}
                    onChange={(e) => setResetInput(e.target.value)}
                  />
                  <label htmlFor="lpResetEmail">Registered Email ya Mobile Number</label>
                </div>
              </div>
              <button
                type="button"
                className="lp-btn"
                id="lpSendReset"
                style={{ marginTop: 14 }}
                disabled={busy}
                onClick={handleReset}
              >
                {busy ? 'Sending…' : 'Send Reset Link'}
              </button>
              <p
                className={`lp-status${resetMsg.type ? ' ' + resetMsg.type : ''}`}
                id="lpResetMsg"
                role="status"
                aria-live="polite"
              >
                {resetMsg.text}
              </p>
              <button
                type="button"
                className="lp-link lp-link-block"
                id="lpBack"
                onClick={() => setView('login')}
              >
                Back to Sign In
              </button>
            </div>
          )}

          {view === 'newpass' && (
            <div className="lp-view" id="lpNewPassView">
              <h2 className="lp-title">Set New Password</h2>
              <div className="lp-field">
                <div className="lp-input">
                  <input
                    type="password"
                    id="npass1"
                    placeholder=" "
                    autoComplete="new-password"
                    minLength={8}
                    value={newPass1}
                    onChange={(e) => setNewPass1(e.target.value)}
                  />
                  <label htmlFor="npass1">New Password (min 8 chars)</label>
                </div>
              </div>
              <div className="lp-field">
                <div className="lp-input">
                  <input
                    type="password"
                    id="npass2"
                    placeholder=" "
                    autoComplete="new-password"
                    minLength={8}
                    value={newPass2}
                    onChange={(e) => setNewPass2(e.target.value)}
                  />
                  <label htmlFor="npass2">Confirm New Password</label>
                </div>
              </div>
              <button
                type="button"
                className="lp-btn"
                id="lpSetPass"
                style={{ marginTop: 14 }}
                disabled={busy}
                onClick={handleUpdatePass}
              >
                {busy ? 'Updating…' : 'Update Password'}
              </button>
              <p
                className={`lp-status${newMsg.type ? ' ' + newMsg.type : ''}`}
                id="lpNewMsg"
                role="status"
                aria-live="polite"
              >
                {newMsg.text}
              </p>
              <button
                type="button"
                className="lp-link lp-link-block"
                onClick={() => setView('login')}
              >
                Back to Sign In
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
