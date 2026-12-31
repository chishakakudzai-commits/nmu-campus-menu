// File: src/app/my-bookings.tsx
import { Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { formatDateTime, getBookingCodes, saveBookingCodes } from '../myBookings';
import { supabase } from '../supabase';

type MyBooking = {
  booking_code: string;
  meal_name: string;
  time_slot: string;
  created_at: string;
};

export default function MyBookingsScreen() {
  const [bookings, setBookings] = useState<MyBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function load() {
        const codes = await getBookingCodes();
        if (codes.length === 0) {
          if (active) {
            setBookings([]);
            setLoading(false);
          }
          return;
        }

        const { data, error } = await supabase.rpc('get_my_bookings', { codes });
        if (!active) return;

        if (error) {
          setError(error.message);
        } else {
          setError(null);
          const rows = (data ?? []) as MyBooking[];
          setBookings(rows);
          // Forget codes for bookings staff have already removed
          await saveBookingCodes(rows.map((r) => r.booking_code));
        }
        setLoading(false);
      }

      load();
      return () => {
        active = false;
      };
    }, [])
  );

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 170 }} />;
  }

  return (
    <>
      <Stack.Screen options={{ title: 'My Bookings' }} />
      <FlatList<MyBooking>
        data={bookings}
        keyExtractor={(b: MyBooking) => b.booking_code}
        contentContainerStyle={{ padding: 16, paddingTop: 120 }}
        ListHeaderComponent={
          error ? <Text style={styles.error}>Could not load bookings: {error}</Text> : undefined
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            No active bookings. A booking disappears once it has been collected and paid for.
          </Text>
        }
        renderItem={({ item }: { item: MyBooking }) => (
          <View style={styles.card}>
            <Text style={styles.meal}>{item.meal_name}</Text>
            <Text style={styles.slot}>Time slot: {item.time_slot}</Text>
            <Text style={styles.detail}>Booked: {formatDateTime(item.created_at)}</Text>
            <Text style={styles.codeLabel}>Booking code</Text>
            <Text style={styles.code} selectable>
              {item.booking_code}
            </Text>
          </View>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  meal: { fontSize: 20, fontWeight: 'bold' },
  slot: { fontSize: 16, fontWeight: '600', marginTop: 6 },
  detail: { fontSize: 14, color: '#555555', marginTop: 2 },
  codeLabel: { fontSize: 12, color: '#666666', marginTop: 12 },
  code: { fontSize: 24, fontWeight: 'bold', color: '#c8102e', letterSpacing: 1 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 16, color: '#666666' },
  error: { color: '#c8102e', marginBottom: 12, textAlign: 'center' },
});