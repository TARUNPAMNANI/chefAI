'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isConfigured } from '@/lib/supabase';

const AuthContext = createContext({
    user: null,
    profile: null,
    loading: true,
    signOut: async () => { },
    refreshProfile: async () => { },
    isSupabaseReady: false,
});

export function useAuth() {
    return useContext(AuthContext);
}

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fetch profile from DB
    const fetchProfile = async (userId) => {
        if (!supabase) return null;
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) {
                console.error('Error fetching profile:', error);
                return null;
            }
            return data;
        } catch (err) {
            console.error('Error fetching profile:', err);
            return null;
        }
    };

    // Refresh profile (callable from settings, onboarding, etc.)
    const refreshProfile = useCallback(async () => {
        if (!user || !supabase) return;
        const profileData = await fetchProfile(user.id);
        if (profileData) setProfile(profileData);
    }, [user]);

    useEffect(() => {
        if (!isConfigured || !supabase) {
            setLoading(false);
            return;
        }

        // Get initial session
        const getSession = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();

                if (session?.user) {
                    setUser(session.user);
                    const profileData = await fetchProfile(session.user.id);
                    setProfile(profileData);
                }
            } catch (err) {
                console.error('Error getting session:', err);
            } finally {
                setLoading(false);
            }
        };

        getSession();

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                if (event === 'SIGNED_IN' && session?.user) {
                    setUser(session.user);
                    // Small delay to let the trigger create the profile
                    setTimeout(async () => {
                        const profileData = await fetchProfile(session.user.id);
                        setProfile(profileData);
                    }, 500);
                } else if (event === 'SIGNED_OUT') {
                    setUser(null);
                    setProfile(null);
                }
            }
        );

        return () => {
            subscription?.unsubscribe();
        };
    }, []);

    const signOut = async () => {
        if (supabase) {
            await supabase.auth.signOut();
        }
        setUser(null);
        setProfile(null);
    };

    return (
        <AuthContext.Provider value={{ user, profile, loading, signOut, refreshProfile, isSupabaseReady: isConfigured }}>
            {children}
        </AuthContext.Provider>
    );
}

