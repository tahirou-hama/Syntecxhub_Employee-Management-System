import { useCallback, useEffect, useMemo, useState } from "react";

import AuthContext from "./AuthContext";
import authService from "../services/authService";

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const response = await authService.getCurrentAdmin();

        if (isMounted) {
          setAdmin(response?.data?.admin ?? null);
        }
      } catch {
        if (isMounted) {
          setAdmin(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await authService.login(credentials);
    const authenticatedAdmin = response?.data?.admin;

    if (!authenticatedAdmin) {
      throw new Error("The server returned an invalid login response.");
    }

    setAdmin(authenticatedAdmin);

    return authenticatedAdmin;
  }, []);

  const updateAdmin = useCallback((updatedAdmin) => {
    setAdmin((currentAdmin) => ({
      ...currentAdmin,
      ...updatedAdmin,
    }));
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setAdmin(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      admin,
      loading,
      isAuthenticated: Boolean(admin),
      login,
      updateAdmin,
      logout,
    }),
    [admin, loading, login, updateAdmin, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
