// File: src/app/admin/activity.tsx
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { formatDateTime } from '../../myBookings';
import { RoleGate } from '../../RoleGate';
import { supabase } from '../../supabase';

type Entry = {
  id: number;
  email: string | null;
  role: string | null;
  action: string;
  details: string | null;
  created_at: string;
};

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'login', label: 'Logins' },
  { key: 'booking', label: 'Bookings removed' },
  { key: 'menu', label: 'Menu changes' },
];

const ACTION_LABELS: Record<string, string> = {
  login: 'Signed in',
  logout: 'Signed out',
  login_wrong_portal: 'Tried the wrong login',
  booking_removed: 'Removed a booking',
  menu_item_added: 'Added a menu item',
  menu_item_changed: 'Changed a menu item',
  menu_item_deleted: 'Deleted a menu item',
};

function matchesFilter(entry: Entry, filter: string): boolean {
  if (filter === 'login') {
    return ['login', 'logout', 'login_wrong_portal'].includes(entry.action);
  }
  if (filter === 'booking') return entry.action === 'booking_removed';
  if (filter === 'menu') return entry.action.startsWith('menu_item');
  return true;
}

function ActivityLog() {
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('staff_activity')
      .select('id, email, role, action, details, created_at')
      .order('created_at', { ascending: false })
      .limit(300);

    if (error) {
      setError(error.message);
    } else {
      setError(null);
      setEntries((data ?? []) as Entry[]);
    }
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 170 }} />;
  }

  const shown = entries.filter((e) => matchesFilter(e, filter));

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.link}>‹ Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Activity log</Text>
      <Text style={styles.sub}>Latest 300 events. Pull down or tap Refresh to update.</Text>

      <View style={styles.chips}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.chip, filter === f.key && styles.chipSelected]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.chipText, filter === f.key && styles.chipTextSelected]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={styles.refresh} onPress={onRefresh}>
          <Text style={styles.refreshText}>Refresh</Text>
        </TouchableOpacity>
      </View>

      {error && <Text style={styles.error}>Could not load the log: {error}</Text>}

      <FlatList<Entry>
        style={{ flex: 1 }}
        data={shown}
        keyExtractor={(e: Entry) => String(e.id)}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={<Text style={styles.empty}>Nothing logged yet.</Text>}
        renderItem={({ item }: { item: Entry }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.action}>{ACTION_LABELS[item.action] ?? item.action}</Text>
              <Text style={styles.time}>{formatDateTime(item.created_at)}</Text>
            </View>
            <Text style={styles.who}>
              {item.email ?? 'Unknown'} ·{' '}
              {item.role === 'admin' ? 'Admin' : item.role === 'dh_staff' ? 'Staff' : item.role}
            </Text>
            {item.details ? <Text style={styles.details}>{item.details}</Text> : null}
          </View>
        )}
      />
    </View>
  );
}

export default function AdminActivityScreen() {
  return (
    <RoleGate allow={['admin']} loginHref="/admin/login">
      <ActivityLog />
    </RoleGate>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: Platform.OS === 'web' ? 24 : 120,
    backgroundColor: '#ffffff',
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
  },
  link: { fontSize: 16, color: '#c8102e', fontWeight: '600', marginBottom: 8 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#111111' },
  sub: { fontSize: 14, color: '#666666', marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
  },
  chipSelected: { backgroundColor: '#c8102e' },
  chipText: { fontSize: 14, fontWeight: '600', color: '#000000' },
  chipTextSelected: { color: '#ffffff' },
  refresh: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#c8102e',
  },
  refreshText: { fontSize: 14, fontWeight: '600', color: '#c8102e' },
  error: { color: '#c8102e', marginBottom: 8 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 16, color: '#555555' },
  card: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  action: { fontSize: 16, fontWeight: '700', color: '#111111' },
  time: { fontSize: 13, color: '#555555' },
  who: { fontSize: 14, color: '#c8102e', fontWeight: '600', marginTop: 4 },
  details: { fontSize: 14, color: '#444444', marginTop: 4 },
});