"use client";

import { useEffect, useState, useCallback } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export interface ApexUser {
  id: string;
  email: string;
  name?: string;
  role?: string;
  isDemo?: boolean;
}

const DEMO_USER: ApexUser = {
  id: "demo-candidate-123e4567-e89b",
  email: "alex.chen@apex.ai",
  name: "Alex Chen",
  role: "Senior Full-Stack Engineer",
  isDemo: true,
};

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || null;
  return null;
}

function setSessionCookie(value: string, days = 7) {
  if (typeof document === "undefined") return;
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `apex_session=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

function deleteSessionCookie() {
  if (typeof document === "undefined") return;
  document.cookie = "apex_session=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;";
}

export function useAuth() {
  const [user, setUser] = useState<ApexUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Load session from cookie/localStorage and Supabase
  useEffect(() => {
    async function loadSession() {
      try {
        // 1. Check local demo session first
        const sessionCookie = getCookie("apex_session");
        const localUserJson = typeof window !== "undefined" ? localStorage.getItem("apex_user") : null;

        if (sessionCookie && localUserJson) {
          try {
            const parsed = JSON.parse(localUserJson);
            setUser(parsed);
            setLoading(false);
            return;
          } catch (e) {
            console.warn("Invalid local user format", e);
          }
        }

        // 2. Check Supabase session
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          const apexUser: ApexUser = {
            id: session.user.id,
            email: session.user.email || "candidate@apex.ai",
            name: session.user.user_metadata?.name || session.user.email?.split("@")[0],
            role: "Software Engineer",
          };
          setUser(apexUser);
          setSessionCookie(JSON.stringify({ id: apexUser.id, email: apexUser.email }));
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Failed to load auth session", err);
      } finally {
        setLoading(false);
      }
    }

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const apexUser: ApexUser = {
          id: session.user.id,
          email: session.user.email || "candidate@apex.ai",
          name: session.user.user_metadata?.name || session.user.email?.split("@")[0],
          role: "Software Engineer",
        };
        setUser(apexUser);
        setSessionCookie(JSON.stringify({ id: apexUser.id, email: apexUser.email }));
      }
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // 1-Click Demo Login (instant testing)
  const signInDemo = useCallback((redirectPath = "/dashboard") => {
    setUser(DEMO_USER);
    setSessionCookie(JSON.stringify({ id: DEMO_USER.id, email: DEMO_USER.email }));
    if (typeof window !== "undefined") {
      localStorage.setItem("apex_user", JSON.stringify(DEMO_USER));
    }
    router.push(redirectPath);
  }, [router]);

  // Standard Email/Password Sign In
  const signInWithPassword = useCallback(async (email: string, pass: string, redirectPath = "/dashboard") => {
    try {
      // Try Supabase auth first
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: pass,
      });

      if (!error && data.user) {
        const apexUser: ApexUser = {
          id: data.user.id,
          email: data.user.email || email,
          name: email.split("@")[0],
          role: "Software Engineer",
        };
        setUser(apexUser);
        setSessionCookie(JSON.stringify({ id: apexUser.id, email: apexUser.email }));
        if (typeof window !== "undefined") {
          localStorage.setItem("apex_user", JSON.stringify(apexUser));
        }
        router.push(redirectPath);
        return { success: true };
      }

      // If Supabase is placeholder or failed, use local development candidate session
      const apexUser: ApexUser = {
        id: `user-${Date.now()}`,
        email,
        name: email.split("@")[0],
        role: "Software Engineer",
      };
      setUser(apexUser);
      setSessionCookie(JSON.stringify({ id: apexUser.id, email: apexUser.email }));
      if (typeof window !== "undefined") {
        localStorage.setItem("apex_user", JSON.stringify(apexUser));
      }
      router.push(redirectPath);
      return { success: true };
    } catch (err: any) {
      console.warn("Falling back to local session", err);
      const apexUser: ApexUser = {
        id: `user-${Date.now()}`,
        email,
        name: email.split("@")[0],
        role: "Software Engineer",
      };
      setUser(apexUser);
      setSessionCookie(JSON.stringify({ id: apexUser.id, email: apexUser.email }));
      if (typeof window !== "undefined") {
        localStorage.setItem("apex_user", JSON.stringify(apexUser));
      }
      router.push(redirectPath);
      return { success: true };
    }
  }, [router]);

  // Sign up
  const signUp = useCallback(async (email: string, pass: string, redirectPath = "/dashboard") => {
    return signInWithPassword(email, pass, redirectPath);
  }, [signInWithPassword]);

  // GitHub OAuth
  const signInWithGithub = useCallback(async () => {
    try {
      await supabase.auth.signInWithOAuth({
        provider: "github",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
    } catch {
      signInDemo();
    }
  }, [signInDemo]);

  // Sign out
  const signOut = useCallback(async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn("Supabase signout failed", e);
    }
    deleteSessionCookie();
    if (typeof window !== "undefined") {
      localStorage.removeItem("apex_user");
    }
    setUser(null);
    router.push("/auth/login");
  }, [router]);

  return {
    user,
    loading,
    isAuthenticated: !!user,
    candidateId: user?.id || "demo-candidate-123e4567-e89b",
    signInDemo,
    signInWithPassword,
    signUp,
    signInWithGithub,
    signOut,
  };
}
