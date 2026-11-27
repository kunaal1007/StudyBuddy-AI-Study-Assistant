import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("sb_user")));
  const [token, setToken] = useState(() => localStorage.getItem("sb_token"));

  const saveSession = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem("sb_user", JSON.stringify(userData));
    localStorage.setItem("sb_token", jwtToken);
  };

  const clearSession = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("sb_user");
    localStorage.removeItem("sb_token");
  };

  return (
    <AuthContext.Provider value={{ user, token, saveSession, clearSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
