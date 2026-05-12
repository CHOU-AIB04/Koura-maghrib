import React from 'react';
import { View, Text, StyleSheet, type ViewStyle } from 'react-native';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';

interface BadgeProps {
  label: string;
  color?: string;
  bgColor?: string;
  style?: ViewStyle;
  size?: 'sm' | 'md';
}

export function Badge({ label, color = Colors.gold, bgColor, style, size = 'md' }: BadgeProps) {
  const bg = bgColor ?? `${color}22`;
  return (
    <View style={[styles.badge, { backgroundColor: bg, borderColor: color }, size === 'sm' && styles.sm, style]}>
      <Text style={[styles.label, { color }, size === 'sm' && styles.smLabel]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  sm: {
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  label: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  smLabel: {
    fontSize: FontSize.xs,
  },
});
