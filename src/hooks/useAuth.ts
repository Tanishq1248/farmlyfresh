import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useStore, Profile } from '@/lib/store';

export function useAuth() {
  const setUser = useStore((state: any) => state.setUser);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const fetchProfile = async (userId: string, email: string): Promise<Profile | null> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code === 'PGRST116') {
        const newProfile = { id: userId, email, full_name: email.split('@')[0] };
        const { data: created, error: insertError } = await supabase.from('profiles').insert(newProfile).select().single();
        if (insertError) throw insertError;
        return created;
      }
      return data;
    } catch (err: any) {
      console.error('Profile fetch error:', err);
      return null;
    }
  };

  const requestLocation = () => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
            const data = await response.json();
            
            if (data && data.address) {
              const { suburb, city_district, city, town, village } = data.address;
              // Extract the most relevant 3 parts of the location
              const parts = [suburb || city_district, city || town || village].filter(Boolean);
              
              if (parts.length > 0) {
                let locationName = parts.slice(0, 3).join(', ');
                useStore.getState().setUserLocation(locationName);
              } else if (data.display_name) {
                const partsText = data.display_name.split(',').slice(0, 2).join(', ');
                useStore.getState().setUserLocation(partsText);
              }
            }
          } catch (error) {
            console.error("Failed to parse location:", error);
          }
        },
        (error) => {
          console.error("Location access denied or failed:", error);
          useStore.getState().setUserLocation("Location Denied");
        }
      );
    }
  };

  const getSessionUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        setUser(null);
        return null;
      }
      const profile = await fetchProfile(session.user.id, session.user.email || '');
      if (profile) setUser(profile);
      return profile;
    } catch (err) {
      setUser(null);
      return null;
    }
  };

  const signUp = async (email: string, password: string, name: string, phone?: string) => {
    setLoading(true);
    setError(null);
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Failed to create account.');

      const profileData = {
        id: authData.user.id,
        full_name: name,
        email,
        phone: phone || null,
      };

      const { error: profileError } = await supabase
        .from('profiles')
        .upsert(profileData);
      
      if (profileError) throw profileError;

      const profile = await fetchProfile(authData.user.id, email);
      if (profile) setUser(profile);
      
      requestLocation();
      return { success: true };
    } catch (err: any) {
      setError(err.message || 'Signup failed');
      return { error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email, password
      });

      if (authError) throw authError;
      if (authData.user) {
        const profile = await fetchProfile(authData.user.id, email);
        if (profile) {
            setUser(profile);
            requestLocation();
            return { success: true };
        }
      }
      throw new Error('Could not retrieve user profile');
    } catch (err: any) {
      setError(err.message || 'Login failed');
      return { error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);

      // Cleanup localStorage fallback explicitly
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('sb-')) {
          localStorage.removeItem(key);
        }
      });
    } catch (err) {
      console.error(err);
    }
  };

  return { signUp, signIn, signOut, getSessionUser, loading, error };
}