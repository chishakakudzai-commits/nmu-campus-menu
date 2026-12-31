// File: src/TillShell.tsx
import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from './theme';

export type TillTab = 'bookings' | 'stock';

type Props = {
  email: string | null;
  tab: TillTab;
  onTab: (tab: TillTab) => void;
  onSignOut: () => void;
  children: React.ReactNode;
};

const TABS: { key: TillTab; label: string }[] = [
  { key: 'bookings', label: 'Bookings' },
  { key: 'stock', label: 'Stock' },
];

export function TillShell({ email, tab, onTab, onSignOut, children }: Props) {
  return (
    <View style={styles.page}>
      <View style={styles.topBar}>
        <View style={styles.topInner}>
          <View>
            <Text style={styles.brand}>NMU Dining Hall</Text>
            <Text style={styles.brandSub}>George Campus · Till</Text>
          </View>
          <View style={styles.topRight}>
            {email ? <Text style={styles.email}>{email}</Text> : null}
            <TouchableOpacity style={styles.signOut} onPress={onSignOut}>
              <Text style={styles.signOutText}>Sign out</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.tabBar}>
        <View style={styles.tabInner}>
          {TABS.map((t) => (
            <TouchableOpacity
              key={t.key}
              style={[styles.tab, tab === t.key && styles.tabActive]}
              onPress={() => onTab(t.key)}
            >
              <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.white,
    paddingTop: Platform.OS === 'web' ? 0 : 100,
  },
  topBar: { backgroundColor: colors.brand, paddingVertical: 14, paddingHorizontal: 16 },
  topInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 1400,
    alignSelf: 'center',
  },
  brand: { color: colors.white, fontSize: 22, fontWeight: 'bold' },
  brandSub: { color: '#ffd9de', fontSize: 13, marginTop: 2 },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  email: { color: '#ffd9de', fontSize: 14 },
  signOut: {
    borderWidth: 1,
    borderColor: colors.white,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  signOutText: { color: colors.white, fontSize: 14, fontWeight: '600' },
  tabBar: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 16,
  },
  tabInner: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    maxWidth: 1400,
    alignSelf: 'center',
  },
  tab: { paddingVertical: 14, paddingHorizontal: 20, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: colors.brand },
  tabText: { fontSize: 17, fontWeight: '600', color: colors.muted },
  tabTextActive: { color: colors.brand },
  content: { flex: 1 },
});