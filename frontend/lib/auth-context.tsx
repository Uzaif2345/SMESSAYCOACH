"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { getStoredUser, setStoredUser, setToken, clearToken } from "./api";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  exam_type: string | null;
};

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(getStoredUser());
    setLoading(false);
  }, []);

  const login = (newUser: User, token: string) => {
    setToken(token);
    setStoredUser(newUser);
    setUser(newUser);
  };

  const logout = () => {
    clearToken();
    window.localStorage.removeItem("smessaycoach_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
