import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User, Session } from "@supabase/supabase-js";

interface Profile {
  id: string;
  email: string;
  name: string;
  description: string;
  avatar?: string;
  rating_text?: string;
  onboarding_complete: boolean;
  background_color?: string;
  text_color?: string;
  font_family?: string;
  star_color?: string;
  button_color?: string;
  button_text_color?: string;
  input_border_color?: string;
  input_background_color?: string;
  thankyou_style_mode?: string;
  thankyou_background_color?: string;
  thankyou_text_color?: string;
  thankyou_font_family?: string;
  thankyou_heading?: string;
  thankyou_message?: string;
  thankyou_additional_text?: string;
  thankyou_icon_color?: string;
  thankyou_heading_color?: string;
  thankyou_message_color?: string;
  thankyou_card_background?: string;
  thankyou_border_color?: string;
  wheel_button_color?: string;
  wheel_text_orientation?: string;
}

interface SubscriptionStatus {
  subscribed: boolean;
  productId: string | null;
  subscriptionEnd: string | null;
  inTrial: boolean;
  trialEnd: string | null;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  subscription: SubscriptionStatus;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  refreshProfile: () => Promise<void>;
  checkSubscription: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [subscription, setSubscription] = useState<SubscriptionStatus>({
    subscribed: false,
    productId: null,
    subscriptionEnd: null,
    inTrial: false,
    trialEnd: null,
  });

  const fetchProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) {
      console.error("Error fetching profile:", error);
      return null;
    }
    return data;
  };

  const refreshProfile = async () => {
    if (user) {
      const profileData = await fetchProfile(user.id);
      setProfile(profileData);
    }
  };

  const checkAdminStatus = async (userId?: string) => {
    const targetUserId = userId || user?.id;
    
    if (!targetUserId) {
      setIsAdmin(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", targetUserId)
        .eq("role", "admin")
        .maybeSingle();

      if (!error && data) {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    } catch (error) {
      setIsAdmin(false);
    }
  };

  const checkSubscription = async () => {
    try {
      // Get fresh session to ensure we have a valid token
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      
      if (!currentSession) {
        setSubscription({
          subscribed: false,
          productId: null,
          subscriptionEnd: null,
          inTrial: false,
          trialEnd: null,
        });
        return;
      }

      const { data, error } = await supabase.functions.invoke('check-subscription', {
        headers: {
          Authorization: `Bearer ${currentSession.access_token}`,
        },
      });

      if (error) {
        // Don't log errors to prevent console spam - silently fail
        // Subscription check failures won't invalidate the session
        return;
      }

      setSubscription({
        subscribed: data.subscribed || false,
        productId: data.product_id || null,
        subscriptionEnd: data.subscription_end || null,
        inTrial: data.in_trial || false,
        trialEnd: data.trial_end || null,
      });
    } catch (error) {
      // Silently handle subscription check errors
      // This prevents session invalidation from subscription check failures
    }
  };

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription: authSubscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          setTimeout(() => {
            fetchProfile(session.user.id).then(setProfile);
            checkSubscription();
            checkAdminStatus();
          }, 0);
        } else {
          setProfile(null);
          setIsAdmin(false);
          setSubscription({
            subscribed: false,
            productId: null,
            subscriptionEnd: null,
            inTrial: false,
            trialEnd: null,
          });
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        const profileData = await fetchProfile(session.user.id);
        setProfile(profileData);
        await checkAdminStatus(session.user.id);
        checkSubscription();
        setLoading(false);
      } else {
        setLoading(false);
      }
    });

    return () => authSubscription.unsubscribe();
  }, []);

  // Removed periodic subscription check to prevent session issues

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  };

  const signup = async (email: string, password: string, name: string) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          name,
        },
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setSession(null);
    setIsAdmin(false);
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", user.id);

    if (error) {
      console.error("Error updating profile:", error);
      return;
    }

    await refreshProfile();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        subscription,
        isAuthenticated: !!user && !!profile,
        isAdmin,
        loading,
        login,
        signup,
        logout,
        updateProfile,
        refreshProfile,
        checkSubscription,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
