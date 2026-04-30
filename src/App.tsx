import { useEffect, useState } from "react";
import { AuthProvider, useAuth }   from "./context/AuthContext";
import { ThemeProvider }           from "./context/ThemeContext";
import { AppShell }                from "./components/layout/AppShell";
import { LoginPage }               from "./features/auth/LoginPage";
import { Spinner }                 from "./components/ui";
import { logout as apiLogout, refreshSession } from "./api/auth";
import { decodeJwtPayload }        from "./utils/jwt";
import type { AuthState, UserRole } from "./types";

// Comptes démo — partagés entre LoginPage et App
export const DEMO_ACCOUNTS = [
    { email:"superadmin@managershop.com", pass:"SuperAdmin1234!", role:"SUPER_ADMIN" as UserRole, name:"Super Admin",  company: undefined },
    { email:"admin@techsolutions.com",    pass:"Admin1234!",      role:"ADMIN"       as UserRole, name:"Jean Dupont", company:"Tech Solutions" },
    { email:"alice@techsolutions.com",    pass:"Seller123!",      role:"SELLER"      as UserRole, name:"Alice Dupont",company:"Tech Solutions" },
    { email:"marc@techsolutions.com",     pass:"Manager123!",     role:"INVENTORY_MANAGER" as UserRole, name:"Marc Bernard",company:"Tech Solutions" },
];

// Composant interne qui consomme le contexte Auth
function AppContent() {
    const { auth, setAuth, clearAuth } = useAuth();
    const [restoring, setRestoring]    = useState(true);

    // Restauration de session au démarrage (cookie HttpOnly → refresh)
    useEffect(() => {
        const restore = async () => {
            const data = await refreshSession();
            if (data?.accessToken) {
                try {
                    const payload = decodeJwtPayload(data.accessToken);
                    const demo    = DEMO_ACCOUNTS.find(a => a.email === payload.email);
                    setAuth({
                        userId:       payload.sub,
                        email:        payload.email ?? "",
                        role:         payload.role as UserRole,
                        name:         demo?.name ?? payload.name ?? payload.email?.split("@")[0] ?? "Utilisateur",
                        companyId:    payload.companyId,
                        companyName:  demo?.company ?? payload.companyName,
                        accessToken:  data.accessToken,
                        refreshToken: "",
                    });
                } catch { /* JWT malformé → page login */ }
            }
            setRestoring(false);
        };
        restore();
    }, [setAuth]);

    // Écouter les événements système (logout forcé, rate limit)
    useEffect(() => {
        const onLogout = () => clearAuth();
        window.addEventListener("auth:logout", onLogout);
        return () => window.removeEventListener("auth:logout", onLogout);
    }, [clearAuth]);

    const handleLogout = async () => {
        await apiLogout();
        clearAuth();
    };

    if (restoring) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 gap-4">
            <Spinner />
            <p className="text-sm text-slate-400">Restauration de la session…</p>
        </div>
    );

    if (!auth) return <LoginPage onLogin={setAuth} />;

    return <AppShell auth={auth} onLogout={handleLogout} />;
}

// Racine avec les providers (ordre : Theme → Auth → App)
export default function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <AppContent />
            </AuthProvider>
        </ThemeProvider>
    );
}
