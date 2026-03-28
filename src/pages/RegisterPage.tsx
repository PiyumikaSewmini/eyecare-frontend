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
      style={{ background:t.cardBg, borderColor:t.cardBorder, color:t.subtext }}>
      {isDark
        ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
        : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
      }
    </button>
  );
};

const RegisterPage = () => {
  const { register } = useAuth();
  const { isDark } = useTheme();
  const t = tokens(isDark);
  const [form, setForm] = useState({ fullName:'', email:'', password:'', confirmPassword:'' });
  const [errors, setErrors] = useState<{ [k:string]:string }>({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]:value }));
    if (errors[name]) setErrors(p => { const n={...p}; delete n[name]; return n; });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setErrors({});
    const ne: { [k:string]:string } = {};
    if (!form.fullName || form.fullName.length < 2) ne.fullName = 'Name must be at least 2 characters';
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) ne.email = 'Valid email required';
    if (!form.password || form.password.length < 6) ne.password = 'At least 6 characters';
    if (form.password !== form.confirmPassword) ne.confirmPassword = 'Passwords do not match';
    if (Object.keys(ne).length) { setErrors(ne); return; }
    setLoading(true);
    try { await register(form.email, form.password, form.fullName); }
    catch (err: any) {
      if (err.message.includes('already exists')) setErrors({ general:'An account with this email already exists' });
      else setErrors({ general: err.message || 'Registration failed.' });
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 transition-colors duration-300"
      style={{ background:t.pageBg, fontFamily:FONTS }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Sora:wght@600;700;800&display=swap');
        @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
        .fu{animation:fadeUp 0.55s cubic-bezier(.16,1,.3,1) both}
      `}</style>

      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-28 -right-28 w-72 h-72 rounded-full opacity-[0.07]" style={{ background:'radial-gradient(circle,#7C6FFF,transparent 70%)' }}/>
        <div className="absolute -bottom-28 -left-28 w-72 h-72 rounded-full opacity-[0.07]" style={{ background:'radial-gradient(circle,#4FACFE,transparent 70%)' }}/>
      </div>
      <ThemeToggle />

      <div className="relative w-full max-w-sm">
        <div className="fu text-center mb-8">
          <div className="w-14 h-14 mx-auto mb-4"><EyeLogo /></div>
          <h1 className="text-2xl font-bold mb-1" style={{ color:t.text, fontFamily:"'Sora',sans-serif" }}>Create account</h1>
          <p className="text-sm" style={{ color:t.subtext }}>Join EyeCare+ to start screening</p>
        </div>

        <div className="fu rounded-2xl p-7 border shadow-sm" style={{ background:t.cardBg, borderColor:t.cardBorder, animationDelay:'0.1s' }}>
          {errors.general && (
            <div className="mb-5 flex items-center gap-3 px-4 py-3 rounded-xl border border-red-500/20" style={{ background:'rgba(239,68,68,0.08)' }}>
              <span className="text-red-400 text-[10px] font-bold">!</span>
              <p className="text-sm text-red-400/80">{errors.general}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <AuthInput label="Full Name" name="fullName" value={form.fullName} onChange={handleChange}
              placeholder="John Doe" error={errors.fullName}/>
            <AuthInput label="Email Address" name="email" type="email" value={form.email} onChange={handleChange}
              placeholder="you@example.com" error={errors.email}/>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color:t.labelText }}>Password</span>
                <button type="button" onClick={() => setShowPass(!showPass)} className="text-[11px]" style={{ color:t.subtext }}>
                  {showPass?'Hide':'Show'}
                </button>
              </div>
              <AuthInput label="" name="password" type={showPass?'text':'password'} value={form.password} onChange={handleChange}
                placeholder="••••••••" error={errors.password}/>
              {!errors.password && <p className="text-[11px] mt-1" style={{ color:t.subtext }}>At least 6 characters</p>}
            </div>
            <AuthInput label="Confirm Password" name="confirmPassword" type={showPass?'text':'password'} value={form.confirmPassword}
              onChange={handleChange} placeholder="••••••••" error={errors.confirmPassword}/>
            <PrimaryButton type="submit" fullWidth loading={loading} className="mt-2">
              {!loading && 'Create Account'}
            </PrimaryButton>
          </form>

          <Divider />
          <Link to="/login" className="flex items-center justify-center w-full py-3 rounded-xl text-sm font-medium border transition-all duration-200"
            style={{ background:isDark?'rgba(255,255,255,0.03)':'rgba(30,77,140,0.04)', borderColor:t.cardBorder, color:t.subtext }}>
            Already have an account? Sign in
          </Link>
        </div>

        <div className="fu text-center mt-5" style={{ animationDelay:'0.2s' }}>
          <Link to="/" className="text-xs" style={{ color:t.subtext }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;