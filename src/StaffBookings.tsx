// File: src/StaffBookings.tsx
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    AppState,
    FlatList,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from 'react-native';
import { Alert } from './dialogs';
import { formatDateTime } from './myBookings';
import { supabase } from './supabase';
import { colors } from './theme';

type BookingRow = {
  id: string;
  meal_name: string;
  time_slot: string;
  booking_code: string | null;
  created_at: string;
};

type Props = {
  title: string;
  onBack?: () => void;
  onSignOut?: () => void;
  hideHeader?: boolean; // used inside the till shell, which has its own header
};

const TOP_PADDING = Platform.OS === 'web' ? 24 : 120;
const FULL_CODE_LENGTH = 9; // "NMU" + 6 characters, without the hyphen

// "nmu-7k4q9x" and "NMU7K4Q9X" both become "NMU7K4Q9X"
function normalise(text: string): string {
  return text.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function StaffBookings({ title, onBack, onSignOut, hideHeader }: Props) {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const inputRef = useRef<TextInput>(null);
  const bannerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [slotFilter, setSlotFilter] = useState<string | null>(null);
  const [lastRemoved, setLastRemoved] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('bookings')
      .select('id, meal_name, time_slot, booking_code, created_at')
      .order('time_slot')
      .order('created_at');

    if (error) {
      setError(error.message);
    } else {
      setError(null);
      setBookings((data ?? []) as BookingRow[]);
    }
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));

    // Live updates when bookings are added or removed
    const channel = supabase
      .channel(`bookings-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => {
        load();
      })
      .subscribe();

    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') load();
    });

    // Safety net in case the live connection drops
    const timer = setInterval(load, 30000);

    return () => {
      supabase.removeChannel(channel);
      appState.remove();
      clearInterval(timer);
    };
  }, [load]);

  useEffect(() => {
    return () => {
      if (bannerTimer.current) clearTimeout(bannerTimer.current);
    };
  }, []);

  function showBanner(message: string) {
    setLastRemoved(message);
    if (bannerTimer.current) clearTimeout(bannerTimer.current);
    bannerTimer.current = setTimeout(() => setLastRemoved(null), 4000);
  }

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  function focusCodeBox() {
    if (Platform.OS === 'web') inputRef.current?.focus();
  }

  function confirmRemove(b: BookingRow) {
    Alert.alert(
      'Remove booking',
      `Has this been collected and paid for?\n\n${b.booking_code ?? 'No code'}\n${b.meal_name} at ${b.time_slot}`,
      [
        { text: 'Cancel', style: 'cancel', onPress: focusCodeBox },
        { text: 'Yes, remove', style: 'destructive', onPress: () => remove(b) },
      ]
    );
  }

  async function remove(b: BookingRow) {
    const { data, error } = await supabase
      .from('bookings')
      .delete()
      .eq('id', b.id)
      .select('id');

    if (error) {
      Alert.alert('Could not remove booking', error.message);
      return;
    }
    if (!data || data.length === 0) {
      Alert.alert('Nothing was removed', 'You may not have permission to remove this booking.');
      return;
    }

    setBookings((prev) => prev.filter((x) => x.id !== b.id));
    setSearch('');
    showBanner(`Removed ${b.booking_code ?? 'booking'} · ${b.meal_name} at ${b.time_slot}`);
    focusCodeBox();
  }

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 100 }} />;
  }

  const q = normalise(search);
  const codeMatches = q
    ? bookings.filter((b) => normalise(b.booking_code ?? '').includes(q))
    : [];
  const exact = codeMatches.filter((b) => normalise(b.booking_code ?? '') === q);
  const found: BookingRow | null =
    exact[0] ?? (q.length >= 4 && codeMatches.length === 1 ? codeMatches[0] : null);
  const notFound = q.length >= FULL_CODE_LENGTH && codeMatches.length === 0;

  // Bookings per time slot
  const slotCounts: Record<string, number> = {};
  for (const b of bookings) {
    slotCounts[b.time_slot] = (slotCounts[b.time_slot] ?? 0) + 1;
  }
  const slotKeys = Object.keys(slotCounts).sort();
  const activeSlot = slotFilter && slotCounts[slotFilter] ? slotFilter : null;

  const shown = bookings.filter(
    (b) =>
      (!activeSlot || b.time_slot === activeSlot) &&
      (!q ||
        normalise(b.booking_code ?? '').includes(q) ||
        normalise(b.meal_name).includes(q))
  );

  const lookup = (
    <View>
      <Text style={styles.label}>Booking code</Text>
      <TextInput
        ref={inputRef}
        style={styles.codeInput}
        value={search}
        onChangeText={setSearch}
        placeholder="Type or scan the code"
        autoCapitalize="characters"
        autoCorrect={false}
        autoFocus={Platform.OS === 'web'}
        returnKeyType="done"
        onSubmitEditing={() => {
          if (found) confirmRemove(found);
        }}
      />

      {found && (
        <View style={styles.foundCard}>
          <Text style={styles.foundLabel}>Booking found</Text>
          <Text style={styles.foundCode}>{found.booking_code}</Text>
          <Text style={styles.foundMeal}>{found.meal_name}</Text>
          <Text style={styles.foundDetail}>Time slot: {found.time_slot}</Text>
          <Text style={styles.foundDetail}>Booked: {formatDateTime(found.created_at)}</Text>
          <TouchableOpacity style={styles.bigButton} onPress={() => confirmRemove(found)}>
            <Text style={styles.bigButtonText}>Collected and paid: remove</Text>
          </TouchableOpacity>
          <Text style={styles.hint}>Press Enter to remove</Text>
        </View>
      )}

      {notFound && (
        <Text style={styles.notFound}>
          No booking with this code. It may already have been collected, or the code is
          mistyped.
        </Text>
      )}
    </View>
  );

  const slotChips = (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.chipsScroll}
      contentContainerStyle={styles.chips}
    >
      <TouchableOpacity
        style={[styles.chip, !activeSlot && styles.chipSelected]}
        onPress={() => setSlotFilter(null)}
      >
        <Text style={[styles.chipText, !activeSlot && styles.chipTextSelected]}>
          All · {bookings.length}
        </Text>
      </TouchableOpacity>
      {slotKeys.map((slot) => (
        <TouchableOpacity
          key={slot}
          style={[styles.chip, activeSlot === slot && styles.chipSelected]}
          onPress={() => setSlotFilter(slot)}
        >
          <Text style={[styles.chipText, activeSlot === slot && styles.chipTextSelected]}>
            {slot} · {slotCounts[slot]}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const list = (
    <FlatList<BookingRow>
      style={{ flex: 1 }}
      data={shown}
      keyExtractor={(b: BookingRow) => b.id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      keyboardShouldPersistTaps="handled"
      ListEmptyComponent={<Text style={styles.empty}>No bookings.</Text>}
      renderItem={({ item }: { item: BookingRow }) => (
        <View style={styles.card}>
          <View style={styles.cardTop}>
            <Text style={styles.slot}>{item.time_slot}</Text>
            <Text style={styles.code}>{item.booking_code ?? 'No code'}</Text>
          </View>
          <Text style={styles.meal}>{item.meal_name}</Text>
          <Text style={styles.detail}>Booked: {formatDateTime(item.created_at)}</Text>
          <TouchableOpacity style={styles.removeButton} onPress={() => confirmRemove(item)}>
            <Text style={styles.removeText}>Collected and paid: remove</Text>
          </TouchableOpacity>
        </View>
      )}
    />
  );

  return (
    <View style={[styles.container, hideHeader && styles.containerEmbedded]}>
      {!hideHeader && (
        <>
          <View style={styles.topRow}>
            {onBack ? (
              <TouchableOpacity onPress={onBack}>
                <Text style={styles.link}>‹ Back</Text>
              </TouchableOpacity>
            ) : (
              <View />
            )}
            {onSignOut ? (
              <TouchableOpacity onPress={onSignOut}>
                <Text style={styles.link}>Sign out</Text>
              </TouchableOpacity>
            ) : (
              <View />
            )}
          </View>
          <Text style={styles.title}>{title}</Text>
        </>
      )}

      <Text style={styles.count}>
        {bookings.length} waiting
        {shown.length !== bookings.length ? ` · ${shown.length} shown` : ''}
      </Text>
      {error && <Text style={styles.error}>Could not load bookings: {error}</Text>}

      {lastRemoved && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>✓ {lastRemoved}</Text>
        </View>
      )}

      <View style={[styles.body, isWide && styles.bodyWide]}>
        <View style={isWide ? styles.leftCol : styles.stackedLookup}>{lookup}</View>
        <View style={isWide ? styles.rightCol : styles.listCol}>
          {slotChips}
          {list}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: TOP_PADDING,
    backgroundColor: colors.white,
    width: '100%',
    maxWidth: 1400,
    alignSelf: 'center',
  },
  containerEmbedded: { paddingTop: 16 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  link: { fontSize: 16, color: colors.brand, fontWeight: '600' },
  title: { fontSize: 28, fontWeight: 'bold', color: colors.ink },
  count: { fontSize: 15, color: colors.muted, marginBottom: 12 },
  error: { color: colors.brand, marginBottom: 8 },

  banner: {
    backgroundColor: colors.successTint,
    borderWidth: 1,
    borderColor: colors.success,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  bannerText: { color: colors.success, fontSize: 16, fontWeight: '600' },

  body: { flex: 1 },
  bodyWide: { flexDirection: 'row', gap: 24 },
  leftCol: { width: 420 },
  rightCol: { flex: 1 },
  stackedLookup: { marginBottom: 12 },
  listCol: { flex: 1 },

  label: { fontSize: 15, fontWeight: '600', color: colors.ink, marginBottom: 6 },
  codeInput: {
    borderWidth: 2,
    borderColor: colors.brand,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: 1,
    color: colors.ink,
    backgroundColor: colors.white,
  },
  foundCard: {
    backgroundColor: colors.brandTint,
    borderWidth: 1,
    borderColor: colors.brandBorder,
    borderRadius: 14,
    padding: 18,
    marginTop: 14,
  },
  foundLabel: { fontSize: 13, fontWeight: '600', color: colors.muted },
  foundCode: { fontSize: 28, fontWeight: 'bold', color: colors.brand, letterSpacing: 1 },
  foundMeal: { fontSize: 22, fontWeight: '600', color: colors.ink, marginTop: 6 },
  foundDetail: { fontSize: 16, color: colors.text, marginTop: 2 },
  bigButton: {
    backgroundColor: colors.brand,
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  bigButtonText: { color: colors.white, fontSize: 18, fontWeight: '700' },
  hint: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 8 },
  notFound: { color: colors.brand, fontSize: 16, marginTop: 14 },

  chipsScroll: { flexGrow: 0, marginBottom: 12 },
  chips: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
  },
  chipSelected: { backgroundColor: colors.brand },
  chipText: { fontSize: 15, fontWeight: '600', color: colors.ink },
  chipTextSelected: { color: colors.white },

  empty: { textAlign: 'center', marginTop: 40, fontSize: 17, color: colors.muted },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  slot: { fontSize: 22, fontWeight: 'bold', color: colors.ink },
  code: { fontSize: 18, fontWeight: 'bold', color: colors.brand, letterSpacing: 1 },
  meal: { fontSize: 18, fontWeight: '600', color: colors.ink, marginTop: 4 },
  detail: { fontSize: 14, color: colors.muted, marginTop: 2 },
  removeButton: {
    backgroundColor: colors.brand,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  removeText: { color: colors.white, fontSize: 15, fontWeight: '600' },
});