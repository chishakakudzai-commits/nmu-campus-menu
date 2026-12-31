// File: src/useStaff.ts
import { useEffect, useState } from 'react';
import { supabase } from './supabase';

export type StaffRole = 'admin' | 'dh_staff';

export function useStaff() {
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(null);
  const [role, setRole] = useState<StaffRole | null>(null);

  useEffect(() => {
    let active = true;

    async function load(user: { id: string; email?: string | null } | null) {
      if (!user) {
        if (active) {
          setEmail(null);
          setRole(null);
          setLoading(false);
        }
        return;
      }

      const { data } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

      if (!active) return;
      setEmail(user.email ?? null);
      setRole((data?.role as StaffRole | undefined) ?? null);
      setLoading(false);
    }

    supabase.auth.getSession().then(({ data }) => load(data.session?.user ?? null));

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      // Deferred so we never call Supabase from inside the auth callback
      setTimeout(() => load(session?.user ?? null), 0);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return { loading, email, role };
}