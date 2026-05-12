import React, { useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { QuestionCard } from '../../components/game/QuestionCard';
import { AnswerButton } from '../../components/game/AnswerButton';
import { TimerCircle } from '../../components/game/TimerCircle';
import { ComboCounter } from '../../components/game/ComboCounter';
import { Button } from '../../components/ui/Button';
import { useGameStore } from '../../store/gameStore';
import { useUserStore } from '../../store/userStore';
import { getQuestionsForMode, applyFiftyFifty } from '../../lib/gameEngine';
import { useGameTimer } from '../../hooks/useGameTimer';
import { supabase } from '../../lib/supabase';

export default function VersusPlayScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile } = useUserStore();
  const {
    questions, currentIndex, score, correctAnswers, wrongAnswers,
    combo, selectedAnswer, isAnswered, timeLeft, eliminatedOptions,
    initGame, selectAnswer, nextQuestion,
  } = useGameStore();

  const nextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleExpire = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }, []);

  const { startTimer, stopTimer } = useGameTimer(handleExpire);

  useEffect(() => {
    const qs = getQuestionsForMode('versus', { country: profile?.country });
    initGame(qs, 'versus', profile?.country, undefined);
  }, []);

  useEffect(() => {
    if (questions.length === 0) return;
    startTimer();
    return () => stopTimer();
  }, [currentIndex, questions.length]);

  useEffect(() => {
    if (!isAnswered || questions.length === 0) return;
    stopTimer();

    const isLast = currentIndex >= questions.length - 1;
    if (isLast) {
      nextTimerRef.current = setTimeout(async () => {
        // Save versus score to challenge row
        if (code && profile) {
          const { data: challenge } = await supabase
            .from('challenges')
            .select('creator_id, opponent_id, creator_score')
            .eq('code', code)
            .single();

          if (challenge) {
            const isCreator = challenge.creator_id === profile.id;
            await supabase
              .from('challenges')
              .update({
                [isCreator ? 'creator_score' : 'opponent_score']: score,
                status: 'completed',
              })
              .eq('code', code);
          }
        }
        router.replace('/game/results');
      }, 1800);
    } else {
      nextTimerRef.current = setTimeout(() => nextQuestion(), 1500);
    }

    return () => {
      if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
    };
  }, [isAnswered]);

  if (questions.length === 0) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.loadingText}>جاري تحميل الأسئلة...</Text>
      </View>
    );
  }

  const currentQuestion = questions[currentIndex];
  const progress = (currentIndex + 1) / questions.length;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <View style={styles.topBar}>
        <Button
          label="×"
          onPress={() => {
            Alert.alert('إنهاء المباراة', 'هل تريد الخروج؟', [
              { text: 'تابع اللعب', style: 'cancel' },
              { text: 'خروج', style: 'destructive', onPress: () => router.back() },
            ]);
          }}
          variant="ghost"
          size="sm"
          style={{ minWidth: 40 }}
        />
        <View style={styles.codeTag}>
          <Text style={styles.codeTagText}>{code}</Text>
        </View>
        <TimerCircle timeLeft={timeLeft} />
        <View style={styles.scoreBox}>
          <Text style={styles.scoreValue}>{score.toLocaleString('ar-MA')}</Text>
          <ComboCounter combo={combo} />
        </View>
      </View>

      <View style={styles.content}>
        <Animated.View entering={FadeIn.duration(300)} key={`q-${currentIndex}`}>
          <QuestionCard
            question={currentQuestion}
            questionNumber={currentIndex + 1}
            totalQuestions={questions.length}
          />
        </Animated.View>

        <View style={styles.answers}>
          {currentQuestion.options.map((opt, i) => (
            <Animated.View key={`a-${currentIndex}-${i}`} entering={SlideInDown.delay(i * 60).duration(300)}>
              <AnswerButton
                label={opt}
                index={i}
                onPress={selectAnswer}
                isSelected={selectedAnswer === i}
                isCorrect={i === currentQuestion.correct}
                isEliminated={eliminatedOptions.includes(i)}
                isAnswered={isAnswered}
              />
            </Animated.View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  centered: { alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontFamily: FontFamily.cairo, color: Colors.textSecondary },
  progressBar: { height: 3, backgroundColor: Colors.border, width: '100%' },
  progressFill: { height: 3, backgroundColor: Colors.gold },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 8,
  },
  codeTag: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: Colors.gold,
  },
  codeTagText: { fontFamily: FontFamily.bebas, fontSize: FontSize.base, color: Colors.gold, letterSpacing: 3 },
  scoreBox: { alignItems: 'flex-end', gap: 2 },
  scoreValue: { fontFamily: FontFamily.bebas, fontSize: FontSize.xl, color: Colors.gold, letterSpacing: 2 },
  content: { padding: 16, gap: 16 },
  answers: { gap: 10 },
});
