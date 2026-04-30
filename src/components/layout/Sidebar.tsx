import { RoleBadge } from "../ui/Badge";
import { NAV_ITEMS } from "../../constants";
import type { AppView, AuthState } from "../../types";

interface SidebarProps {
    auth:       AuthState;
    view:       AppView;
    collapsed:  boolean;
    onNavigate: (v: AppView) => void;
    onLogout:   () => void;
}

export function Sidebar({ auth, view, collapsed, onNavigate, onLogout }: SidebarProps) {
    const allowedNav = NAV_ITEMS.filter(n => n.roles.includes(auth.role));
    const initials   = auth.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

    return (
        <aside className={`
            ${collapsed ? "w-16" : "w-60"}
            bg-slate-900 dark:bg-slate-950
            flex flex-col shrink-0 transition-all duration-200
            border-r border-slate-800
        `}>
            {/* Logo */}
            <div className={`
                flex items-center gap-3 p-4
                border-b border-slate-800
                ${collapsed ? "justify-center" : ""}
            `}>
                <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-base shrink-0">
                    📦
                </div>
                {!collapsed && (
                    <span className="font-bold text-white text-sm truncate">Manager Shop</span>
                )}
            </div>

            {/* Contexte entreprise */}
            {!collapsed && (
                auth.companyName ? (
                    <div className="mx-3 mt-3 bg-slate-800 dark:bg-slate-900 rounded-xl px-3 py-2">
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
                        onClick={() => onNavigate(item.view)}
                        title={collapsed ? item.label : ""}
                        className={`
                            w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all
                            ${view === item.view
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "text-slate-400 hover:bg-slate-800 hover:text-white"}
                            ${collapsed ? "justify-center" : ""}
                        `}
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
                <button
                    onClick={onLogout}
                    title="Déconnexion"
                    className={`
                        w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm
                        text-red-400 hover:bg-slate-800 hover:text-red-300 transition-all
                        ${collapsed ? "justify-center" : ""}
                    `}
                >
                    <span>🚪</span>
                    {!collapsed && <span>Déconnexion</span>}
                </button>
            </div>
        </aside>
    );
}