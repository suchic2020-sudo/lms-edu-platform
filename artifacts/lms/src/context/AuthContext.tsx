import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { UserInfo } from "@workspace/api-client-react";

interface AuthState {
  token: string | null;
  user: UserInfo | null;
  login: (token: string, user: UserInfo) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

// Monkey-patch window.fetch exactly once to automatically inject the Bearer token 
// for the Orval generated client.
let fetchPatched = false;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("lms_token"));
  const [user, setUser] = useState<UserInfo | null>(() => {
    const saved = localStorage.getItem("lms_user");
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (!fetchPatched) {
      const originalFetch = window.fetch;
      window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
        const currentToken = localStorage.getItem("lms_token");
        if (currentToken) {
          init = init || {};
          init.headers = {
            ...init.headers,
            Authorization: `Bearer ${currentToken}`,
          };
        }
        return originalFetch(input, init);
      };
      fetchPatched = true;
    }
  }, []);

  const login = (newToken: string, newUser: UserInfo) => {
    localStorage.setItem("lms_token", newToken);
    localStorage.setItem("lms_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem("lms_token");
    localStorage.removeItem("lms_user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
