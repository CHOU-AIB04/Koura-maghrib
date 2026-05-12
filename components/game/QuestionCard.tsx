import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Badge } from '../ui/Badge';
import type { Question } from '../../types';

const DIFFICULTY_COLORS = {
  1: Colors.correct,
  2: Colors.amber,
  3: Colors.wrong,
};

const DIFFICULTY_LABELS = {
  1: 'سهل',
  2: 'متوسط',
  3: 'صعب',
};

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
}

export function QuestionCard({ question, questionNumber, totalQuestions }: QuestionCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.meta}>
        <Badge
          label={question.category}
          color={Colors.gold}
          size="sm"
        />
        <Badge
          label={DIFFICULTY_LABELS[question.difficulty]}
          color={DIFFICULTY_COLORS[question.difficulty]}
          size="sm"
        />
      </View>

      <View style={styles.counter}>
        <Text style={styles.counterText}>
          {questionNumber} / {totalQuestions}
        </Text>
      </View>

      <Text style={styles.questionText}>{question.text_ar}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  counter: {
    alignItems: 'flex-end',
  },
  counterText: {
    fontFamily: FontFamily.bebas,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    letterSpacing: 1,
  },
  questionText: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    textAlign: 'right',
    lineHeight: FontSize.lg * 1.6,
    paddingTop: 4,
  },
});
