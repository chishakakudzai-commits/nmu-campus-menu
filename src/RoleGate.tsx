// File: src/RoleGate.tsx
import { Redirect, useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { signOutStaff } from './staffAuth';
import { useStaff, type StaffRole } from './useStaff';

type Props = {
  allow: StaffRole[];
  loginHref: string;
  children: React.ReactNode;
};

export function RoleGate({ allow, loginHref, children }: Props) {
  const router = useRouter();
  const { loading, email, role } = useStaff();

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 170 }} />;
  }

  if (!email) {
    return <Redirect href={loginHref as any} />;
  }

  if (!role || !allow.includes(role)) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>No access</Text>
        <Text style={styles.text}>{email} does not have access to this area.</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={async () => {
            await signOutStaff();
            router.replace(loginHref as any);
          }}
        >
          <Text style={styles.buttonText}>Sign out</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return <>{children}</>;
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
  },
  buttonText: { color: '#ffffff', fontSize: 18, fontWeight: '600' },
});