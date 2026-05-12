import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { Text } from 'react-native';
import { Colors } from '../../constants/colors';
import { FontFamily } from '../../constants/typography';
import { getComboLabel } from '../../lib/scoring';

interface ComboCounterProps {
  combo: number;
}

export function ComboCounter({ combo }: ComboCounterProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (combo > 0) {
      scale.value = withSequence(
        withSpring(1.4, { damping: 8 }),
        withSpring(1, { damping: 12 })
      );
    }
  }, [combo]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (combo < 1) return null;

  const label = getComboLabel(combo);
  const color = combo >= 5 ? Colors.wrong : combo >= 2 ? Colors.gold : Colors.amber;

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(200)}
      style={[styles.container, { borderColor: color }, animStyle]}
    >
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    borderWidth: 1.5,
    paddingVertical: 4,
    paddingHorizontal: 12,
    alignSelf: 'center',
    backgroundColor: Colors.surface,
  },
  label: {
    fontFamily: FontFamily.cairo,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
