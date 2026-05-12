import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Avatar } from '../../components/ui/Avatar';
import { useLeaderboardStore } from '../../store/leaderboardStore';
import { useUserStore } from '../../store/userStore';
import { formatScore } from '../../lib/scoring';
import type { LeaderboardEntry } from '../../types';

const FILTERS = [
  { key: 'global', label: '🌍 العالمي' },
  { key: 'MA', label: '🇲🇦 المغرب' },
  { key: 'DZ', label: '🇩🇿 الجزائر' },
  { key: 'TN', label: '🇹🇳 تونس' },
] as const;

const MEDALS = ['🥇', '🥈', '🥉'];

function LeaderboardRow({ entry, rank, isMe }: { entry: LeaderboardEntry; rank: number; isMe: boolean }) {
  return (
    <Animated.View entering={FadeInDown.delay(rank * 50).duration(300)} style={[styles.row, isMe && styles.myRow]}>
      <View style={styles.rankContainer}>
        {rank <= 3 ? (
          <Text style={styles.medal}>{MEDALS[rank - 1]}</Text>
        ) : (
          <Text style={styles.rankText}>{rank}</Text>
        )}
      </View>
      <Avatar uri={entry.avatar_url} name={entry.username} country={entry.country} size={36} />
      <View style={styles.info}>
        <Text style={styles.username} numberOfLines={1}>{entry.username}</Text>
        <Text style={styles.games}>{entry.games_played} مباريات</Text>
      </View>
      <View style={styles.scoreContainer}>
        <Text style={styles.score}>{formatScore(entry.total_score)}</Text>
        <Text style={styles.scoreLabel}>نقطة</Text>
      </View>
    </Animated.View>
  );
}

export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets();
  const { entries, filter, isLoading, fetchLeaderboard, setFilter } = useLeaderboardStore();
  const { profile } = useUserStore();

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>🏆 لوحة المتصدرين</Text>
        <Text style={styles.subtitle}>هذا الأسبوع</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersContainer} contentContainerStyle={styles.filters}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={[styles.filterBtn, filter === f.key && styles.filterBtnActive]}
          >
            <Text style={[styles.filterLabel, filter === f.key && styles.filterLabelActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={() => fetchLeaderboard(filter)} tintColor={Colors.gold} />}
      >
        {entries.length === 0 && !isLoading && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📊</Text>
            <Text style={styles.emptyText}>لا توجد بيانات بعد</Text>
            <Text style={styles.emptyHint}>العب مباراة لتظهر في القائمة!</Text>
          </View>
        )}
        {entries.map((entry, i) => (
          <LeaderboardRow
            key={entry.id}
            entry={entry}
            rank={i + 1}
            isMe={entry.id === profile?.id}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { padding: 16, gap: 4 },
  title: { fontFamily: FontFamily.cairo, fontSize: FontSize['2xl'], color: Colors.white },
  subtitle: { fontFamily: FontFamily.cairoRegular, fontSize: FontSize.sm, color: Colors.textSecondary },
  filtersContainer: { maxHeight: 50 },
  filters: { paddingHorizontal: 16, gap: 8, paddingBottom: 8 },
  filterBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterBtnActive: { backgroundColor: `${Colors.gold}22`, borderColor: Colors.gold },
  filterLabel: { fontFamily: FontFamily.cairo, fontSize: FontSize.sm, color: Colors.textSecondary },
  filterLabelActive: { color: Colors.gold },
  list: { padding: 16, gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  myRow: { borderColor: Colors.gold, backgroundColor: `${Colors.gold}11` },
  rankContainer: { width: 28, alignItems: 'center' },
  medal: { fontSize: 20 },
  rankText: { fontFamily: FontFamily.bebas, fontSize: FontSize.md, color: Colors.textSecondary },
  info: { flex: 1, gap: 2 },
  username: { fontFamily: FontFamily.cairo, fontSize: FontSize.base, color: Colors.white },
  games: { fontFamily: FontFamily.cairoRegular, fontSize: FontSize.xs, color: Colors.textMuted },
  scoreContainer: { alignItems: 'flex-end' },
  score: { fontFamily: FontFamily.bebas, fontSize: FontSize.lg, color: Colors.gold, letterSpacing: 1 },
  scoreLabel: { fontFamily: FontFamily.cairoRegular, fontSize: FontSize.xs, color: Colors.textMuted },
  empty: { alignItems: 'center', gap: 8, paddingTop: 60 },
  emptyIcon: { fontSize: 48 },
  emptyText: { fontFamily: FontFamily.cairo, fontSize: FontSize.lg, color: Colors.textSecondary },
  emptyHint: { fontFamily: FontFamily.cairoRegular, fontSize: FontSize.sm, color: Colors.textMuted },
});
