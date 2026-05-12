import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Alert, Share } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useUserStore } from '../../store/userStore';
import { supabase } from '../../lib/supabase';
import { generateChallengeCode, getQuestionsForMode } from '../../lib/gameEngine';
import { useChallengeRealtime } from '../../hooks/useSupabaseRealtime';
import type { Challenge } from '../../types';

type ScreenState = 'menu' | 'creating' | 'waiting' | 'joining' | 'playing';

export default function VersusScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile } = useUserStore();
  const [state, setState] = useState<ScreenState>('menu');
  const [challengeCode, setChallengeCode] = useState('');
  const [inputCode, setInputCode] = useState('');
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(false);

  useChallengeRealtime(
    state === 'waiting' ? challengeCode : null,
    (updated) => {
      setChallenge(updated);
      if (updated.status === 'active') {
        router.replace(`/game/versus-play?code=${challengeCode}` as never);
      }
    }
  );

  const handleCreateChallenge = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const code = generateChallengeCode();
      const questions = getQuestionsForMode('versus', { country: profile.country });

      const { data, error } = await supabase
        .from('challenges')
        .insert({
          code,
          creator_id: profile.id,
          questions,
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;
      setChallengeCode(code);
      setChallenge(data as Challenge);
      setState('waiting');
    } catch {
      Alert.alert('خطأ', 'تعذر إنشاء التحدي');
    } finally {
      setLoading(false);
    }
  };

  const handleShareCode = async () => {
    await Share.share({
      message: `🎯 تحداني في كورة المغرب! استخدم الكود: ${challengeCode}\nلديك 24 ساعة!`,
    });
  };

  const handleJoinChallenge = async () => {
    if (!profile || inputCode.trim().length < 6) return;
    setLoading(true);
    try {
      const code = inputCode.trim().toUpperCase();
      const { data, error } = await supabase
        .from('challenges')
        .select('*')
        .eq('code', code)
        .eq('status', 'pending')
        .single();

      if (error || !data) {
        Alert.alert('خطأ', 'الكود غير صحيح أو منتهي الصلاحية');
        return;
      }

      await supabase
        .from('challenges')
        .update({ opponent_id: profile.id, status: 'active' })
        .eq('code', code);

      router.replace(`/game/versus-play?code=${code}` as never);
    } catch {
      Alert.alert('خطأ', 'تعذر الانضمام للتحدي');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Button label="←" onPress={() => router.back()} variant="ghost" size="sm" />
        <Text style={styles.title}>تحدي الأصدقاء ⚔️</Text>
        <View style={{ width: 40 }} />
      </View>

      {state === 'menu' && (
        <Animated.View entering={FadeInDown.duration(400)} style={styles.content}>
          <Card style={styles.menuCard}>
            <Text style={styles.cardTitle}>🎯 أنشئ تحدياً</Text>
            <Text style={styles.cardDesc}>أنشئ تحدياً وأرسل الكود لصديقك</Text>
            <Button label="إنشاء تحدي جديد" onPress={handleCreateChallenge} loading={loading} fullWidth size="lg" />
          </Card>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>أو</Text>
            <View style={styles.dividerLine} />
          </View>

          <Card style={styles.menuCard}>
            <Text style={styles.cardTitle}>🔑 انضم بكود</Text>
            <Text style={styles.cardDesc}>أدخل كود التحدي الذي أرسله لك صديقك</Text>
            <TextInput
              style={styles.codeInput}
              value={inputCode}
              onChangeText={(t) => setInputCode(t.toUpperCase())}
              placeholder="أدخل الكود هنا"
              placeholderTextColor={Colors.textMuted}
              maxLength={6}
              autoCapitalize="characters"
              textAlign="center"
            />
            <Button
              label="انضم للتحدي"
              onPress={handleJoinChallenge}
              loading={loading}
              disabled={inputCode.trim().length < 6}
              fullWidth
              size="lg"
              variant="secondary"
            />
          </Card>
        </Animated.View>
      )}

      {state === 'waiting' && (
        <Animated.View entering={ZoomIn.duration(500)} style={styles.waitingContainer}>
          <Text style={styles.waitingEmoji}>⏳</Text>
          <Text style={styles.waitingTitle}>في انتظار المنافس</Text>
          <View style={styles.codeDisplay}>
            <Text style={styles.codeLabel}>كود التحدي</Text>
            <Text style={styles.codeValue}>{challengeCode}</Text>
          </View>
          <Button label="مشاركة الكود 📤" onPress={handleShareCode} variant="gold" fullWidth />
          <Button label="إلغاء التحدي" onPress={() => setState('menu')} variant="ghost" fullWidth />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title: { fontFamily: FontFamily.cairo, fontSize: FontSize.lg, color: Colors.white },
  content: { padding: 16, gap: 20, flex: 1 },
  menuCard: { gap: 16 },
  cardTitle: { fontFamily: FontFamily.cairo, fontSize: FontSize.xl, color: Colors.white },
  cardDesc: { fontFamily: FontFamily.cairoRegular, fontSize: FontSize.base, color: Colors.textSecondary },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { fontFamily: FontFamily.cairo, fontSize: FontSize.sm, color: Colors.textMuted },
  codeInput: {
    backgroundColor: Colors.bg,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.gold,
    padding: 16,
    fontFamily: FontFamily.bebas,
    fontSize: FontSize['2xl'],
    color: Colors.gold,
    letterSpacing: 8,
    textAlign: 'center',
  },
  waitingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 24 },
  waitingEmoji: { fontSize: 64 },
  waitingTitle: { fontFamily: FontFamily.cairo, fontSize: FontSize.xl, color: Colors.white },
  codeDisplay: { alignItems: 'center', backgroundColor: Colors.surface, borderRadius: 16, padding: 24, borderWidth: 2, borderColor: Colors.gold, width: '100%', gap: 8 },
  codeLabel: { fontFamily: FontFamily.cairo, fontSize: FontSize.sm, color: Colors.textSecondary },
  codeValue: { fontFamily: FontFamily.bebas, fontSize: FontSize['5xl'], color: Colors.gold, letterSpacing: 8 },
});
