// File: src/app/booking/[id].tsx
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { DINING_HALL_CLOSING_TIME, type MenuItem } from '../../bookingData';
import { rememberBookingCode } from '../../myBookings';
import { supabase } from '../../supabase';

const BREAK_START = 14 * 60; // 14:00
const BREAK_END = 15 * 60 + 30; // 15:30
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0, O, 1, I

// Slots every 30 minutes from 12:00 to 18:30, skipping the Dining Hall break
function makeTimeSlots(): string[] {
  const slots: string[] = [];
  for (let minutes = 12 * 60; minutes < 19 * 60; minutes += 30) {
    if (minutes >= BREAK_START && minutes < BREAK_END) continue;
    const hour = Math.floor(minutes / 60);
    const minute = minutes % 60 === 0 ? '00' : '30';
    slots.push(`${hour}:${minute}`);
  }
  return slots;
}

// Example: NMU-7K4Q9X
function makeBookingCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return `NMU-${code}`;
}

export default function BookSlotScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [meal, setMeal] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [bookedCode, setBookedCode] = useState<string | null>(null);
  const slots: string[] = makeTimeSlots();

  useEffect(() => {
    async function loadMeal() {
      if (!id) {
        setError('No meal selected. Open this screen from the Booking list.');
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        setError(error.message);
      } else {
        setMeal(data as MenuItem);
      }
      setLoading(false);
    }
    loadMeal();
  }, [id]);

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 170 }} />;
  }

  if (error || !meal) {
    return (
      <Text style={{ padding: 24, paddingTop: 170 }}>
        {error ? `Could not load meal: ${error}` : 'Meal not found.'}
      </Text>
    );
  }

  const currentMeal: MenuItem = meal;

  async function confirmBooking() {
    if (!selected) return;
    setSaving(true);

    let code = '';
    let lastError: string | null = null;

    // Try a few times in case a generated code is already taken
    for (let attempt = 0; attempt < 5; attempt++) {
      code = makeBookingCode();
      // No .select() here: students are not allowed to read bookings back.
      const { error } = await supabase.from('bookings').insert({
        menu_item_id: currentMeal.id,
        meal_name: currentMeal.name,
        time_slot: selected,
        booking_code: code,
      });

      if (!error) {
        lastError = null;
        break;
      }
      lastError = error.message;
      if (error.code !== '23505') break; // 23505 = code already exists, retry
    }

    setSaving(false);

    if (lastError) {
      Alert.alert('Could not save booking', lastError);
      return;
    }

    // Remember the code on this phone so My Bookings can show it
    await rememberBookingCode(code);
    setBookedCode(code);
  }

  // Confirmation screen showing the booking code
  if (bookedCode) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Booking confirmed' }} />
        <View style={styles.doneBox}>
          <Text style={styles.doneTitle}>Booking confirmed</Text>
          <Text style={styles.doneText}>{currentMeal.name}</Text>
          <Text style={styles.doneText}>at {selected}</Text>

          <Text style={styles.codeLabel}>Your booking code</Text>
          <Text style={styles.code} selectable>
            {bookedCode}
          </Text>
          <Text style={styles.doneHint}>
            Show this code at the Dining Hall. You can also find it under My Bookings.
          </Text>
        </View>

        <TouchableOpacity style={styles.confirm} onPress={() => router.replace('/' as any)}>
          <Text style={styles.confirmText}>Done</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Pick a Time' }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.meal}>{currentMeal.name}</Text>
        <Text style={styles.note}>
          Dining Hall closes at {DINING_HALL_CLOSING_TIME} (break 14:00–15:30)
        </Text>

        <Text style={styles.label}>Time slot</Text>
        <View style={styles.grid}>
          {slots.map((slot: string) => (
            <TouchableOpacity
              key={slot}
              style={[styles.slot, selected === slot && styles.slotSelected]}
              onPress={() => setSelected(slot)}
            >
              <Text style={[styles.slotText, selected === slot && styles.slotTextSelected]}>
                {slot}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <TouchableOpacity
        style={[styles.confirm, (!selected || saving) && styles.confirmDisabled]}
        disabled={!selected || saving}
        onPress={confirmBooking}
      >
        <Text style={styles.confirmText}>{saving ? 'Saving...' : 'Confirm booking'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingBottom: 32, backgroundColor: '#ffffff' },
  content: { paddingTop: 170, paddingBottom: 16 },
  meal: { fontSize: 22, fontWeight: 'bold' },
  note: { fontSize: 14, color: '#666666', marginTop: 4, marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, marginTop: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  slot: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
  },
  slotSelected: { backgroundColor: '#c8102e' },
  slotText: { fontSize: 16, fontWeight: '600', color: '#000000' },
  slotTextSelected: { color: '#ffffff' },
  confirm: {
    backgroundColor: '#c8102e',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmDisabled: { backgroundColor: '#cccccc' },
  confirmText: { color: '#ffffff', fontSize: 18, fontWeight: '600' },
  doneBox: { flex: 1, paddingTop: 170, alignItems: 'center' },
  doneTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  doneText: { fontSize: 18, color: '#333333', marginBottom: 4 },
  codeLabel: { fontSize: 14, color: '#666666', marginTop: 32 },
  code: {
    fontSize: 36,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: '#c8102e',
    marginTop: 8,
  },
  doneHint: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    marginTop: 24,
    paddingHorizontal: 24,
  },
});