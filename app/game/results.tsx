import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Share, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ViewShot from 'react-native-view-shot';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { ShareCard } from '../../components/game/ShareCard';
import { useGameStore } from '../../store/gameStore';
import { useUserStore } from '../../store/userStore';
import { formatScore, getRatingLabel, calculateAvgResponseTime } from '../../lib/scoring';
import { supabase } from '../../lib/supabase';
import { incrementGameCount, shouldShowInterstitial } from '../../lib/admob';

export default function ResultsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const shareRef = useRef<ViewShot>(null);
  const [submitted, setSubmitted] = useState(false);

  const { score, correctAnswers, wrongAnswers, bestCombo, questions, xpEarned, mode, country, club, responseTimes, resetGame } = useGameStore();
  const { profile, updateProfile, addXp } = useUserStore();

  const totalQuestions = questions.length;
  const correctPercent = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
  const rating = getRatingLabel(correctPercent);
  const avgTime = calculateAvgResponseTime(responseTimes);

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    submitScore();
    incrementGameCount();
    if (shouldShowInterstitial()) {
      // Show interstitial ad here in production
    }
  }, []);

  const submitScore = async () => {
    if (!profile || submitted) return;
    setSubmitted(true);
    try {
      const { error } = await supabase.from('game_sessions').insert({
        user_id: profile.id,
        mode,
        country: country ?? null,
        club: club ?? null,
        score,
        correct_answers: correctAnswers,
        wrong_answers: wrongAnswers,
        best_combo: bestCombo,
        avg_response_time: avgTime,
        xp_earned: xpEarned,
      });
      if (!error) {
        addXp(xpEarned);
        const newBest = Math.max(profile.best_score, score);
        await updateProfile({
          xp: profile.xp + xpEarned,
          total_games: profile.total_games + 1,
          best_score: newBest,
        });
      }
    } catch {
      // Fail silently — score saved locally
    }
  };

  const handleShare = async () => {
    try {
      if (shareRef.current) {
        const uri = await (shareRef.current as unknown as { capture: () => Promise<string> }).capture();
        await Share.share({
          title: 'كورة المغرب',
          message: `🏆 سجلت ${score.toLocaleString('ar-MA')} نقطة في كورة المغرب! ${correctAnswers}/${totalQuestions} إجابة صحيحة. تحداني!`,
          url: uri,
        });
      }
    } catch {
      // Share not available
    }
  };

  const handlePlayAgain = () => {
    resetGame();
    router.replace(`/game/${mode}` as never);
  };

  const handleHome = () => {
    resetGame();
    router.replace('/(tabs)/');
  };

  const EMOJI = correctPercent >= 80 ? '🏆' : correctPercent >= 60 ? '⭐' : correctPercent >= 40 ? '👍' : '💪';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Rating */}
      <Animated.View entering={ZoomIn.delay(200).duration(500)} style={styles.ratingContainer}>
        <Text style={styles.ratingEmoji}>{EMOJI}</Text>
        <Text style={styles.rating}>{rating}</Text>
      </Animated.View>

      {/* Score */}
      <Animated.View entering={FadeInDown.delay(400).duration(500)} style={styles.scoreContainer}>
        <Text style={styles.scoreLabel}>نتيجتك</Text>
        <Text style={styles.score}>{formatScore(score)}</Text>
        <Text style={styles.scoreSubLabel}>نقطة</Text>
      </Animated.View>

      {/* XP Earned */}
      <Animated.View entering={FadeInDown.delay(500).duration(500)} style={styles.xpContainer}>
        <View style={styles.xpRow}>
          <Text style={styles.xpLabel}>XP مكتسب</Text>
          <Text style={styles.xpValue}>+{xpEarned} ✨</Text>
        </View>
        {profile && (
          <ProgressBar
            progress={(profile.xp + xpEarned) % 500 / 500}
            color={Colors.gold}
            height={8}
            style={{ marginTop: 8 }}
          />
        )}
      </Animated.View>

      {/* Stats Cards */}
      <Animated.View entering={FadeInDown.delay(600).duration(500)} style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{correctAnswers}/{totalQuestions}</Text>
          <Text style={styles.statLabel}>إجابات صحيحة</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{Math.round(correctPercent)}%</Text>
          <Text style={styles.statLabel}>دقة الإجابة</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{bestCombo}x</Text>
          <Text style={styles.statLabel}>أفضل كومبو</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{avgTime.toFixed(1)}ث</Text>
          <Text style={styles.statLabel}>متوسط الوقت</Text>
        </View>
      </Animated.View>

      {/* Share Card (hidden, for screenshot) */}
      {profile && (
        <ViewShot ref={shareRef} options={{ format: 'jpg', quality: 0.95 }} style={styles.shareCardWrapper}>
          <ShareCard
            username={profile.username}
            score={score}
            correctAnswers={correctAnswers}
            totalQuestions={totalQuestions}
            streak={profile.streak}
            country={profile.country}
          />
        </ViewShot>
      )}

      {/* Actions */}
      <Animated.View entering={FadeInDown.delay(700).duration(500)} style={styles.actions}>
        <Button label="شارك نتيجتك 📤" onPress={handleShare} variant="secondary" fullWidth />
        <Button label="العب مجدداً 🔄" onPress={handlePlayAgain} variant="primary" fullWidth />
        <Button label="الرئيسية 🏠" onPress={handleHome} variant="ghost" fullWidth />
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: 16, gap: 24, alignItems: 'center' },
  ratingContainer: { alignItems: 'center', gap: 8 },
  ratingEmoji: { fontSize: 64 },
  rating: { fontFamily: FontFamily.cairo, fontSize: FontSize.xl, color: Colors.gold },
  scoreContainer: { alignItems: 'center' },
  scoreLabel: { fontFamily: FontFamily.cairo, fontSize: FontSize.base, color: Colors.textSecondary },
  score: { fontFamily: FontFamily.bebas, fontSize: FontSize.score, color: Colors.gold, letterSpacing: 4 },
  scoreSubLabel: { fontFamily: FontFamily.cairoRegular, fontSize: FontSize.sm, color: Colors.textMuted, marginTop: -8 },
  xpContainer: { width: '100%', backgroundColor: Colors.surface, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: Colors.border },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  xpLabel: { fontFamily: FontFamily.cairo, fontSize: FontSize.base, color: Colors.textSecondary },
  xpValue: { fontFamily: FontFamily.bebas, fontSize: FontSize.lg, color: Colors.gold },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, width: '100%' },
  statCard: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: { fontFamily: FontFamily.bebas, fontSize: FontSize.xl, color: Colors.white, letterSpacing: 1 },
  statLabel: { fontFamily: FontFamily.cairo, fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center' },
  shareCardWrapper: { position: 'absolute', top: -1000, left: -1000 },
  actions: { width: '100%', gap: 12 },
});
