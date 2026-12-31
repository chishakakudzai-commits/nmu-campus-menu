// File: src/app/index.tsx
import { Stack, useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { DINING_HALL_CLOSING_TIME } from '../bookingData';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Home' }} />
      <Text style={styles.title}>NMU Campus Menu</Text>
      <Text style={styles.subtitle}>George Campus</Text>
      <Text style={styles.closing}>
        Dining Hall closes at {DINING_HALL_CLOSING_TIME} (break 14:00–15:30)
      </Text>

      <TouchableOpacity style={styles.button} onPress={() => router.push('/dining-hall' as any)}>
        <Text style={styles.buttonText}>Dining Hall</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={() => router.push('/tuck-shop' as any)}>
        <Text style={styles.buttonText}>Tuck Shop</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={() => router.push('/booking' as any)}>
        <Text style={styles.buttonText}>Booking</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={() => router.push('/my-bookings' as any)}>
        <Text style={styles.buttonText}>My Bookings</Text>
      </TouchableOpacity>

      <View style={styles.links}>
        <TouchableOpacity onPress={() => router.push('/staff/login' as any)}>
          <Text style={styles.link}>Staff login</Text>
        </TouchableOpacity>
        <Text style={styles.divider}>·</Text>
        <TouchableOpacity onPress={() => router.push('/admin/login' as any)}>
          <Text style={styles.link}>Admin login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    padding: 24,
  },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 4 },
  subtitle: { fontSize: 16, color: '#666666', marginBottom: 4 },
  closing: { fontSize: 14, color: '#c8102e', marginBottom: 36 },
  button: {
    backgroundColor: '#c8102e',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 12,
    marginBottom: 16,
    width: '80%',
    alignItems: 'center',
  },
  buttonText: { color: '#ffffff', fontSize: 18, fontWeight: '600' },
  links: { flexDirection: 'row', alignItems: 'center', marginTop: 24 },
  link: { color: '#666666', fontSize: 14 },
  divider: { color: '#999999', marginHorizontal: 10 },
});