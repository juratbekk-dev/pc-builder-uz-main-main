import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { onAuthStateChanged, signOut as firebaseSignOut, User as FirebaseUser } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { supabase } from "@/integrations/supabase/client";

export interface UnifiedUser {
  id: string;
  uid?: string;
  email?: string | null;
  phone?: string | null;
  displayName?: string | null;
  photoURL?: string | null;
  user_metadata?: {
    full_name?: string | null;
    name?: string | null;
    avatar_url?: string | null;
    picture?: string | null;
    provider?: string;
  };
  app_metadata?: {
    provider?: string;
  };
  aud?: string;
  created_at?: string;
}

export function formatFirebaseUser(fbUser: FirebaseUser): UnifiedUser {
  return {
    id: fbUser.uid,
    uid: fbUser.uid,
    email: fbUser.email,
    phone: fbUser.phoneNumber,
    displayName: fbUser.displayName,
    photoURL: fbUser.photoURL,
    user_metadata: {
      full_name: fbUser.displayName || fbUser.email?.split("@")[0] || "User",
      name: fbUser.displayName || fbUser.email?.split("@")[0] || "User",
      avatar_url: fbUser.photoURL || undefined,
      picture: fbUser.photoURL || undefined,
      provider: "google",
    },
    app_metadata: {
      provider: "google",
    },
    aud: "authenticated",
    created_at: fbUser.metadata?.creationTime || new Date().toISOString(),
  };
}

interface AuthContextType {
  user: UnifiedUser | any | null;
  session: any | null;
  loading: boolean;
  signOut: () => Promise<void>;
  setDemoUser: (user: any) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
  setDemoUser: () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UnifiedUser | any | null>(null);
  const [session, setSession] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDemoUser = () => {
    try {
      const stored = localStorage.getItem("pc_builder_demo_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser(parsed);
        setSession({ user: parsed });
        return true;
      }
    } catch (e) {
      console.error("Failed to parse demo user from local storage", e);
    }
    return false;
  };

  useEffect(() => {
    // 1. Listen to Firebase auth state changes (persisted automatically)
    const unsubscribeFirebase = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const formattedUser = formatFirebaseUser(firebaseUser);
        setUser(formattedUser);
        setSession({ user: formattedUser });
        setLoading(false);
      } else {
        // Fallback to Supabase / Demo user if non-Firebase user logged in
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, supabaseSession) => {
          if (supabaseSession?.user) {
            setSession(supabaseSession);
            setUser(supabaseSession.user);
          } else {
            const hasDemo = loadDemoUser();
            if (!hasDemo) {
              setSession(null);
              setUser(null);
            }
          }
          setLoading(false);
        });

        supabase.auth.getSession().then(({ data: { session: supabaseSession } }) => {
          if (supabaseSession?.user) {
            setSession(supabaseSession);
            setUser(supabaseSession.user);
          } else {
            loadDemoUser();
          }
          setLoading(false);
        }).catch(() => {
          loadDemoUser();
          setLoading(false);
        });

        return () => subscription.unsubscribe();
      }
    });

    return () => {
      unsubscribeFirebase();
    };
  }, []);

  const setDemoUser = (newUser: any) => {
    if (newUser) {
      localStorage.setItem("pc_builder_demo_user", JSON.stringify(newUser));
      setUser(newUser);
      setSession({ user: newUser });
    } else {
      localStorage.removeItem("pc_builder_demo_user");
      setUser(null);
      setSession(null);
    }
  };

  const signOut = async () => {
    localStorage.removeItem("pc_builder_demo_user");
    setUser(null);
    setSession(null);
    try {
      await firebaseSignOut(auth);
    } catch (e) {
      // Ignore errors when signing out firebase
    }
    try {
      await supabase.auth.signOut();
    } catch (e) {
      // Ignore errors when backend is unresolvable
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut, setDemoUser }}>
      {children}
    </AuthContext.Provider>
  );
}

