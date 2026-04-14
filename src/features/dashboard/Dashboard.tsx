import { Card }                             from "../../components/ui";
import { Badge }                            from "../../components/ui";
import { STATUS_LABEL, STATUS_BADGE }       from "../../constants";
import { MOCK_TRANSACTIONS, MOCK_VARIANTS } from "../../mock/mock";
import type { UserRole, AuthState, TransactionStatus } from "../../types";
// import type { AuthState, UserRole, TransactionStatus } from "../../types";

interface DashboardProps { auth: AuthState; }

export function Dashboard({ auth }: DashboardProps) {
    const role = auth.role;
    const isSuperAdmin = role === "SUPER_ADMIN";

    // KPIs filtrés selon le rôle
    const stats = [
        { label:"Produits actifs", value:"42",     icon:"📦", color:"bg-indigo-50 text-indigo-700", roles:["ADMIN","INVENTORY_MANAGER","AUDITOR"] },
        { label:"Stock faible",    value:"3",      icon:"⚠️",  color:"bg-orange-50 text-orange-700", roles:["ADMIN","INVENTORY_MANAGER","SELLER"] },
        { label:"Ventes du jour",  value:"12",     icon:"🛒",  color:"bg-green-50 text-green-700",   roles:["ADMIN","SALES_MANAGER","SELLER"] },
        { label:"CA du mois",      value:"4 820€", icon:"📈",  color:"bg-purple-50 text-purple-700", roles:["ADMIN","SALES_MANAGER"] },
        { label:"Entreprises",     value:"3",      icon:"🏢",  color:"bg-indigo-50 text-indigo-700", roles:["SUPER_ADMIN"] },
        { label:"Utilisateurs",    value:"9",      icon:"👥",  color:"bg-blue-50 text-blue-700",     roles:["SUPER_ADMIN","ADMIN"] },
        { label:"Alertes pérempt.",value:"3",      icon:"🔴",  color:"bg-red-50 text-red-700",       roles:["ADMIN","INVENTORY_MANAGER"] },
    ].filter(s => (s.roles as UserRole[]).includes(role));

    const alerts = MOCK_VARIANTS.filter(v => v.alert);

    return (
        <div className="space-y-6">
            {/* En-tête */}
            <div>
                <h2 className="text-2xl font-bold text-gray-800">
                    Bonjour, {auth.name.split(" ")[0]} 👋
                </h2>
                <p className="text-sm text-gray-400 mt-1">
                    {new Date().toLocaleDateString("fr-FR", {
                        weekday: "long", day: "numeric", month: "long", year: "numeric",
                    })}
                </p>
            </div>

            {/* Bannière SUPER_ADMIN */}
            {isSuperAdmin && (
                <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 flex gap-3">
                    <span className="text-2xl">👑</span>
                    <div>
                        <p className="font-bold text-rose-800">Espace Super Administrateur</p>
                        <p className="text-sm text-rose-600 mt-0.5">
                            Accès global — non rattaché à une entreprise.
                            Flux : <strong>Créer une entreprise</strong> → ADMIN créé automatiquement.
                        </p>
                    </div>
                </div>
            )}

            {/* KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {stats.map(s => (
                    <Card key={s.label} className="p-5">
                        <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl text-xl mb-3 ${s.color}`}>
                            {s.icon}
                        </div>
                        <div className="text-2xl font-bold text-gray-800">{s.value}</div>
                        <div className="text-sm text-gray-400 mt-0.5">{s.label}</div>
                    </Card>
                ))}
            </div>

            {/* Alertes + Transactions (uniquement pour les rôles métier) */}
            {!isSuperAdmin && (
                <div className="grid md:grid-cols-2 gap-4">

                    {/* Alertes péremption */}
                    {(["ADMIN","INVENTORY_MANAGER","SELLER"] as UserRole[]).includes(role) && (
                        <Card className="p-5">
                            <h3 className="font-bold text-gray-700 mb-4">⚠️ Alertes stock & péremption</h3>
                            <div className="space-y-2">
                                {alerts.length === 0 ? (
                                    <p className="text-sm text-gray-400">Aucune alerte active.</p>
                                ) : alerts.map(v => (
                                    <div key={v.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-xl border border-orange-100">
                                        <div>
                                            <div className="text-sm font-semibold text-orange-800">{v.name}</div>
                                            <div className="text-xs text-orange-500 font-mono">
                                                {v.sku}{v.expiring && ` · expire ${v.expiring}`}
                                            </div>
                                        </div>
                                        <span className="text-sm font-bold text-orange-700 bg-orange-200 px-2 py-0.5 rounded-lg">
                      {v.stock} u.
                    </span>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}

                    {/* Dernières transactions */}
                    {(["ADMIN","SALES_MANAGER","SELLER"] as UserRole[]).includes(role) && (
                        <Card className="p-5">
                            <h3 className="font-bold text-gray-700 mb-4">💰 Dernières transactions</h3>
                            <div className="space-y-2">
                                {MOCK_TRANSACTIONS.slice(0, 4).map(t => (
                                    <div key={t.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50">
                                        <div>
                                            <div className="text-sm font-medium text-gray-700">{t.partner}</div>
                                            <div className="text-xs text-gray-400">
                                                {t.date} · {t.type === "SALE" ? "Vente" : "Achat"}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-bold text-gray-800">{t.amount.toFixed(2)}€</div>
                                            {/* Badge générique avec les classes STATUS_BADGE */}
                                            <Badge
                                                label={STATUS_LABEL[t.status as TransactionStatus]}
                                                cls={STATUS_BADGE[t.status as TransactionStatus]}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
}