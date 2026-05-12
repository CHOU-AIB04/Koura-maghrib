import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { useUserStore } from '../../store/userStore';

const MODES = [
  {
    mode: 'solo',
    title: 'سولو',
    description: '10 أسئلة من اختيارك - المغرب أو الجزائر أو تونس',
    icon: '🎮',
    color: Colors.green,
    badge: 'مجاني',
  },
  {
    mode: 'daily',
    title: 'التحدي اليومي',
    description: 'نفس الأسئلة لكل اللاعبين - مرة واحدة كل يوم',
    icon: '📅',
    color: Colors.gold,
    badge: 'مميز',
  },
  {
    mode: 'nations',
    title: 'كأس الأمم',
    description: '20 سؤال من المغرب والجزائر وتونس',
    icon: '🌍',
    color: Colors.purple,
    badge: '',
  },
  {
    mode: 'club',
    title: 'وضع الأندية',
    description: 'ركز على ناديك المفضل',
    icon: '🏟️',
    color: '#E67E22',
    badge: 'باقة',
    requiresClubPack: true,
  },
  {
    mode: 'versus',
    title: 'تحدي الأصدقاء',
    description: 'تحدى صديقاً برمز خاص',
    icon: '⚔️',
    color: Colors.wrong,
    badge: 'جديد',
  },
] as const;

export default function PlayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile } = useUserStore();

  const handleModePress = (mode: string) => {
    if (mode === 'club') {
      router.push('/club-select');
    } else {
      router.push(`/game/${mode}` as never);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <Animated.Text entering={FadeInDown.duration(400)} style={styles.title}>
        اختر وضع اللعب ⚽
      </Animated.Text>

      {MODES.map((m, i) => (
        <Animated.View key={m.mode} entering={FadeInDown.delay(i * 80).duration(400)}>
          <TouchableOpacity
            onPress={() => handleModePress(m.mode)}
            style={[styles.modeCard, { borderColor: m.color }]}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[`${m.color}22`, 'transparent']}
              style={StyleSheet.absoluteFillObject}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            <View style={[styles.iconBg, { backgroundColor: `${m.color}33` }]}>
              <Text style={styles.icon}>{m.icon}</Text>
            </View>
            <View style={styles.modeInfo}>
              <View style={styles.modeHeader}>
                <Text style={styles.modeTitle}>{m.title}</Text>
                {m.badge ? (
                  <View style={[styles.badge, { backgroundColor: `${m.color}44`, borderColor: m.color }]}>
                    <Text style={[styles.badgeText, { color: m.color }]}>{m.badge}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.modeDesc}>{m.description}</Text>
            </View>
            <Text style={[styles.arrow, { color: m.color }]}>←</Text>
          </TouchableOpacity>
        </Animated.View>
      ))}

      {/* Streak reminder */}
      {profile && profile.streak > 0 && (
        <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.streakBanner}>
          <Text style={styles.streakEmoji}>🔥</Text>
          <Text style={styles.streakText}>سلسلتك الحالية: {profile.streak} يوم</Text>
          <Text style={styles.streakHint}>العب اليوم للحفاظ عليها!</Text>
        </Animated.View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: 16, gap: 16 },
  title: { fontFamily: FontFamily.cairo, fontSize: FontSize['2xl'], color: Colors.white, textAlign: 'right', marginBottom: 8 },
  modeCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    backgroundColor: Colors.surface,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    overflow: 'hidden',
  },
  iconBg: { width: 56, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  icon: { fontSize: 28 },
  modeInfo: { flex: 1, gap: 4 },
  modeHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'flex-end' },
  modeTitle: { fontFamily: FontFamily.cairo, fontSize: FontSize.md, color: Colors.white },
  badge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  badgeText: { fontFamily: FontFamily.cairo, fontSize: FontSize.xs },
  modeDesc: { fontFamily: FontFamily.cairoRegular, fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right' },
  arrow: { fontSize: 20, fontWeight: 'bold' },
  streakBanner: {
    backgroundColor: `${Colors.wrong}22`,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.wrong,
    alignItems: 'center',
    gap: 4,
  },
  streakEmoji: { fontSize: 32 },
  streakText: { fontFamily: FontFamily.cairo, fontSize: FontSize.md, color: Colors.white },
  streakHint: { fontFamily: FontFamily.cairoRegular, fontSize: FontSize.sm, color: Colors.textSecondary },
});
