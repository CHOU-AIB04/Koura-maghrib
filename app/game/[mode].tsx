import React, { useEffect, useCallback, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeIn, FadeOut, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { QuestionCard } from '../../components/game/QuestionCard';
import { AnswerButton } from '../../components/game/AnswerButton';
import { TimerCircle } from '../../components/game/TimerCircle';
import { ComboCounter } from '../../components/game/ComboCounter';
import { Lifelines } from '../../components/game/Lifelines';
import { Button } from '../../components/ui/Button';
import { useGameStore } from '../../store/gameStore';
import { useUserStore } from '../../store/userStore';
import { getQuestionsForMode, applyFiftyFifty } from '../../lib/gameEngine';
import { useGameTimer } from '../../hooks/useGameTimer';
import type { GameMode, Country } from '../../types';

export default function GameScreen() {
  const params = useLocalSearchParams<{ mode: string; country?: string; club?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile } = useUserStore();
  const {
    questions, currentIndex, score, correctAnswers, wrongAnswers,
    combo, bestCombo, selectedAnswer, isAnswered, timeLeft, lifelines,
    eliminatedOptions, xpEarned,
    initGame, selectAnswer, nextQuestion, useFiftyFifty, useSkip, addExtraTime,
  } = useGameStore();

  const [showXpFloat, setShowXpFloat] = useState(false);
  const [floatXp, setFloatXp] = useState(0);
  const nextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mode = params.mode as GameMode;
  const country = params.country as Country | undefined;
  const club = params.club;

  const handleExpire = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }, []);

  const { startTimer, stopTimer } = useGameTimer(handleExpire);

  useEffect(() => {
    const qs = getQuestionsForMode(mode, { country, club });
    if (qs.length === 0) {
      Alert.alert('خطأ', 'لا توجد أسئلة لهذا الوضع');
      router.back();
      return;
    }
    initGame(qs, mode, country, club);
  }, []);

  useEffect(() => {
    if (questions.length === 0) return;
    startTimer();
    return () => stopTimer();
  }, [currentIndex, questions.length]);

  useEffect(() => {
    if (!isAnswered || questions.length === 0) return;
    stopTimer();

    const currentQuestion = questions[currentIndex];
    const isCorrect = selectedAnswer === currentQuestion?.correct;

    if (isCorrect && selectedAnswer !== null) {
      const lastXp = Math.round(((100 + (timeLeft > 10 ? 50 : timeLeft > 5 ? 25 : 0)) * (combo >= 5 ? 3 : combo >= 2 ? 2 : combo >= 1 ? 1.5 : 1)) * 0.1);
      setFloatXp(lastXp);
      setShowXpFloat(true);
      setTimeout(() => setShowXpFloat(false), 1500);
    }

    const isLast = currentIndex >= questions.length - 1;
    if (isLast) {
      nextTimerRef.current = setTimeout(() => {
        router.replace('/game/results');
      }, 1800);
    } else {
      nextTimerRef.current = setTimeout(() => {
        nextQuestion();
      }, 1500);
    }

    return () => {
      if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
    };
  }, [isAnswered]);

  const handleAnswer = (index: number) => {
    selectAnswer(index);
  };

  const handleFiftyFifty = () => {
    if (!questions[currentIndex]) return;
    const eliminated = applyFiftyFifty(questions[currentIndex], eliminatedOptions);
    useFiftyFifty(eliminated);
  };

  if (questions.length === 0) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.loadingText}>جاري تحميل الأسئلة...</Text>
      </View>
    );
  }

  const currentQuestion = questions[currentIndex];
  const isCorrect = selectedAnswer === currentQuestion.correct;
  const progress = (currentIndex + 1) / questions.length;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Progress bar */}
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      {/* Top Bar */}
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
        <TimerCircle timeLeft={timeLeft} />
        <View style={styles.scoreBox}>
          <Text style={styles.scoreValue}>{score.toLocaleString('ar-MA')}</Text>
          <ComboCounter combo={combo} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Question */}
        <Animated.View entering={FadeIn.duration(300)} key={`q-${currentIndex}`}>
          <QuestionCard
            question={currentQuestion}
            questionNumber={currentIndex + 1}
            totalQuestions={questions.length}
          />
        </Animated.View>

        {/* XP Float */}
        {showXpFloat && (
          <Animated.View
            entering={SlideInDown.duration(400)}
            exiting={FadeOut.duration(600)}
            style={styles.xpFloat}
          >
            <Text style={styles.xpFloatText}>+{floatXp} XP ✨</Text>
          </Animated.View>
        )}

        {/* Answers */}
        <View style={styles.answers}>
          {currentQuestion.options.map((opt, i) => (
            <Animated.View key={`a-${currentIndex}-${i}`} entering={SlideInDown.delay(i * 60).duration(300)}>
              <AnswerButton
                label={opt}
                index={i}
                onPress={handleAnswer}
                isSelected={selectedAnswer === i}
                isCorrect={i === currentQuestion.correct}
                isEliminated={eliminatedOptions.includes(i)}
                isAnswered={isAnswered}
              />
            </Animated.View>
          ))}
        </View>

        {/* Lifelines */}
        <Lifelines
          lifelines={lifelines}
          onFiftyFifty={handleFiftyFifty}
          onSkip={useSkip}
          onExtraTime={addExtraTime}
          onRequestAd={() => {}}
          isAnswered={isAnswered}
        />
      </ScrollView>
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
  },
  scoreBox: { alignItems: 'flex-end', gap: 2 },
  scoreValue: { fontFamily: FontFamily.bebas, fontSize: FontSize.xl, color: Colors.gold, letterSpacing: 2 },
  content: { padding: 16, gap: 16, paddingBottom: 32 },
  answers: { gap: 10 },
  xpFloat: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    pointerEvents: 'none',
  },
  xpFloatText: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.lg,
    color: Colors.correct,
    fontWeight: 'bold',
  },
});
