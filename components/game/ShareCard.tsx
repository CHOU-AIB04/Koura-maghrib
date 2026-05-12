import React, { forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';

interface ShareCardProps {
  username: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  streak: number;
  country: string;
}

export const ShareCard = forwardRef<View, ShareCardProps>(
  ({ username, score, correctAnswers, totalQuestions, streak, country }, ref) => {
    const percent = Math.round((correctAnswers / totalQuestions) * 100);

    const COUNTRY_FLAG: Record<string, string> = {
      MA: '🇲🇦',
      DZ: '🇩🇿',
      TN: '🇹🇳',
    };

    return (
      <View ref={ref} style={styles.card} collapsable={false}>
        <LinearGradient
          colors={[Colors.green, Colors.bg]}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <View style={styles.header}>
          <Text style={styles.appName}>كورة المغرب ⚽</Text>
          <Text style={styles.flag}>{COUNTRY_FLAG[country] ?? '🏆'}</Text>
        </View>

        <Text style={styles.score}>{score.toLocaleString('ar-MA')}</Text>
        <Text style={styles.scoreLabel}>نقطة</Text>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{correctAnswers}/{totalQuestions}</Text>
            <Text style={styles.statLabel}>إجابات صحيحة</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{percent}%</Text>
            <Text style={styles.statLabel}>دقة الإجابة</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{streak} 🔥</Text>
            <Text style={styles.statLabel}>سلسلة انتصارات</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.username}>@{username}</Text>
          <Text style={styles.cta}>تحداني الآن! 🏆</Text>
        </View>
      </View>
    );
  }
);

ShareCard.displayName = 'ShareCard';

const styles = StyleSheet.create({
  card: {
    width: 340,
    borderRadius: 20,
    padding: 24,
    gap: 12,
    overflow: 'hidden',
    backgroundColor: Colors.green,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appName: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.lg,
    color: Colors.gold,
    fontWeight: 'bold',
  },
  flag: {
    fontSize: 28,
  },
  score: {
    fontFamily: FontFamily.bebas,
    fontSize: FontSize.score,
    color: Colors.gold,
    textAlign: 'center',
    letterSpacing: 3,
  },
  scoreLabel: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: -8,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 12,
    padding: 12,
    marginVertical: 8,
  },
  stat: {
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontFamily: FontFamily.bebas,
    fontSize: FontSize.xl,
    color: Colors.white,
  },
  statLabel: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  divider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
  },
  username: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  cta: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.sm,
    color: Colors.gold,
    fontWeight: 'bold',
  },
});
