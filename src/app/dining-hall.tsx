// File: src/app/dining-hall.tsx
import { Stack } from 'expo-router';
import { MenuList } from '../MenuList';

export default function DiningHallScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Dining Hall' }} />
      <MenuList title="Dining Hall" category="dining-hall" />
    </>
  );
}