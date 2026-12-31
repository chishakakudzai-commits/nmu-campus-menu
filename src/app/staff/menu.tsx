// File: src/app/staff/menu.tsx
import { Redirect, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Switch,
    Text,
    View,
} from 'react-native';
import { supabase } from '../../supabase';
import { useStaff } from '../../useStaff';

type Item = {
  id: string;
  name: string;
  price: number;
  category: string;
  in_stock: boolean;
};

export default function MenuAvailabilityScreen() {
  const { loading: staffLoading, email, role } = useStaff();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (role !== 'admin') return;

    async function loadItems() {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .order('category')
        .order('name');

      if (error) {
        setError(error.message);
      } else {
        setItems((data ?? []) as Item[]);
      }
      setLoading(false);
    }
    loadItems();
  }, [role]);

  async function toggle(item: Item, value: boolean) {
    setError(null);
    // Update the screen straight away
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, in_stock: value } : i))
    );

    const { data, error } = await supabase
      .from('menu_items')
      .update({ in_stock: value })
      .eq('id', item.id)
      .select();

    // If the database refused the change, put the switch back
    if (error || !data || data.length === 0) {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, in_stock: !value } : i))
      );
      setError(error?.message ?? 'Change was not saved. Check your database permissions.');
    }
  }

  if (staffLoading) {
    return <ActivityIndicator style={{ marginTop: 170 }} />;
  }

  if (!email) {
    return <Redirect href={'/staff/login' as any} />;
  }

  if (role !== 'admin') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Admins only</Text>
        <Text style={styles.empty}>Your account cannot change menu availability.</Text>
      </View>
    );
  }

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 170 }} />;
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Menu availability' }} />
      <FlatList<Item>
        data={items}
        keyExtractor={(item: Item) => item.id}
        contentContainerStyle={{ padding: 16, paddingTop: 120 }}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Menu availability</Text>
            <Text style={styles.hint}>
              Switch an item off when it runs out. It disappears from the booking list.
            </Text>
            {error && <Text style={styles.error}>{error}</Text>}
          </View>
        }
        ListEmptyComponent={<Text style={styles.empty}>No menu items found.</Text>}
        renderItem={({ item }: { item: Item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>
                R{item.price} · {item.category.replace('-', ' ')}
              </Text>
            </View>
            <Switch
              value={item.in_stock}
              onValueChange={(value: boolean) => toggle(item, value)}
              trackColor={{ true: '#c8102e' }}
            />
          </View>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 120, backgroundColor: '#ffffff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  hint: { fontSize: 14, color: '#666666', marginBottom: 20 },
  error: { fontSize: 14, color: '#c8102e', marginBottom: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  name: { fontSize: 18, fontWeight: '600' },
  meta: { fontSize: 14, color: '#666666', marginTop: 4 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 16, color: '#666666' },
});