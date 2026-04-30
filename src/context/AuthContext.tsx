import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { AuthState } from "../types";

interface AuthContextValue {
    auth:        AuthState | null;
    setAuth:     (a: AuthState | null) => void;
    clearAuth:   () => void;
    isLoggedIn:  boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [auth, setAuthState] = useState<AuthState | null>(null);

    const setAuth = useCallback((a: AuthState | null) => setAuthState(a), []);
    const clearAuth = useCallback(() => setAuthState(null), []);

    return (
        <AuthContext.Provider value={{
            auth,
            setAuth,
            clearAuth,
            isLoggedIn: auth !== null,
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth doit être utilisé dans AuthProvider");
    return ctx;
}
