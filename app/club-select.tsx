import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../constants/colors';
import { FontFamily, FontSize } from '../constants/typography';
import { Button } from '../components/ui/Button';
import { clubs, getClubsByCountry } from '../data/clubs';
import { useUserStore } from '../store/userStore';
import type { Country, Club } from '../types';

const COUNTRY_TABS: { code: Country; label: string; flag: string }[] = [
  { code: 'MA', label: 'المغرب', flag: '🇲🇦' },
  { code: 'DZ', label: 'الجزائر', flag: '🇩🇿' },
  { code: 'TN', label: 'تونس', flag: '🇹🇳' },
];

export default function ClubSelectScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile } = useUserStore();
  const [activeCountry, setActiveCountry] = useState<Country>(profile?.country ?? 'MA');
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);

  const countryClubs = getClubsByCountry(activeCountry);

  const handleStart = () => {
    if (!selectedClub) return;
    router.push({
      pathname: '/game/club' as never,
      params: { mode: 'club', country: selectedClub.country, club: selectedClub.id },
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Button label="←" onPress={() => router.back()} variant="ghost" size="sm" />
        <Text style={styles.title}>اختر ناديك ⚽</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Country Tabs */}
      <View style={styles.tabs}>
        {COUNTRY_TABS.map((t) => (
          <TouchableOpacity
            key={t.code}
            onPress={() => { setActiveCountry(t.code); setSelectedClub(null); }}
            style={[styles.tab, activeCountry === t.code && styles.tabActive]}
          >
            <Text style={styles.tabFlag}>{t.flag}</Text>
            <Text style={[styles.tabLabel, activeCountry === t.code && styles.tabLabelActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.clubsGrid}>
          {countryClubs.map((club, i) => (
            <Animated.View key={club.id} entering={FadeInDown.delay(i * 60).duration(300)}>
              <TouchableOpacity
                onPress={() => setSelectedClub(club)}
                style={[styles.clubCard, selectedClub?.id === club.id && styles.clubCardSelected]}
                activeOpacity={0.8}
              >
                <Text style={styles.clubBadge}>{club.badge}</Text>
                <Text style={styles.clubName}>{club.name_ar}</Text>
                <Text style={styles.clubYear}>تأسس {club.founded}</Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        {selectedClub && (
          <Animated.View entering={FadeInDown.duration(300)} style={styles.selectedInfo}>
            <Text style={styles.selectedIcon}>{selectedClub.badge}</Text>
            <Text style={styles.selectedName}>{selectedClub.name_ar}</Text>
          </Animated.View>
        )}
        <Button
          label={selectedClub ? `العب مع ${selectedClub.name_ar} 🚀` : 'اختر ناديك أولاً'}
          onPress={handleStart}
          disabled={!selectedClub}
          fullWidth
          size="lg"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title: { fontFamily: FontFamily.cairo, fontSize: FontSize.lg, color: Colors.white },
  tabs: { flexDirection: 'row', padding: 12, gap: 8 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 10, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  tabActive: { backgroundColor: `${Colors.gold}22`, borderColor: Colors.gold },
  tabFlag: { fontSize: 16 },
  tabLabel: { fontFamily: FontFamily.cairo, fontSize: FontSize.sm, color: Colors.textSecondary },
  tabLabelActive: { color: Colors.gold },
  content: { padding: 16, paddingBottom: 120 },
  clubsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  clubCard: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  clubCardSelected: { borderColor: Colors.gold, backgroundColor: `${Colors.gold}11` },
  clubBadge: { fontSize: 36 },
  clubName: { fontFamily: FontFamily.cairo, fontSize: FontSize.sm, color: Colors.white, textAlign: 'center' },
  clubYear: { fontFamily: FontFamily.cairoRegular, fontSize: FontSize.xs, color: Colors.textMuted },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: Colors.border, gap: 12 },
  selectedInfo: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Colors.surface, borderRadius: 12, padding: 12 },
  selectedIcon: { fontSize: 28 },
  selectedName: { fontFamily: FontFamily.cairo, fontSize: FontSize.base, color: Colors.white },
});
