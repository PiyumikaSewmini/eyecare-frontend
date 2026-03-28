/**
 * Input Component — with dark/light theme support
 * Save to: src/components/ui/Input.tsx
 */

import React from 'react';
import { useTheme } from '../../context/ThemeContext';

interface InputProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  helpText?: string;
  icon?: React.ReactNode;
  step?: string;
  disabled?: boolean;
  unit?: string; // optional unit label shown on right (e.g. "%" or "mmHg")
}

const Input: React.FC<InputProps> = ({
  label, name, type = 'text', value, onChange,
  placeholder, required = false, error, helpText,
  icon, step, disabled, unit,
}) => {
  const { isDark } = useTheme();

  const text       = isDark ? 'rgba(255,255,255,0.85)' : '#1A2537';
  const subtext    = isDark ? 'rgba(255,255,255,0.35)' : 'rgba(26,37,55,0.45)';
  const labelColor = isDark ? 'rgba(255,255,255,0.4)'  : 'rgba(26,37,55,0.52)';
  const inputBg    = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';
  const inputBorder= error
    ? 'rgba(239,68,68,0.45)'
    : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.12)');

  const id = `input-${name}`;

  return (
    <div className="w-full" style={{ fontFamily: "'DM Sans',sans-serif" }}>

      {/* Label */}
      <label htmlFor={id}
        className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider mb-2"
        style={{ color: labelColor }}>
        {label}
        {required && <span style={{ color: '#4FACFE' }}>*</span>}
      </label>

      {/* Input wrapper */}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: isDark ? 'rgba(255,255,255,0.25)' : 'rgba(26,37,55,0.3)' }}>
            {icon}
          </div>
        )}

        <input
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          step={step}
          disabled={disabled}
          style={{
            width: '100%',
            background: disabled ? (isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)') : inputBg,
            border: `1.5px solid ${inputBorder}`,
            borderRadius: '12px',
            padding: `10px ${unit ? '52px' : icon ? '14px' : '14px'} 10px ${icon ? '38px' : '14px'}`,
            color: disabled ? subtext : text,
            fontSize: '13px',
            fontFamily: "'DM Sans',sans-serif",
            outline: 'none',
            transition: 'all 0.2s',
            cursor: disabled ? 'not-allowed' : 'text',
            opacity: disabled ? 0.65 : 1,
          }}
          onFocus={e => {
            if (!disabled && !error) {
              e.target.style.borderColor = 'rgba(79,172,254,0.55)';
              e.target.style.background = isDark ? 'rgba(79,172,254,0.06)' : 'rgba(79,172,254,0.04)';
              e.target.style.boxShadow = '0 0 0 3px rgba(79,172,254,0.1)';
            }
          }}
          onBlur={e => {
            e.target.style.borderColor = inputBorder;
            e.target.style.background = disabled ? (isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)') : inputBg;
            e.target.style.boxShadow = 'none';
          }}
        />

        {/* Unit badge */}
        {unit && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium pointer-events-none px-1.5 py-0.5 rounded-md"
            style={{ color: subtext, background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' }}>
            {unit}
          </span>
        )}
      </div>

      {/* Error */}
      {error && (
        <p className="mt-1.5 text-xs flex items-center gap-1.5" style={{ color: '#EF4444' }}>
          <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
          </svg>
          {error}
        </p>
      )}

      {/* Help text */}
      {helpText && !error && (
        <p className="mt-1.5 text-[11px]" style={{ color: subtext }}>{helpText}</p>
      )}
    </div>
  );
};

export default Input;