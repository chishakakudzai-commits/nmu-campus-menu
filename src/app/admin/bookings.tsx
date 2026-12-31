// File: src/app/admin/bookings.tsx
import { useRouter } from 'expo-router';
import { RoleGate } from '../../RoleGate';
import { StaffBookings } from '../../StaffBookings';

export default function AdminBookingsScreen() {
  const router = useRouter();

  return (
    <RoleGate allow={['admin']} loginHref="/admin/login">
      <StaffBookings title="Bookings" onBack={() => router.back()} />
    </RoleGate>
  );
}