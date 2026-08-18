import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { AdminUser } from "../types";
import { getAdminToken, setAdminToken, clearAdminToken } from "../lib/api";
import { fetchMe } from "../services/adminApi";

interface AdminAuthContextValue {
  user: AdminUser | null;
  loading: boolean;
  login: (token: string, user: AdminUser) => void;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setLoading(false);
      return;
    }
    fetchMe()
      .then(setUser)
      .catch(() => clearAdminToken())
      .finally(() => setLoading(false));
  }, []);

  function login(token: string, user: AdminUser) {
    setAdminToken(token);
    setUser(user);
  }

  function logout() {
    clearAdminToken();
    setUser(null);
  }

  return (
    <AdminAuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}
