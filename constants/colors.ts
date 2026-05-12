export const Colors = {
  bg: '#0D1117',
  surface: '#161B22',
  surfaceAlt: '#1C2128',
  border: '#30363D',

  green: '#0A4A2E',
  greenLight: '#0D5C39',
  greenDark: '#082D1C',

  gold: '#C9972B',
  goldLight: '#E0A830',
  goldDark: '#A67820',

  correct: '#00E676',
  correctDim: '#00C853',
  wrong: '#E53935',
  wrongDim: '#C62828',

  white: '#FFFFFF',
  textPrimary: '#FFFFFF',
  textSecondary: '#8B949E',
  textMuted: '#6E7681',

  amber: '#FFA000',
  purple: '#7C3AED',
  blue: '#1D4ED8',

  overlay: 'rgba(13, 17, 23, 0.85)',
  overlayLight: 'rgba(13, 17, 23, 0.5)',

  ma: '#C1272D',
  dz: '#007A5E',
  tn: '#E70013',

  gradients: {
    green: ['#0A4A2E', '#082D1C'],
    gold: ['#C9972B', '#A67820'],
    dark: ['#161B22', '#0D1117'],
    correct: ['#00E676', '#00C853'],
    wrong: ['#E53935', '#C62828'],
    game: ['#0D1117', '#0A1A10'],
  },
} as const;

export type ColorKey = keyof typeof Colors;
