import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Button } from '../../components/ui/Button';
import { useUserStore } from '../../store/userStore';
import { supabase, signInAnonymously } from '../../lib/supabase';
import type { Country } from '../../types';

const COUNTRIES: { code: Country; label: string; flag: string }[] = [
  { code: 'MA', label: 'المغرب', flag: '🇲🇦' },
  { code: 'DZ', label: 'الجزائر', flag: '🇩🇿' },
  { code: 'TN', label: 'تونس', flag: '🇹🇳' },
];

type Step = 'country' | 'username' | 'done';

export default function OnboardingScreen() {
  const router = useRouter();
  const { createProfile } = useUserStore();
  const [step, setStep] = useState<Step>('country');
  const [country, setCountry] = useState<Country | null>(null);
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCountrySelect = (code: Country) => {
    setCountry(code);
    setStep('username');
  };

  const handleUsernameSubmit = async () => {
    if (!country) return;
    const trimmed = username.trim();
    if (trimmed.length < 3) {
      Alert.alert('خطأ', 'يجب أن يتكون الاسم من 3 أحرف على الأقل');
      return;
    }
    if (trimmed.length > 20) {
      Alert.alert('خطأ', 'يجب ألا يتجاوز الاسم 20 حرفاً');
      return;
    }

    setLoading(true);
    try {
      const session = await signInAnonymously();
      const userId = session.user?.id;
      if (!userId) throw new Error('No user id');

      await createProfile({ id: userId, username: trimmed, country });
      router.replace('/(tabs)/');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'حدث خطأ';
      if (msg.includes('duplicate') || msg.includes('unique')) {
        Alert.alert('خطأ', 'هذا الاسم مستخدم بالفعل، اختر اسماً آخر');
      } else {
        Alert.alert('خطأ', 'تعذر إنشاء الحساب. تحقق من اتصالك بالإنترنت');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={[Colors.green, Colors.bg]} style={styles.container} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 0.5 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Animated.View entering={FadeInDown.duration(600)} style={styles.header}>
            <Text style={styles.emoji}>⚽</Text>
            <Text style={styles.title}>مرحباً بك في كورة المغرب</Text>
            <Text style={styles.subtitle}>أكبر اختبار كروي للمغاربة والجزائريين والتونسيين</Text>
          </Animated.View>

          {step === 'country' && (
            <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.section}>
              <Text style={styles.sectionTitle}>اختر بلدك 🌍</Text>
              <View style={styles.countriesGrid}>
                {COUNTRIES.map((c) => (
                  <TouchableOpacity
                    key={c.code}
                    onPress={() => handleCountrySelect(c.code)}
                    style={[styles.countryCard, country === c.code && styles.countryCardActive]}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.countryFlag}>{c.flag}</Text>
                    <Text style={styles.countryLabel}>{c.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Animated.View>
          )}

          {step === 'username' && (
            <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.section}>
              <Text style={styles.sectionTitle}>اختر اسمك في اللعبة 🎮</Text>
              <TextInput
                style={styles.input}
                value={username}
                onChangeText={setUsername}
                placeholder="اسم المستخدم..."
                placeholderTextColor={Colors.textMuted}
                maxLength={20}
                autoFocus
                textAlign="right"
              />
              <Text style={styles.hint}>بين 3 و20 حرفاً، بدون مسافات</Text>
              <Button
                label="ابدأ اللعب 🚀"
                onPress={handleUsernameSubmit}
                loading={loading}
                disabled={username.trim().length < 3}
                fullWidth
                size="lg"
                style={{ marginTop: 24 }}
              />
              <TouchableOpacity onPress={() => setStep('country')} style={{ marginTop: 16, alignItems: 'center' }}>
                <Text style={styles.backLink}>← تغيير البلد</Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flexGrow: 1, padding: 24, gap: 32, paddingTop: 60 },
  header: { alignItems: 'center', gap: 12 },
  emoji: { fontSize: 56 },
  title: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize['2xl'],
    color: Colors.gold,
    textAlign: 'center',
    lineHeight: FontSize['2xl'] * 1.4,
  },
  subtitle: {
    fontFamily: FontFamily.cairoRegular,
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: FontSize.base * 1.6,
  },
  section: { gap: 16 },
  sectionTitle: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.xl,
    color: Colors.white,
    textAlign: 'center',
  },
  countriesGrid: { flexDirection: 'row', gap: 12, justifyContent: 'center' },
  countryCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  countryCardActive: {
    borderColor: Colors.gold,
    backgroundColor: `${Colors.gold}22`,
  },
  countryFlag: { fontSize: 40 },
  countryLabel: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.base,
    color: Colors.white,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: 16,
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.md,
    color: Colors.white,
    textAlign: 'right',
  },
  hint: {
    fontFamily: FontFamily.cairoRegular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    textAlign: 'right',
  },
  backLink: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
});
