// File: src/app/admin/menu.tsx
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import type { MenuItem } from '../../bookingData';
import { RoleGate } from '../../RoleGate';
import { supabase } from '../../supabase';
import { formatPrice, useMenuItems } from '../../useMenuItems';

// These values must match the "category" values in your menu_items table.
const CATEGORIES = [
  { value: 'dining-hall', label: 'Dining Hall' },
  { value: 'tuck-shop', label: 'Tuck Shop' },
];

function categoryLabel(value: string): string {
  return CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

function parsePrice(text: string): number | null {
  const n = Number(text.replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function CategoryChips({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={styles.chips}>
      {CATEGORIES.map((c) => (
        <TouchableOpacity
          key={c.value}
          style={[styles.chip, value === c.value && styles.chipSelected]}
          onPress={() => onChange(c.value)}
        >
          <Text style={[styles.chipText, value === c.value && styles.chipTextSelected]}>
            {c.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function MenuManager() {
  const router = useRouter();
  const { items, setItems, loading, error, reload } = useMenuItems(null, false);

  // Add form
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<string>(CATEGORIES[0].value);
  const [adding, setAdding] = useState(false);

  // Edit form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editCategory, setEditCategory] = useState<string>(CATEGORIES[0].value);
  const [savingEdit, setSavingEdit] = useState(false);

  async function addItem() {
    const priceNumber = parsePrice(price);
    if (!name.trim() || priceNumber === null) {
      Alert.alert('Check the details', 'Enter a name and a valid price.');
      return;
    }

    setAdding(true);
    const { error } = await supabase.from('menu_items').insert({
      name: name.trim(),
      price: priceNumber,
      category,
      in_stock: true,
    });
    setAdding(false);

    if (error) {
      Alert.alert('Could not add item', error.message);
      return;
    }

    setName('');
    setPrice('');
    await reload();
  }

  function startEdit(item: MenuItem) {
    setEditingId(item.id);
    setEditName(item.name);
    setEditPrice(String(item.price));
    setEditCategory(item.category);
  }

  async function saveEdit() {
    if (!editingId) return;
    const priceNumber = parsePrice(editPrice);
    if (!editName.trim() || priceNumber === null) {
      Alert.alert('Check the details', 'Enter a name and a valid price.');
      return;
    }

    setSavingEdit(true);
    const { data, error } = await supabase
      .from('menu_items')
      .update({ name: editName.trim(), price: priceNumber, category: editCategory })
      .eq('id', editingId)
      .select('id');
    setSavingEdit(false);

    if (error || !data || data.length === 0) {
      Alert.alert('Could not save changes', error?.message ?? 'You may not have permission.');
      return;
    }

    setEditingId(null);
    await reload();
  }

  function confirmDelete(item: MenuItem) {
    Alert.alert(
      'Delete item',
      `Delete "${item.name}"? Students will stop seeing it straight away.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteItem(item) },
      ]
    );
  }

  async function deleteItem(item: MenuItem) {
    const { data, error } = await supabase
      .from('menu_items')
      .delete()
      .eq('id', item.id)
      .select('id');

    if (error || !data || data.length === 0) {
      Alert.alert(
        'Could not delete item',
        error?.message ?? 'You may not have permission. You can switch it to "Out" instead.'
      );
      return;
    }

    if (editingId === item.id) setEditingId(null);
    await reload();
  }

  async function setInStock(item: MenuItem, value: boolean) {
    // Update the screen straight away, then undo if saving fails
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, in_stock: value } : i)));

    const { data, error } = await supabase
      .from('menu_items')
      .update({ in_stock: value })
      .eq('id', item.id)
      .select('id');

    if (error || !data || data.length === 0) {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, in_stock: !value } : i))
      );
      Alert.alert('Could not update item', error?.message ?? 'You may not have permission.');
    }
  }

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 170 }} />;
  }

  const sorted = [...items].sort(
    (a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name)
  );

  const header = (
    <View>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.link}>‹ Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Manage menu</Text>

      <Text style={styles.sectionTitle}>Add a new item</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Item name"
        autoCapitalize="sentences"
      />
      <TextInput
        style={styles.input}
        value={price}
        onChangeText={setPrice}
        placeholder="Price (e.g. 45)"
        keyboardType="decimal-pad"
      />
      <CategoryChips value={category} onChange={setCategory} />

      <TouchableOpacity
        style={[styles.addButton, adding && styles.addButtonDisabled]}
        disabled={adding}
        onPress={addItem}
      >
        <Text style={styles.addButtonText}>{adding ? 'Adding...' : 'Add item'}</Text>
      </TouchableOpacity>

      {error && <Text style={styles.error}>Could not load items: {error}</Text>}
      <Text style={styles.sectionTitle}>All items</Text>
    </View>
  );

  return (
    <FlatList<MenuItem>
      style={styles.list}
      contentContainerStyle={styles.listContent}
      data={sorted}
      extraData={[editingId, editName, editPrice, editCategory, savingEdit]}
      keyExtractor={(item: MenuItem) => item.id}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      ListHeaderComponent={header}
      ListEmptyComponent={<Text style={styles.empty}>No items yet.</Text>}
      renderItem={({ item }: { item: MenuItem }) => {
        if (editingId === item.id) {
          return (
            <View style={styles.editCard}>
              <Text style={styles.editTitle}>Edit item</Text>
              <TextInput
                style={styles.input}
                value={editName}
                onChangeText={setEditName}
                placeholder="Item name"
              />
              <TextInput
                style={styles.input}
                value={editPrice}
                onChangeText={setEditPrice}
                placeholder="Price"
                keyboardType="decimal-pad"
              />
              <CategoryChips value={editCategory} onChange={setEditCategory} />
              <View style={styles.editButtons}>
                <TouchableOpacity
                  style={[styles.saveButton, savingEdit && styles.addButtonDisabled]}
                  disabled={savingEdit}
                  onPress={saveEdit}
                >
                  <Text style={styles.saveText}>{savingEdit ? 'Saving...' : 'Save'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setEditingId(null)}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }

        return (
          <View style={styles.row}>
            <View style={styles.rowTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.sub}>
                  {categoryLabel(item.category)} · {formatPrice(item.price)}
                </Text>
              </View>
              <View style={styles.switchBox}>
                <Text style={styles.switchLabel}>{item.in_stock ? 'In stock' : 'Out'}</Text>
                <Switch value={item.in_stock} onValueChange={(v) => setInStock(item, v)} />
              </View>
            </View>
            <View style={styles.rowButtons}>
              <TouchableOpacity style={styles.smallButton} onPress={() => startEdit(item)}>
                <Text style={styles.smallButtonText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.smallButton, styles.deleteButton]}
                onPress={() => confirmDelete(item)}
              >
                <Text style={[styles.smallButtonText, styles.deleteText]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      }}
    />
  );
}

export default function AdminMenuScreen() {
  return (
    <RoleGate allow={['admin']} loginHref="/admin/login">
      <MenuManager />
    </RoleGate>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: '#ffffff' },
  listContent: { padding: 16, paddingTop: 120, paddingBottom: 48 },
  link: { fontSize: 16, color: '#c8102e', fontWeight: '600', marginBottom: 8 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#111111', marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#111111', marginTop: 16, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#dddddd',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: '#111111',
    backgroundColor: '#fafafa',
    marginBottom: 10,
  },
  chips: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
  },
  chipSelected: { backgroundColor: '#c8102e' },
  chipText: { fontSize: 15, fontWeight: '600', color: '#000000' },
  chipTextSelected: { color: '#ffffff' },
  addButton: {
    backgroundColor: '#c8102e',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  addButtonDisabled: { backgroundColor: '#cccccc' },
  addButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  error: { color: '#c8102e', marginTop: 12 },
  empty: { textAlign: 'center', marginTop: 24, color: '#666666' },
  row: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  rowTop: { flexDirection: 'row', alignItems: 'center' },
  name: { fontSize: 17, fontWeight: '600', color: '#111111' },
  sub: { fontSize: 14, color: '#555555', marginTop: 2 },
  switchBox: { alignItems: 'center', marginLeft: 12 },
  switchLabel: { fontSize: 12, color: '#555555', marginBottom: 4 },
  rowButtons: { flexDirection: 'row', gap: 10, marginTop: 12 },
  smallButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#e6e6e6',
  },
  smallButtonText: { fontSize: 15, fontWeight: '600', color: '#111111' },
  deleteButton: { backgroundColor: '#fde8ea' },
  deleteText: { color: '#c8102e' },
  editCard: {
    backgroundColor: '#fff6f7',
    borderWidth: 1,
    borderColor: '#f0c4c9',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  editTitle: { fontSize: 16, fontWeight: '700', color: '#111111', marginBottom: 10 },
  editButtons: { flexDirection: 'row', gap: 10 },
  saveButton: {
    flex: 1,
    backgroundColor: '#c8102e',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  cancelButton: {
    flex: 1,
    backgroundColor: '#e6e6e6',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelText: { color: '#111111', fontSize: 16, fontWeight: '600' },
});