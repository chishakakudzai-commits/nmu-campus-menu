// File: src/staffAuth.ts
import { Platform } from 'react-native';
import { supabase } from './supabase';
import type { StaffRole } from './useStaff';

// Records an event in the activity log. Never blocks the user if logging fails.
async function logEvent(action: string, details?: string): Promise<void> {
  try {
    await supabase.rpc('log_staff_event', { p_action: action, p_details: details ?? null });
  } catch {
    // ignore logging errors
  }
}

const WHERE = Platform.OS === 'web' ? 'website' : 'phone app';

// Returns an error message, or null when sign-in succeeded with the expected role.
export async function signInWithRole(
  email: string,
  password: string,
  expected: StaffRole
): Promise<string | null> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return error.message;

  const userId = data.user?.id;
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .maybeSingle();

  if (profile?.role !== expected) {
    await logEvent(
      'login_wrong_portal',
      `Tried the ${expected === 'admin' ? 'Admin' : 'Staff'} login (${WHERE})`
    );
    await supabase.auth.signOut();
    if (!profile) return 'This account has no staff role. Ask an admin to add it.';
    return expected === 'admin'
      ? 'This is not an admin account. Dining Hall staff should use the Staff login.'
      : 'This is not a Dining Hall staff account. Admins should use the Admin login.';
  }

  await logEvent('login', `${expected === 'admin' ? 'Admin' : 'Staff'} login (${WHERE})`);
  return null;
}

export async function signOutStaff(): Promise<void> {
  await logEvent('logout', `Signed out (${WHERE})`);
  await supabase.auth.signOut();
}