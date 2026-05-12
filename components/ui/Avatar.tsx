import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Colors } from '../../constants/colors';
import { FontFamily } from '../../constants/typography';

interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: number;
  country?: string;
}

const COUNTRY_COLORS: Record<string, string> = {
  MA: Colors.ma,
  DZ: Colors.dz,
  TN: Colors.tn,
};

export function Avatar({ uri, name, size = 44, country }: AvatarProps) {
  const initials = name
    ? name.trim().split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '??';
  const bgColor = country ? (COUNTRY_COLORS[country] ?? Colors.green) : Colors.green;
  const radius = size / 2;

  if (uri) {
    return (
      <View style={[styles.wrapper, { width: size, height: size, borderRadius: radius }]}>
        <Image
          source={{ uri }}
          style={{ width: size, height: size, borderRadius: radius }}
          contentFit="cover"
        />
      </View>
    );
  }

  return (
    <View style={[styles.wrapper, styles.placeholder, { width: size, height: size, borderRadius: radius, backgroundColor: bgColor }]}>
      <Text style={[styles.initials, { fontSize: size * 0.35 }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: FontFamily.cairo,
    color: Colors.white,
    fontWeight: 'bold',
  },
});
