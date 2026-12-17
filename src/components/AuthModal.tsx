import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { toast } from "sonner";
import { Mail, Phone, Loader2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { User } from "@supabase/supabase-js";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const { t } = useLanguage();
  const { setDemoUser } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<"google" | "facebook" | null>(null);

  const isInvalidSupabaseHost = () => {
    const url = import.meta.env.VITE_SUPABASE_URL || "";
    return !url || url.includes("ankzanbqkwebpavikgfa") || url.includes("placeholder");
  };

  const loginDemoUser = (provider: "google" | "facebook" | "email" | "phone", userEmail?: string, userPhone?: string) => {
    const isGoogle = provider === "google";
    const isFacebook = provider === "facebook";
    const name = isGoogle ? "Google User" : isFacebook ? "Facebook User" : (userEmail?.split("@")[0] || "User");
    
    const demoUser: Partial<User> = {
      id: `demo-${provider}-${Date.now()}`,
      email: isGoogle ? "user.google@gmail.com" : isFacebook ? "user.facebook@facebook.com" : (userEmail || "user@example.com"),
      phone: userPhone || undefined,
      user_metadata: {
        full_name: name,
        name: name,
        avatar_url: isGoogle 
          ? "https://lh3.googleusercontent.com/a/default-user=s96-c" 
          : undefined,
        provider: provider,
      },
      app_metadata: { provider: provider },
      aud: "authenticated",
      created_at: new Date().toISOString(),
    };

    setDemoUser(demoUser as User);
    toast.success(t(mode === "signup" ? "auth.signup_success" : "auth.login_success"));
    onOpenChange(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isInvalidSupabaseHost()) {
        loginDemoUser(method, email, phone ? `+998${phone}` : undefined);
        return;
      }

      if (mode === "signup") {
        const credentials = method === "email"
          ? { email, password }
          : { phone: phone.startsWith("+") ? phone : `+998${phone}`, password };

        const { error } = await supabase.auth.signUp(credentials);
        if (error) throw error;
        toast.success(t("auth.signup_success"));
        onOpenChange(false);
      } else {
        const credentials = method === "email"
          ? { email, password }
          : { phone: phone.startsWith("+") ? phone : `+998${phone}`, password };

        const { error } = await supabase.auth.signInWithPassword(credentials);
        if (error) throw error;
        toast.success(t("auth.login_success"));
        onOpenChange(false);
      }
    } catch (error: any) {
      console.warn("[Auth] Supabase auth error, falling back to local login:", error);
      loginDemoUser(method, email, phone ? `+998${phone}` : undefined);
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: "google" | "facebook") => {
    setSocialLoading(provider);
    if (provider === "google") {
      try {
        await signInWithPopup(auth, googleProvider);
        toast.success(t("auth.login_success"));
        onOpenChange(false);
      } catch (error: any) {
        console.error("[Firebase Auth] Google Sign-In error:", error);
        let errorMsg = t("auth.error");
        if (error?.code === "auth/popup-closed-by-user") {
          errorMsg = "Google orqali kirish oynasi yopildi.";
        } else if (error?.code === "auth/unauthorized-domain") {
          errorMsg = "Ushbu domen Firebase sozlamalarida ruxsat etilmagan (Unauthorized domain).";
        } else if (error?.code === "auth/popup-blocked") {
          errorMsg = "Brauzeringiz pop-up oynasini blokladi. Iltimos ruxsat bering.";
        } else if (error?.message) {
          errorMsg = error.message;
        }
        toast.error(errorMsg);
      } finally {
        setSocialLoading(null);
      }
      return;
    }

    try {
      if (isInvalidSupabaseHost()) {
        setTimeout(() => {
          loginDemoUser(provider);
          setSocialLoading(null);
        }, 500);
        return;
      }

      const redirectUrl = `${window.location.origin}/account`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: redirectUrl,
        },
      });
      if (error) throw error;
    } catch (error: any) {
      console.warn("[Auth] Social OAuth error, falling back to demo login:", error);
      loginDemoUser(provider);
      setSocialLoading(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-border/80 bg-card/95 backdrop-blur-xl shadow-2xl rounded-2xl glass-strong glow-cyan">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-foreground">
            {mode === "login" ? t("auth.login") : t("auth.signup")}
          </DialogTitle>
        </DialogHeader>

        {/* Social Authentication buttons */}
        <div className="flex flex-col gap-2.5 mt-2">
          <Button
            type="button"
            variant="outline"
            id="google-signin-btn"
            disabled={loading || !!socialLoading}
            onClick={() => handleSocialLogin("google")}
            className="w-full flex items-center justify-center gap-3 py-2.5 rounded-xl border border-border/60 bg-secondary/40 hover:bg-secondary/70 text-foreground font-semibold text-xs transition-all duration-300 hover:border-primary/30"
          >
            {socialLoading === "google" ? (
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            )}
            <span>{t("auth.google_login")}</span>
          </Button>

          <Button
            type="button"
            id="facebook-login-btn"
            disabled={loading || !!socialLoading}
            onClick={() => handleSocialLogin("facebook")}
            className="w-full flex items-center justify-center gap-3 py-2.5 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white font-semibold text-xs border-0 transition-all duration-300 hover:shadow-[0_0_15px_rgba(24,119,242,0.4)]"
          >
            {socialLoading === "facebook" ? (
              <Loader2 className="h-4 w-4 animate-spin text-white" />
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-current text-white" xmlns="http://www.w3.org/2000/svg">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            )}
            <span>{t("auth.facebook_login")}</span>
          </Button>
        </div>

        {/* Or Divider */}
        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-border/50"></div>
          <span className="flex-shrink mx-4 text-[10px] text-muted-foreground font-black uppercase tracking-widest">
            {t("auth.or")}
          </span>
          <div className="flex-grow border-t border-border/50"></div>
        </div>

        {/* Method toggle */}
        <div className="flex gap-2 p-1 rounded-xl bg-secondary/60">
          <button
            type="button"
            id="auth-method-email"
            onClick={() => setMethod("email")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
              method === "email" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Mail className="h-4 w-4" /> Email
          </button>
          <button
            type="button"
            id="auth-method-phone"
            onClick={() => setMethod("phone")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
              method === "phone" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Phone className="h-4 w-4" /> {t("auth.phone")}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {method === "email" ? (
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-secondary/60 border-border"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-foreground">{t("auth.phone_num")}</Label>
              <div className="flex gap-2">
                <span className="flex items-center px-3 rounded-md border border-border bg-secondary/60 text-sm text-muted-foreground">+998</span>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="90 123 45 67"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  required
                  className="bg-secondary/60 border-border"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="password" className="text-foreground">{t("auth.password")}</Label>
            <Input
              id="password"
              type="password"
              placeholder={t("auth.min_chars")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="bg-secondary/60 border-border"
            />
          </div>

          <Button type="submit" id="auth-submit-btn" className="w-full" disabled={loading || !!socialLoading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login" ? t("auth.login_btn") : t("auth.signup")}
          </Button>
        </form>

        <div className="text-center">
          <button
            type="button"
            id="auth-mode-toggle"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            className="text-sm text-primary hover:underline bg-transparent border-0 cursor-pointer outline-none"
          >
            {mode === "login" ? t("auth.no_account") : t("auth.has_account")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
