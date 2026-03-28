import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const EyeLogo = () => (
  <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
    <defs>
      <linearGradient id="hg1" x1="0" y1="0" x2="60" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4FACFE"/>
        <stop offset="100%" stopColor="#7C6FFF"/>
      </linearGradient>
    </defs>
    <path d="M6 30C12 16 21 9 30 9s18 7 24 21c-6 14-15 21-24 21S12 44 6 30Z"
      stroke="url(#hg1)" strokeWidth="2.5" fill="none"/>
    <circle cx="30" cy="30" r="10" stroke="url(#hg1)" strokeWidth="2" fill="none" opacity="0.4"/>
    <circle cx="30" cy="30" r="5.5" fill="url(#hg1)"/>
    <circle cx="33.5" cy="26.5" r="2" fill="white" opacity="0.7"/>
  </svg>
);

const steps = [
  { n: 1, title: 'Upload Image', desc: 'Take or upload a clear retinal fundus photograph' },
  { n: 2, title: 'Enter Medical Info', desc: 'Provide age, HbA1c and optional clinical data' },
  { n: 3, title: 'Get Results', desc: 'Receive instant AI analysis and recommendations', accent: true },
];

const features = [
  { icon: '⚡', title: 'Instant Results', desc: 'Get your screening results in seconds with our GPU-powered AI' },
  { icon: '🧠', title: 'AI-Powered', desc: 'Deep learning model trained on hundreds of thousands of retinal images' },
  { icon: '📊', title: '5-Stage Classification', desc: 'Detailed severity levels from healthy to advanced proliferative DR' },
  { icon: '🔬', title: 'Clinical Integration', desc: 'Combines image analysis with patient medical data for accuracy' },
  { icon: '📱', title: 'Mobile Friendly', desc: 'Works seamlessly on smartphones and tablets' },
  { icon: '✅', title: 'Explainable AI', desc: 'Understand why the AI made its decision with factor analysis' },
];

const HomePage = () => {
  const { isDark, toggleTheme } = useTheme();

  const pageBg    = isDark ? '#0D1A2D' : '#F4F7FC';
  const text      = isDark ? 'rgba(255,255,255,0.85)' : '#1A2537';
  const subtext   = isDark ? 'rgba(255,255,255,0.38)' : 'rgba(26,37,55,0.48)';
  const cardBg    = isDark ? 'rgba(255,255,255,0.03)' : '#FFFFFF';
  const cardBorder= isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';
  const navBg     = isDark ? 'rgba(13,26,45,0.92)' : 'rgba(244,247,252,0.92)';
  const navBorder = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';

  return (
    <div className="min-h-screen transition-colors duration-300" style={{ background: pageBg, color: text, fontFamily: "'DM Sans','Sora',sans-serif" }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Sora:wght@600;700;800&display=swap');
        @keyframes fadeUp { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        .fu { animation: fadeUp 0.65s cubic-bezier(.16,1,.3,1) both; }
        .fu1{animation-delay:.1s} .fu2{animation-delay:.2s} .fu3{animation-delay:.3s}
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
        .float { animation: float 4s ease-in-out infinite; }
      `}</style>

      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-175 h-87.5 rounded-full opacity-[0.07]"
          style={{ background: 'radial-gradient(ellipse,#4FACFE,transparent 60%)' }}/>
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-[0.05]"
          style={{ background: 'radial-gradient(circle,#7C6FFF,transparent 70%)' }}/>
        <div className="absolute inset-0 opacity-[0.025]"
          style={{ backgroundImage: 'linear-gradient(rgba(79,172,254,0.4) 1px,transparent 1px),linear-gradient(90deg,rgba(79,172,254,0.4) 1px,transparent 1px)', backgroundSize: '64px 64px' }}/>
      </div>

      {/* Nav */}
      <nav className="sticky top-0 z-20 flex items-center justify-between px-6 md:px-12 py-4 border-b backdrop-blur-xl"
        style={{ background: navBg, borderColor: navBorder }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8"><EyeLogo /></div>
          <span className="text-base font-bold" style={{ color: text }}>
            EyeCare<span style={{ background: 'linear-gradient(90deg,#4FACFE,#7C6FFF)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>+</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button onClick={toggleTheme}
            className="w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-200 mr-2"
            style={{ background: cardBg, border: `1px solid ${cardBorder}`, color: subtext }}>
            {isDark
              ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-3.5 h-3.5"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
              : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-3.5 h-3.5"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            }
          </button>
          <Link to="/login" className="text-sm font-medium px-4 py-2 rounded-xl transition-colors" style={{ color: subtext }}>Sign In</Link>
          <Link to="/register"
            className="text-sm font-bold text-white px-4 py-2 rounded-xl transition-all hover:opacity-90"
            style={{ background: 'linear-gradient(135deg,#0369a1,#4338ca)' }}>
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 text-center px-6 py-12 md:py-16">
        <div className="fu float mb-6">
          <div className="w-20 h-20 mx-auto"><EyeLogo /></div>
        </div>

        <div className="fu fu1 inline-flex items-center gap-2 px-4 py-2 rounded-full border mb-6"
          style={{ background: 'rgba(79,172,254,0.07)', borderColor: 'rgba(79,172,254,0.2)' }}>
          <div className="w-1.5 h-1.5 rounded-full bg-[#4FACFE] animate-pulse"/>
          <span className="text-xs font-semibold tracking-wide" style={{ color: 'rgba(79,172,254,0.85)' }}>AI-Powered Diabetic Retinopathy Screening</span>
        </div>

        <h1 className="fu fu2 text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight max-w-4xl mx-auto"
          style={{ fontFamily: "'Sora',sans-serif", color: text }}>
          Protect Your
          <span style={{ background: 'linear-gradient(90deg,#4FACFE,#9B8FFF)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}> Vision </span>
          with AI
        </h1>
        <p className="fu fu3 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed" style={{ color: subtext }}>
          Fast, accurate retinopathy screening in seconds. Upload a retinal image and get instant AI-powered analysis.
        </p>

        <div className="fu flex flex-col sm:flex-row items-center justify-center gap-3" style={{ animationDelay:'0.35s' }}>
          <Link to="/diagnosis"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-base font-bold text-white transition-all hover:opacity-90 hover:scale-[1.02]"
            style={{ background: 'linear-gradient(135deg,#0369a1,#4338ca)', boxShadow: '0 8px 28px rgba(79,172,254,0.2)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-5 h-5">
              <path d="M13 7l5 5-5 5M6 12h12"/>
            </svg>
            Start Free Screening
          </Link>
          <Link to="/login"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-base font-medium transition-all border"
            style={{ color: subtext, background: cardBg, borderColor: cardBorder }}>
            Sign In
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="relative z-10 px-6 md:px-12 pb-16">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-4">
          {[
            { val: '463M', label: 'People with diabetes' },
            { val: '1 in 3', label: 'Develop retinopathy' },
            { val: '95%', label: 'Preventable if detected early', accent: true },
          ].map(({ val, label, accent }) => (
            <div key={label} className="rounded-2xl p-5 md:p-7 text-center border shadow-sm"
              style={{ background: cardBg, borderColor: cardBorder }}>
              <p className="text-2xl md:text-4xl font-bold mb-1"
                style={accent
                  ? { background:'linear-gradient(90deg,#4FACFE,#7C6FFF)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', fontFamily:"'Sora',sans-serif" }
                  : { color:'#4FACFE', fontFamily:"'Sora',sans-serif" }}>
                {val}
              </p>
              <p className="text-xs md:text-sm" style={{ color: subtext }}>{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 px-6 md:px-12 py-16 border-t" style={{ borderColor: cardBorder }}>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'rgba(79,172,254,0.65)' }}>How It Works</p>
            <h2 className="text-3xl md:text-4xl font-bold" style={{ color: text, fontFamily:"'Sora',sans-serif" }}>Results in 3 Simple Steps</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step, i) => (
              <div key={step.n} className="relative">
                <div className="rounded-2xl p-6 border transition-all duration-200 hover:shadow-md"
                  style={{ background: step.accent ? 'rgba(79,172,254,0.06)' : cardBg, borderColor: step.accent ? 'rgba(79,172,254,0.22)' : cardBorder }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold text-white mb-4"
                    style={{ background: step.accent ? 'linear-gradient(135deg,#4FACFE,#7C6FFF)' : (isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)'), color: step.accent ? '#fff' : subtext }}>
                    {step.n}
                  </div>
                  <h3 className="text-sm font-bold mb-2" style={{ color: text }}>{step.title}</h3>
                  <p className="text-xs leading-relaxed" style={{ color: subtext }}>{step.desc}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="hidden md:flex absolute top-1/2 -right-3 -translate-y-1/2 z-10 w-6 h-6 items-center justify-center">
                    <svg viewBox="0 0 24 24" fill="none" stroke={subtext} strokeWidth="2" strokeLinecap="round" className="w-4 h-4">
                      <path d="M5 12h14M13 6l6 6-6 6"/>
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-6 md:px-12 py-16 border-t" style={{ borderColor: cardBorder }}>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'rgba(79,172,254,0.65)' }}>Capabilities</p>
            <h2 className="text-3xl md:text-4xl font-bold" style={{ color: text, fontFamily:"'Sora',sans-serif" }}>Why EyeCare+?</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f) => (
              <div key={f.title} className="rounded-2xl p-5 border transition-all duration-200 hover:shadow-md"
                style={{ background: cardBg, borderColor: cardBorder }}>
                <div className="text-2xl mb-3">{f.icon}</div>
                <h3 className="text-sm font-bold mb-1.5" style={{ color: text }}>{f.title}</h3>
                <p className="text-xs leading-relaxed" style={{ color: subtext }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 px-6 md:px-12 py-16 border-t" style={{ borderColor: cardBorder }}>
        <div className="max-w-2xl mx-auto text-center">
          <div className="rounded-2xl p-10 border relative overflow-hidden"
            style={{ background: cardBg, borderColor: cardBorder }}>
            <div className="absolute inset-0 opacity-[0.04]"
              style={{ background: 'radial-gradient(circle at 50% 0%,#4FACFE,transparent 70%)' }}/>
            <div className="relative">
              <div className="w-12 h-12 mx-auto mb-5"><EyeLogo /></div>
              <h2 className="text-3xl font-bold mb-3" style={{ color: text, fontFamily:"'Sora',sans-serif" }}>Ready to Screen?</h2>
              <p className="text-sm mb-7" style={{ color: subtext }}>Start your free diabetic retinopathy screening now — no appointment needed.</p>
              <Link to="/diagnosis"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#0369a1,#4338ca)' }}>
                Start Screening Now →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-6 border-t text-center" style={{ borderColor: cardBorder }}>
        <p className="text-xs" style={{ color: isDark ? 'rgba(255,255,255,0.18)' : 'rgba(26,37,55,0.3)' }}>
          © 2024 EyeCare+ · AI-powered screening tool · Always consult a healthcare professional
        </p>
      </footer>
    </div>
  );
};

export default HomePage;