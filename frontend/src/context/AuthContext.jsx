import React, { createContext, useContext, useEffect, useState } from "react";
import { directoryApi } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    const token = localStorage.getItem("dcg_access_token");
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await directoryApi.getMe();
      setUser(me);
    } catch {
      localStorage.removeItem("dcg_access_token");
      localStorage.removeItem("dcg_refresh_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const login = async (username, password) => {
    const tokens = await directoryApi.login(username, password);
    localStorage.setItem("dcg_access_token", tokens.access);
    localStorage.setItem("dcg_refresh_token", tokens.refresh);
    const me = await directoryApi.getMe();
    setUser(me);
    return me;
  };

  const register = async (payload) => {
    const data = await directoryApi.register(payload);
    localStorage.setItem("dcg_access_token", data.access);
    localStorage.setItem("dcg_refresh_token", data.refresh);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("dcg_access_token");
    localStorage.removeItem("dcg_refresh_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

