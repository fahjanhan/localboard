import { useState, useEffect, useCallback } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase/client';
import { signUpWithEmail, signInWithEmail, signOut } from '../lib/supabase/auth';

interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, username: string) => Promise<{ error: AuthError | null }>;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, username: string) => {
      const { error } = await signUpWithEmail(email, password, username);
      return { error };
    },
    []
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { error } = await signInWithEmail(email, password);
      return { error };
    },
    []
  );

  const handleSignOut = useCallback(async () => {
    await signOut();
  }, []);

  return {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut: handleSignOut,
  };
}
