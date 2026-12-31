// File: src/app/admin/index.tsx
import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RoleGate } from '../../RoleGate';
import { signOutStaff } from '../../staffAuth';

export default function AdminHomeScreen() {
  const router = useRouter();

  async function signOut() {
    await signOutStaff();
    router.replace('/admin/login' as any);
  }

  return (
    <RoleGate allow={['admin']} loginHref="/admin/login">
      <View style={styles.container}>
        <Text style={styles.title}>Admin area</Text>
        <Text style={styles.text}>
          Check and remove bookings, change what is on the menu, or see who did what.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/admin/bookings' as any)}
        >
          <Text style={styles.buttonText}>Bookings</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/admin/menu' as any)}
        >
          <Text style={styles.buttonText}>Manage menu</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/admin/activity' as any)}
        >
          <Text style={styles.buttonText}>Activity log</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={signOut}>
          <Text style={styles.signOut}>Sign out</Text>
        </TouchableOpacity>
      </View>
    </RoleGate>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 120, backgroundColor: '#ffffff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  text: { fontSize: 16, color: '#333333', marginBottom: 24 },
  button: {
    backgroundColor: '#c8102e',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonText: { color: '#ffffff', fontSize: 18, fontWeight: '600' },
  signOut: { color: '#c8102e', fontSize: 16, fontWeight: '600', textAlign: 'center', marginTop: 16 },
});