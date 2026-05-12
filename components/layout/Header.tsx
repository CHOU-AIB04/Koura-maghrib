import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  rightElement?: React.ReactNode;
  style?: ViewStyle;
}

export function Header({ title, showBack = false, rightElement, style }: HeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }, style]}>
      <View style={styles.row}>
        {showBack ? (
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
            <Text style={styles.backIcon}>→</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.placeholder} />
        )}

        {title ? (
          <Text style={styles.title}>{title}</Text>
        ) : (
          <Text style={styles.logo}>كورة المغرب ⚽</Text>
        )}

        {rightElement ?? <View style={styles.placeholder} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.bg,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    padding: 8,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  backIcon: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 40,
  },
  title: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  logo: {
    fontFamily: FontFamily.cairo,
    fontSize: FontSize.md,
    color: Colors.gold,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
});
