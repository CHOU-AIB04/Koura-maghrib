import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Avatar } from '../../components/ui/Avatar';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { useUserStore } from '../../store/userStore';
import { getLevelName, getXpProgressInLevel, formatScore } from '../../lib/scoring';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const QUICK_PLAY_MODES = [
  { mode: 'solo', label: 'سولو', icon: '🎮', color: Colors.green, description: '10 أسئلة' },
  { mode: 'daily', label: 'اليومي', icon: '📅', color: Colors.gold, description: 'مسابقة اليوم' },
  { mode: 'nations', label: 'الأمم', icon: '🌍', color: Colors.purple, description: 'المغرب × الجزائر × تونس' },
  { mode: 'versus', label: 'تحدي', icon: '⚔️', color: Colors.wrong, description: 'تحدٍّ صديق' },
] as const;

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile } = useUserStore();
  const [refreshing, setRefreshing] = React.useState(false);

  const xpProgress = profile ? getXpProgressInLevel(profile.xp) : { current: 0, max: 500, percent: 0 };
  const levelName = profile ? getLevelName(profile.xp) : 'مبتدئ';

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  if (!profile) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Text style={styles.loadingText}>جاري التحميل...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100 }]}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.gold} />}
    >
      {/* Header */}
      <Animated.View entering={FadeInDown.duration(500)} style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>أهلاً، {profile.username} 👋</Text>
          <View style={styles.streakRow}>
            <Text style={styles.streakText}>🔥 {profile.streak} يوم متواصل</Text>
          </View>
        </View>
        <Avatar
          uri={profile.avatar_url}
          name={profile.username}
          country={profile.country}
          size={48}
        />
      </Animated.View>

      {/* XP Card */}
      <Animated.View entering={FadeInDown.delay(100).duration(500)}>
        <LinearGradient colors={[Colors.green, Colors.greenDark]} style={styles.xpCard}>
          <View style={styles.xpHeader}>
            <View>
              <Text style={styles.levelName}>{levelName}</Text>
              <Text style={styles.xpText}>{formatScore(profile.xp)} XP</Text>
            </View>
            <Badge label={`المستوى ${profile.level}`} color={Colors.gold} />
          </View>
          <ProgressBar progress={xpProgress.percent} color={Colors.gold} bgColor="rgba(255,255,255,0.15)" height={10} />
          <Text style={styles.xpHint}>{formatScore(xpProgress.current)} / {formatScore(xpProgress.max)} XP</Text>
        </LinearGradient>
      </Animated.View>

      {/* Stats Row */}
      <Animated.View entering={FadeInDown.delay(150).duration(500)} style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{profile.total_games}</Text>
          <Text style={styles.statLabel}>مباريات</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{formatScore(profile.best_score)}</Text>
          <Text style={styles.statLabel}>أفضل نتيجة</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{profile.total_wins}</Text>
          <Text style={styles.statLabel}>انتصارات</Text>
        </Card>
      </Animated.View>

      {/* Quick Play */}
      <Animated.View entering={FadeInDown.delay(200).duration(500)}>
        <Text style={styles.sectionTitle}>العب الآن ⚡</Text>
        <View style={styles.modesGrid}>
          {QUICK_PLAY_MODES.map((m, i) => (
            <Animated.View key={m.mode} entering={FadeInDown.delay(250 + i * 50).duration(400)}>
              <TouchableOpacity
                onPress={() => router.push(`/game/${m.mode}` as never)}
                style={[styles.modeCard, { borderColor: m.color }]}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={[`${m.color}33`, 'transparent']}
                  style={StyleSheet.absoluteFillObject}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
                <Text style={styles.modeIcon}>{m.icon}</Text>
                <Text style={styles.modeLabel}>{m.label}</Text>
                <Text style={styles.modeDesc}>{m.description}</Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      </Animated.View>

      {/* Club Mode */}
      <Animated.View entering={FadeInDown.delay(400).duration(500)}>
        <Text style={styles.sectionTitle}>الأندية 🏟️</Text>
        <TouchableOpacity
          onPress={() => router.push('/club-select')}
          style={styles.clubCard}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={[Colors.gold + '33', 'transparent']}
            style={StyleSheet.absoluteFillObject}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <Text style={styles.clubIcon}>⚽</Text>
          <View style={styles.clubInfo}>
            <Text style={styles.clubLabel}>اختر ناديك المفضل</Text>
            <Text style={styles.clubDesc}>رجاء · وداد · JSK · الترجي وأكثر...</Text>
          </View>
          <Text style={styles.clubArrow}>←</Text>
        </TouchableOpacity>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: 16, gap: 24 },
  loadingText: { fontFamily: FontFamily.cairo, color: Colors.textSecondary, textAlign: 'center', marginTop: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: { gap: 4 },
  greeting: { fontFamily: FontFamily.cairo, fontSize: FontSize.xl, color: Colors.white },
  streakRow: { flexDirection: 'row', alignItems: 'center' },
  streakText: { fontFamily: FontFamily.cairo, fontSize: FontSize.sm, color: Colors.gold },
  xpCard: { borderRadius: 16, padding: 20, gap: 12 },
  xpHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  levelName: { fontFamily: FontFamily.cairo, fontSize: FontSize.md, color: Colors.gold },
  xpText: { fontFamily: FontFamily.bebas, fontSize: FontSize['2xl'], color: Colors.white, letterSpacing: 2 },
  xpHint: { fontFamily: FontFamily.cairoRegular, fontSize: FontSize.xs, color: 'rgba(255,255,255,0.6)', textAlign: 'right' },
  statsRow: { flexDirection: 'row', gap: 8 },
  statCard: { flex: 1, alignItems: 'center', gap: 4, padding: 12 },
  statValue: { fontFamily: FontFamily.bebas, fontSize: FontSize.xl, color: Colors.gold, letterSpacing: 1 },
  statLabel: { fontFamily: FontFamily.cairo, fontSize: FontSize.xs, color: Colors.textSecondary },
  sectionTitle: { fontFamily: FontFamily.cairo, fontSize: FontSize.lg, color: Colors.white, marginBottom: 12 },
  modesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  modeCard: {
    width: '47%',
    borderRadius: 16,
    padding: 20,
    gap: 6,
    borderWidth: 1.5,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
  modeIcon: { fontSize: 32 },
  modeLabel: { fontFamily: FontFamily.cairo, fontSize: FontSize.md, color: Colors.white },
  modeDesc: { fontFamily: FontFamily.cairoRegular, fontSize: FontSize.xs, color: Colors.textSecondary },
  clubCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.gold,
    backgroundColor: Colors.surface,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    overflow: 'hidden',
  },
  clubIcon: { fontSize: 32 },
  clubInfo: { flex: 1, gap: 4 },
  clubLabel: { fontFamily: FontFamily.cairo, fontSize: FontSize.md, color: Colors.white },
  clubDesc: { fontFamily: FontFamily.cairoRegular, fontSize: FontSize.sm, color: Colors.textSecondary },
  clubArrow: { color: Colors.gold, fontSize: 20, fontWeight: 'bold' },
});
