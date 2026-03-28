export const FONTS = "'DM Sans', 'Sora', sans-serif";

export const ACCENT = {
  blue:         '#4FACFE',
  gradient:     'linear-gradient(135deg, #4FACFE, #7C6FFF)',
  gradientText: 'linear-gradient(90deg, #4FACFE, #9B8FFF)',
  primaryBtn:   'linear-gradient(135deg, #0369a1, #4338ca)',
};

export const SEVERITY: Record<number, {
  label: string; color: string; glow: string; bg: string; ring: string;
}> = {
  0: { label: 'No DR',    color: '#10B981', glow: 'rgba(16,185,129,0.25)', bg: 'rgba(16,185,129,0.10)', ring: 'rgba(16,185,129,0.28)' },
  1: { label: 'Mild',     color: '#F59E0B', glow: 'rgba(245,158,11,0.25)', bg: 'rgba(245,158,11,0.10)', ring: 'rgba(245,158,11,0.28)' },
  2: { label: 'Moderate', color: '#F97316', glow: 'rgba(249,115,22,0.25)', bg: 'rgba(249,115,22,0.10)', ring: 'rgba(249,115,22,0.28)' },
  3: { label: 'Severe',   color: '#EF4444', glow: 'rgba(239,68,68,0.25)',  bg: 'rgba(239,68,68,0.10)',  ring: 'rgba(239,68,68,0.28)'  },
  4: { label: 'PDR',      color: '#DC2626', glow: 'rgba(220,38,38,0.3)',   bg: 'rgba(220,38,38,0.10)',  ring: 'rgba(220,38,38,0.28)'  },
};

/**
 * tokens(isDark) → all design tokens for the current theme.
 *
 * Light mode key decisions:
 *   • sidebarBg & topbarBg are the SAME deep navy (#1A2F4E) so the chrome looks unified.
 *   • pageBg is a muted off-white (#ECEDF0) instead of the previous blue-tinted light gray.
 */
export const tokens = (isDark: boolean) => isDark
  ? {
      // ── Dark mode ────────────────────────────────────────────────────────
      pageBg:      '#19293D',
      sidebarBg:   '#19293D',
      topbarBg:    '#1E3252',
      cardBg:      'rgba(255,255,255,0.06)',
      cardBorder:  'rgba(255,255,255,0.09)',
      text:        'rgba(255,255,255,0.92)',
      subtext:     'rgba(255,255,255,0.48)',
      divider:     'rgba(255,255,255,0.06)',
      inner:       'rgba(255,255,255,0.05)',
      innerBorder: 'rgba(255,255,255,0.08)',
      hover:       'rgba(255,255,255,0.07)',
      labelText:   'rgba(255,255,255,0.55)',
      inputBg:     'rgba(255,255,255,0.06)',
      inputBorder: 'rgba(255,255,255,0.12)',
    }
  : {
      // ── Light mode ───────────────────────────────────────────────────────
      pageBg:      '#ECEDF0',
      sidebarBg:   '#1A2F4E',
      topbarBg:    '#1A2F4E',
      cardBg:      '#FFFFFF',
      cardBorder:  'rgba(0,0,0,0.07)',
      text:        '#1A2537',
      subtext:     'rgba(26,37,55,0.52)',
      divider:     'rgba(0,0,0,0.05)',
      inner:       'rgba(0,0,0,0.03)',
      innerBorder: 'rgba(0,0,0,0.06)',
      hover:       'rgba(0,0,0,0.04)',
      labelText:   'rgba(26,37,55,0.60)',
      inputBg:     '#FFFFFF',
      inputBorder: 'rgba(0,0,0,0.14)',
    };