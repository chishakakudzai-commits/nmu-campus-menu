// File: src/app/tuck-shop.tsx
import { Stack } from 'expo-router';
import { MenuList } from '../MenuList';

export default function TuckShopScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Tuck Shop' }} />
      <MenuList title="Tuck Shop" category="tuck-shop" />
    </>
  );
}