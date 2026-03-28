import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { tokens, ACCENT, FONTS } from '../lib/theme';
import { EyeIcon } from '../components/ui';

const NAV_ITEMS = [
  {
    path: '/dashboard', label: 'Dashboard',
    icon: (c: string) => (
      <svg viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4.5 h-4.5">
        <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/>
        <rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>
      </svg>
    ),
  },
  {
    path: '/diagnosis', label: 'New Screening', badge: 'New',
    icon: (c: string) => (
      <svg viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" className="w-4.5 h-4.5">
        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35M11 8v6M8 11h6"/>
      </svg>
    ),
  },
  {
    path: '/history', label: 'History',
    icon: (c: string) => (
      <svg viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" className="w-4.5 h-4.5">
        <path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="9"/>
      </svg>
    ),
  },
];

const PAGE_LABELS: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/diagnosis': 'New Screening',
  '/history':   'Screening History',
  '/results':   'Analysis Results',
};

const getInitials = (name?: string) =>
  name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'U';

const AVATAR_GRADS = [
  ['#4FACFE', '#7C6FFF'], ['#43E97B', '#38F9D7'],
  ['#F093FB', '#F5576C'], ['#FFA051', '#FF6B35'],
];

/* ─── Sidebar ─────────────────────────────────────────────────────────────── */
const Sidebar = ({ onClose }: { onClose?: () => void }) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const t = tokens(isDark);

  const initials = getInitials(user?.fullName);
  const [g1, g2] = AVATAR_GRADS[(user?.fullName?.charCodeAt(0) || 0) % AVATAR_GRADS.length];

  // Sidebar is always dark (navy) in both modes now
  const sideText    = 'rgba(255,255,255,0.92)';
  const sideSub     = 'rgba(255,255,255,0.52)';
  const sideBorder  = 'rgba(255,255,255,0.10)';
  const sideHover   = 'rgba(255,255,255,0.09)';
  const sideActiveBg= 'rgba(79,172,254,0.18)';

  return (
    <div className="flex flex-col h-full relative overflow-hidden transition-colors duration-300"
      style={{ background: t.sidebarBg, borderRight: `1px solid ${sideBorder}` }}>

      {/* ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-16 -right-8 w-40 h-40 rounded-full opacity-[0.07]"
          style={{ background: 'radial-gradient(circle,#4FACFE,transparent)' }}/>
        <div className="absolute bottom-4 -left-6 w-32 h-32 rounded-full opacity-[0.05]"
          style={{ background: 'radial-gradient(circle,#7C6FFF,transparent)' }}/>
      </div>

      {/* Logo */}
      <div className="px-5 py-5 relative" style={{ borderBottom: `1px solid ${sideBorder}` }}>
        <Link to="/dashboard" className="flex items-center gap-3 group" onClick={onClose}>
          <div className="w-9 h-9 shrink-0 group-hover:scale-105 transition-transform duration-200">
            <EyeIcon />
          </div>
          <div>
            <div className="flex items-center">
              <span className="text-[15px] font-bold" style={{ color: sideText }}>EyeCare</span>
              <span className="text-[15px] font-bold"
                style={{ background: ACCENT.gradientText, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>+</span>
            </div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.15em]" style={{ color: sideSub }}>DR Screening AI</p>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto relative">
        <p className="text-[9px] font-bold uppercase tracking-[0.18em] px-3 mb-3" style={{ color: sideSub }}>Navigation</p>
        {NAV_ITEMS.map(item => {
          const isActive = location.pathname === item.path;
          const ic = isActive ? ACCENT.blue : sideSub;
          return (
            <Link key={item.path} to={item.path} onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 relative"
              style={{
                color:      isActive ? sideText : sideSub,
                background: isActive ? sideActiveBg : 'transparent',
                boxShadow:  isActive ? 'inset 0 0 0 1px rgba(79,172,254,0.22)' : 'none',
              }}
              onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = sideHover; }}
              onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}>
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.75 h-5 rounded-r-full"
                  style={{ background: ACCENT.gradient }}/>
              )}
              <span>{item.icon(ic)}</span>
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full text-white"
                  style={{ background: ACCENT.gradient }}>
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Theme toggle */}
      <div className="px-4 pb-2 relative">
        <button onClick={toggleTheme}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200"
          style={{ background: 'rgba(255,255,255,0.07)', border: `1px solid ${sideBorder}`, color: sideText }}>
          <div className="flex items-center gap-2.5">
            {isDark
              ? <svg viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" className="w-3.5 h-3.5"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
              : <svg viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="2" strokeLinecap="round" className="w-3.5 h-3.5"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            }
            <span>{isDark ? 'Switch to Light' : 'Switch to Dark'}</span>
          </div>
          <div className="w-9 h-5 rounded-full relative flex items-center px-0.5 transition-all duration-300"
            style={{ background: isDark ? 'rgba(99,102,241,0.5)' : 'rgba(79,172,254,0.4)' }}>
            <div className="w-4 h-4 rounded-full shadow transition-transform duration-300"
              style={{ background: isDark ? '#818CF8' : '#4FACFE', transform: isDark ? 'translateX(0)' : 'translateX(16px)' }}/>
          </div>
        </button>
      </div>

      {/* User */}
      <div className="px-3 py-3 relative" style={{ borderTop: `1px solid ${sideBorder}` }}>
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
          style={{ background: 'rgba(255,255,255,0.06)', border: `1px solid ${sideBorder}` }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-[11px] font-bold shrink-0"
            style={{ background: `linear-gradient(135deg,${g1},${g2})` }}>
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate" style={{ color: sideText }}>{user?.fullName || 'User'}</p>
            <p className="text-[10px] truncate" style={{ color: sideSub }}>{user?.email}</p>
          </div>
          <button onClick={logout} title="Logout"
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 shrink-0"
            style={{ color: sideSub }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color='#EF4444'; (e.currentTarget as HTMLElement).style.background='rgba(239,68,68,0.15)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color=sideSub; (e.currentTarget as HTMLElement).style.background='transparent'; }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-3.5 h-3.5">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── TopBar ──────────────────────────────────────────────────────────────── */
const TopBar = ({ onHamburger }: { onHamburger: () => void }) => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const location = useLocation();
  const t = tokens(isDark);

  const pageTitle = PAGE_LABELS[location.pathname] || 'EyeCare+';
  const initials  = getInitials(user?.fullName);
  const [g1, g2]  = AVATAR_GRADS[(user?.fullName?.charCodeAt(0) || 0) % AVATAR_GRADS.length];
  const today = new Date().toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' });

  // ✅ Both dark and light now use t.topbarBg (which equals sidebarBg in light mode)
  const barBg   = t.topbarBg;
  const barText = 'rgba(255,255,255,0.95)';
  const barSub  = 'rgba(255,255,255,0.60)';
  const btnBg   = 'rgba(255,255,255,0.09)';
  const btnHov  = 'rgba(255,255,255,0.15)';
  const border  = 'rgba(255,255,255,0.10)';

  return (
    <header className="fixed top-0 right-0 left-0 md:left-56 z-30 h-15 flex items-center px-5 gap-3 transition-colors duration-300"
      style={{ background: barBg, borderBottom: `1px solid ${border}`, backdropFilter: 'blur(20px)', fontFamily: FONTS }}>

      {/* Hamburger */}
      <button onClick={onHamburger}
        className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.25 rounded-xl shrink-0 transition-all duration-200"
        style={{ background: btnBg }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = btnHov}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = btnBg}>
        <span className="w-4 h-0.5 rounded-full" style={{ background: barText }}/>
        <span className="w-3 h-0.5 rounded-full" style={{ background: barSub }}/>
        <span className="w-4 h-0.5 rounded-full" style={{ background: barText }}/>
      </button>

      {/* Title (desktop) */}
      <div className="hidden md:block flex-1">
        <h2 className="text-[15px] font-bold" style={{ color: barText }}>{pageTitle}</h2>
      </div>

      {/* Mobile center logo */}
      <div className="md:hidden flex-1 flex justify-center">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6"><EyeIcon /></div>
          <span className="text-sm font-bold" style={{ color: barText }}>
            EyeCare<span style={{ background: ACCENT.gradientText, WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>+</span>
          </span>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2 ml-auto">
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium"
          style={{ background: btnBg, color: barSub }}>
          <svg viewBox="0 0 24 24" fill="none" stroke={ACCENT.blue} strokeWidth="2" strokeLinecap="round" className="w-3.5 h-3.5">
            <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
          </svg>
          {today}
        </div>

        <button className="w-9 h-9 flex items-center justify-center rounded-xl transition-all duration-200 relative"
          style={{ background: btnBg, color: barSub }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = btnHov; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = btnBg; }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
            style={{ background: ACCENT.blue, border: '1.5px solid rgba(26,47,78,0.8)' }}/>
        </button>

        <div className="w-px h-5" style={{ background: border }}/>

        <div className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl cursor-default transition-all duration-200"
          style={{ background: btnBg }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = btnHov}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = btnBg}>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-bold shrink-0"
            style={{ background: `linear-gradient(135deg,${g1},${g2})` }}>
            {initials}
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold leading-tight" style={{ color: barText }}>{user?.fullName?.split(' ')[0] || 'User'}</p>
            <p className="text-[9px] leading-tight" style={{ color: barSub }}>user</p>
          </div>
        </div>
      </div>
    </header>
  );
};

/* ─── Navbar (export) ─────────────────────────────────────────────────────── */
const Navbar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { isDark } = useTheme();
  const location = useLocation();
  useEffect(() => { setDrawerOpen(false); }, [location.pathname]);

  return (
    <>
      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-56 z-40 no-print" style={{ fontFamily: FONTS }}>
        <Sidebar />
      </aside>
      <TopBar onHamburger={() => setDrawerOpen(true)} />
      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 backdrop-blur-sm"
            style={{ background: isDark ? 'rgba(0,0,0,0.65)' : 'rgba(0,0,0,0.4)' }}
            onClick={() => setDrawerOpen(false)}/>
          <div className="relative w-60 h-full" style={{ animation: 'slideInLeft 0.22s cubic-bezier(.16,1,.3,1)' }}>
            <Sidebar onClose={() => setDrawerOpen(false)} />
            <button onClick={() => setDrawerOpen(false)}
              className="absolute top-4 right-3 w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(239,68,68,0.12)', color: '#EF4444' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5">
                <path d="M18 6 6 18M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>
      )}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Sora:wght@600;700;800&display=swap');
        @keyframes slideInLeft{from{transform:translateX(-100%);opacity:0}to{transform:translateX(0);opacity:1}}
      `}</style>
    </>
  );
};

export default Navbar;