// File: src/app/staff/index.tsx
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { RoleGate } from '../../RoleGate';
import { signOutStaff } from '../../staffAuth';
import { StaffBookings } from '../../StaffBookings';
import { StaffStock } from '../../StaffStock';
import { TillShell, type TillTab } from '../../TillShell';
import { useStaff } from '../../useStaff';

function StaffArea() {
  const router = useRouter();
  const { email } = useStaff();
  const [tab, setTab] = useState<TillTab>('bookings');

  async function signOut() {
    await signOutStaff();
    router.replace('/staff/login' as any);
  }

  return (
    <TillShell email={email} tab={tab} onTab={setTab} onSignOut={signOut}>
      {tab === 'bookings' ? <StaffBookings title="Bookings" hideHeader /> : <StaffStock />}
    </TillShell>
  );
}

export default function StaffHomeScreen() {
  return (
    <RoleGate allow={['dh_staff']} loginHref="/staff/login">
      <StaffArea />
    </RoleGate>
  );
}