import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from './Navbar';
import Footer from '../components/Footer';

interface ClinicalData {
  age: string; hba1c: string; systolic_bp: string; diastolic_bp: string;
  diabetes_duration: string; bmi: string; fasting_glucose: string; cholesterol: string;
}
interface ClinicalAlert { level: 'critical'|'warning'|'info'; field: string; message: string; }

function validateField(name: keyof ClinicalData, value: string, required: boolean): string {
  if (!value || value.trim() === '') return required ? 'This field is required' : '';
  const n = parseFloat(value);
  if (isNaN(n) || n < 0) return 'Must be a positive number';
  switch (name) {
    case 'age':               if (n < 18 || n > 120) return 'Age must be 18–120';              break;
    case 'hba1c':             if (n < 4  || n > 15)  return 'HbA1c must be 4–15%';             break;
    case 'diabetes_duration': if (n < 0  || n > 100) return 'Must be 0–100 years';             break;
    case 'systolic_bp':       if (n < 60 || n > 300) return 'Must be 60–300 mmHg';             break;
    case 'diastolic_bp':      if (n < 30 || n > 200) return 'Must be 30–200 mmHg';             break;
    case 'bmi':               if (n < 10 || n > 80)  return 'BMI must be 10–80';               break;
    case 'fasting_glucose':   if (n < 30 || n > 600) return 'Must be 30–600 mg/dL';            break;
    case 'cholesterol':       if (n < 50 || n > 500) return 'Must be 50–500 mg/dL';            break;
  }
  return '';
}

function computeAlerts(d: ClinicalData): ClinicalAlert[] {
  const alerts: ClinicalAlert[] = [];
  const hba1c = parseFloat(d.hba1c), systolic = parseInt(d.systolic_bp),
        diastolic = parseInt(d.diastolic_bp), duration = parseInt(d.diabetes_duration),
        glucose = parseInt(d.fasting_glucose);
  if (!isNaN(hba1c) && d.hba1c) {
    if (hba1c >= 10) alerts.push({ level:'critical', field:'HbA1c', message:`HbA1c of ${hba1c}% is dangerously high. Please see your doctor immediately.` });
    else if (hba1c >= 8) alerts.push({ level:'warning', field:'HbA1c', message:`HbA1c of ${hba1c}% is above target. Aim for below 7%.` });
  }
  if (!isNaN(systolic) && !isNaN(diastolic) && d.systolic_bp && d.diastolic_bp) {
    if (systolic >= 180 || diastolic >= 110) alerts.push({ level:'critical', field:'BP', message:`BP ${systolic}/${diastolic} mmHg is dangerously high. Seek care immediately.` });
    else if (systolic >= 140 || diastolic >= 90) alerts.push({ level:'warning', field:'BP', message:`BP ${systolic}/${diastolic} mmHg is high and worsens diabetic eye disease.` });
  }
  if (!isNaN(duration) && d.diabetes_duration && duration >= 20)
    alerts.push({ level:'info', field:'Duration', message:`${duration} years of diabetes greatly increases eye complication risk.` });
  if (!isNaN(glucose) && d.fasting_glucose && glucose >= 250)
    alerts.push({ level:'critical', field:'Glucose', message:`Fasting glucose of ${glucose} mg/dL is very high. Contact your doctor.` });
  return alerts;
}

const FIELDS: { name: keyof ClinicalData; label: string; placeholder: string; unit: string; step?: string; required: boolean; desc: string; group: 'primary'|'secondary'; }[] = [
  { name:'age',               label:'Age',                   placeholder:'55',   unit:'yrs',   required:true,  desc:'18–120',   group:'primary' },
  { name:'hba1c',             label:'HbA1c',                 placeholder:'7.5',  unit:'%',     step:'0.1', required:true,  desc:'4–15%',    group:'primary' },
  { name:'diabetes_duration', label:'Years with Diabetes',   placeholder:'5',    unit:'yrs',   required:true,  desc:'0–100',    group:'primary' },
  { name:'systolic_bp',       label:'Systolic BP (top)',     placeholder:'120',  unit:'mmHg',  required:true,  desc:'60–300',   group:'primary' },
  { name:'diastolic_bp',      label:'Diastolic BP (bottom)', placeholder:'80',   unit:'mmHg',  required:true,  desc:'30–200',   group:'primary' },
  { name:'bmi',               label:'BMI',                   placeholder:'25.0', unit:'kg/m²', step:'0.1', required:false, desc:'10–80',    group:'secondary' },
  { name:'fasting_glucose',   label:'Fasting Blood Sugar',   placeholder:'110',  unit:'mg/dL', required:false, desc:'30–600',   group:'secondary' },
  { name:'cholesterol',       label:'Total Cholesterol',     placeholder:'200',  unit:'mg/dL', required:false, desc:'50–500',   group:'secondary' },
];

/* ─── Invalid Image Toast ──────────────────────────────────────────────────── */
const InvalidImageToast = ({
  message, score, onRetry, onDismiss,
}: { message: string; score?: number; onRetry: () => void; onDismiss: () => void; }) => (
  <div className="fixed top-17.5 left-1/2 -translate-x-1/2 z-90 w-full max-w-lg px-4"
    style={{ animation: 'slideDownToast 0.35s cubic-bezier(.16,1,.3,1)' }}>
    <style>{`
      @keyframes slideDownToast{from{opacity:0;transform:translate(-50%,-20px)}to{opacity:1;transform:translate(-50%,0)}}
    `}</style>
    <div className="rounded-2xl overflow-hidden shadow-2xl border border-red-500/30"
      style={{ background: 'linear-gradient(135deg,#1a0a0a,#2d0f0f)', backdropFilter: 'blur(20px)' }}>
      {/* Red header bar */}
      <div className="flex items-center gap-3 px-5 py-3.5" style={{ background: 'rgba(239,68,68,0.18)', borderBottom: '1px solid rgba(239,68,68,0.25)' }}>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(239,68,68,0.25)' }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" className="w-4.5 h-4.5">
            <circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/>
          </svg>
        </div>
        <div className="flex-1">
          <p className="text-sm font-bold text-red-400">Not a Retinal Image — Rejected</p>
          {score !== undefined && <p className="text-[11px] text-red-400/60">Validation score: {score}/100 (minimum 40 required)</p>}
        </div>
        <button onClick={onDismiss} className="w-7 h-7 rounded-lg flex items-center justify-center text-red-400/60 hover:text-red-400 shrink-0"
          style={{ background: 'rgba(239,68,68,0.12)' }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div className="px-5 py-4 space-y-3">
        {/* Main message lines */}
        <div className="space-y-1">
          {message.split('\n').filter(Boolean).map((line, i) => (
            <p key={i} className="text-sm text-red-200/80 leading-relaxed">{line}</p>
          ))}
        </div>
        {/* What's accepted / rejected */}
        <div className="rounded-xl p-3 space-y-1.5" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(239,68,68,0.15)' }}>
          <p className="text-xs font-semibold" style={{ color: '#10B981' }}>
            ✅ Accepted: Retinal fundus photographs — circular, reddish-orange, showing the optic disc and blood vessels.
          </p>
          <p className="text-xs font-semibold" style={{ color: '#EF4444' }}>
            ❌ Not accepted: Signatures · documents · animals · buildings · screenshots · X-rays · any non-retinal image.
          </p>
        </div>
        {/* Actions */}
        <div className="flex gap-2 pt-0.5">
          <button onClick={onRetry}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90"
            style={{ background: 'linear-gradient(135deg,#dc2626,#b91c1c)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            Upload a Different Image
          </button>
          <button onClick={onDismiss}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold hover:opacity-80"
            style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.1)' }}>
            Dismiss
          </button>
        </div>
      </div>
    </div>
  </div>
);

/* ─── Main page ─────────────────────────────────────────────────────────────── */
const DiagnosisPage = () => {
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const { isDark } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step,          setStep]         = useState(1);
  const [fundusImage,   setFundus]       = useState<File | null>(null);
  const [preview,       setPreview]      = useState('');
  const [loading,       setLoading]      = useState(false);
  const [generalError,  setGeneralError] = useState('');
  const [invalidImg,    setInvalidImg]   = useState<{ message: string; score?: number } | null>(null);
  const [dragOver,      setDragOver]     = useState(false);
  const [dataLoaded,    setDataLoaded]   = useState(false);
  const [alerts,        setAlerts]       = useState<ClinicalAlert[]>([]);
  const [fieldErrors,   setFErrors]      = useState<Partial<Record<keyof ClinicalData, string>>>({});

  const [data, setData] = useState<ClinicalData>({
    age:'', hba1c:'', systolic_bp:'', diastolic_bp:'',
    bmi:'', diabetes_duration:'', fasting_glucose:'', cholesterol:'',
  });

  useEffect(() => { loadSaved(); }, []);
  useEffect(() => { setAlerts(computeAlerts(data)); }, [data]);

  const loadSaved = async () => {
    try {
      const saved = localStorage.getItem(`clinicalData_${user?.id}`);
      if (saved) { setData(JSON.parse(saved)); setDataLoaded(true); }
      const res = await fetch('http://localhost:5000/api/history', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) {
        const d = await res.json();
        if (d.history?.length) {
          const l = d.history[0];
          const cd: ClinicalData = {
            age: l.age?.toString()||'', hba1c: l.hba1c?.toString()||'',
            systolic_bp: l.systolic_bp?.toString()||'', diastolic_bp: l.diastolic_bp?.toString()||'',
            bmi: l.bmi?.toString()||'', diabetes_duration: l.diabetes_duration?.toString()||'',
            fasting_glucose: l.fasting_glucose?.toString()||'', cholesterol: l.cholesterol?.toString()||'',
          };
          setData(cd);
          localStorage.setItem(`clinicalData_${user?.id}`, JSON.stringify(cd));
          setDataLoaded(true);
        }
      }
    } catch {}
  };

  const processFile = (file: File) => {
    setGeneralError(''); setInvalidImg(null);
    if (file.size > 10*1024*1024) { setGeneralError('Image too large (max 10MB)'); return; }
    setFundus(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const resetImage = useCallback(() => {
    setFundus(null); setPreview(''); setGeneralError(''); setInvalidImg(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setStep(1);
  }, []);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const safe = value.startsWith('-') ? '' : value;
    const nd = { ...data, [name]: safe };
    setData(nd);
    localStorage.setItem(`clinicalData_${user?.id}`, JSON.stringify(nd));
    const fieldDef = FIELDS.find(f => f.name === name);
    const err = validateField(name as keyof ClinicalData, safe, fieldDef?.required ?? false);
    setFErrors(prev => { const n = { ...prev }; err ? (n[name as keyof ClinicalData] = err) : delete n[name as keyof ClinicalData]; return n; });
  };

  const validateAll = () => {
    const errs: Partial<Record<keyof ClinicalData, string>> = {};
    FIELDS.forEach(f => { const e = validateField(f.name, data[f.name], f.required); if (e) errs[f.name] = e; });
    setFErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(''); setInvalidImg(null);
    if (!validateAll()) { setGeneralError('Please fix the highlighted errors below.'); return; }
    if (!token) { navigate('/login'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('fundusImage', fundusImage!);
      Object.keys(data).forEach(k => fd.append(k, data[k as keyof ClinicalData]));
      const res = await fetch('http://localhost:5000/api/diagnose', {
        method:'POST', headers: { 'Authorization': `Bearer ${token}` }, body: fd,
      });
      const result = await res.json();

      // ── INVALID IMAGE → show toast ─────────────────────────────────────────
      if (result.error === 'INVALID_IMAGE') {
        resetImage();
        setInvalidImg({ message: result.message || 'The uploaded image was not recognised as a retinal fundus photograph.', score: result.validationScore });
        setLoading(false);
        return;
      }
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) { navigate('/login'); return; }
        setGeneralError(result.message || 'Analysis failed');
        setLoading(false); return;
      }
      navigate('/results', { state: { prediction: result, imageUrl: preview } });
    } catch (err: any) { setGeneralError(err.message || 'Network error'); setLoading(false); }
  };

  const clearSaved = () => {
    setData({ age:'',hba1c:'',systolic_bp:'',diastolic_bp:'',bmi:'',diabetes_duration:'',fasting_glucose:'',cholesterol:'' });
    localStorage.removeItem(`clinicalData_${user?.id}`); setDataLoaded(false);
  };

  // Theme
  const pageBg     = isDark ? '#19293D'                : '#F0F4FA';
  const cardBg     = isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.07)';
  const text       = isDark ? 'rgba(255,255,255,0.92)' : '#1A2537';
  const subtext    = isDark ? 'rgba(255,255,255,0.48)' : 'rgba(26,37,55,0.48)';
  const divider    = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
  const inputBg    = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)';
  const inputBdr   = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
  const criticals  = alerts.filter(a => a.level === 'critical');
  const warnings   = alerts.filter(a => a.level === 'warning');
  const infos      = alerts.filter(a => a.level === 'info');
  const primaryF   = FIELDS.filter(f => f.group === 'primary');
  const secondaryF = FIELDS.filter(f => f.group === 'secondary');

  return (
    <>
      <Navbar />

      {/* ── Invalid Image Toast (full-width overlay notification) ── */}
      {invalidImg && (
        <InvalidImageToast
          message={invalidImg.message}
          score={invalidImg.score}
          onRetry={() => { setInvalidImg(null); setStep(1); setTimeout(() => fileInputRef.current?.click(), 100); }}
          onDismiss={() => setInvalidImg(null)}
        />
      )}

      <div className="md:ml-56 pt-15 min-h-screen transition-colors duration-300"
        style={{ background:pageBg, fontFamily:"'DM Sans','Sora',sans-serif" }}>

        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Sora:wght@600;700;800&display=swap');
          @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
          .fu{animation:fadeUp 0.45s cubic-bezier(.16,1,.3,1) both}
          input[type=number]::-webkit-inner-spin-button,
          input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
          input[type=number]{-moz-appearance:textfield}
        `}</style>

        <div className="px-5 md:px-8 py-7 max-w-3xl mx-auto">

          {/* Header */}
          <div className="fu mb-6">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1 h-5 rounded-full" style={{ background:'linear-gradient(180deg,#4FACFE,#7C6FFF)' }}/>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color:subtext }}>Analysis</p>
            </div>
            <h1 className="text-2xl font-bold" style={{ color:text, fontFamily:"'Sora',sans-serif" }}>New Screening</h1>
            <p className="text-sm mt-1" style={{ color:subtext }}>AI-powered retinal analysis in two steps</p>
          </div>

          {/* Step indicator */}
          <div className="fu flex items-center gap-2 mb-6">
            {[1,2].map((n, i) => (
              <div key={n} className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
                  style={{ background:step===n?'linear-gradient(135deg,#4FACFE,#7C6FFF)':(step>n?'rgba(79,172,254,0.18)':(isDark?'rgba(255,255,255,0.08)':'rgba(30,77,140,0.08)')), color:step===n?'#fff':(step>n?'#4FACFE':subtext) }}>
                  {step>n?'✓':n}
                </div>
                <span className="text-xs font-medium hidden sm:inline" style={{ color:step===n?text:subtext }}>
                  {n===1?'Upload Image':'Health Info'}
                </span>
                {i<1 && <div className="w-8 h-px mx-1" style={{ background:step>1?'#4FACFE':divider }}/>}
              </div>
            ))}
          </div>

          {/* Pre-fill banner */}
          {dataLoaded && step===2 && (
            <div className="fu mb-4 flex items-center justify-between px-4 py-3 rounded-xl border"
              style={{ background:'rgba(79,172,254,0.07)', borderColor:'rgba(79,172,254,0.2)' }}>
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" fill="none" stroke="#4FACFE" strokeWidth="2" strokeLinecap="round" className="w-4 h-4 shrink-0">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
                <span className="text-xs font-semibold" style={{ color:'#4FACFE' }}>Previous data pre-filled — please review</span>
              </div>
              <button type="button" onClick={clearSaved} className="text-xs" style={{ color:subtext }}>Clear</button>
            </div>
          )}

          {/* Clinical alerts */}
          {step===2 && criticals.length > 0 && (
            <div className="fu mb-4 rounded-2xl overflow-hidden border" style={{ borderColor:'rgba(239,68,68,0.4)', background:isDark?'rgba(239,68,68,0.1)':'rgba(254,242,242,1)' }}>
              <div className="px-5 py-3" style={{ background:'rgba(239,68,68,0.16)', borderBottom:'1px solid rgba(239,68,68,0.2)' }}>
                <p className="text-sm font-bold text-red-500">🔴 Critical — See a Doctor Immediately</p>
              </div>
              <div className="px-5 py-3 space-y-1.5">
                {criticals.map((a,i) => <p key={i} className="text-sm" style={{ color:isDark?'rgba(255,200,200,0.9)':'rgba(153,27,27,0.9)' }}>{a.message}</p>)}
              </div>
            </div>
          )}
          {step===2 && warnings.length > 0 && (
            <div className="fu mb-4 rounded-xl border px-5 py-3 space-y-1" style={{ background:'rgba(245,158,11,0.07)', borderColor:'rgba(245,158,11,0.3)' }}>
              {warnings.map((a,i) => <p key={i} className="text-xs" style={{ color:isDark?'rgba(253,230,138,0.9)':'rgba(146,64,14,0.9)' }}>⚠️ {a.message}</p>)}
            </div>
          )}
          {step===2 && infos.length > 0 && (
            <div className="fu mb-4 rounded-xl border px-5 py-3 space-y-1" style={{ background:'rgba(79,172,254,0.05)', borderColor:'rgba(79,172,254,0.2)' }}>
              {infos.map((a,i) => <p key={i} className="text-xs" style={{ color:isDark?'rgba(147,197,253,0.9)':'rgba(30,64,175,0.9)' }}>ℹ️ {a.message}</p>)}
            </div>
          )}

          {/* General error */}
          {generalError && (
            <div className="fu mb-4 flex items-center gap-3 px-4 py-3 rounded-xl border border-red-500/20" style={{ background:'rgba(239,68,68,0.08)' }}>
              <span className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center text-red-400 text-xs font-bold shrink-0">!</span>
              <p className="text-sm text-red-400 font-medium">{generalError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Step 1: Image */}
            {step===1 && (
              <div className="fu rounded-2xl overflow-hidden border" style={{ background:cardBg, borderColor:cardBorder }}>
                <div className="px-6 py-5" style={{ borderBottom:`1px solid ${divider}` }}>
                  <h2 className="text-sm font-bold" style={{ color:text }}>Upload Retinal Image</h2>
                  <p className="text-xs mt-0.5" style={{ color:subtext }}>Must be a retinal fundus photograph · JPEG or PNG · max 10MB</p>
                </div>
                <div className="p-6">
                  {!preview ? (
                    <>
                      <input ref={fileInputRef} type="file" accept="image/jpeg,image/jpg,image/png"
                        onChange={e => { const f=e.target.files?.[0]; if(f) processFile(f); }}
                        className="hidden" id="img-upload"/>
                      <label htmlFor="img-upload"
                        onDragOver={e=>{e.preventDefault();setDragOver(true);}}
                        onDragLeave={()=>setDragOver(false)}
                        onDrop={e=>{e.preventDefault();setDragOver(false);const f=e.dataTransfer.files?.[0];if(f&&f.type.startsWith('image/'))processFile(f);}}
                        className="flex flex-col items-center justify-center rounded-2xl p-10 cursor-pointer transition-all duration-300 border-2 border-dashed"
                        style={{ borderColor:dragOver?'rgba(79,172,254,0.7)':(isDark?'rgba(255,255,255,0.12)':'rgba(0,0,0,0.1)'), background:dragOver?'rgba(79,172,254,0.07)':'transparent' }}>
                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background:'rgba(79,172,254,0.1)', border:'1px solid rgba(79,172,254,0.2)' }}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="#4FACFE" strokeWidth="1.5" strokeLinecap="round" className="w-7 h-7">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                            <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                          </svg>
                        </div>
                        <p className="text-sm font-semibold mb-1" style={{ color:text }}>Drop image here or <span style={{ color:'#4FACFE' }}>browse</span></p>
                        <p className="text-xs" style={{ color:subtext }}>JPEG or PNG</p>
                      </label>
                      <div className="mt-4 p-4 rounded-xl border space-y-1.5" style={{ background:'rgba(79,172,254,0.05)', borderColor:'rgba(79,172,254,0.15)' }}>
                        <p className="text-xs font-semibold" style={{ color:'rgba(79,172,254,0.9)' }}>📷 Accepted: Retinal fundus photographs</p>
                        <p className="text-xs" style={{ color:'rgba(239,68,68,0.8)' }}>⚠ Rejected: signatures · documents · animals · buildings · screenshots · X-rays</p>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-4">
                      <div className="rounded-xl overflow-hidden border relative group" style={{ borderColor:cardBorder }}>
                        <img src={preview} alt="Retinal scan" className="w-full max-h-72 object-contain" style={{ background:'#000' }}/>
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <button type="button" onClick={resetImage} className="px-4 py-2 rounded-lg bg-red-500/80 text-white text-sm font-medium">Remove</button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs" style={{ color:subtext }}><span className="text-green-500">✓</span> {fundusImage?.name}</p>
                        <button type="button" onClick={resetImage} className="text-xs text-red-400/60 hover:text-red-400">Change</button>
                      </div>
                      <button type="button" onClick={() => { if(fundusImage){setStep(2);setGeneralError('');} }}
                        className="w-full py-3.5 rounded-xl text-sm font-semibold text-white hover:opacity-90"
                        style={{ background:'linear-gradient(135deg,#0369a1,#4338ca)' }}>
                        Continue to Health Info →
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 2: Clinical */}
            {step===2 && (
              <div className="fu rounded-2xl overflow-hidden border" style={{ background:cardBg, borderColor:cardBorder }}>
                <div className="px-6 py-5 flex items-center justify-between" style={{ borderBottom:`1px solid ${divider}` }}>
                  <div>
                    <h2 className="text-sm font-bold" style={{ color:text }}>Your Health Information</h2>
                    <p className="text-xs mt-0.5" style={{ color:subtext }}>* Required — all values must be positive numbers</p>
                  </div>
                  <button type="button" onClick={() => setStep(1)} className="text-xs font-semibold" style={{ color:'#4FACFE' }}>← Back</button>
                </div>
                <div className="p-6 space-y-6">

                  {/* Required fields */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background:'rgba(79,172,254,0.15)' }}>
                        <svg viewBox="0 0 16 16" fill="none" stroke="#4FACFE" strokeWidth="2" strokeLinecap="round" className="w-3 h-3"><circle cx="8" cy="8" r="6"/><path d="M8 5v3.5M8 11h.01"/></svg>
                      </div>
                      <p className="text-xs font-bold uppercase tracking-wider" style={{ color:'#4FACFE' }}>Required Fields</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {primaryF.map(f => {
                        const err = fieldErrors[f.name];
                        return (
                          <div key={f.name}>
                            <div className="flex items-center justify-between mb-1.5">
                              <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color:subtext }}>
                                {f.label} <span style={{ color:'#4FACFE' }}>*</span>
                              </label>
                              <span className="text-[10px]" style={{ color:subtext }}>{f.desc}</span>
                            </div>
                            <div className="flex items-stretch rounded-xl overflow-hidden border transition-colors duration-200"
                              style={{ background:err?'rgba(239,68,68,0.04)':inputBg, borderColor:err?'rgba(239,68,68,0.5)':inputBdr }}>
                              <input name={f.name} type="number" min="0" step={f.step||'1'}
                                value={data[f.name]} onChange={handleInput} placeholder={f.placeholder}
                                className="flex-1 bg-transparent border-none outline-none px-3 py-2.5 text-sm"
                                style={{ color:text, fontFamily:"'DM Sans',sans-serif" }}/>
                              <span className="flex items-center px-3 text-xs font-semibold border-l shrink-0"
                                style={{ color:subtext, borderColor:isDark?'rgba(255,255,255,0.08)':'rgba(0,0,0,0.07)', background:isDark?'rgba(255,255,255,0.04)':'rgba(0,0,0,0.03)' }}>
                                {f.unit}
                              </span>
                            </div>
                            {err && <p className="text-xs text-red-400 mt-1">⚠ {err}</p>}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional fields */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background:isDark?'rgba(255,255,255,0.07)':'rgba(0,0,0,0.05)' }}>
                        <svg viewBox="0 0 16 16" fill="none" stroke={subtext} strokeWidth="2" strokeLinecap="round" className="w-3 h-3"><path d="M8 2v12M2 8h12"/></svg>
                      </div>
                      <p className="text-xs font-bold uppercase tracking-wider" style={{ color:subtext }}>Optional — improves accuracy</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {secondaryF.map(f => {
                        const err = fieldErrors[f.name];
                        return (
                          <div key={f.name}>
                            <div className="flex items-center justify-between mb-1.5">
                              <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color:subtext }}>{f.label}</label>
                              <span className="text-[10px]" style={{ color:subtext }}>{f.desc}</span>
                            </div>
                            <div className="flex items-stretch rounded-xl overflow-hidden border transition-colors duration-200"
                              style={{ background:err?'rgba(239,68,68,0.04)':inputBg, borderColor:err?'rgba(239,68,68,0.5)':inputBdr }}>
                              <input name={f.name} type="number" min="0" step={f.step||'1'}
                                value={data[f.name]} onChange={handleInput} placeholder={f.placeholder}
                                className="flex-1 bg-transparent border-none outline-none px-3 py-2.5 text-sm"
                                style={{ color:text, fontFamily:"'DM Sans',sans-serif" }}/>
                              <span className="flex items-center px-3 text-xs font-semibold border-l shrink-0"
                                style={{ color:subtext, borderColor:isDark?'rgba(255,255,255,0.08)':'rgba(0,0,0,0.07)', background:isDark?'rgba(255,255,255,0.04)':'rgba(0,0,0,0.03)' }}>
                                {f.unit}
                              </span>
                            </div>
                            {err && <p className="text-xs text-red-400 mt-1">⚠ {err}</p>}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <button type="submit" disabled={loading}
                    className="w-full py-3.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                    style={{ background:loading?'rgba(79,172,254,0.4)':'linear-gradient(135deg,#0369a1,#4338ca)' }}>
                    {loading ? (
                      <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Analysing retinal image…</>
                    ) : (
                      <><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-4 h-4"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>Run AI Analysis</>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
         {/* Footer */}
      <Footer />
      </div>
    </>
  );
};

export default DiagnosisPage;