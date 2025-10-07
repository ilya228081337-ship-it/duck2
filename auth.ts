import { supabase } from '../lib/supabase';
import { db } from './database';

export const auth = {
  async signUp(email: string, password: string, firstName: string, lastName: string) {
    if (!supabase) throw new Error('Database not available');

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) throw error;

    if (data.user) {
      await db.createProfile({
        id: data.user.id,
        email,
        first_name: firstName,
        last_name: lastName,
      });
    }

    return data;
  },

  async signIn(email: string, password: string) {
    if (!supabase) throw new Error('Database not available');

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  },

  async signOut() {
    if (!supabase) throw new Error('Database not available');
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getCurrentUser() {
    if (!supabase) throw new Error('Database not available');
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return user;
  },

  onAuthStateChange(callback: (user: any) => void) {
    if (!supabase) {
      callback(null);
      return { unsubscribe: () => {} };
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      (async () => {
        callback(session?.user ?? null);
      })();
    });

    return subscription;
  }
};
