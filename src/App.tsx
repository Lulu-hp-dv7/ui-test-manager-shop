import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { logout as apiLogout }  from "./api/auth";
import { LoginPage }            from "./features/auth/LoginPage";
import { CompaniesView }        from "./features/company/CompaniesView";
import { RoleBadge }            from "./components/ui";
import { NAV_ITEMS }            from "./constants";
import type { AuthState, AppView } from "./types";

// ── Lazy loading (code splitting) ─────────────────────────────────────────────
// Chaque vue est chargée seulement quand l'utilisateur y navigue.
// Cela réduit le bundle initial et accélère le premier affichage.
const Dashboard     = lazy(() => import("./features/dashboard/Dashboard")
    .then(m => ({ default: m.Dashboard })));

const UsersView     = lazy(() => import("./features/auth/UsersView")
    .then(m => ({ default: m.UsersView })));

const CatalogueView = lazy(() => import("./features/catalogue/CatalogueView")
    .then(m => ({ default: m.CatalogueView })));

const StockView     = lazy(() => import("./features/stock/StockView")
    .then(m => ({ default: m.StockView })));

// Décommenter quand TransactionsView est créée :
// const TransactionsView = lazy(() => import("./features/transactions/TransactionsView")
//   .then(m => ({ default: m.TransactionsView })));

// ── Composant racine ──────────────────────────────────────────────────────────
export default function App() {
    const [auth,      setAuth]      = useState<AuthState | null>(null);
    const [view,      setView]      = useState<AppView>("dashboard");
    const [collapsed, setCollapsed] = useState(false);

    // Écoute l'événement de déconnexion forcée (refresh token expiré)
    // Déclenché par l'intercepteur Axios dans api/client.ts
    useEffect(() => {
        const handler = () => { setAuth(null); setView("dashboard"); };
        window.addEventListener("auth:logout", handler);
        return () => window.removeEventListener("auth:logout", handler);
    }, []);

    const handleLogin = useCallback((a: AuthState) => {
        setAuth(a);
        setView("dashboard");
    }, []);

    const handleLogout = useCallback(() => {
        apiLogout();          // supprime accessToken + refreshToken du localStorage
        setAuth(null);
        setView("dashboard");
    }, []);

    // Redirige vers le login si non authentifié
    if (!auth) return <LoginPage onLogin={handleLogin} />;

    // Filtre la navigation selon le rôle de l'utilisateur connecté
    const allowedNav = NAV_ITEMS.filter(n => n.roles.includes(auth.role));

    // Spinner affiché pendant le chargement lazy des vues
    const loadingFallback = (
        <div className="flex items-center justify-center h-64 text-gray-400 gap-2">
            <span className="animate-spin text-xl">⏳</span>
            <span>Chargement...</span>
        </div>
    );

    // Rendu conditionnel de la vue active
    const renderView = () => (
        <Suspense fallback={loadingFallback}>
            {view === "dashboard"    && <Dashboard     auth={auth} />}
            {view === "companies"    && <CompaniesView auth={auth} />}
            {view === "users"        && <UsersView     auth={auth} />}
            {view === "catalogue"    && <CatalogueView auth={auth} />}
            {view === "stock"        && <StockView     auth={auth} />}
            {/* {view === "transactions" && <TransactionsView auth={auth} />} */}
            {view === "transactions" && (
                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                    <span className="text-5xl mb-4">🚧</span>
                    <p className="font-medium">Transactions — Module M7</p>
                    <p className="text-sm mt-1">À implémenter avec FEFO + lot selection</p>
                </div>
            )}
        </Suspense>
    );

    return (
        <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">

            {/* ── SIDEBAR ─────────────────────────────────────────────────────── */}
            <aside className={`${collapsed ? "w-16" : "w-60"} bg-slate-900 flex flex-col shrink-0 transition-all duration-200`}>

                {/* Logo */}
                <div className={`flex items-center gap-3 p-4 border-b border-slate-800 ${collapsed ? "justify-center" : ""}`}>
                    <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-base shrink-0">📦</div>
                    {!collapsed && <span className="font-bold text-white text-sm truncate">Manager Shop</span>}
                </div>

                {/* Contexte entreprise ou accès global */}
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
                        <button
                            key={item.view}
                            onClick={() => setView(item.view)}
                            title={collapsed ? item.label : ""}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all
                ${view === item.view
                                ? "bg-indigo-600 text-white"
                                : "text-slate-400 hover:bg-slate-800 hover:text-white"
                            }
                ${collapsed ? "justify-center" : ""}`}
                        >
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
                                {/* Avatar initiales */}
                                <div className="w-7 h-7 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                    {auth.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                    <div className="text-xs font-semibold text-white truncate">{auth.name}</div>
                                    <RoleBadge role={auth.role} />
                                </div>
                            </div>
                        </div>
                    )}
                    <button
                        onClick={handleLogout}
                        title="Déconnexion"
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-red-400 hover:bg-slate-800 transition-all ${collapsed ? "justify-center" : ""}`}
                    >
                        <span>🚪</span>
                        {!collapsed && <span>Déconnexion</span>}
                    </button>
                </div>
            </aside>

            {/* ── MAIN ────────────────────────────────────────────────────────── */}
            <div className="flex-1 flex flex-col overflow-hidden">

                {/* Topbar */}
                <header className="bg-white border-b border-gray-100 px-6 h-14 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        {/* Bouton collapse sidebar */}
                        <button
                            onClick={() => setCollapsed(!collapsed)}
                            className="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100"
                            title={collapsed ? "Ouvrir le menu" : "Réduire le menu"}
                        >
                            {collapsed ? "▶" : "◀"}
                        </button>
                        {/* Titre de la vue active */}
                        <span className="text-sm">
              {allowedNav.find(n => n.view === view)?.icon}{" "}
                            <span className="font-semibold text-gray-700">
                {allowedNav.find(n => n.view === view)?.label}
              </span>
            </span>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Indicateur connexion API */}
                        <span className="flex items-center gap-1 text-xs text-gray-400">
              <span className="w-2 h-2 bg-green-400 rounded-full inline-block" />
              API connectée
            </span>
                        <RoleBadge role={auth.role} />
                    </div>
                </header>

                {/* Contenu de la vue */}
                <main className="flex-1 overflow-y-auto p-6">
                    {renderView()}
                </main>
            </div>
        </div>
    );
}