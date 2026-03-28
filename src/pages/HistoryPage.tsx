import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { tokens } from '../lib/theme';
import Navbar from './Navbar';
import Footer from '../components/Footer';

interface Screening {
  id: number; screening_date: string; severity: number; stage: string;
  confidence: number; hba1c: number; age: number; image_path: string;
  systolic_bp: number; diastolic_bp: number; diabetes_duration: number;
  bmi: number; fasting_glucose: number; cholesterol: number;
  probabilities?: Record<string, number>;
}

const SEV: Record<number, { label: string; plainLabel: string; color: string; bg: string; ring: string }> = {
  0: { label: 'No DR',    plainLabel: 'Eyes Look Healthy',    color: '#10B981', bg: 'rgba(16,185,129,0.10)', ring: 'rgba(16,185,129,0.28)' },
  1: { label: 'Mild',     plainLabel: 'Early Warning Signs',  color: '#F59E0B', bg: 'rgba(245,158,11,0.10)', ring: 'rgba(245,158,11,0.28)' },
  2: { label: 'Moderate', plainLabel: 'Moderate Eye Changes', color: '#F97316', bg: 'rgba(249,115,22,0.10)', ring: 'rgba(249,115,22,0.28)' },
  3: { label: 'Severe',   plainLabel: 'Serious Eye Damage',   color: '#EF4444', bg: 'rgba(239,68,68,0.10)',  ring: 'rgba(239,68,68,0.28)'  },
  4: { label: 'PDR',      plainLabel: 'Advanced — Urgent',    color: '#DC2626', bg: 'rgba(220,38,38,0.10)',  ring: 'rgba(220,38,38,0.28)'  },
};

const PLAIN_DESC: Record<number, string> = {
  0: 'No signs of diabetic eye damage found. Your eyes looked healthy at the time of this screening.',
  1: 'Tiny early changes were found. No treatment was needed, but monitoring is important.',
  2: 'Noticeable blood vessel changes found. An eye specialist visit was recommended.',
  3: 'Significant eye damage detected. Urgent specialist care was recommended.',
  4: 'Advanced damage with abnormal blood vessel growth. Immediate care was required.',
};

const NEXT_STEPS: Record<number, { urgency: string; steps: string[] }> = {
  0: { urgency: 'Routine — next check in 12 months',    steps: ['Continue annual eye exams', 'Maintain HbA1c below 7%', 'Keep blood pressure below 130/80 mmHg'] },
  1: { urgency: 'Monitor Closely — 6–12 months',        steps: ['See eye doctor within 6 months', 'Bring blood sugar to target', 'Report vision changes immediately'] },
  2: { urgency: 'See Specialist Soon — 3–6 months',     steps: ['Book ophthalmologist within 2 months', 'Strictly control blood sugar and BP', 'Laser treatment may be recommended'] },
  3: { urgency: 'Urgent — within 2–4 weeks',            steps: ['Call ophthalmologist TODAY for urgent slot', 'Laser treatment will likely be needed', 'Do NOT delay — risk of permanent vision loss'] },
  4: { urgency: 'EMERGENCY — This week',                steps: ['Go to eye hospital TODAY', 'Urgent laser or injection treatment needed', 'Do NOT wait — risk of vision loss is very high'] },
};

/* ── Delete confirm ──────────────────────────────────────────────────────── */
const DeleteConfirm = ({ onConfirm, onCancel, isDark }: { onConfirm: () => void; onCancel: () => void; isDark: boolean }) => {
  const bg  = isDark ? '#1A2F45' : '#FFFFFF';
  const txt = isDark ? 'rgba(255,255,255,0.92)' : '#1A2537';
  const sub = isDark ? 'rgba(255,255,255,0.48)' : 'rgba(26,37,55,0.48)';
  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.75)' }}>
      <div className="rounded-2xl p-6 w-full max-w-sm shadow-2xl" style={{ background: bg, fontFamily: "'DM Sans','Sora',sans-serif" }}>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
          style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)' }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" className="w-6 h-6">
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <h3 className="text-base font-bold text-center mb-2" style={{ color: txt, fontFamily: "'Sora',sans-serif" }}>Permanently Delete Record?</h3>
        <p className="text-sm text-center leading-relaxed mb-2" style={{ color: sub }}>
          This will permanently delete this screening record, including the retinal image and all health data.
        </p>
        <p className="text-xs text-center font-semibold mb-6 px-3 py-2 rounded-lg"
          style={{ background: 'rgba(239,68,68,0.08)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}>
          ⚠ This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 rounded-xl text-sm font-semibold border transition-all duration-200 hover:opacity-80"
            style={{ background: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.05)', borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)', color: txt }}>
            No, Keep It
          </button>
          <button onClick={onConfirm} className="flex-1 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90"
            style={{ background: 'linear-gradient(135deg,#dc2626,#b91c1c)' }}>
            Yes, Delete
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Main page ───────────────────────────────────────────────────────────── */
const HistoryPage = () => {
  const { } = useAuth();
  const { isDark } = useTheme();
  const t = tokens(isDark);

  const [screenings,   setScreenings]   = useState<Screening[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [selected,     setSelected]     = useState<Screening | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [deleting,     setDeleting]     = useState(false);

  useEffect(() => { fetchHistory(); }, []);

  const getToken = () => localStorage.getItem('token') ?? '';

  const fetchHistory = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/history', {
        headers: { 'Authorization': `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error(`Failed to load history (${res.status})`);
      const d = await res.json();
      setScreenings(d.history || []);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const requestDelete = (id: number) => { setSelected(null); setDeleteTarget(id); };

  const handleDelete = async (id: number) => {
    setDeleting(true);
    setError('');
    try {
      const res = await fetch(`http://localhost:5000/api/history/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}`, 'Content-Type': 'application/json' },
      });
      const ct = res.headers.get('content-type') || '';
      const body = ct.includes('application/json') ? await res.json() : { message: `Server error (${res.status}) — is the backend running?` };
      if (!res.ok) throw new Error(body.message || `Delete failed (${res.status})`);
      setScreenings(prev => prev.filter(s => s.id !== id));
    } catch (e: any) { setError(e.message || 'Failed to delete record'); }
    finally { setDeleting(false); setDeleteTarget(null); }
  };

  const fmt     = (ds: string) => new Date(ds).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const fmtFull = (ds: string) => new Date(ds).toLocaleString('en-US',  { month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const { pageBg, cardBg, cardBorder, text, subtext, divider, inner, innerBorder } = t;
  const rowHov  = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(79,172,254,0.03)';
  const popupBg = isDark ? '#1A2F45' : '#FFFFFF';

  const sel    = selected;
  const selM   = sel ? (SEV[sel.severity] ?? SEV[0]) : null;
  const imgSrc = sel?.image_path ? `http://localhost:5000/uploads/${sel.image_path}` : null;
  const nxt    = sel ? (NEXT_STEPS[sel.severity] ?? NEXT_STEPS[0]) : null;

  if (loading) return (
    <>
      <Navbar />
      <div className="md:ml-56 pt-15 min-h-screen flex items-center justify-center" style={{ background: pageBg }}>
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#4FACFE] animate-spin"/>
          <div className="absolute inset-2 rounded-full border-2 border-transparent border-b-[#7C6FFF] animate-spin" style={{ animationDirection:'reverse', animationDuration:'0.75s' }}/>
        </div>
      </div>
    </>
  );

  return (
    <>
      <Navbar />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Sora:wght@600;700;800&display=swap');
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        .fu{animation:fadeUp 0.45s cubic-bezier(.16,1,.3,1) both}
        @keyframes slideUp{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:translateY(0)}}
        .slide-up{animation:slideUp 0.3s cubic-bezier(.16,1,.3,1)}

        /* ── Print styles ─────────────────────────────────── */
        @media print {
          body * { visibility: hidden !important; }
          #print-popup, #print-popup * { visibility: visible !important; }

          #print-popup {
            position: fixed !important;
            inset: 0 !important;
            width: 100vw !important;
            max-height: none !important;
            overflow: visible !important;
            background: #ffffff !important;
            color: #1A2537 !important;
            padding: 40px !important;
            font-family: 'DM Sans', sans-serif !important;
            border-radius: 0 !important;
            box-shadow: none !important;
          }

          #print-popup h1, #print-popup h2, #print-popup p,
          #print-popup span, #print-popup strong {
            color: #1A2537 !important;
          }

          #print-popup .rounded-2xl { border: 1px solid #e5e7eb !important; border-radius: 8px !important; }
          #print-popup .rounded-xl  { border: 1px solid #e5e7eb !important; border-radius: 6px !important; }

          .no-print { display: none !important; }

          /* Report header printed at top */
          #print-popup::before {
            content: 'EyeCare+ · DR Screening Report';
            display: block;
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: #6B7280 !important;
            margin-bottom: 20px;
            padding-bottom: 12px;
            border-bottom: 1px solid #E5E7EB;
          }

          /* Report footer */
          #print-popup::after {
            content: 'This is an AI-assisted screening report. It does not replace a professional ophthalmological diagnosis.';
            display: block;
            font-size: 10px;
            color: #9CA3AF !important;
            margin-top: 24px;
            padding-top: 12px;
            border-top: 1px solid #E5E7EB;
          }
        }
      `}</style>

      <div className="md:ml-56 pt-15 min-h-screen flex flex-col" style={{ background: pageBg, fontFamily: "'DM Sans','Sora',sans-serif" }}>
        <div className="flex-1 px-5 md:px-8 py-7 max-w-4xl mx-auto w-full">

          {/* Header */}
          <div className="fu flex items-start justify-between mb-7">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1 h-5 rounded-full" style={{ background: 'linear-gradient(180deg,#4FACFE,#7C6FFF)' }}/>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: subtext }}>Records</p>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold" style={{ color: text, fontFamily: "'Sora',sans-serif" }}>Screening History</h1>
              <p className="text-sm mt-1" style={{ color: subtext }}>Click any row to view full details</p>
            </div>
            <Link to="/diagnosis"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90"
              style={{ background: 'linear-gradient(135deg,#0369a1,#4338ca)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>
              <span className="hidden sm:inline">New</span>
            </Link>
          </div>

          {/* Error */}
          {error && (
            <div className="fu mb-5 px-4 py-3 rounded-xl border border-red-500/20 flex items-center justify-between"
              style={{ background: 'rgba(239,68,68,0.08)' }}>
              <span className="text-red-400 text-sm">{error}</span>
              <button onClick={() => setError('')} className="text-red-400 hover:text-red-300 ml-3 shrink-0">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          )}

          {screenings.length === 0 ? (
            <div className="fu rounded-2xl p-12 text-center border" style={{ background: cardBg, borderColor: cardBorder }}>
              <div className="w-14 h-14 rounded-2xl mx-auto mb-5 flex items-center justify-center" style={{ background: 'rgba(79,172,254,0.1)', border: '1px solid rgba(79,172,254,0.2)' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="#4FACFE" strokeWidth="1.5" strokeLinecap="round" className="w-7 h-7"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </div>
              <h3 className="text-lg font-bold mb-2" style={{ color: text, fontFamily: "'Sora',sans-serif" }}>No Screenings Yet</h3>
              <p className="text-sm mb-6" style={{ color: subtext }}>Start your first retinal scan to begin tracking</p>
              <Link to="/diagnosis" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white"
                style={{ background: 'linear-gradient(135deg,#0369a1,#4338ca)' }}>Start First Screening</Link>
            </div>
          ) : (
            <>
              {/* Summary cards */}
              <div className="fu grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                <div className="rounded-2xl p-5 border" style={{ background: cardBg, borderColor: cardBorder }}>
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: subtext }}>Total Screenings</p>
                  <p className="text-3xl font-bold" style={{ color: text, fontFamily: "'Sora',sans-serif" }}>{screenings.length}</p>
                </div>
                <div className="rounded-2xl p-5 border" style={{ background: SEV[screenings[0].severity]?.bg, borderColor: SEV[screenings[0].severity]?.ring }}>
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: subtext }}>Latest Result</p>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: SEV[screenings[0].severity]?.color }}/>
                    <p className="text-xl font-bold" style={{ color: SEV[screenings[0].severity]?.color, fontFamily: "'Sora',sans-serif" }}>
                      {SEV[screenings[0].severity]?.plainLabel}
                    </p>
                  </div>
                  <p className="text-xs mt-1" style={{ color: subtext }}>{fmt(screenings[0].screening_date)}</p>
                </div>
              </div>

              {/* List */}
              <div className="fu rounded-2xl overflow-hidden border" style={{ background: cardBg, borderColor: cardBorder }}>
                <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${divider}` }}>
                  <p className="text-sm font-semibold" style={{ color: subtext }}>{screenings.length} records</p>
                  <p className="text-xs" style={{ color: subtext }}>Click to view · trash to delete</p>
                </div>

                {screenings.map((s, i) => {
                  const m = SEV[s.severity] ?? SEV[0];
                  return (
                    <div key={s.id}
                      className="group flex items-center justify-between px-6 py-4 transition-colors"
                      style={{ borderBottom: i < screenings.length - 1 ? `1px solid ${divider}` : 'none' }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = rowHov}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                      <button className="flex items-center gap-4 flex-1 text-left min-w-0" onClick={() => setSelected(s)}>
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0"
                          style={{ background: m.bg, border: `1px solid ${m.ring}`, color: m.color }}>
                          {s.severity}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate" style={{ color: text }}>{m.plainLabel}</p>
                          <p className="text-[11px]" style={{ color: subtext }}>
                            {fmt(s.screening_date)}
                            <span className="mx-1.5 opacity-30">·</span>Age {s.age}
                            <span className="mx-1.5 opacity-30">·</span>HbA1c {s.hba1c}%
                          </p>
                        </div>
                      </button>
                      <div className="flex items-center gap-2 shrink-0 ml-3">
                        <div className="text-right hidden sm:block">
                          <p className="text-sm font-bold" style={{ color: '#4FACFE' }}>{s.confidence}%</p>
                          <p className="text-[10px]" style={{ color: subtext }}>AI confidence</p>
                        </div>
                        <button onClick={() => setSelected(s)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{ background: 'rgba(79,172,254,0.1)', color: '#4FACFE' }}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-3.5 h-3.5">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                          </svg>
                        </button>
                        <button onClick={() => requestDelete(s.id)} disabled={deleting}
                          className="w-8 h-8 rounded-lg flex items-center justify-center disabled:opacity-40"
                          style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444' }}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-3.5 h-3.5">
                            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <Footer />
      </div>

      {/* ── Delete confirm ── */}
      {deleteTarget !== null && (
        <DeleteConfirm
          isDark={isDark}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => handleDelete(deleteTarget)}
        />
      )}

      {/* ── Detail popup ── */}
      {sel && selM && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.65)' }} onClick={() => setSelected(null)}>
          <div id="print-popup"
            className="slide-up w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl"
            style={{ background: popupBg, fontFamily: "'DM Sans','Sora',sans-serif" }}
            onClick={e => e.stopPropagation()}>

            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b"
              style={{ background: popupBg, borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }}>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: selM.color }}>{selM.plainLabel}</p>
                <p className="text-xs mt-0.5" style={{ color: subtext }}>{fmtFull(sel.screening_date)}</p>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border"
                  style={{ background: inner, borderColor: innerBorder, color: subtext }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-3.5 h-3.5">
                    <path d="M17 17h2a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2m2 4h6a1 1 0 0 0 1-1v-4H8v4a1 1 0 0 0 1 1zM17 11V5a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v6"/>
                  </svg>
                  Print
                </button>
                <button onClick={() => requestDelete(sel.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border"
                  style={{ background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.2)', color: '#EF4444' }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-3.5 h-3.5">
                    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
                  </svg>
                  Delete
                </button>
                <button onClick={() => setSelected(null)}
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', color: subtext }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">

              {/* Retinal image */}
              {imgSrc && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: subtext }}>Uploaded Retinal Image</p>
                  <div className="rounded-xl overflow-hidden border" style={{ borderColor: selM.ring }}>
                    <img src={imgSrc} alt="Retinal scan" className="w-full max-h-60 object-contain" style={{ background: '#000' }}
                      onError={e => { (e.currentTarget as HTMLImageElement).parentElement!.style.display = 'none'; }}/>
                  </div>
                </div>
              )}

              {/* Result */}
              <div className="rounded-2xl p-5 border" style={{ background: selM.bg, borderColor: selM.ring }}>
                <p className="text-xl font-bold mb-1" style={{ color: isDark ? '#fff' : '#1A2537', fontFamily: "'Sora',sans-serif" }}>{selM.plainLabel}</p>
                <span className="text-xs font-medium px-2 py-1 rounded-lg inline-block mb-3"
                  style={{ background: `${selM.color}22`, color: selM.color }}>Medical: {sel.stage}</span>
                <p className="text-sm leading-relaxed" style={{ color: isDark ? 'rgba(255,255,255,0.82)' : '#374151' }}>{PLAIN_DESC[sel.severity]}</p>
              </div>

              {/* AI Confidence (risk score removed) */}
              <div className="rounded-2xl p-5 border" style={{ background: cardBg, borderColor: cardBorder }}>
                <p className="text-[10px] font-bold uppercase tracking-wider mb-3" style={{ color: subtext }}>AI Confidence</p>
                <div className="flex items-center gap-4">
                  <p className="text-4xl font-bold" style={{ color: '#4FACFE', fontFamily: "'Sora',sans-serif" }}>{sel.confidence}%</p>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: isDark ? '#fff' : '#1A2537' }}>Model confidence</p>
                    <span className="text-[10px] px-2 py-1 rounded-lg font-bold mt-1 inline-block"
                      style={{ background: selM.bg, color: selM.color, border: `1px solid ${selM.ring}` }}>
                      {nxt?.urgency.split('—')[0].trim()}
                    </span>
                  </div>
                </div>
                <div className="mt-3 h-2 rounded-full overflow-hidden" style={{ background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)' }}>
                  <div className="h-full rounded-full" style={{ width: `${sel.confidence}%`, background: '#4FACFE' }}/>
                </div>
              </div>

              {/* Clinical data (risk score removed) */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider mb-3" style={{ color: subtext }}>Health Data at Time of Screening</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { label: 'Age',            value: `${sel.age} yrs`,                                                      warn: false },
                    { label: 'HbA1c',          value: `${sel.hba1c}%`,                                                       warn: sel.hba1c >= 8 },
                    { label: 'Blood Pressure', value: sel.systolic_bp ? `${sel.systolic_bp}/${sel.diastolic_bp} mmHg` : 'N/A', warn: sel.systolic_bp >= 140 },
                    { label: 'Diabetes Yrs',   value: sel.diabetes_duration ? `${sel.diabetes_duration} yrs` : 'N/A',         warn: false },
                    { label: 'BMI',            value: sel.bmi ? `${sel.bmi}` : 'N/A',                                        warn: sel.bmi >= 30 },
                    { label: 'Fasting Gluc.',  value: sel.fasting_glucose ? `${sel.fasting_glucose} mg/dL` : 'N/A',          warn: sel.fasting_glucose >= 180 },
                    { label: 'Cholesterol',    value: sel.cholesterol ? `${sel.cholesterol} mg/dL` : 'N/A',                  warn: sel.cholesterol >= 240 },
                  ].map(d => (
                    <div key={d.label} className="rounded-xl p-3 border" style={{ background: inner, borderColor: innerBorder }}>
                      <p className="text-[9px] font-bold uppercase tracking-wider mb-1" style={{ color: subtext }}>{d.label}</p>
                      <p className="text-sm font-bold" style={{ color: d.warn ? '#F59E0B' : (isDark ? '#fff' : '#1A2537') }}>{d.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stage probabilities */}
              {sel.probabilities && Object.keys(sel.probabilities).length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-3" style={{ color: subtext }}>AI Stage Probabilities</p>
                  <div className="space-y-2.5">
                    {Object.entries(sel.probabilities).map(([stage, prob], idx) => {
                      const sm  = Object.values(SEV)[idx] ?? SEV[0];
                      const pct = Math.round(Number(prob));
                      return (
                        <div key={stage}>
                          <div className="flex justify-between mb-1">
                            <span className="text-xs font-semibold" style={{ color: isDark ? '#fff' : '#1A2537' }}>{stage}</span>
                            <span className="text-xs font-bold" style={{ color: sm.color }}>{pct}%</span>
                          </div>
                          <div className="h-2 rounded-full overflow-hidden" style={{ background: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)' }}>
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: sm.color }}/>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Next steps */}
              {nxt && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: subtext }}>Recommended Actions</p>
                  <p className="text-xs mb-3 font-semibold" style={{ color: selM.color }}>{nxt.urgency}</p>
                  <div className="space-y-2">
                    {nxt.steps.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3 rounded-xl border" style={{ background: inner, borderColor: innerBorder }}>
                        <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                          style={{ background: 'linear-gradient(135deg,#4FACFE,#7C6FFF)', minWidth: '20px' }}>{idx + 1}</div>
                        <p className="text-sm" style={{ color: isDark ? 'rgba(255,255,255,0.85)' : '#374151' }}>{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Disclaimer */}
              <div className="rounded-xl p-4 border" style={{ background: 'rgba(245,158,11,0.06)', borderColor: 'rgba(245,158,11,0.2)' }}>
                <p className="text-xs leading-relaxed" style={{ color: subtext }}>
                  <strong style={{ color: '#F59E0B' }}>Disclaimer:</strong> This AI tool assists healthcare professionals and cannot replace a professional medical diagnosis. Always consult a qualified ophthalmologist for formal diagnosis and treatment.
                </p>
              </div>

              <button onClick={() => setSelected(null)}
                className="no-print w-full py-3 rounded-xl text-sm font-semibold border"
                style={{ background: inner, borderColor: innerBorder, color: subtext }}>
                Close
              </button>
            </div>
          </div>
           {/* Footer */}
      <Footer />
        </div>
      )}
    </>
  );
};

export default HistoryPage;