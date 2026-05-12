import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Avatar } from '../../components/ui/Avatar';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useUserStore } from '../../store/userStore';
import { getLevelName, getXpProgressInLevel, formatScore } from '../../lib/scoring';
import { signOut } from '../../lib/supabase';

const COUNTRY_FLAG: Record<string, string> = { MA: '🇲🇦', DZ: '🇩🇿', TN: '🇹🇳' };

const BADGE_INFO: Record<string, { name: string; icon: string }> = {
  first_game: { name: 'أول مباراة', icon: '🎮' },
  streak_7: { name: '7 أيام متواصلة', icon: '🔥' },
  streak_30: { name: '30 يوماً متواصلاً', icon: '🏅' },
  perfect_game: { name: 'مباراة مثالية', icon: '💯' },
  top_10: { name: 'ضمن أفضل 10', icon: '🏆' },
  raja_fan: { name: 'مشجع الرجاء', icon: '🟢' },
  wydad_fan: { name: 'مشجع الوداد', icon: '🔴' },
  jsk_fan: { name: 'مشجع شبيبة القبائل', icon: '🟡' },
  esperance_fan: { name: 'مشجع الترجي', icon: '❤️' },
};

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, badges, clear } = useUserStore();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticEnabled, setHapticEnabled] = useState(true);

  if (!profile) return null;

  const xpProgress = getXpProgressInLevel(profile.xp);
  const levelName = getLevelName(profile.xp);

  const handleSignOut = async () => {
    Alert.alert(
      'تسجيل الخروج',
      'هل تريد تسجيل الخروج؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تسجيل الخروج',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            clear();
            router.replace('/(auth)/onboarding');
          },
        },
      ]
    );
  };

  const winRate = profile.total_games > 0 ? Math.round((profile.total_wins / profile.total_games) * 100) : 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Header */}
      <Animated.View entering={FadeInDown.duration(400)} style={styles.profileHeader}>
        <Avatar uri={profile.avatar_url} name={profile.username} country={profile.country} size={72} />
        <View style={styles.profileInfo}>
          <Text style={styles.username}>{profile.username}</Text>
          <View style={styles.badgeRow}>
            <Text style={styles.flag}>{COUNTRY_FLAG[profile.country]}</Text>
            <Badge label={levelName} color={Colors.gold} size="sm" />
          </View>
        </View>
      </Animated.View>

      {/* XP Progress */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)}>
        <Card>
          <View style={styles.xpRow}>
            <Text style={styles.xpLabel}>المستوى {profile.level}</Text>
            <Text style={styles.xpValue}>{formatScore(profile.xp)} XP</Text>
          </View>
          <ProgressBar progress={xpProgress.percent} color={Colors.gold} height={8} style={{ marginTop: 8 }} />
          <Text style={styles.xpNext}>
            {formatScore(xpProgress.max - xpProgress.current)} XP للمستوى التالي
          </Text>
        </Card>
      </Animated.View>

      {/* Stats */}
      <Animated.View entering={FadeInDown.delay(150).duration(400)}>
        <Text style={styles.sectionTitle}>إحصاءاتي 📊</Text>
        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{profile.total_games}</Text>
            <Text style={styles.statLabel}>إجمالي المباريات</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{formatScore(profile.best_score)}</Text>
            <Text style={styles.statLabel}>أفضل نتيجة</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{winRate}%</Text>
            <Text style={styles.statLabel}>نسبة الفوز</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{profile.streak} 🔥</Text>
            <Text style={styles.statLabel}>الأيام المتواصلة</Text>
          </Card>
        </View>
      </Animated.View>

      {/* Badges */}
      {badges.length > 0 && (
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <Text style={styles.sectionTitle}>شاراتي 🏅</Text>
          <View style={styles.badgesGrid}>
            {badges.map((b) => {
              const info = BADGE_INFO[b.badge_slug] ?? { name: b.badge_slug, icon: '⭐' };
              return (
                <Card key={b.id} style={styles.badgeCard}>
                  <Text style={styles.badgeIcon}>{info.icon}</Text>
                  <Text style={styles.badgeName}>{info.name}</Text>
                </Card>
              );
            })}
          </View>
        </Animated.View>
      )}

      {/* Settings */}
      <Animated.View entering={FadeInDown.delay(250).duration(400)}>
        <Text style={styles.sectionTitle}>الإعدادات ⚙️</Text>
        <Card>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>الأصوات 🔊</Text>
            <Switch
              value={soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{ false: Colors.border, true: Colors.green }}
              thumbColor={soundEnabled ? Colors.gold : Colors.textMuted}
            />
          </View>
          <View style={[styles.settingRow, { borderTopWidth: 1, borderTopColor: Colors.border, marginTop: 12, paddingTop: 12 }]}>
            <Text style={styles.settingLabel}>الاهتزاز 📳</Text>
            <Switch
              value={hapticEnabled}
              onValueChange={setHapticEnabled}
              trackColor={{ false: Colors.border, true: Colors.green }}
              thumbColor={hapticEnabled ? Colors.gold : Colors.textMuted}
            />
          </View>
        </Card>
      </Animated.View>

      {/* Logout */}
      <Animated.View entering={FadeInDown.delay(300).duration(400)}>
        <Button label="تسجيل الخروج" onPress={handleSignOut} variant="danger" fullWidth />
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: 16, gap: 24 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  profileInfo: { flex: 1, gap: 8 },
  username: { fontFamily: FontFamily.cairo, fontSize: FontSize['2xl'], color: Colors.white },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flag: { fontSize: 24 },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  xpLabel: { fontFamily: FontFamily.cairo, fontSize: FontSize.base, color: Colors.textSecondary },
  xpValue: { fontFamily: FontFamily.bebas, fontSize: FontSize.lg, color: Colors.gold, letterSpacing: 1 },
  xpNext: { fontFamily: FontFamily.cairoRegular, fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'right', marginTop: 4 },
  sectionTitle: { fontFamily: FontFamily.cairo, fontSize: FontSize.lg, color: Colors.white, marginBottom: 8 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statCard: { width: '48%', alignItems: 'center', gap: 4, padding: 16 },
  statValue: { fontFamily: FontFamily.bebas, fontSize: FontSize.xl, color: Colors.gold, letterSpacing: 1 },
  statLabel: { fontFamily: FontFamily.cairo, fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center' },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badgeCard: { width: '30%', alignItems: 'center', gap: 4, padding: 12 },
  badgeIcon: { fontSize: 28 },
  badgeName: { fontFamily: FontFamily.cairo, fontSize: FontSize.xs, color: Colors.textSecondary, textAlign: 'center' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingLabel: { fontFamily: FontFamily.cairo, fontSize: FontSize.base, color: Colors.white },
});
