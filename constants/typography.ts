import { Platform } from 'react-native';

export const FontFamily = {
  cairo: 'Cairo-Bold',
  cairoRegular: 'Cairo-Regular',
  cairoSemiBold: 'Cairo-SemiBold',
  bebas: 'BebasNeue-Regular',
  system: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' }),
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  '2xl': 28,
  '3xl': 34,
  '4xl': 42,
  '5xl': 52,
  score: 64,
} as const;

export const LineHeight = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
} as const;

export const Typography = {
  display: {
    fontFamily: FontFamily.bebas,
    fontSize: FontSize['5xl'],
    letterSpacing: 2,
  },
  headline: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize['2xl'],
    lineHeight: FontSize['2xl'] * 1.4,
  },
  title: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.xl,
    lineHeight: FontSize.xl * 1.4,
  },
  body: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.base,
    lineHeight: FontSize.base * 1.6,
  },
  caption: {
    fontFamily: FontFamily.cairoRegular,
    fontSize: FontSize.sm,
    lineHeight: FontSize.sm * 1.5,
  },
  score: {
    fontFamily: FontFamily.bebas,
    fontSize: FontSize.score,
    letterSpacing: 3,
  },
} as const;
