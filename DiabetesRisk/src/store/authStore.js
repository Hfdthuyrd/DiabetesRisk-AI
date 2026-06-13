import { create } from 'zustand';
import { supabase, signIn, signOut, signUp, getCurrentUser } from '../lib/supabase';

export const useAuthStore = create((set) => ({
  user: null,
  profile: null,
  loading: true,

  initializeAuth: async () => {
    try {
      const user = await getCurrentUser();

      if (user) {
        // Fetch user profile from users table
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', user.id)
          .single();

        set({ user, profile, loading: false });
      } else {
        set({ user: null, profile: null, loading: false });
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      set({ user: null, profile: null, loading: false });
    }

    // Listen to auth changes
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();

        set({ user: session.user, profile });
      } else {
        set({ user: null, profile: null });
      }
    });
  },

  login: async (email, password) => {
    const { data, error } = await signIn(email, password);

    if (error) throw error;

    if (data.user) {
      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single();

      set({ user: data.user, profile });
    }

    return data;
  },

  register: async (email, password, fullName) => {
    const { data, error } = await signUp(email, password, { full_name: fullName });

    if (error) throw error;

    // Create user profile in users table
    if (data.user) {
      const { error: profileError } = await supabase
        .from('users')
        .insert([{
          id: data.user.id,
          email: email,
          full_name: fullName,
          role: 'user'
        }]);

      if (profileError) {
        console.error('Profile creation error:', profileError);
      }
    }

    return data;
  },

  logout: async () => {
    const { error } = await signOut();
    if (error) throw error;
    set({ user: null, profile: null });
  },

  updateProfile: async (updates) => {
    const { user } = useAuthStore.getState();
    if (!user) return;

    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();

    if (error) throw error;

    set({ profile: data });
    return data;
  }
}));
