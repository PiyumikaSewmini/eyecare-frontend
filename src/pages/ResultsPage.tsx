import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { tokens, SEVERITY, ACCENT } from '../lib/theme';
import Navbar from './Navbar';
import Footer from '../components/Footer';
import { PageWrapper, Card, InnerCard } from '../components/ui';

const FULL_NAMES: Record<number, string> = {
  0: 'No Diabetic Retinopathy',
  1: 'Mild Non-Proliferative DR',
  2: 'Moderate Non-Proliferative DR',
  3: 'Severe Non-Proliferative DR',
  4: 'Proliferative Diabetic Retinopathy',
};

const XAI: Record<number, { title: string; factors: { factor: string; impact: 'positive' | 'negative'; description: string }[] }> = {
  0: { title: 'Why does the AI say healthy?', factors: [
    { factor: 'Clear blood vessels',  impact: 'positive', description: 'No visible damage in retinal blood vessels' },
    { factor: 'Healthy optic disc',   impact: 'positive', description: 'Nerve head looks normal with no swelling' },
    { factor: 'No microaneurysms',    impact: 'positive', description: 'No tiny bulges found in vessel walls' },
    { factor: 'Normal macula',        impact: 'positive', description: 'Central vision area appears undamaged' },
  ]},
  1: { title: 'Why early warning signs?', factors: [
    { factor: 'Microaneurysms detected', impact: 'negative', description: 'Tiny bulges appeared in blood vessel walls' },
    { factor: 'Minor bleeding spots',    impact: 'negative', description: 'Very small bleeding points visible in retina' },
    { factor: 'Early vessel changes',    impact: 'negative', description: 'Blood vessels beginning to show stress' },
    { factor: 'Damage still small',      impact: 'positive', description: 'Damage confined to small area — no treatment needed yet' },
  ]},
  2: { title: 'Why moderate changes?', factors: [
    { factor: 'Multiple microaneurysms', impact: 'negative', description: 'Many tiny vessel bulges throughout retina' },
    { factor: 'Bleeding in multiple areas', impact: 'negative', description: 'Blood leaked from vessels in several places' },
    { factor: 'Fatty deposits visible',  impact: 'negative', description: 'Cholesterol-like deposits from leaking vessels' },
    { factor: 'Abnormal vessel patterns', impact: 'negative', description: 'Blood vessels becoming irregular' },
  ]},
  3: { title: 'Why serious damage?', factors: [
    { factor: 'Widespread bleeding',   impact: 'negative', description: 'Large areas of retina show bleeding' },
    { factor: 'Swollen veins',          impact: 'negative', description: 'Veins appear irregular and beaded' },
    { factor: 'Abnormal vessel growth', impact: 'negative', description: 'New vessels beginning to grow abnormally' },
    { factor: 'Nerve fibre damage',     impact: 'negative', description: 'White spots indicate nerve fibre damage' },
  ]},
  4: { title: 'Why advanced and urgent?', factors: [
    { factor: 'New vessel growth',         impact: 'negative', description: 'Abnormal blood vessels growing extensively' },
    { factor: 'Vitreous bleed risk',       impact: 'negative', description: 'High risk of bleeding into eye cavity' },
    { factor: 'Retinal detachment risk',   impact: 'negative', description: 'Serious complication risk is present' },
    { factor: 'Severe oxygen shortage',    impact: 'negative', description: 'Large areas of retina are oxygen-starved' },
  ]},
};

const NEXT_STEPS: Record<number, { urgency: string; followUp: string; steps: string[] }> = {
  0: { urgency: 'Routine',           followUp: '12 months',  steps: ['Keep blood sugar at target (HbA1c < 7%)', 'Annual full eye exam', 'Keep blood pressure below 130/80', 'Healthy diet and exercise'] },
  1: { urgency: 'Monitor',           followUp: '6–12 months', steps: ['Eye check-up within 6 months', 'Work on bringing blood sugar to target', 'Monitor and control blood pressure', 'Report any vision changes immediately'] },
  2: { urgency: 'See Specialist Soon', followUp: '3–6 months', steps: ['Book ophthalmologist within 2 months', 'Strictly control blood sugar', 'Control blood pressure — critical now', 'Laser treatment may be recommended'] },
  3: { urgency: 'Urgent',            followUp: '2–4 weeks',  steps: ['Call ophthalmologist TODAY for urgent slot', 'Laser treatment will likely be needed', 'Tightest possible blood sugar control', 'Do NOT delay — risk of permanent vision loss'] },
  4: { urgency: 'EMERGENCY',         followUp: 'This week',  steps: ['Go to eye hospital emergency TODAY', 'Urgent laser or injections likely needed', 'Risk of sudden vision loss — act now', 'Surgery may be required — get assessed'] },
};

const ResultsPage = () => {
  const location = useLocation();
  const navigate  = useNavigate();
  const { isDark } = useTheme();
  const t = tokens(isDark);

  const { prediction, imageUrl } = location.state || {};
  if (!prediction) { navigate('/diagnosis'); return null; }

  const { severity, confidence, stage_probabilities } = prediction;
  const meta = SEVERITY[severity] ?? SEVERITY[0];
  const xai  = XAI[severity]     ?? XAI[0];
  const nxt  = NEXT_STEPS[severity] ?? NEXT_STEPS[0];

  return (
    <>
      <Navbar />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Sora:wght@600;700;800&display=swap');
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        .fu{animation:fadeUp 0.45s cubic-bezier(.16,1,.3,1) both}
        .fu1{animation-delay:.05s}.fu2{animation-delay:.10s}.fu3{animation-delay:.15s}
        .fu4{animation-delay:.20s}.fu5{animation-delay:.25s}.fu6{animation-delay:.30s}

        /* ── Print styles for full results page ─────────── */
        @media print {
          /* Hide chrome */
          aside, header, footer, .no-print { display: none !important; }

          /* Remove sidebar offset */
          .md\\:ml-56 { margin-left: 0 !important; }
          .pt-15, .pt-\\[60px\\] { padding-top: 16px !important; }

          body, html { background: #ffffff !important; }

          /* Make cards print cleanly */
          .rounded-2xl, .rounded-xl {
            border: 1px solid #e5e7eb !important;
            border-radius: 8px !important;
            box-shadow: none !important;
          }

          /* Force readable colors */
          * { color: #1A2537 !important; background: transparent !important; }
          [style*="color"] { color: inherit !important; }

          /* Preserve severity highlight colors */
          .severity-banner { border: 2px solid #e5e7eb !important; }

          /* Page break hints */
          .fu3, .fu4 { page-break-before: auto; }

          /* Print header */
          body::before {
            content: 'EyeCare+ · DR Screening Results Report';
            display: block;
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: #6B7280 !important;
            padding: 0 0 16px;
            border-bottom: 1px solid #E5E7EB;
            margin-bottom: 24px;
          }

          /* Print footer */
          body::after {
            content: 'This is an AI-assisted screening report. It does not replace a professional ophthalmological diagnosis. Always consult a qualified ophthalmologist.';
            display: block;
            font-size: 10px;
            color: #9CA3AF !important;
            margin-top: 24px;
            padding-top: 12px;
            border-top: 1px solid #E5E7EB;
          }
        }
      `}</style>

      <div className="md:ml-56 pt-15 min-h-screen flex flex-col" style={{ background: t.pageBg, fontFamily: "'DM Sans','Sora',sans-serif" }}>
        <PageWrapper maxWidth="max-w-3xl">

          {/* Nav row */}
          <div className="fu flex items-center justify-between mb-7">
            <button onClick={() => navigate('/dashboard')}
              className="no-print flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-xl transition-all duration-200"
              style={{ background: t.inner, color: t.subtext }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = t.hover; (e.currentTarget as HTMLElement).style.color = t.text; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = t.inner; (e.currentTarget as HTMLElement).style.color = t.subtext; }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
              Dashboard
            </button>
            <button onClick={() => window.print()}
              className="no-print flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 border"
              style={{ background: t.inner, borderColor: t.cardBorder, color: t.subtext }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4"><path d="M17 17h2a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2m2 4h6a1 1 0 0 0 1-1v-4H8v4a1 1 0 0 0 1 1zM17 11V5a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v6"/></svg>
              Print Report
            </button>
          </div>

          {/* Hero — severity badge (risk score removed) */}
          <div className="fu fu1 severity-banner rounded-2xl overflow-hidden border mb-5"
            style={{ background: meta.bg, borderColor: meta.ring, boxShadow: `0 8px 32px ${meta.glow}` }}>
            <div className="px-6 py-7">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="w-18 h-18 rounded-2xl flex items-center justify-center shrink-0 text-3xl"
                  style={{ width: '72px', height: '72px', background: `${meta.color}18`, border: `1.5px solid ${meta.ring}`, color: meta.color }}>
                  {severity === 0 ? '✓' : severity === 1 ? '◎' : severity === 4 ? '🚨' : '⚠'}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: meta.color }}/>
                    <p className="text-xs font-bold uppercase tracking-widest" style={{ color: meta.color }}>{meta.label}</p>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold mb-3" style={{ color: t.text, fontFamily: "'Sora',sans-serif" }}>
                    {FULL_NAMES[severity]}
                  </h1>
                  {/* Only confidence badge shown (risk score removed) */}
                  <div className="flex flex-wrap gap-3">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
                      style={{ background: isDark ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.06)' }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="#4FACFE" strokeWidth="2" strokeLinecap="round" className="w-3.5 h-3.5">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                      </svg>
                      <span className="text-xs font-bold" style={{ color: t.text }}>{confidence}%</span>
                      <span className="text-[10px]" style={{ color: t.subtext }}>AI confidence</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
                      style={{ background: isDark ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.06)' }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke={meta.color} strokeWidth="2" strokeLinecap="round" className="w-3.5 h-3.5">
                        <circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 3"/>
                      </svg>
                      <span className="text-xs font-bold" style={{ color: t.text }}>{nxt.followUp}</span>
                      <span className="text-[10px]" style={{ color: t.subtext }}>next check</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {imageUrl && (
              <div className="px-6 pb-6">
                <div className="rounded-xl overflow-hidden border" style={{ borderColor: meta.ring }}>
                  <img src={imageUrl} alt="Retinal scan" className="w-full max-h-52 object-contain" style={{ background: '#000' }}/>
                </div>
              </div>
            )}
          </div>

          {/* Stage probabilities */}
          {stage_probabilities && Object.keys(stage_probabilities).length > 0 && (
            <div className="fu fu2 mb-5">
              <Card>
                <div className="px-6 py-5" style={{ borderBottom: `1px solid ${t.divider}` }}>
                  <h2 className="text-sm font-bold" style={{ color: t.text }}>Stage Probabilities</h2>
                  <p className="text-xs mt-0.5" style={{ color: t.subtext }}>Model confidence per severity level</p>
                </div>
                <div className="p-6 space-y-3">
                  {Object.entries(stage_probabilities).map(([stage, prob]: any, idx) => {
                    const sm  = SEVERITY[idx] ?? SEVERITY[0];
                    const pct = Math.round(Number(prob));
                    const isTop = pct === Math.max(...Object.values(stage_probabilities).map(Number));
                    return (
                      <div key={stage}>
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold" style={{ color: t.text }}>{stage}</span>
                            {isTop && <span className="text-[9px] px-1.5 py-0.5 rounded-md font-bold" style={{ background: `${sm.color}18`, color: sm.color }}>AI Pick</span>}
                          </div>
                          <span className="text-xs font-bold" style={{ color: sm.color }}>{pct}%</span>
                        </div>
                        <div className="h-2 rounded-full overflow-hidden" style={{ background: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(30,77,140,0.08)' }}>
                          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: sm.color }}/>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          )}

          {/* XAI factors */}
          <div className="fu fu3 mb-5">
            <Card>
              <div className="px-6 py-5" style={{ borderBottom: `1px solid ${t.divider}` }}>
                <h2 className="text-sm font-bold" style={{ color: t.text }}>{xai.title}</h2>
                <p className="text-xs mt-0.5" style={{ color: t.subtext }}>Key diagnostic factors</p>
              </div>
              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {xai.factors.map((item, i) => {
                  const isPos = item.impact === 'positive';
                  return (
                    <InnerCard key={i} style={{ padding: '16px' }}
                      className="flex items-start gap-3 transition-all duration-200">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold"
                        style={{ background: isPos ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: isPos ? '#10B981' : '#EF4444' }}>
                        {isPos ? '✓' : '!'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-xs font-semibold" style={{ color: t.text }}>{item.factor}</p>
                          <span className="text-[9px] px-1.5 py-0.5 rounded-md font-bold"
                            style={{ background: isPos ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: isPos ? '#10B981' : '#EF4444' }}>
                            {isPos ? 'Healthy' : 'Concern'}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed" style={{ color: t.subtext }}>{item.description}</p>
                      </div>
                    </InnerCard>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Next steps */}
          <div className="fu fu4 mb-5">
            <Card>
              <div className="px-6 py-5" style={{ borderBottom: `1px solid ${t.divider}` }}>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold" style={{ color: t.text }}>What You Should Do Next</h2>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-2 py-1 rounded-lg font-bold" style={{ background: `${meta.color}18`, color: meta.color }}>{nxt.urgency}</span>
                    <span className="text-xs font-semibold" style={{ color: meta.color }}>{nxt.followUp}</span>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {nxt.steps.map((step, i) => (
                    <InnerCard key={i} className="flex items-start gap-3" style={{ padding: '16px' }}>
                      <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                        style={{ background: ACCENT.gradient, minWidth: '24px' }}>
                        {i + 1}
                      </div>
                      <p className="text-sm leading-relaxed" style={{ color: t.text }}>{step}</p>
                    </InnerCard>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* Disclaimer */}
          <div className="fu fu5 rounded-2xl p-5 mb-6 border"
            style={{ background: isDark ? 'rgba(245,158,11,0.08)' : 'rgba(245,158,11,0.06)', borderColor: 'rgba(245,158,11,0.22)' }}>
            <div className="flex items-start gap-3">
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 shrink-0 mt-0.5" style={{ color: '#F59E0B' }}>
                <path d="M12 9v4M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
              <div>
                <p className="text-xs font-bold mb-1" style={{ color: '#F59E0B' }}>Screening tool — not a medical diagnosis</p>
                <p className="text-xs leading-relaxed" style={{ color: t.subtext }}>
                  This AI tool assists professionals and <strong>cannot replace a doctor's assessment.</strong> Always consult a qualified ophthalmologist for formal diagnosis and treatment decisions.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="fu fu6 no-print flex gap-3">
            <button onClick={() => navigate('/diagnosis')}
              className="flex-1 py-3.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
              style={{ background: 'linear-gradient(135deg,#0369a1,#4338ca)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>
              New Screening
            </button>
            <button onClick={() => navigate('/history')}
              className="flex-1 py-3.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 border hover:opacity-80 transition-opacity"
              style={{ background: t.cardBg, borderColor: t.cardBorder, color: t.subtext }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4"><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="9"/></svg>
              View History
            </button>
          </div>

        </PageWrapper>

        {/* Footer */}
        <Footer />
      </div>
    </>
  );
};

export default ResultsPage;