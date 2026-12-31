// File: src/app/booking/index.tsx
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { MenuItem } from '../../bookingData';
import { formatPrice, useMenuItems } from '../../useMenuItems';

export default function BookingMealsScreen() {
  const router = useRouter();
  const { items, loading, error, reload } = useMenuItems('dining-hall', true);
  const [refreshing, setRefreshing] = useState(false);

  async function onRefresh() {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  }

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 170 }} />;
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Book a Meal' }} />
      <FlatList<MenuItem>
        data={items}
        keyExtractor={(item: MenuItem) => item.id}
        contentContainerStyle={{ padding: 16, paddingTop: 170, paddingBottom: 48 }}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Choose a meal</Text>
            {error ? <Text style={styles.error}>Could not load meals: {error}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>No meals available right now.</Text>
        }
        renderItem={({ item }: { item: MenuItem }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => router.push(`/booking/${item.id}` as any)}
          >
            <View style={styles.rowLeft}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>{formatPrice(item.price)}</Text>
            </View>
            <Text style={styles.action}>Book</Text>
          </TouchableOpacity>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: 'bold', color: '#111111', marginBottom: 16 },
  error: { color: '#c8102e', fontSize: 15, marginBottom: 12 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  rowLeft: { flex: 1, paddingRight: 12 },
  name: { fontSize: 18, fontWeight: '600', color: '#111111' },
  price: { fontSize: 15, color: '#555555', marginTop: 4 },
  action: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    backgroundColor: '#c8102e',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    overflow: 'hidden',
  },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 17, color: '#555555' },
});