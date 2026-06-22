import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { AuthService } from '../../services/auth.service';
import './Landing.css';

/* ─── Book Icon ──────────────────────────────────────────────────────────── */
function BookIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    </svg>
  );
}

/* ─── Eye Toggle Icon ────────────────────────────────────────────────────── */
function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

/* ─── Inline Hero Auth Form ──────────────────────────────────────────────── */
function HeroAuthForm({ tab, setTab }: { tab: 'signin' | 'signup' | 'reset'; setTab: (t: 'signin' | 'signup' | 'reset') => void }) {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  // Sign In state
  const [siEmail, setSiEmail]       = useState('');
  const [siPassword, setSiPassword] = useState('');
  const [siErrors, setSiErrors]     = useState<{ email?: string; password?: string; general?: string }>({});
  const [siLoading, setSiLoading]   = useState(false);

  // Sign Up state
  const [suName, setSuName]         = useState('');
  const [suEmail, setSuEmail]       = useState('');
  const [suPassword, setSuPassword] = useState('');
  const [suConfirm, setSuConfirm]   = useState('');
  const [suErrors, setSuErrors]     = useState<{ name?: string; email?: string; password?: string; confirm?: string; general?: string }>({});
  const [suLoading, setSuLoading]   = useState(false);
  const [suSuccess, setSuSuccess]   = useState('');

  // Reset state
  const [rstEmail, setRstEmail]     = useState('');
  const [rstError, setRstError]     = useState('');
  const [rstLoading, setRstLoading] = useState(false);
  const [rstSuccess, setRstSuccess] = useState('');

  // Password visibility
  const [showSiPwd, setShowSiPwd]   = useState(false);
  const [showSuPwd, setShowSuPwd]   = useState(false);
  const [showSuCfm, setShowSuCfm]   = useState(false);

  const switchTab = (t: 'signin' | 'signup' | 'reset') => { setTab(t); setSuSuccess(''); setRstSuccess(''); setRstError(''); };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof siErrors = {};
    if (!siEmail) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(siEmail)) errs.email = 'Email is invalid';
    if (!siPassword) errs.password = 'Password is required';
    else if (siPassword.length < 8) errs.password = 'At least 8 characters';
    if (Object.keys(errs).length) { setSiErrors(errs); return; }
    setSiLoading(true); setSiErrors({});
    try {
      await login({ email: siEmail, password: siPassword }, true);
      navigate('/');
    } catch (err) {
      setSiErrors({ general: err instanceof Error ? err.message : 'Login failed' });
    } finally { setSiLoading(false); }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof suErrors = {};
    if (!suName) errs.name = 'Name is required';
    if (!suEmail) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(suEmail)) errs.email = 'Email is invalid';
    if (!suPassword) errs.password = 'Password is required';
    else if (suPassword.length < 8) errs.password = 'At least 8 characters';
    if (suPassword !== suConfirm) errs.confirm = 'Passwords do not match';
    if (Object.keys(errs).length) { setSuErrors(errs); return; }
    setSuLoading(true); setSuErrors({}); setSuSuccess('');
    try {
      const msg = await register({ name: suName, email: suEmail, password: suPassword });
      setSuSuccess(msg);
      setSuName(''); setSuEmail(''); setSuPassword(''); setSuConfirm('');
    } catch (err) {
      setSuErrors({ general: err instanceof Error ? err.message : 'Registration failed' });
    } finally { setSuLoading(false); }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rstEmail) { setRstError('Email is required'); return; }
    if (!/\S+@\S+\.\S+/.test(rstEmail)) { setRstError('Email is invalid'); return; }
    setRstLoading(true); setRstError(''); setRstSuccess('');
    try {
      await AuthService.forgotPassword(rstEmail);
      setRstSuccess('Check your inbox — a reset link has been sent.');
      setRstEmail('');
    } catch (err) {
      setRstError(err instanceof Error ? err.message : 'Something went wrong');
    } finally { setRstLoading(false); }
  };

  return (
    <div className="lp-hero-auth">
      {/* Gold top accent */}
      <div className="lp-auth-accent" />

      {/* Tabs — only signin / signup visible */}
      {tab !== 'reset' && (
        <div className="lp-auth-tabs">
          <button className={`lp-auth-tab${tab === 'signin' ? ' active' : ''}`} onClick={() => switchTab('signin')}>Sign In</button>
          <button className={`lp-auth-tab${tab === 'signup' ? ' active' : ''}`} onClick={() => switchTab('signup')}>Sign Up</button>
        </div>
      )}

      {/* ── Sign In ── */}
      {tab === 'signin' && (
        <form className="lp-auth-form" onSubmit={handleSignIn} noValidate>
          <div className="lp-auth-welcome">
            <p className="lp-auth-title">Welcome back</p>
            <p className="lp-auth-sub">Sign in to your Paper Agent account</p>
          </div>

          {siErrors.general && <div className="lp-auth-banner err">{siErrors.general}</div>}

          <div className="lp-auth-field">
            <label>Email</label>
            <div className={`lp-auth-input-wrap${siErrors.email ? ' err' : ''}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
              <input type="email" placeholder="your@email.com" value={siEmail}
                onChange={e => setSiEmail(e.target.value)} autoComplete="username"/>
            </div>
            {siErrors.email && <span className="lp-auth-err">{siErrors.email}</span>}
          </div>

          <div className="lp-auth-field">
            <label>Password</label>
            <div className={`lp-auth-input-wrap${siErrors.password ? ' err' : ''}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <input type={showSiPwd ? 'text' : 'password'} placeholder="••••••••" value={siPassword}
                onChange={e => setSiPassword(e.target.value)} autoComplete="current-password"/>
              <button type="button" className="lp-auth-eye" onClick={() => setShowSiPwd(v => !v)} tabIndex={-1}>
                <EyeIcon visible={showSiPwd} />
              </button>
            </div>
            {siErrors.password && <span className="lp-auth-err">{siErrors.password}</span>}
          </div>

          <button type="submit" className="btn-auth-submit" disabled={siLoading}>
            {siLoading ? 'Signing in…' : 'Sign In →'}
          </button>

          <p className="lp-auth-switch">
            <button type="button" onClick={() => switchTab('reset')}>Forgot password?</button>
            {' · '}
            Don't have an account?{' '}
            <button type="button" onClick={() => switchTab('signup')}>Sign up free</button>
          </p>
        </form>
      )}

      {/* ── Sign Up ── */}
      {tab === 'signup' && (
        <form className="lp-auth-form" onSubmit={handleSignUp} noValidate>
          <div className="lp-auth-welcome">
            <p className="lp-auth-title">Get started free</p>
            <p className="lp-auth-sub">100 free credits — no card required</p>
          </div>

          {suSuccess && <div className="lp-auth-banner ok">{suSuccess}</div>}
          {suErrors.general && <div className="lp-auth-banner err">{suErrors.general}</div>}

          <div className="lp-auth-field">
            <label>Full Name</label>
            <div className={`lp-auth-input-wrap${suErrors.name ? ' err' : ''}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <input type="text" placeholder="Your name" value={suName}
                onChange={e => setSuName(e.target.value)} autoComplete="name"/>
            </div>
            {suErrors.name && <span className="lp-auth-err">{suErrors.name}</span>}
          </div>

          <div className="lp-auth-field">
            <label>Email</label>
            <div className={`lp-auth-input-wrap${suErrors.email ? ' err' : ''}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
              <input type="email" placeholder="your@email.com" value={suEmail}
                onChange={e => setSuEmail(e.target.value)} autoComplete="email"/>
            </div>
            {suErrors.email && <span className="lp-auth-err">{suErrors.email}</span>}
          </div>

          <div className="lp-auth-field">
            <label>Password</label>
            <div className={`lp-auth-input-wrap${suErrors.password ? ' err' : ''}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <input type={showSuPwd ? 'text' : 'password'} placeholder="Min 8 characters" value={suPassword}
                onChange={e => setSuPassword(e.target.value)} autoComplete="new-password"/>
              <button type="button" className="lp-auth-eye" onClick={() => setShowSuPwd(v => !v)} tabIndex={-1}>
                <EyeIcon visible={showSuPwd} />
              </button>
            </div>
            {suErrors.password && <span className="lp-auth-err">{suErrors.password}</span>}
          </div>

          <div className="lp-auth-field">
            <label>Confirm Password</label>
            <div className={`lp-auth-input-wrap${suErrors.confirm ? ' err' : ''}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <input type={showSuCfm ? 'text' : 'password'} placeholder="Repeat password" value={suConfirm}
                onChange={e => setSuConfirm(e.target.value)} autoComplete="new-password"/>
              <button type="button" className="lp-auth-eye" onClick={() => setShowSuCfm(v => !v)} tabIndex={-1}>
                <EyeIcon visible={showSuCfm} />
              </button>
            </div>
            {suErrors.confirm && <span className="lp-auth-err">{suErrors.confirm}</span>}
          </div>

          <button type="submit" className="btn-auth-submit" disabled={suLoading}>
            {suLoading ? 'Creating account…' : 'Create Account →'}
          </button>

          <p className="lp-auth-switch">
            Already have an account?{' '}
            <button type="button" onClick={() => switchTab('signin')}>Sign in</button>
          </p>
        </form>
      )}

      {/* ── Reset Password ── */}
      {tab === 'reset' && (
        <form className="lp-auth-form" onSubmit={handleReset} noValidate>
          <div className="lp-auth-welcome">
            <p className="lp-auth-title">Reset password</p>
            <p className="lp-auth-sub">Enter your email and we'll send a reset link</p>
          </div>

          {rstSuccess && <div className="lp-auth-banner ok">{rstSuccess}</div>}
          {rstError   && <div className="lp-auth-banner err">{rstError}</div>}

          {!rstSuccess && (
            <>
              <div className="lp-auth-field">
                <label>Email</label>
                <div className={`lp-auth-input-wrap${rstError ? ' err' : ''}`}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  <input type="email" placeholder="your@email.com" value={rstEmail}
                    onChange={e => setRstEmail(e.target.value)} autoComplete="email"/>
                </div>
              </div>

              <button type="submit" className="btn-auth-submit" disabled={rstLoading}>
                {rstLoading ? 'Sending…' : 'Send Reset Link →'}
              </button>
            </>
          )}

          <p className="lp-auth-switch">
            <button type="button" onClick={() => switchTab('signin')}>← Back to Sign In</button>
          </p>
        </form>
      )}
    </div>
  );
}

/* ─── Pipeline Illustration ──────────────────────────────────────────────── */
function PipelineIllustration({ theme }: { theme: 'dark' | 'light' }) {
  const isDark = theme === 'dark';
  const card      = isDark ? '#10101C' : '#FFFFFF';
  const card2     = isDark ? '#141425' : '#F5F2EA';
  const border    = isDark ? 'rgba(200,168,75,0.2)' : 'rgba(160,130,55,0.3)';
  const borderSub = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(100,90,70,0.12)';
  const text      = isDark ? '#F2ECD8' : '#18140E';
  const text2     = isDark ? '#8A8070' : '#5C5042';
  const text3     = isDark ? '#4A4540' : '#9A8E78';
  const gold      = isDark ? '#C8A84B' : '#A67C2A';
  // const goldB     = isDark ? '#E2BE72' : '#C89840';
  const teal      = isDark ? '#00CEB4' : '#007A6A';
  const red       = isDark ? '#E05555' : '#B83232';
  const gridLine  = isDark ? 'rgba(200,168,75,0.04)' : 'rgba(166,124,42,0.06)';

  return (
    <svg viewBox="0 0 1000 440" xmlns="http://www.w3.org/2000/svg" className="lp-illus-svg" aria-label="Paper Agent pipeline illustration">
      <defs>
        <filter id="card-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="16" floodColor={isDark ? '#000' : '#1A1510'} floodOpacity={isDark ? 0.55 : 0.12}/>
        </filter>
        <linearGradient id="grad-gold-path" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={gold} stopOpacity="0"/>
          <stop offset="50%" stopColor={gold} stopOpacity="0.7"/>
          <stop offset="100%" stopColor={teal} stopOpacity="0.5"/>
        </linearGradient>
        <linearGradient id="grad-teal-path" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={teal} stopOpacity="0"/>
          <stop offset="50%" stopColor={teal} stopOpacity="0.6"/>
          <stop offset="100%" stopColor={gold} stopOpacity="0.4"/>
        </linearGradient>
        <linearGradient id="hex-teal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={teal}/><stop offset="100%" stopColor={gold}/>
        </linearGradient>
        <radialGradient id="center-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={gold} stopOpacity={isDark ? 0.08 : 0.05}/>
          <stop offset="100%" stopColor={gold} stopOpacity="0"/>
        </radialGradient>
        <pattern id="illus-grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" fill="none" stroke={gridLine} strokeWidth="1"/>
        </pattern>
        <path id="path-input-s1"  d="M 185 175 C 290 175, 360 167, 456 167"/>
        <path id="path-s1-s2"     d="M 524 167 C 570 167, 600 167, 646 167"/>
        <path id="path-s2-s3"     d="M 656 192 C 640 240, 620 260, 610 280"/>
        <path id="path-s3-output" d="M 614 312 C 680 312, 740 270, 820 250"/>
        <style>{`
          .lp-illus-svg .hex-pulse  { animation: hexPulse 3s ease-in-out infinite; }
          .lp-illus-svg .hex-pulse2 { animation: hexPulse 3s ease-in-out 1s infinite; }
          .lp-illus-svg .hex-pulse3 { animation: hexPulse 3s ease-in-out 2s infinite; }
          .lp-illus-svg .float-doc  { animation: floatDoc 6s ease-in-out infinite; }
          .lp-illus-svg .float-doc2 { animation: floatDoc 6s ease-in-out 2s infinite; }
          .lp-illus-svg .float-doc3 { animation: floatDoc 6s ease-in-out 4s infinite; }
          @keyframes hexPulse { 0%,100%{opacity:.15} 50%{opacity:.35} }
          @keyframes floatDoc { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        `}</style>
      </defs>

      <rect width="1000" height="440" fill="url(#illus-grid)" opacity="0.6"/>
      <ellipse cx="500" cy="220" rx="280" ry="180" fill="url(#center-glow)"/>

      <path d="M 185 175 C 290 175, 360 167, 456 167" fill="none" stroke={gold} strokeWidth="1.5" strokeOpacity="0.2" strokeDasharray="6 6"/>
      <path d="M 524 167 C 570 167, 600 167, 646 167" fill="none" stroke="url(#grad-gold-path)" strokeWidth="1.5"/>
      <path d="M 656 192 C 640 240, 620 260, 610 280" fill="none" stroke="url(#grad-teal-path)" strokeWidth="1.5"/>
      <path d="M 614 312 C 680 312, 740 270, 820 250" fill="none" stroke={teal} strokeWidth="1.5" strokeOpacity="0.2" strokeDasharray="6 6"/>
      <polygon points="646,163 636,158 636,175" fill={teal} opacity="0.4"/>
      <polygon points="612,277 607,264 620,268" fill={gold} opacity="0.4"/>

      {[0, 1.4].map(b => <circle key={b} r="3.5" fill={gold} opacity="0.85"><animateMotion dur="2.8s" repeatCount="indefinite" begin={`${b}s`}><mpath href="#path-input-s1"/></animateMotion></circle>)}
      {[0, 1.2].map(b => <circle key={b} r="3.5" fill={gold} opacity="0.85"><animateMotion dur="2.4s" repeatCount="indefinite" begin={`${b}s`}><mpath href="#path-s1-s2"/></animateMotion></circle>)}
      {[0.3, 1.4].map(b => <circle key={b} r="3.5" fill={teal} opacity="0.85"><animateMotion dur="2.2s" repeatCount="indefinite" begin={`${b}s`}><mpath href="#path-s2-s3"/></animateMotion></circle>)}
      {[0.6, 1.9].map(b => <circle key={b} r="3.5" fill={teal} opacity="0.85"><animateMotion dur="2.6s" repeatCount="indefinite" begin={`${b}s`}><mpath href="#path-s3-output"/></animateMotion></circle>)}

      <g className="float-doc3" style={{ transformOrigin: '130px 210px' }}>
        <rect x="65" y="185" width="130" height="165" rx="8" fill={card2} stroke={borderSub} strokeWidth="1" opacity="0.5" transform="rotate(-6, 130, 267)"/>
      </g>
      <g className="float-doc2" style={{ transformOrigin: '130px 200px' }}>
        <rect x="60" y="175" width="130" height="165" rx="8" fill={card2} stroke={borderSub} strokeWidth="1" opacity="0.75" transform="rotate(-2, 130, 257)"/>
      </g>
      <g className="float-doc" style={{ transformOrigin: '130px 192px' }}>
        <rect x="55" y="160" width="130" height="165" rx="8" fill={card} stroke={border} strokeWidth="1" filter="url(#card-shadow)"/>
        <rect x="55" y="160" width="130" height="4" rx="2" fill={gold} opacity="0.7"/>
        <rect x="70" y="178" width="80" height="6" rx="2" fill={text2} opacity="0.5"/>
        <rect x="70" y="190" width="100" height="5" rx="2" fill={text3} opacity="0.35"/>
        <rect x="70" y="201" width="90" height="5" rx="2" fill={text3} opacity="0.3"/>
        <rect x="70" y="212" width="95" height="5" rx="2" fill={text3} opacity="0.25"/>
        <rect x="70" y="223" width="75" height="5" rx="2" fill={text3} opacity="0.2"/>
        <line x1="70" y1="236" x2="165" y2="236" stroke={border} strokeWidth="1"/>
        <rect x="70" y="246" width="42" height="14" rx="4" fill="none" stroke={gold} strokeWidth="1" strokeOpacity="0.5"/>
        <text x="91" y="257" fill={gold} fontSize="7" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight="500" opacity="0.8">PAPER</text>
        <rect x="118" y="246" width="32" height="14" rx="4" fill="none" stroke={teal} strokeWidth="1" strokeOpacity="0.5"/>
        <text x="134" y="257" fill={teal} fontSize="7" textAnchor="middle" fontFamily="JetBrains Mono, monospace" opacity="0.8">2024</text>
        <rect x="70" y="270" width="95" height="5" rx="2" fill={text3} opacity="0.2"/>
        <rect x="70" y="281" width="80" height="5" rx="2" fill={text3} opacity="0.15"/>
        <rect x="70" y="292" width="88" height="5" rx="2" fill={text3} opacity="0.12"/>
        <rect x="70" y="303" width="60" height="5" rx="2" fill={text3} opacity="0.1"/>
      </g>
      <text x="120" y="345" fill={text3} fontSize="10" textAnchor="middle" fontFamily="JetBrains Mono, monospace" letterSpacing="0.1em">RAW PAPERS</text>
      <text x="120" y="360" fill={text3} fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono, monospace" opacity="0.6">up to 100 per batch</text>

      <g>
        <circle cx="490" cy="165" r="44" fill="none" stroke={gold} strokeOpacity="0.08" strokeWidth="1" className="hex-pulse"/>
        <circle cx="490" cy="165" r="54" fill="none" stroke={gold} strokeOpacity="0.04" strokeWidth="1" className="hex-pulse"/>
        <polygon points="490,130 524,149 524,186 490,204 456,186 456,149" fill={card} stroke={gold} strokeWidth="1.5" strokeOpacity="0.6" filter="url(#card-shadow)"/>
        <polygon points="490,140 516,154 516,183 490,197 464,183 464,154" fill="none" stroke={gold} strokeWidth="0.5" strokeOpacity="0.2"/>
        <text x="490" y="158" fill={gold} fontSize="11" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight="700" opacity="0.5">01</text>
        <text x="490" y="175" fill={text} fontSize="13" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontWeight="600">Intent</text>
        <rect x="458" y="213" width="64" height="16" rx="4" fill={isDark ? 'rgba(200,168,75,0.08)' : 'rgba(166,124,42,0.08)'} stroke={gold} strokeWidth="0.5" strokeOpacity="0.3"/>
        <text x="490" y="225" fill={gold} fontSize="8" textAnchor="middle" fontFamily="JetBrains Mono, monospace" opacity="0.7">GPT-4o</text>
      </g>
      <g>
        <circle cx="680" cy="165" r="44" fill="none" stroke={teal} strokeOpacity="0.07" strokeWidth="1" className="hex-pulse2"/>
        <polygon points="680,130 714,149 714,186 680,204 646,186 646,149" fill={card} stroke={teal} strokeWidth="1.5" strokeOpacity="0.55" filter="url(#card-shadow)"/>
        <polygon points="680,140 706,154 706,183 680,197 654,183 654,154" fill="none" stroke={teal} strokeWidth="0.5" strokeOpacity="0.2"/>
        <text x="680" y="158" fill={teal} fontSize="11" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight="700" opacity="0.5">02</text>
        <text x="680" y="175" fill={text} fontSize="13" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontWeight="600">Queries</text>
        <rect x="648" y="213" width="64" height="16" rx="4" fill={isDark ? 'rgba(0,206,180,0.06)' : 'rgba(0,122,106,0.06)'} stroke={teal} strokeWidth="0.5" strokeOpacity="0.3"/>
        <text x="680" y="225" fill={teal} fontSize="8" textAnchor="middle" fontFamily="JetBrains Mono, monospace" opacity="0.7">GPT-4o</text>
      </g>
      <g>
        <circle cx="580" cy="310" r="44" fill="none" stroke={gold} strokeOpacity="0.07" strokeWidth="1" className="hex-pulse3"/>
        <polygon points="580,275 614,294 614,331 580,350 546,331 546,294" fill={card} stroke="url(#hex-teal)" strokeWidth="1.5" strokeOpacity="0.6" filter="url(#card-shadow)"/>
        <polygon points="580,285 606,299 606,326 580,340 554,326 554,299" fill="none" stroke={gold} strokeWidth="0.5" strokeOpacity="0.15"/>
        <text x="580" y="302" fill={gold} fontSize="11" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight="700" opacity="0.5">03</text>
        <text x="580" y="320" fill={text} fontSize="13" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontWeight="600">Score</text>
        <rect x="544" y="358" width="72" height="16" rx="4" fill={isDark ? 'rgba(200,168,75,0.06)' : 'rgba(166,124,42,0.06)'} stroke={gold} strokeWidth="0.5" strokeOpacity="0.3"/>
        <text x="580" y="370" fill={text2} fontSize="8" textAnchor="middle" fontFamily="JetBrains Mono, monospace" opacity="0.7">GPT-4o-mini</text>
      </g>

      <g filter="url(#card-shadow)">
        <rect x="820" y="155" width="155" height="108" rx="8" fill={card} stroke={border} strokeWidth="1"/>
        <rect x="820" y="155" width="155" height="3" rx="2" fill={teal} opacity="0.6"/>
        <rect x="834" y="170" width="105" height="6" rx="2" fill={text2} opacity="0.45"/>
        <rect x="834" y="181" width="128" height="5" rx="2" fill={text3} opacity="0.28"/>
        <rect x="834" y="196" width="36" height="22" rx="5" fill={isDark ? 'rgba(224,85,85,0.1)' : 'rgba(184,50,50,0.08)'} stroke={red} strokeWidth="0.75" strokeOpacity="0.5"/>
        <text x="852" y="205" fill={red} fontSize="7" textAnchor="middle" fontFamily="JetBrains Mono, monospace" opacity="0.7">C1</text>
        <text x="852" y="215" fill={red} fontSize="10" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontWeight="700">74</text>
        <rect x="876" y="196" width="36" height="22" rx="5" fill={isDark ? 'rgba(0,206,180,0.07)' : 'rgba(0,122,106,0.07)'} stroke={teal} strokeWidth="0.75" strokeOpacity="0.5"/>
        <text x="894" y="205" fill={teal} fontSize="7" textAnchor="middle" fontFamily="JetBrains Mono, monospace" opacity="0.7">C2</text>
        <text x="894" y="215" fill={teal} fontSize="10" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontWeight="700">91</text>
        <rect x="834" y="228" width="127" height="4" rx="2" fill={borderSub}/>
        <rect x="834" y="228" width="93" height="4" rx="2" fill={gold} opacity="0.65"/>
        <text x="834" y="245" fill={text3} fontSize="8" fontFamily="JetBrains Mono, monospace" opacity="0.6">sim: 0.73</text>
        <text x="920" y="245" fill={gold} fontSize="8" fontFamily="JetBrains Mono, monospace" textAnchor="end" opacity="0.7">supporting</text>
      </g>
      <g filter="url(#card-shadow)">
        <rect x="836" y="278" width="155" height="108" rx="8" fill={card} stroke={isDark ? 'rgba(224,85,85,0.2)' : 'rgba(184,50,50,0.2)'} strokeWidth="1"/>
        <rect x="836" y="278" width="155" height="3" rx="2" fill={red} opacity="0.55"/>
        <rect x="850" y="293" width="105" height="6" rx="2" fill={text2} opacity="0.4"/>
        <rect x="850" y="304" width="122" height="5" rx="2" fill={text3} opacity="0.25"/>
        <rect x="850" y="319" width="36" height="22" rx="5" fill={isDark ? 'rgba(224,85,85,0.12)' : 'rgba(184,50,50,0.1)'} stroke={red} strokeWidth="0.75" strokeOpacity="0.6"/>
        <text x="868" y="328" fill={red} fontSize="7" textAnchor="middle" fontFamily="JetBrains Mono, monospace" opacity="0.7">C1</text>
        <text x="868" y="338" fill={red} fontSize="10" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontWeight="700">88</text>
        <rect x="892" y="319" width="36" height="22" rx="5" fill={isDark ? 'rgba(0,206,180,0.05)' : 'rgba(0,122,106,0.05)'} stroke={teal} strokeWidth="0.75" strokeOpacity="0.4"/>
        <text x="910" y="328" fill={teal} fontSize="7" textAnchor="middle" fontFamily="JetBrains Mono, monospace" opacity="0.6">C2</text>
        <text x="910" y="338" fill={teal} fontSize="10" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontWeight="700">45</text>
        <rect x="850" y="351" width="127" height="4" rx="2" fill={borderSub}/>
        <rect x="850" y="351" width="108" height="4" rx="2" fill={red} opacity="0.5"/>
        <text x="850" y="368" fill={text3} fontSize="8" fontFamily="JetBrains Mono, monospace" opacity="0.6">sim: 0.85</text>
        <text x="936" y="368" fill={red} fontSize="8" fontFamily="JetBrains Mono, monospace" textAnchor="end" opacity="0.7">competitor</text>
      </g>
      <text x="896" y="408" fill={text3} fontSize="10" textAnchor="middle" fontFamily="JetBrains Mono, monospace" letterSpacing="0.1em">SCORED OUTPUT</text>
    </svg>
  );
}

/* ─── Landing Page ───────────────────────────────────────────────────────── */
export function LandingPage() {
  const simFillRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme]     = useState<'dark' | 'light'>('dark');
  const [authTab, setAuthTab] = useState<'signin' | 'signup' | 'reset'>('signin');

  useEffect(() => {
    const nav = document.getElementById('lp-nav');
    const onScroll = () => nav?.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });

    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.lp-rev, .lp-pipe-row').forEach(el => io.observe(el));

    const simFill = simFillRef.current;
    let simIo: IntersectionObserver | null = null;
    if (simFill) {
      simIo = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { simFill.classList.add('animate'); simIo?.unobserve(e.target); } });
      }, { threshold: 0.3 });
      simIo.observe(simFill.parentElement!);
    }

    function animateCounter(el: Element) {
      const target = parseFloat((el as HTMLElement).dataset.n || '0');
      const duration = 1400, start = performance.now(), from = target * 0.4;
      function tick(now: number) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(from + (target - from) * eased).toString();
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { animateCounter(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.5 });
    document.querySelectorAll('.lp-counter').forEach(el => cio.observe(el));

    return () => { window.removeEventListener('scroll', onScroll); io.disconnect(); simIo?.disconnect(); cio.disconnect(); };
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const features = [
    { ico: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>, t: 'Dual Scoring (C1 / C2)', d: 'Papers scored as both competitors and supporting work simultaneously — capturing nuanced relationships that single-dimension scoring tools miss.' },
    { ico: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>, t: 'Research Gap Discovery', d: "Automatically surfaces gaps between existing literature and your proposed contribution. Know exactly where your work stands before writing a single word." },
    { ico: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>, t: 'Bulk CSV Upload', d: "Upload up to 100 papers at once. All scored asynchronously in parallel — you don't wait at a progress bar. Come back when it's ready." },
    { ico: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>, t: 'Transparent AI Credits', d: 'Every model call shows its exact cost in USD and credits. No billing surprises. Full transaction history so you can audit every cent spent.' },
    { ico: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>, t: 'Excel Export', d: 'Export complete project reports — decomposed intent, search queries, and all paper scores — to Excel for sharing with supervisors or further analysis.' },
    { ico: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>, t: 'Resilient Background Jobs', d: 'LLM operations run in dedicated workers via BullMQ. Failed jobs retry automatically. Your interface never blocks on long-running AI processing.' },
  ];

  const ops = [
    { ico: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>, t: 'Stage 1 — Intent', d: 'Parses your research statement into structured components ready for query generation.', cost: '~5 credits' },
    { ico: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>, t: 'Stage 2 — Queries', d: 'Generates optimized Boolean queries for four academic databases plus keyword expansion.', cost: '~7 credits' },
    { ico: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>, t: 'Stage 3 — Score per Paper', d: 'Full C1/C2 dual score, semantic similarity, gap analysis, and novelty assessment per paper.', cost: '~8 credits / paper' },
  ];

  return (
    <div className={`lp lp-${theme}`}>
      {/* ─── NAV ─── */}
      <nav className="lp-nav" id="lp-nav">
        <div className="lp-logo" onClick={scrollToTop}>
          <div className="lp-logo-mark" style={{ color: '#06060C' }}><BookIcon /></div>
          Paper Agent
        </div>
        <ul className="lp-nav-links">
          <li><a href="#pipeline">How It Works</a></li>
          <li><a href="#features">Features</a></li>
          <li><a href="#scoring">Scoring</a></li>
          <li><a href="#pricing">Pricing</a></li>
        </ul>
        <div className="lp-nav-right">
          <button className="lp-theme-toggle" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">
            {theme === 'dark' ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            )}
          </button>
          <button className="btn-sm-ghost" onClick={() => { setAuthTab('signin'); scrollToTop(); }}>Sign In</button>
          <button className="btn-sm-gold" onClick={() => { setAuthTab('signup'); scrollToTop(); }}>Start Free →</button>
        </div>
      </nav>

      {/* ─── HERO (split layout) ─── */}
      <section className="lp-hero">
        <div className="lp-hero-glow" />
        <div className="lp-hero-grid" />

        {/* Left — pitch */}
        <div className="lp-hero-left">
          <div className="lp-hero-chip">
            <span className="lp-hero-chip-dot" />
            AI-Powered · GPT-4o Pipeline · Async Processing
          </div>

          <h1 className="lp-h1">
            Literature review,<br />
            <em>done</em> in <span className="tl">minutes</span>
          </h1>

          <p className="lp-hero-sub">
            Paper Agent runs your research idea through a three-stage LLM pipeline —
            decomposing intent, generating optimized search queries, and scoring each
            paper on relevance. What used to take 40 hours now takes fifteen minutes.
          </p>

        </div>

        {/* Right — inline auth form */}
        <div className="lp-hero-right">
          <HeroAuthForm tab={authTab} setTab={setAuthTab} />
        </div>

        {/* Stats — full width below both columns */}
        <div className="lp-stats">
          <div className="lp-stat">
            <span className="lp-stat-n"><span className="lp-counter" data-n="40">40</span><span className="u">h</span></span>
            <span className="lp-stat-l">avg manual review</span>
          </div>
          <div className="lp-stat-div" />
          <div className="lp-stat">
            <span className="lp-stat-n tl"><span className="lp-counter" data-n="15">15</span><span className="u">m</span></span>
            <span className="lp-stat-l">with Paper Agent</span>
          </div>
          <div className="lp-stat-div" />
          <div className="lp-stat">
            <span className="lp-stat-n"><span className="lp-counter" data-n="100">100</span><span className="u">+</span></span>
            <span className="lp-stat-l">papers per project</span>
          </div>
          <div className="lp-stat-div" />
          <div className="lp-stat">
            <span className="lp-stat-n"><span className="u" style={{ fontSize: '1.6rem' }}>$</span><span>0.10</span></span>
            <span className="lp-stat-l">avg cost per review</span>
          </div>
        </div>
      </section>

      {/* ─── ILLUSTRATION ─── */}
      <section className="lp-illus-section lp-rev">
        <PipelineIllustration theme={theme} />
      </section>

      {/* ─── PIPELINE ─── */}
      <section id="pipeline" className="lp-pipeline">
        <div className="lp-sec-label">The Pipeline</div>
        <h2 className="lp-sec-h lp-rev">Three stages. <em>One verdict.</em></h2>
        <p className="lp-sec-p lp-rev">Your research idea flows through three specialized LLM stages, each building on the last to produce a complete literature analysis.</p>
        <div className="lp-pipe-wrap">
          <div className="lp-pipe-row">
            <div className="lp-pipe-card">
              <span className="lp-pipe-num">Stage 01 — Intent</span>
              <div className="lp-pipe-title">Intent Decomposition</div>
              <p className="lp-pipe-desc">Your research idea is parsed into structured components — problem statements, methodologies, domains, constraints, and contribution types.</p>
              <div className="lp-pipe-model"><svg width="8" height="8" viewBox="0 0 8 8"><circle cx="4" cy="4" r="4" fill="currentColor"/></svg> GPT-4o</div>
            </div>
            <div className="lp-pipe-node"><div className="lp-node-line up lp-ghost"/><div className="lp-node-c">1</div><div className="lp-node-line"/></div>
            <div />
          </div>
          <div className="lp-pipe-row">
            <div />
            <div className="lp-pipe-node"><div className="lp-node-line up"/><div className="lp-node-c">2</div><div className="lp-node-line"/></div>
            <div className="lp-pipe-card r">
              <span className="lp-pipe-num">Stage 02 — Queries</span>
              <div className="lp-pipe-title">Query Generation</div>
              <p className="lp-pipe-desc">Optimized Boolean search queries generated for Google Scholar, IEEE Xplore, ACM Digital Library, and arXiv. Expanded keyword lists and database-specific syntax.</p>
              <div className="lp-pipe-model"><svg width="8" height="8" viewBox="0 0 8 8"><circle cx="4" cy="4" r="4" fill="currentColor"/></svg> GPT-4o</div>
            </div>
          </div>
          <div className="lp-pipe-row">
            <div className="lp-pipe-card">
              <span className="lp-pipe-num">Stage 03 — Scoring</span>
              <div className="lp-pipe-title">Paper Scoring</div>
              <p className="lp-pipe-desc">Each candidate paper receives a C1 competitor score, C2 supporting score, semantic similarity, research gap analysis, and novelty assessment. Up to 100 papers in parallel.</p>
              <div className="lp-pipe-model"><svg width="8" height="8" viewBox="0 0 8 8"><circle cx="4" cy="4" r="4" fill="currentColor"/></svg> GPT-4o-mini</div>
            </div>
            <div className="lp-pipe-node"><div className="lp-node-line up"/><div className="lp-node-c">3</div><div className="lp-node-line lp-ghost"/></div>
            <div />
          </div>
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section id="features" className="lp-features">
        <div className="lp-sec-label">Capabilities</div>
        <h2 className="lp-sec-h lp-rev">Built for <em>serious</em> researchers</h2>
        <p className="lp-sec-p lp-rev">Every feature designed around the real workflow of academic literature review.</p>
        <div className="lp-feat-grid lp-rev">
          {features.map(f => (
            <div className="lp-feat" key={f.t}>
              <div className="lp-feat-ico">{f.ico}</div>
              <div className="lp-feat-t">{f.t}</div>
              <p className="lp-feat-d">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── SCORING ─── */}
      <section id="scoring" style={{ padding: '0 2.75rem' }}>
        <div className="lp-scoring">
          <div className="lp-score-l">
            <div className="lp-sec-label">Intelligence</div>
            <h2 className="lp-sec-h lp-rev">Know where every paper <em>stands</em></h2>
            <p className="lp-sec-p lp-rev">The C1/C2 dual-score system gives you an objective, consistent view of each paper's relationship to your work.</p>
            <div className="lp-score-rows lp-rev">
              <div className="lp-score-row-item">
                <div className="lp-sbadge c1">C1</div>
                <div><div className="lp-sinfo-t">Competitor Score</div><div className="lp-sinfo-d">How directly does this paper compete with your proposed work? High C1 papers need careful differentiation.</div></div>
              </div>
              <div className="lp-score-row-item">
                <div className="lp-sbadge c2">C2</div>
                <div><div className="lp-sinfo-t">Supporting Score</div><div className="lp-sinfo-d">How well does this paper validate or build toward your methodology? High C2 papers form your literature foundation.</div></div>
              </div>
            </div>
          </div>
          <div className="lp-paper-mock lp-rev d2">
            <div className="lp-mock-bar">
              <span className="lp-mock-tag">Paper Analysis</span>
              <div className="lp-mock-dots">
                <span style={{ background: '#E05555', opacity: 0.7 }} />
                <span style={{ background: '#C8A84B', opacity: 0.7 }} />
                <span style={{ background: '#00CEB4', opacity: 0.7 }} />
              </div>
            </div>
            <div className="lp-mock-body">
              <div className="lp-mock-title">Attention Is All You Need: Transformer Architecture for Neural Machine Translation</div>
              <div className="lp-mock-auth">Vaswani, A. et al. &nbsp;·&nbsp; NeurIPS 2017 &nbsp;·&nbsp; arXiv:1706.03762</div>
              <div className="lp-chips">
                <div className="lp-chip cp"><span className="lp-chip-lbl">Competitor C1</span><span className="lp-chip-val">82</span></div>
                <div className="lp-chip su"><span className="lp-chip-lbl">Supporting C2</span><span className="lp-chip-val">91</span></div>
              </div>
              <div className="lp-sim-bar">
                <span className="lp-sim-lbl">Semantic Similarity</span>
                <div className="lp-sim-track"><div className="lp-sim-fill" ref={simFillRef} /></div>
                <span className="lp-sim-val">0.73</span>
              </div>
              <div className="lp-gap-tags">
                {['gap: domain-specific fine-tuning', 'gap: low-resource languages', 'gap: efficiency at scale', 'novelty: medium'].map(t => (
                  <div className="lp-gap-tag" key={t}>{t}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── PRICING ─── */}
      <section id="pricing" className="lp-pricing">
        <div className="lp-sec-label">Pricing</div>
        <h2 className="lp-sec-h lp-rev">Pay only for what <em>you use</em></h2>
        <p className="lp-sec-p lp-rev">A transparent credit system. No subscriptions, no per-seat fees, no hidden costs.</p>
        <div className="lp-price-nums lp-rev">
          <div className="lp-price-stat"><span className="lp-price-n def">1,000</span><span className="lp-price-l">Credits per $1 USD</span></div>
          <div className="lp-price-div" />
          <div className="lp-price-stat"><span className="lp-price-n gold">~100</span><span className="lp-price-l">Credits per full project</span></div>
          <div className="lp-price-div" />
          <div className="lp-price-stat"><span className="lp-price-n tl">100</span><span className="lp-price-l">Free credits on signup</span></div>
        </div>
        <div className="lp-ops-grid lp-rev">
          {ops.map(op => (
            <div className="lp-op" key={op.t}>
              <span className="lp-op-ico">{op.ico}</span>
              <div className="lp-op-t">{op.t}</div>
              <div className="lp-op-d">{op.d}</div>
              <div className="lp-op-cost">{op.cost}</div>
            </div>
          ))}
        </div>
        <div className="lp-free-pill lp-rev">
          <strong>Start free.</strong>&nbsp; New accounts get 100 credits — enough for a complete project with 10 papers, no card required.
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="lp-cta">
        <h2 className="lp-cta-h lp-rev">Stop spending weeks on<br />what takes <em>minutes.</em></h2>
        <p className="lp-cta-p lp-rev">Join researchers who have replaced manual literature review with precision AI analysis.</p>
        <div className="lp-cta-btns lp-rev">
          <button className="btn-cta" onClick={() => { setAuthTab('signup'); scrollToTop(); }}>Create your first project →</button>
        </div>
        <div className="lp-cta-note lp-rev d1">No credit card required · 100 free credits on signup · Cancel anytime</div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="lp-footer">
        <div className="lp-foot-logo">
          <div className="lp-logo-mark" style={{ width: 28, height: 28, color: '#06060C' }}><BookIcon size={16} /></div>
          Paper Agent
        </div>
        <ul className="lp-foot-links">
          <li><a>Documentation</a></li><li><a>API Reference</a></li>
          <li><a>Privacy</a></li><li><a>Terms</a></li><li><a>Contact</a></li>
        </ul>
        <div className="lp-foot-copy">© 2025 Paper Agent. All rights reserved.</div>
      </footer>
    </div>
  );
}
