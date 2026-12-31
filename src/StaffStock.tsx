// File: src/StaffStock.tsx
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import type { MenuItem } from './bookingData';
import { Alert } from './dialogs';
import { supabase } from './supabase';
import { colors } from './theme';
import { formatPrice, useMenuItems } from './useMenuItems';

export function StaffStock() {
  const { items, setItems, loading, error } = useMenuItems('dining-hall', false);

  async function toggle(item: MenuItem) {
    const next = !item.in_stock;

    // Update the screen straight away, then undo if saving fails
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, in_stock: next } : i)));

    const { error } = await supabase.rpc('set_item_stock', {
      p_item_id: item.id,
      p_in_stock: next,
    });

    if (error) {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, in_stock: !next } : i))
      );
      Alert.alert('Could not update stock', error.message);
    }
  }

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 60 }} />;
  }

  const sorted = [...items].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <FlatList<MenuItem>
      style={styles.list}
      contentContainerStyle={styles.content}
      data={sorted}
      keyExtractor={(item: MenuItem) => item.id}
      ListHeaderComponent={
        <View>
          <Text style={styles.title}>Dining Hall stock</Text>
          <Text style={styles.sub}>
            Tap an item when it runs out, and tap again when it is back. Students see the change
            straight away.
          </Text>
          {error ? <Text style={styles.error}>Could not load items: {error}</Text> : null}
        </View>
      }
      ListEmptyComponent={<Text style={styles.empty}>No Dining Hall items yet.</Text>}
      renderItem={({ item }: { item: MenuItem }) => (
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.price}>{formatPrice(item.price)}</Text>
          </View>
          <TouchableOpacity
            style={[styles.pill, item.in_stock ? styles.pillIn : styles.pillOut]}
            onPress={() => toggle(item)}
          >
            <Text style={[styles.pillText, item.in_stock ? styles.pillTextIn : styles.pillTextOut]}>
              {item.in_stock ? 'In stock' : 'Out of stock'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, width: '100%', maxWidth: 900, alignSelf: 'center' },
  content: { padding: 16, paddingBottom: 48 },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.ink },
  sub: { fontSize: 15, color: colors.muted, marginTop: 4, marginBottom: 16 },
  error: { color: colors.brand, marginBottom: 12 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 17, color: colors.muted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },
  name: { fontSize: 19, fontWeight: '600', color: colors.ink },
  price: { fontSize: 15, color: colors.muted, marginTop: 2 },
  pill: {
    minWidth: 150,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 2,
  },
  pillIn: { backgroundColor: colors.successTint, borderColor: colors.success },
  pillOut: { backgroundColor: colors.brandTint, borderColor: colors.brand },
  pillText: { fontSize: 16, fontWeight: '700' },
  pillTextIn: { color: colors.success },
  pillTextOut: { color: colors.brand },
});