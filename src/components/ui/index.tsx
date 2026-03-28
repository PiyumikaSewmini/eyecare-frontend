import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { tokens, ACCENT, SEVERITY, FONTS } from '../../lib/theme';

// ─── Card ─────────────────────────────────────────────────────────────────────
export const Card = ({
  children, className = '', style = {},
}: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) => {
  const { isDark } = useTheme();
  const t = tokens(isDark);
  return (
    <div className={`rounded-2xl border ${className}`}
      style={{ background: t.cardBg, borderColor: t.cardBorder, ...style }}>
      {children}
    </div>
  );
};

// ─── InnerCard ────────────────────────────────────────────────────────────────
export const InnerCard = ({
  children, className = '', style = {},
}: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) => {
  const { isDark } = useTheme();
  const t = tokens(isDark);
  return (
    <div className={`rounded-xl border ${className}`}
      style={{ background: t.inner, borderColor: t.innerBorder, ...style }}>
      {children}
    </div>
  );
};

// ─── SectionHeader ────────────────────────────────────────────────────────────
export const SectionHeader = ({
  eyebrow, title, subtitle,
}: { eyebrow?: string; title: string; subtitle?: string }) => {
  const { isDark } = useTheme();
  const t = tokens(isDark);
  return (
    <div className="mb-2">
      {eyebrow && (
        <div className="flex items-center gap-2 mb-1">
          <div className="w-1 h-5 rounded-full" style={{ background: ACCENT.gradient }}/>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: t.subtext }}>{eyebrow}</p>
        </div>
      )}
      <h1 className="text-2xl md:text-3xl font-bold" style={{ color: t.text, fontFamily: "'Sora',sans-serif" }}>{title}</h1>
      {subtitle && <p className="text-sm mt-1" style={{ color: t.subtext }}>{subtitle}</p>}
    </div>
  );
};

// ─── StatCard ─────────────────────────────────────────────────────────────────
export const StatCard = ({
  label, value, sub, accentBg = false, severityKey,
}: {
  label: string; value: React.ReactNode; sub?: string;
  accentBg?: boolean; severityKey?: number;
}) => {
  const { isDark } = useTheme();
  const t = tokens(isDark);
  const sev = severityKey !== undefined ? SEVERITY[severityKey] : null;

  const bg     = sev ? sev.bg     : (accentBg ? (isDark ? 'linear-gradient(135deg,rgba(79,172,254,0.13),rgba(124,111,255,0.09))' : 'linear-gradient(135deg,rgba(79,172,254,0.09),rgba(124,111,255,0.05))') : t.cardBg);
  const border = sev ? sev.ring   : (accentBg ? (isDark ? 'rgba(79,172,254,0.24)' : 'rgba(79,172,254,0.22)') : t.cardBorder);

  return (
    <div className="rounded-2xl p-5 border relative overflow-hidden" style={{ background: bg, borderColor: border }}>
      <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: t.subtext }}>{label}</p>
      <div className="text-3xl font-bold" style={{ color: sev ? sev.color : t.text, fontFamily: "'Sora',sans-serif" }}>
        {value}
      </div>
      {sub && <p className="text-[11px] mt-1" style={{ color: sev ? sev.color : 'rgba(79,172,254,0.75)' }}>{sub}</p>}
    </div>
  );
};

// ─── Spinner ──────────────────────────────────────────────────────────────────
export const Spinner = () => (
  <div className="relative w-12 h-12">
    <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#4FACFE] animate-spin"/>
    <div className="absolute inset-2 rounded-full border-2 border-transparent border-b-[#7C6FFF] animate-spin"
      style={{ animationDirection: 'reverse', animationDuration: '0.75s' }}/>
  </div>
);

// ─── LoadingScreen ────────────────────────────────────────────────────────────
export const LoadingScreen = ({ text = 'Loading…' }: { text?: string }) => {
  const { isDark } = useTheme();
  const t = tokens(isDark);
  return (
    <div className="md:ml-56 pt-15 min-h-screen flex items-center justify-center" style={{ background: t.pageBg }}>
      <div className="flex flex-col items-center gap-4">
        <Spinner />
        <p className="text-sm font-medium" style={{ color: t.subtext }}>{text}</p>
      </div>
    </div>
  );
};

// ─── ErrorBanner ──────────────────────────────────────────────────────────────
export const ErrorBanner = ({ message }: { message: string }) => (
  <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-red-500/20 mb-4"
    style={{ background: 'rgba(239,68,68,0.08)' }}>
    <div className="w-4 h-4 rounded-full bg-red-500/20 flex items-center justify-center shrink-0">
      <span className="text-red-400 text-[10px] font-bold">!</span>
    </div>
    <p className="text-sm text-red-400 font-medium">{message}</p>
  </div>
);

// ─── SeverityBadge ────────────────────────────────────────────────────────────
export const SeverityBadge = ({ severity }: { severity: number }) => {
  const sev = SEVERITY[severity] ?? SEVERITY[0];
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold"
      style={{ background: sev.bg, color: sev.color, border: `1px solid ${sev.ring}` }}>
      <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: sev.color }}/>
      {sev.label}
    </span>
  );
};

// ─── Divider ──────────────────────────────────────────────────────────────────
export const Divider = () => {
  const { isDark } = useTheme();
  const t = tokens(isDark);
  return <div className="flex items-center gap-3 my-5">
    <div className="flex-1 h-px" style={{ background: t.divider }}/>
    <p className="text-xs" style={{ color: t.subtext }}>or</p>
    <div className="flex-1 h-px" style={{ background: t.divider }}/>
  </div>;
};

// ─── PrimaryButton ────────────────────────────────────────────────────────────
export const PrimaryButton = ({
  children, onClick, type = 'button', disabled = false, loading = false, fullWidth = false, className = '',
}: {
  children: React.ReactNode; onClick?: () => void; type?: 'button'|'submit'|'reset';
  disabled?: boolean; loading?: boolean; fullWidth?: boolean; className?: string;
}) => (
  <button type={type} onClick={onClick} disabled={disabled || loading}
    className={`${fullWidth ? 'w-full' : ''} flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    style={{ background: loading ? 'rgba(79,172,254,0.35)' : ACCENT.primaryBtn }}>
    {loading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>}
    {children}
  </button>
);

// ─── SecondaryButton ──────────────────────────────────────────────────────────
export const SecondaryButton = ({
  children, onClick, className = '',
}: { children: React.ReactNode; onClick?: () => void; className?: string }) => {
  const { isDark } = useTheme();
  const t = tokens(isDark);
  return (
    <button onClick={onClick}
      className={`flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl text-sm font-semibold transition-all duration-200 border hover:opacity-80 ${className}`}
      style={{ background: t.cardBg, borderColor: t.cardBorder, color: t.subtext }}>
      {children}
    </button>
  );
};

// ─── FormInput ────────────────────────────────────────────────────────────────
export const FormInput = ({
  label, name, type = 'text', value, onChange, placeholder, required = false,
  error, unit, step, min, max,
}: {
  label: string; name: string; type?: string; value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string; required?: boolean; error?: string;
  unit?: string; step?: string; min?: string; max?: string;
}) => {
  const { isDark } = useTheme();
  const t = tokens(isDark);
  return (
    <div>
      <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5"
        style={{ color: t.labelText }}>
        {label}{required && <span style={{ color: ACCENT.blue }}> *</span>}
      </label>
      <div className="relative">
        <input name={name} type={type} value={value} onChange={onChange}
          placeholder={placeholder} step={step} min={min} max={max}
          className={`w-full rounded-xl outline-none transition-all duration-200 text-sm font-family-inherit ${error ? 'border-red-500/50' : ''}`}
          style={{
            background: t.inputBg,
            border: `1.5px solid ${error ? 'rgba(239,68,68,0.48)' : t.inputBorder}`,
            padding: `10px ${unit ? '50px' : '14px'} 10px 14px`,
            color: t.text,
            fontSize: '13px',
            fontFamily: FONTS,
          }}
          onFocus={e => {
            if (!error) {
              e.target.style.borderColor = 'rgba(79,172,254,0.55)';
              e.target.style.background = isDark ? 'rgba(79,172,254,0.07)' : 'rgba(79,172,254,0.04)';
              e.target.style.boxShadow = '0 0 0 3px rgba(79,172,254,0.1)';
            }
          }}
          onBlur={e => {
            e.target.style.borderColor = error ? 'rgba(239,68,68,0.48)' : t.inputBorder;
            e.target.style.background = t.inputBg;
            e.target.style.boxShadow = 'none';
          }}
        />
        {unit && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium pointer-events-none px-1.5 py-0.5 rounded-md"
            style={{ color: t.subtext, background: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(30,77,140,0.07)' }}>
            {unit}
          </span>
        )}
      </div>
      {error && <p className="text-xs text-red-400 mt-1 flex items-center gap-1">⚠ {error}</p>}
    </div>
  );
};

// ─── AuthInput ────────────────────────────────────────────────────────────────
export const AuthInput = ({
  label, name, type = 'text', value, onChange, placeholder, error,
  rightEl,
}: {
  label: string; name: string; type?: string; value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string; error?: string; rightEl?: React.ReactNode;
}) => {
  const { isDark } = useTheme();
  const t = tokens(isDark);
  return (
    <div>
      <label className="block text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: t.labelText }}>
        {label}
      </label>
      <div className="relative">
        <input name={name} type={type} value={value} onChange={onChange}
          placeholder={placeholder}
          style={{
            width: '100%', background: t.inputBg,
            border: `1.5px solid ${error ? 'rgba(239,68,68,0.48)' : t.inputBorder}`,
            borderRadius: '12px', padding: `11px ${rightEl ? '40px' : '14px'} 11px 14px`,
            color: t.text, fontSize: '14px', fontFamily: FONTS, outline: 'none', transition: 'all 0.2s',
          }}
          onFocus={e => {
            if (!error) {
              e.target.style.borderColor = 'rgba(79,172,254,0.55)';
              e.target.style.background = isDark ? 'rgba(79,172,254,0.07)' : 'rgba(79,172,254,0.04)';
              e.target.style.boxShadow = '0 0 0 3px rgba(79,172,254,0.1)';
            }
          }}
          onBlur={e => {
            e.target.style.borderColor = error ? 'rgba(239,68,68,0.48)' : t.inputBorder;
            e.target.style.background = t.inputBg;
            e.target.style.boxShadow = 'none';
          }}
        />
        {rightEl && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: t.subtext }}>
            {rightEl}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-red-400/70 mt-1.5">{error}</p>}
    </div>
  );
};

// ─── EyeLogo ──────────────────────────────────────────────────────────────────
export const EyeLogo = ({ className = 'w-full h-full' }: { className?: string }) => (
  <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="elg" x1="0" y1="0" x2="60" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4FACFE"/><stop offset="100%" stopColor="#7C6FFF"/>
      </linearGradient>
    </defs>
    <path d="M6 30C12 16 21 9 30 9s18 7 24 21c-6 14-15 21-24 21S12 44 6 30Z"
      stroke="url(#elg)" strokeWidth="2.5" fill="none"/>
    <circle cx="30" cy="30" r="10" stroke="url(#elg)" strokeWidth="2" fill="none" opacity="0.4"/>
    <circle cx="30" cy="30" r="5.5" fill="url(#elg)"/>
    <circle cx="33.5" cy="26.5" r="2" fill="white" opacity="0.7"/>
  </svg>
);

// ─── EyeIcon (40×40 version for sidebar) ─────────────────────────────────────
export const EyeIcon = ({ className = 'w-full h-full' }: { className?: string }) => (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="eig" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4FACFE"/><stop offset="100%" stopColor="#7C6FFF"/>
      </linearGradient>
    </defs>
    <path d="M4 20C8 10 15 6 20 6C25 6 32 10 36 20C32 30 25 34 20 34C15 34 8 30 4 20Z"
      fill="url(#eig)" opacity="0.12"/>
    <path d="M4 20C8 10 15 6 20 6C25 6 32 10 36 20C32 30 25 34 20 34C15 34 8 30 4 20Z"
      stroke="url(#eig)" strokeWidth="2" fill="none"/>
    <circle cx="20" cy="20" r="7.5" stroke="url(#eig)" strokeWidth="1.5" fill="none" opacity="0.5"/>
    <circle cx="20" cy="20" r="4" fill="url(#eig)"/>
    <circle cx="22" cy="18" r="1.2" fill="white" opacity="0.85"/>
  </svg>
);

// ─── PageWrapper ──────────────────────────────────────────────────────────────
export const PageWrapper = ({
  children, maxWidth = 'max-w-5xl',
}: { children: React.ReactNode; maxWidth?: string }) => {
  const { isDark } = useTheme();
  const t = tokens(isDark);
  return (
    <div className="md:ml-56 pt-15 min-h-screen transition-colors duration-300"
      style={{ background: t.pageBg, fontFamily: FONTS }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Sora:wght@600;700;800&display=swap');
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        .fu{animation:fadeUp 0.45s cubic-bezier(.16,1,.3,1) both}
        .fu1{animation-delay:.06s}.fu2{animation-delay:.12s}.fu3{animation-delay:.18s}
        .fu4{animation-delay:.24s}.fu5{animation-delay:.30s}.fu6{animation-delay:.36s}.fu7{animation-delay:.42s}
      `}</style>
      <div className={`px-5 md:px-8 py-7 ${maxWidth} mx-auto`}>
        {children}
      </div>
    </div>
  );
};

// ─── Global font import (use in App root once) ────────────────────────────────
export const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Sora:wght@600;700;800&display=swap');
    *{box-sizing:border-box}
    body{margin:0;font-family:'DM Sans',sans-serif}
    @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
    .fu{animation:fadeUp 0.45s cubic-bezier(.16,1,.3,1) both}
    .fu1{animation-delay:.06s}.fu2{animation-delay:.12s}.fu3{animation-delay:.18s}
    .fu4{animation-delay:.24s}.fu5{animation-delay:.30s}.fu6{animation-delay:.36s}.fu7{animation-delay:.42s}
  `}</style>
);