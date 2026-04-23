
import { useState, useEffect, useCallback, Suspense } from "react";
import {logout as apiLogout, refreshSession} from "./api/auth";
import { LoginPage }           from "./features/auth/LoginPage";
import { RoleBadge, ToastContainer } from "./components/ui";
import { NAV_ITEMS }           from "./constants";
import { renderViewFactory }   from "./factory/viewFactory";
import { useToast }            from "./hooks/useToast";
import type {AppView, AuthState, UserRole} from "./types";
import {decodeJwtPayload} from "./utils/jwt.ts";

export default function App() {
    const [auth,      setAuth]      = useState<AuthState | null>(null);
    const [view,      setView]      = useState<AppView>("dashboard");
    const [collapsed, setCollapsed] = useState(false);
    // Vrai pendant la tentative de restauration de session au démarrage
    const [restoring, setRestoring] = useState(true);

    // Toast global — pour les événements système (rate limit, logout forcé)
    const { toasts, notify, dismiss } = useToast();

    /**
     * RESTAURATION DE SESSION AU DÉMARRAGE
     * ─────────────────────────────────────
     * Quand l'utilisateur recharge la page :
     *  - L'access token en mémoire est perdu (JS repart de zéro)
     *  - Le cookie HttpOnly est toujours présent dans le navigateur
     *
     * On appelle /auth/refresh :
     *  - Succès → nouveau access token, on reconstruit l'AuthState
     *  - Échec  → cookie absent/expiré → page de login
     */
    useEffect(() => {
        const restore = async () => {
            const data = await refreshSession();
            if (data?.accessToken) {
                try {
                    const payload = decodeJwtPayload(data.accessToken);
                    // En production : faire GET /auth/me pour avoir email, name, companyName
                    // Pour l'instant on utilise une valeur générique
                    setAuth({
                        userId:       payload.sub,
                        email:        payload.email ?? "",
                        role:         payload.role as UserRole,
                        name:         payload.name ?? payload.email?.split("@")[0] ?? "Utilisateur",
                        companyId:    payload.companyId,
                        companyName:  payload.companyName,
                        accessToken:  data.accessToken,
                        refreshToken: "", // pas exposé côté JS — dans le cookie
                    });
                } catch {
                    // JWT malformé → page de login
                }
            }
            setRestoring(false);
        };
        restore();
    }, []);

    // Écouter les événements système
    useEffect(() => {
        const onLogout    = () => { setAuth(null); setView("dashboard"); };
        const onRateLimit = (e: Event) => {
            notify((e as CustomEvent<string>).detail ?? "Trop de requêtes.", "warning");
        };
        window.addEventListener("auth:logout",   onLogout);
        window.addEventListener("api:ratelimit", onRateLimit);
        return () => {
            window.removeEventListener("auth:logout",   onLogout);
            window.removeEventListener("api:ratelimit", onRateLimit);
        };
    }, [notify]);

    const handleLogin = useCallback((a: AuthState) => {
        setAuth(a);
        setView("dashboard");
    }, []);

    const handleLogout = useCallback(async () => {
        await apiLogout();
        setAuth(null);
        setView("dashboard");
    }, []);

    // Écran de chargement pendant la restauration de session
    if (restoring) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-900">
                <div className="text-center text-white space-y-3">
                    <div className="text-4xl animate-pulse">📦</div>
                    <div className="text-sm text-slate-400">Restauration de la session…</div>
                </div>
            </div>
        );
    }

    if (!auth) return <LoginPage onLogin={handleLogin} />;

    const allowedNav = NAV_ITEMS.filter(n => n.roles.includes(auth.role));

    // Initiales pour l'avatar (ex: "Jean Dupont" → "JD")
    const initials = auth.name
        .split(" ")
        .map(n => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
            <ToastContainer toasts={toasts} onDismiss={dismiss} />

            {/* ── SIDEBAR ─────────────────────────────────────────────────── */}
            <aside className={`${collapsed ? "w-16" : "w-60"} bg-slate-900 flex flex-col shrink-0 transition-all duration-200`}>

                {/* Logo */}
                <div className={`flex items-center gap-3 p-4 border-b border-slate-800 ${collapsed ? "justify-center" : ""}`}>
                    <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-base shrink-0">📦</div>
                    {!collapsed && <span className="font-bold text-white text-sm truncate">Manager Shop</span>}
                </div>

                {/* Contexte entreprise */}
                {!collapsed && (
                    auth.companyName
                        ? (
                            <div className="mx-3 mt-3 bg-slate-800 rounded-xl px-3 py-2">
                                <div className="text-xs text-slate-400">Entreprise</div>
                                <div className="text-xs font-semibold text-white truncate">{auth.companyName}</div>
                            </div>
                        ) : (
                            <div className="mx-3 mt-3 bg-rose-900/40 border border-rose-700/30 rounded-xl px-3 py-2">
                                <div className="text-xs text-rose-400 font-semibold">👑 Accès global</div>
                                <div className="text-xs text-rose-300">Toutes les entreprises</div>
                            </div>
                        )
                )}

                {/* Navigation */}
                <nav className="flex-1 p-2 space-y-0.5 mt-2 overflow-y-auto">
                    {allowedNav.map(item => (
                        <button key={item.view} onClick={() => setView(item.view)}
                                title={collapsed ? item.label : ""}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all
                                ${view === item.view
                                    ? "bg-indigo-600 text-white"
                                    : "text-slate-400 hover:bg-slate-800 hover:text-white"}
                                ${collapsed ? "justify-center" : ""}`}>
                            <span className="text-base shrink-0">{item.icon}</span>
                            {!collapsed && <span className="font-medium truncate">{item.label}</span>}
                        </button>
                    ))}
                </nav>

                {/* Profil + Déconnexion */}
                <div className="p-2 border-t border-slate-800">
                    {!collapsed && (
                        <div className="px-3 py-2 mb-1">
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                    {initials}
                                </div>
                                <div className="min-w-0">
                                    <div className="text-xs font-semibold text-white truncate">{auth.name}</div>
                                    <RoleBadge role={auth.role} />
                                </div>
                            </div>
                        </div>
                    )}
                    <button onClick={handleLogout} title="Déconnexion"
                            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-red-400 hover:bg-slate-800 transition-all ${collapsed ? "justify-center" : ""}`}>
                        <span>🚪</span>
                        {!collapsed && <span>Déconnexion</span>}
                    </button>
                </div>
            </aside>

            {/* ── MAIN ──────────────────────────────────────────────────────── */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="bg-white border-b border-gray-100 px-6 h-14 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setCollapsed(!collapsed)}
                                className="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100"
                                title={collapsed ? "Ouvrir le menu" : "Réduire le menu"}>
                            {collapsed ? "▶" : "◀"}
                        </button>
                        <span className="text-sm">
                            {allowedNav.find(n => n.view === view)?.icon}{" "}
                            <span className="font-semibold text-gray-700">
                                {allowedNav.find(n => n.view === view)?.label}
                            </span>
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                            <span className="w-2 h-2 bg-green-400 rounded-full inline-block" />
                            API connectée
                        </span>
                        <RoleBadge role={auth.role} />
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-6">
                    <Suspense fallback={
                        <div className="flex items-center justify-center h-64 text-gray-400 gap-2">
                            <span className="animate-spin text-xl">⏳</span>
                            <span>Chargement...</span>
                        </div>
                    }>
                        {renderViewFactory(view, auth)}
                    </Suspense>
                </main>
            </div>
        </div>
    );
}
