import React from 'react';
import { useTheme } from '../../context/ThemeContext';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  loading?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  children, onClick, type = 'button',
  variant = 'primary', size = 'md',
  disabled = false, fullWidth = false,
  icon, iconRight, loading = false,
}) => {
  const { isDark } = useTheme();

  const base = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const sizes = {
    sm: 'px-4 py-2 text-xs gap-1.5',
    md: 'px-5 py-2.5 text-sm gap-2',
    lg: 'px-7 py-3.5 text-base gap-2.5',
  };

  const variants: Record<string, React.CSSProperties> = {
    primary: {
      background: 'linear-gradient(135deg, #0369a1, #4338ca)',
      color: '#fff',
      boxShadow: '0 2px 12px rgba(79,172,254,0.2)',
    },
    secondary: {
      background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
      color: isDark ? 'rgba(255,255,255,0.75)' : '#1A2537',
      border: `1.5px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
    },
    outline: {
      background: 'transparent',
      color: '#4FACFE',
      border: '1.5px solid rgba(79,172,254,0.45)',
    },
    ghost: {
      background: 'transparent',
      color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(26,37,55,0.55)',
    },
    danger: {
      background: 'rgba(239,68,68,0.12)',
      color: '#EF4444',
      border: '1.5px solid rgba(239,68,68,0.25)',
    },
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${base} ${sizes[size]} ${fullWidth ? 'w-full' : ''}`}
      style={variants[variant]}
      onMouseEnter={e => {
        if (disabled || loading) return;
        const el = e.currentTarget as HTMLElement;
        if (variant === 'primary') { el.style.opacity = '0.88'; el.style.transform = 'translateY(-1px)'; el.style.boxShadow = '0 6px 20px rgba(79,172,254,0.28)'; }
        if (variant === 'secondary') el.style.background = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.09)';
        if (variant === 'outline') { el.style.background = 'rgba(79,172,254,0.08)'; }
        if (variant === 'ghost') { el.style.background = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'; }
        if (variant === 'danger') el.style.background = 'rgba(239,68,68,0.18)';
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement;
        Object.assign(el.style, variants[variant]);
        el.style.transform = '';
      }}>

      {loading && (
        <svg className="animate-spin w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
      )}
      {!loading && icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
      {iconRight && <span className="shrink-0">{iconRight}</span>}
    </button>
  );
};

export default Button;