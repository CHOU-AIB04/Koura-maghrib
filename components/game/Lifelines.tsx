import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../constants/colors';
import { FontFamily } from '../../constants/typography';
import type { Lifelines as LifelinesType } from '../../types';

interface LifelinesProps {
  lifelines: LifelinesType;
  onFiftyFifty: () => void;
  onSkip: () => void;
  onExtraTime: () => void;
  onRequestAd: (type: 'fiftyFifty' | 'skip' | 'extraTime') => void;
  isAnswered: boolean;
}

interface LifelineButtonProps {
  icon: string;
  label: string;
  count: number;
  onPress: () => void;
  disabled: boolean;
}

function LifelineButton({ icon, label, count, onPress, disabled }: LifelineButtonProps) {
  const handlePress = () => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled}
      style={[styles.lifelineBtn, disabled && styles.disabled]}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{icon}</Text>
        {count > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{count}</Text>
          </View>
        )}
      </View>
      <Text style={[styles.lifelineLabel, disabled && styles.disabledText]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Lifelines({
  lifelines,
  onFiftyFifty,
  onSkip,
  onExtraTime,
  isAnswered,
}: LifelinesProps) {
  return (
    <View style={styles.container}>
      <LifelineButton
        icon="✂️"
        label="50/50"
        count={lifelines.fiftyFifty}
        onPress={onFiftyFifty}
        disabled={isAnswered || lifelines.fiftyFifty <= 0}
      />
      <LifelineButton
        icon="⏭️"
        label="تخطي"
        count={lifelines.skip}
        onPress={onSkip}
        disabled={isAnswered || lifelines.skip <= 0}
      />
      <LifelineButton
        icon="⏱️"
        label="+10 ث"
        count={lifelines.extraTime}
        onPress={onExtraTime}
        disabled={isAnswered || lifelines.extraTime <= 0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  lifelineBtn: {
    alignItems: 'center',
    gap: 4,
    padding: 8,
  },
  iconContainer: {
    position: 'relative',
    width: 44,
    height: 44,
    backgroundColor: Colors.surface,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  icon: {
    fontSize: 22,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: Colors.gold,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  badgeText: {
    color: Colors.bg,
    fontSize: 10,
    fontFamily: FontFamily.cairo,
    fontWeight: 'bold',
  },
  lifelineLabel: {
    fontFamily: FontFamily.cairo,
    fontSize: 11,
    color: Colors.textSecondary,
  },
  disabled: {
    opacity: 0.3,
  },
  disabledText: {
    color: Colors.textMuted,
  },
});
