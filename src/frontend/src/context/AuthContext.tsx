import { createContext, useContext, useEffect, useState } from "react";
import { useActor } from "../hooks/useActor";

export interface AuthUser {
  username: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoggedIn: boolean;
  isAdmin: boolean;
  login: (
    email: string,
    password: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  register: (
    username: string,
    email: string,
    password: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

async function sha256(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

const STORAGE_KEY = "kutishop_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { actor } = useActor();
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  async function login(
    email: string,
    password: string,
  ): Promise<{ ok: boolean; error?: string }> {
    if (!actor) return { ok: false, error: "Not connected" };
    try {
      const hash = await sha256(password);
      const profile = await actor.login(email, hash);
      if (!profile) return { ok: false, error: "Invalid email or password" };
      const authUser: AuthUser = {
        username: profile.username,
        email: profile.email,
        role: String(profile.role),
      };
      setUser(authUser);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  async function register(
    username: string,
    email: string,
    password: string,
  ): Promise<{ ok: boolean; error?: string }> {
    if (!actor) return { ok: false, error: "Not connected" };
    try {
      const hash = await sha256(password);
      await actor.registerUser(username, email, hash);
      // Auto-login after register
      return await login(email, password);
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  function logout() {
    setUser(null);
  }

  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider
      value={{ user, isLoggedIn: !!user, isAdmin, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
