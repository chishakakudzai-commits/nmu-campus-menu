import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Item } from '../data';

export default function ItemList({ items }: { items: Item[] }) {
  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ padding: 16 }}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <View>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.price}>R{item.price}</Text>
          </View>
          <Text style={[styles.status, item.inStock ? styles.inStock : styles.soldOut]}>
            {item.inStock ? 'In stock' : 'Sold out'}
          </Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  name: { fontSize: 18, fontWeight: '600' },
  price: { fontSize: 14, color: '#666666', marginTop: 4 },
  status: { fontSize: 14, fontWeight: '600' },
  inStock: { color: '#1a8f3c' },
  soldOut: { color: '#c8102e' },
});