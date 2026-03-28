import { useTheme } from '../context/ThemeContext';

const Footer = () => {
  const { isDark } = useTheme();
  const year   = new Date().getFullYear();
  const border = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const muted  = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(26,37,55,0.32)';
  const dimmer = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(26,37,55,0.18)';

  return (
    <footer
      className="no-print mt-8 py-5 px-5 md:px-8"
      style={{ borderTop: `1px solid ${border}`, fontFamily: "'DM Sans','Sora',sans-serif" }}
    >
      <div className="max-w-5xl mx-auto flex items-center justify-center gap-2.5">

        <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" style={{ opacity: 0.5 }}>
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
            stroke={isDark ? '#4FACFE' : '#1A2F4E'} strokeWidth="1.5" strokeLinecap="round"/>
          <circle cx="12" cy="12" r="3"
            stroke={isDark ? '#4FACFE' : '#1A2F4E'} strokeWidth="1.5"/>
        </svg>
        <span className="text-xs font-semibold" style={{ color: muted }}>EyeCare+</span>
        <span className="text-xs" style={{ color: dimmer }}>·</span>
        <span className="text-xs" style={{ color: dimmer }}>DR Screening AI</span>
        <span className="text-xs" style={{ color: dimmer }}>·</span>
        <span className="text-[11px]" style={{ color: dimmer }}>© {year} EyeCare+</span>

      </div>
    </footer>
  );
};

export default Footer;