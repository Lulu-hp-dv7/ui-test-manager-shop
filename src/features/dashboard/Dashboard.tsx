import { useEffect, useState } from "react";
import { Card }                from "../../components/ui";
import { Spinner }             from "../../components/ui/Spinner";
import { getDashboardStats }   from "../../api/reporting";
import { getAlertCount }       from "../../api/alerts";
import type { DashboardStats, AlertCountResponse, AuthState, UserRole } from "../../types";

interface DashboardProps { auth: AuthState; }

export function Dashboard({ auth }: DashboardProps) {
    const [stats,  setStats]  = useState<DashboardStats | null>(null);
    const [alerts, setAlerts] = useState<AlertCountResponse | null>(null);
    const [loading, setLoading] = useState(true);

    const isSuperAdmin = auth.role === "SUPER_ADMIN";

    useEffect(() => {
        if (isSuperAdmin) { setLoading(false); return; }
        Promise.all([
            getDashboardStats().catch(() => null),
            getAlertCount().catch(() => null),
        ]).then(([s, a]) => {
            setStats(s);
            setAlerts(a);
            setLoading(false);
        });
    }, [isSuperAdmin]);

    if (loading) return <Spinner />;

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                    Bonjour, {auth.name.split(" ")[0]} 👋
                </h2>
                <p className="text-sm text-gray-400 dark:text-slate-400 mt-1">
                    {new Date().toLocaleDateString("fr-FR", {
                        weekday:"long", day:"numeric", month:"long", year:"numeric"
                    })}
                </p>
            </div>

            {isSuperAdmin ? (
                <SuperAdminBanner />
            ) : (
                <>
                    {/* Alertes badge */}
                    {alerts && alerts.critical > 0 && (
                        <div className="flex items-center gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                            <span className="text-2xl">🚨</span>
                            <div>
                                <p className="font-bold text-red-800 dark:text-red-300">
                                    {alerts.critical} alerte(s) critique(s)
                                </p>
                                <p className="text-sm text-red-600 dark:text-red-400">
                                    {alerts.warning} avertissement(s) · {alerts.info} info(s)
                                </p>
                            </div>
                        </div>
                    )}

                    {/* KPIs catalogue */}
                    {stats && <CatalogueKpis stats={stats} role={auth.role} />}

                    {/* KPIs stock */}
                    {stats && <StockKpis stats={stats} role={auth.role} />}
                </>
            )}
        </div>
    );
}

function SuperAdminBanner() {
    return (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 rounded-xl p-4 flex gap-3">
            <span className="text-2xl">👑</span>
            <div>
                <p className="font-bold text-rose-800 dark:text-rose-300">Espace Super Administrateur</p>
                <p className="text-sm text-rose-600 dark:text-rose-400 mt-0.5">
                    Accès global — créez une entreprise pour lui affecter un ADMIN.
                </p>
            </div>
        </div>
    );
}

function CatalogueKpis({ stats, role }: { stats: DashboardStats; role: UserRole }) {
    const allowed: UserRole[] = ["ADMIN", "INVENTORY_MANAGER", "AUDITOR"];
    if (!allowed.includes(role)) return null;

    const kpis = [
        { label:"Produits actifs",  value: stats.activeProducts,  icon:"📦", color:"bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300" },
        { label:"Variantes (SKU)",  value: stats.activeVariants,  icon:"🔖", color:"bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"       },
        { label:"Catégories",       value: stats.categoriesCount, icon:"🏷️", color:"bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300" },
    ];

    return (
        <div>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-3">Catalogue</h3>
            <div className="grid grid-cols-3 gap-4">
                {kpis.map(k => <KpiCard key={k.label} {...k} />)}
            </div>
        </div>
    );
}

function StockKpis({ stats, role }: { stats: DashboardStats; role: UserRole }) {
    const allowed: UserRole[] = ["ADMIN", "INVENTORY_MANAGER", "SELLER"];
    if (!allowed.includes(role)) return null;

    const kpis = [
        { label:"Lots actifs",          value: stats.totalActiveLots,   icon:"📋", color:"bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300"   },
        { label:"Expirent bientôt",     value: stats.expiringLotsCount, icon:"⏰", color:"bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300" },
        { label:"Expirés non traités",  value: stats.expiredLotsCount,  icon:"❌", color:"bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300"             },
        { label:"Stock bas",            value: stats.lowStockVariants,  icon:"⚠️", color:"bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"     },
        {
            label:"Valeur stock",
            value: new Intl.NumberFormat("fr-FR", { style:"currency", currency:"EUR" }).format(stats.totalStockValue),
            icon:"💰",
            color:"bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
        },
        { label:"Imports (30j)",        value: `${stats.successfulImports} ✓ / ${stats.failedImports} ✗`, icon:"📥", color:"bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-300" },
    ];

    return (
        <div>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-3">Stock</h3>
            <div className="grid grid-cols-3 gap-4">
                {kpis.map(k => <KpiCard key={k.label} {...k} />)}
            </div>
        </div>
    );
}

function KpiCard({ label, value, icon, color }: {
    label: string; value: string | number; icon: string; color: string;
}) {
    return (
        <Card className="p-5">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl text-xl mb-3 ${color}`}>
                {icon}
            </div>
            <div className="text-2xl font-bold text-gray-800 dark:text-white">{value}</div>
            <div className="text-sm text-gray-400 dark:text-slate-400 mt-0.5">{label}</div>
        </Card>
    );
}