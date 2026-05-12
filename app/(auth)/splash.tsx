import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeIn, FadeInDown, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { useUserStore } from '../../store/userStore';
import { supabase } from '../../lib/supabase';

export default function SplashScreen() {
  const router = useRouter();
  const { profile, isOnboarded } = useUserStore();
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1.08, { duration: 1200 }), -1, true);
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.replace('/(auth)/onboarding');
      } else if (!profile) {
        router.replace('/(auth)/onboarding');
      } else {
        router.replace('/(tabs)/');
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, [profile]);

  return (
    <LinearGradient
      colors={[Colors.green, Colors.bg, Colors.bg]}
      style={styles.container}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
    >
      <Animated.View entering={FadeIn.duration(800)} style={styles.logoContainer}>
        <Text style={styles.emoji}>⚽</Text>
        <Animated.Text style={styles.title}>كورة المغرب</Animated.Text>
        <Animated.Text entering={FadeInDown.delay(400).duration(600)} style={styles.subtitle}>
          اختبر معلوماتك الكروية
        </Animated.Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(800).duration(600)} style={styles.footer}>
        <View style={styles.dotsRow}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.dot, { opacity: 0.5 + i * 0.25 }]} />
          ))}
        </View>
        <Text style={styles.footerText}>المغرب · الجزائر · تونس</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bg,
  },
  logoContainer: {
    alignItems: 'center',
    gap: 12,
  },
  emoji: {
    fontSize: 80,
    marginBottom: 8,
  },
  title: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize['3xl'],
    color: Colors.gold,
    textAlign: 'center',
    letterSpacing: 1,
  },
  subtitle: {
    fontFamily: FontFamily.cairoRegular,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 48,
    alignItems: 'center',
    gap: 12,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.gold,
  },
  footerText: {
    fontFamily: FontFamily.cairoRegular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
});
