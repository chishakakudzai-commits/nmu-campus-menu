// File: src/MenuList.tsx
import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import type { MenuItem } from './bookingData';
import { formatPrice, useMenuItems } from './useMenuItems';

type Props = {
  title: string;
  category: string;
};

export function MenuList({ title, category }: Props) {
  const { items, loading, error, reload } = useMenuItems(category, false);
  const [refreshing, setRefreshing] = useState(false);

  async function onRefresh() {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  }

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 120 }} />;
  }

  // In-stock items first, then A to Z
  const sorted = [...items].sort(
    (a, b) => Number(b.in_stock) - Number(a.in_stock) || a.name.localeCompare(b.name)
  );

  return (
    <FlatList<MenuItem>
      style={styles.list}
      contentContainerStyle={styles.content}
      data={sorted}
      keyExtractor={(item: MenuItem) => item.id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      ListHeaderComponent={
        <View>
          <Text style={styles.title}>{title}</Text>
          {error ? <Text style={styles.error}>Could not load the menu: {error}</Text> : null}
        </View>
      }
      ListEmptyComponent={<Text style={styles.empty}>Nothing on the menu right now.</Text>}
      renderItem={({ item }: { item: MenuItem }) => (
        <View style={[styles.card, !item.in_stock && styles.cardOut]}>
          <View style={styles.cardLeft}>
            <Text style={styles.name}>{item.name}</Text>
            {!item.in_stock && <Text style={styles.outTag}>Out of stock</Text>}
          </View>
          <Text style={styles.price}>{formatPrice(item.price)}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: '#ffffff' },
  content: { padding: 16, paddingTop: 120, paddingBottom: 48 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#111111', marginBottom: 16 },
  error: { color: '#c8102e', fontSize: 15, marginBottom: 12 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 17, color: '#555555' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f5f5f5',
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  cardOut: { opacity: 0.55 },
  cardLeft: { flex: 1, paddingRight: 12 },
  name: { fontSize: 18, fontWeight: '600', color: '#111111' },
  outTag: { fontSize: 14, fontWeight: '600', color: '#c8102e', marginTop: 4 },
  price: { fontSize: 18, fontWeight: 'bold', color: '#c8102e' },
});