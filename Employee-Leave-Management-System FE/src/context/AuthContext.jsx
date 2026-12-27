import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

// Helper to load user from localStorage on app start
function loadUser() {
  try {
    const admin    = localStorage.getItem("admin");
    const employee = localStorage.getItem("employee");
    if (admin)    return JSON.parse(admin);
    if (employee) return JSON.parse(employee);
  } catch (_) {}
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser);

  const login = (userData) => {
    localStorage.removeItem("admin");
    localStorage.removeItem("employee");
    setUser(userData);
    // Persist to localStorage based on role
    if (userData.role === "admin") {
      localStorage.setItem("admin", JSON.stringify(userData));
    } else {
      localStorage.setItem("employee", JSON.stringify(userData));
    }
  };

  const logout = () => {
    fetch("/api/logout", { method: "POST", keepalive: true }).catch(() => {});
    setUser(null);
    localStorage.removeItem("admin");
    localStorage.removeItem("employee");
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
