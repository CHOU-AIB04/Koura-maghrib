import React, { useEffect } from 'react';
import { TouchableOpacity, Text, StyleSheet, type ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

interface AnswerButtonProps {
  label: string;
  index: number;
  onPress: (index: number) => void;
  isSelected: boolean;
  isCorrect: boolean;
  isEliminated: boolean;
  isAnswered: boolean;
  style?: ViewStyle;
}

export function AnswerButton({
  label,
  index,
  onPress,
  isSelected,
  isCorrect,
  isEliminated,
  isAnswered,
  style,
}: AnswerButtonProps) {
  const scale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(isEliminated ? 0.3 : 1);

  useEffect(() => {
    if (!isAnswered) return;

    if (isSelected && !isCorrect) {
      translateX.value = withSequence(
        withTiming(-8, { duration: 60 }),
        withTiming(8, { duration: 60 }),
        withTiming(-6, { duration: 60 }),
        withTiming(6, { duration: 60 }),
        withTiming(0, { duration: 60 })
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }

    if (isSelected && isCorrect) {
      scale.value = withSequence(
        withSpring(1.05, { damping: 10 }),
        withSpring(1, { damping: 15 })
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [isAnswered]);

  const handlePress = () => {
    if (isAnswered || isEliminated) return;
    scale.value = withSequence(
      withSpring(0.95, { damping: 15 }),
      withSpring(1, { damping: 15 })
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress(index);
  };

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateX: translateX.value }],
    opacity: opacity.value,
  }));

  const getButtonStyle = () => {
    if (isEliminated) return styles.eliminated;
    if (!isAnswered) return styles.default;
    if (isCorrect) return styles.correct;
    if (isSelected && !isCorrect) return styles.wrong;
    return styles.neutral;
  };

  const getTextColor = () => {
    if (!isAnswered) return Colors.textPrimary;
    if (isCorrect) return Colors.bg;
    if (isSelected) return Colors.white;
    return Colors.textMuted;
  };

  const LETTERS = ['أ', 'ب', 'ج', 'د'];

  return (
    <AnimatedTouchable
      onPress={handlePress}
      style={[styles.button, getButtonStyle(), animStyle, style]}
      activeOpacity={0.85}
      disabled={isAnswered || isEliminated}
    >
      <Text style={[styles.letter, { color: getTextColor() }]}>{LETTERS[index]}</Text>
      <Text style={[styles.label, { color: getTextColor() }]} numberOfLines={3}>
        {label}
      </Text>
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    borderWidth: 1.5,
  },
  default: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
  },
  correct: {
    backgroundColor: Colors.correct,
    borderColor: Colors.correct,
  },
  wrong: {
    backgroundColor: Colors.wrong,
    borderColor: Colors.wrong,
  },
  neutral: {
    backgroundColor: Colors.surfaceAlt,
    borderColor: Colors.border,
    opacity: 0.6,
  },
  eliminated: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    opacity: 0.3,
  },
  letter: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.base,
    fontWeight: 'bold',
    width: 24,
    textAlign: 'center',
  },
  label: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.base,
    flex: 1,
    textAlign: 'right',
    lineHeight: 22,
  },
});
