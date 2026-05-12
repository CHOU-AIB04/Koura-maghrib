import React from 'react';
import { Tabs } from 'expo-router';
import { Colors } from '../../constants/colors';
import { FontFamily } from '../../constants/typography';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarActiveTintColor: Colors.gold,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle: {
          fontFamily: FontFamily.cairo,
          fontSize: 11,
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'الرئيسية', tabBarIcon: ({ color }) => <TabIcon icon="🏠" color={color} /> }} />
      <Tabs.Screen name="play" options={{ title: 'العب', tabBarIcon: ({ color }) => <TabIcon icon="⚽" color={color} /> }} />
      <Tabs.Screen name="leaderboard" options={{ title: 'المتصدرون', tabBarIcon: ({ color }) => <TabIcon icon="🏆" color={color} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'حسابي', tabBarIcon: ({ color }) => <TabIcon icon="👤" color={color} /> }} />
    </Tabs>
  );
}

function TabIcon({ icon, color }: { icon: string; color: string }) {
  const { Text } = require('react-native');
  return <Text style={{ fontSize: 20, opacity: color === Colors.gold ? 1 : 0.5 }}>{icon}</Text>;
}
