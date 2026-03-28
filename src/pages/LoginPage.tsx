import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { tokens, FONTS } from '../lib/theme';
import { EyeLogo, AuthInput, PrimaryButton, Divider } from '../components/ui';

const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();
  const t = tokens(isDark);
  return (
    <button onClick={toggleTheme}
      className="fixed top-4 right-4 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 z-10 border"
      style={{ background: t.cardBg, borderColor: t.cardBorder, color: t.subtext }}
      title={isDark ? 'Light mode' : 'Dark mode'}>
      {isDark
        ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
        : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
      }
    </button>
  );
};

const AuthCard = ({ children }: { children: React.ReactNode }) => {
  const { isDark } = useTheme();
  const t = tokens(isDark);
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 transition-colors duration-300"
      style={{ background: t.pageBg, fontFamily: FONTS }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Sora:wght@600;700;800&display=swap');
        @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
        .fu{animation:fadeUp 0.55s cubic-bezier(.16,1,.3,1) both}
      `}</style>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-28 -left-28 w-72 h-72 rounded-full opacity-[0.07]" style={{ background:'radial-gradient(circle,#4FACFE,transparent 70%)' }}/>
        <div className="absolute -bottom-28 -right-28 w-72 h-72 rounded-full opacity-[0.07]" style={{ background:'radial-gradient(circle,#7C6FFF,transparent 70%)' }}/>
      </div>
      <ThemeToggle />
      <div className="relative w-full max-w-sm">{children}</div>
    </div>
  );
};

export const LoginPage = () => {
  const { login } = useAuth();
  const { isDark } = useTheme();
  const t = tokens(isDark);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ [k:string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setErrors({});
    const ne: { [k:string]:string } = {};
    if (!email) ne.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ne.email = 'Invalid email';
    if (!password) ne.password = 'Password is required';
    else if (password.length < 6) ne.password = 'At least 6 characters';
    if (Object.keys(ne).length) { setErrors(ne); return; }
    setLoading(true);
    try { await login(email, password); }
    catch (err: any) {
      const msg = err.message || '';
      if (msg.includes('User not found')) setErrors({ general:'No account found with this email' });
      else if (msg.includes('Invalid')) setErrors({ general:'Invalid email or password' });
      else setErrors({ general: msg || 'Login failed. Please try again.' });
    } finally { setLoading(false); }
  };

  const EyeToggle = (
    <button type="button" onClick={() => setShowPass(!showPass)} style={{ color:t.subtext }}>
      {showPass
        ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
        : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
      }
    </button>
  );

  return (
    <AuthCard>
      <div className="fu text-center mb-8">
        <div className="w-14 h-14 mx-auto mb-4"><EyeLogo /></div>
        <h1 className="text-2xl font-bold mb-1" style={{ color:t.text, fontFamily:"'Sora',sans-serif" }}>Welcome back</h1>
        <p className="text-sm" style={{ color:t.subtext }}>Sign in to your EyeCare+ account</p>
      </div>

      <div className="fu rounded-2xl p-7 border shadow-sm" style={{ background:t.cardBg, borderColor:t.cardBorder, animationDelay:'0.1s' }}>
        {errors.general && (
          <div className="mb-5 flex items-center gap-3 px-4 py-3 rounded-xl border border-red-500/20" style={{ background:'rgba(239,68,68,0.08)' }}>
            <span className="text-red-400 text-[10px] font-bold">!</span>
            <p className="text-sm text-red-400/80">{errors.general}</p>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <AuthInput label="Email" name="email" type="email" value={email}
            onChange={e => setEmail(e.target.value)} placeholder="you@example.com" error={errors.email}/>
          <AuthInput label="Password" name="password" type={showPass?'text':'password'} value={password}
            onChange={e => setPassword(e.target.value)} placeholder="••••••••" error={errors.password} rightEl={EyeToggle}/>
          <PrimaryButton type="submit" fullWidth loading={loading} className="mt-2">
            {!loading && 'Sign In'}
          </PrimaryButton>
        </form>
        <Divider />
        <Link to="/register" className="flex items-center justify-center w-full py-3 rounded-xl text-sm font-medium border transition-all duration-200"
          style={{ background:isDark?'rgba(255,255,255,0.03)':'rgba(30,77,140,0.04)', borderColor:t.cardBorder, color:t.subtext }}>
          Create new account
        </Link>
      </div>

      <div className="fu text-center mt-5" style={{ animationDelay:'0.2s' }}>
        <Link to="/" className="text-xs" style={{ color:t.subtext }}>← Back to Home</Link>
      </div>
    </AuthCard>
  );
};

export default LoginPage;