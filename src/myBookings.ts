// File: src/myBookings.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'my_booking_codes';

export async function getBookingCodes(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export async function saveBookingCodes(codes: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(codes));
  } catch {
    // ignore storage errors
  }
}

export async function rememberBookingCode(code: string): Promise<void> {
  const codes = await getBookingCodes();
  if (!codes.includes(code)) {
    await saveBookingCodes([code, ...codes]);
  }
}

// Example: 2026-11-21 14:05
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}