// File: src/useMenuItems.ts
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import type { MenuItem } from './bookingData';
import { supabase } from './supabase';

// R45 or R45.50
export function formatPrice(price: number): string {
  const n = Number(price);
  return Number.isInteger(n) ? `R${n}` : `R${n.toFixed(2)}`;
}

// Loads menu items and keeps them up to date live.
// category = null loads everything. onlyInStock = true hides out-of-stock items.
export function useMenuItems(category: string | null, onlyInStock: boolean) {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    let query = supabase.from('menu_items').select('*');
    if (category) query = query.eq('category', category);
    if (onlyInStock) query = query.eq('in_stock', true);

    const { data, error } = await query.order('name');

    if (error) {
      setError(error.message);
    } else {
      setError(null);
      setItems((data ?? []) as MenuItem[]);
    }
    setLoading(false);
  }, [category, onlyInStock]);

  useEffect(() => {
    load();

    // Reload whenever any menu item is added, changed or deleted
    const channel = supabase
      .channel(`menu-items-${category ?? 'all'}-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_items' }, () => {
        load();
      })
      .subscribe();

    // Reload when the app comes back to the foreground
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') load();
    });

    return () => {
      supabase.removeChannel(channel);
      appState.remove();
    };
  }, [load, category]);

  return { items, setItems, loading, error, reload: load };
}