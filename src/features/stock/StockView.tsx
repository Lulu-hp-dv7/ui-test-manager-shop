import { Button, Card }  from "../../components/ui";
import { MOCK_STOCK }    from "../../mock/mock";
import type {AuthState} from "../../types";
import type {UserRole} from "../../types";
// import type { AuthState, UserRole } from "../../types";

interface StockViewProps { auth: AuthState; }

export function StockView({ auth }: StockViewProps) {
    const role   = auth.role;
    const alerts = MOCK_STOCK.filter(s => s.alert);

    return (
        <div className="space-y-5">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Stock</h2>
                <p className="text-sm text-gray-400">Vue consolidée — {MOCK_STOCK.length} références</p>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label:"Références", value:MOCK_STOCK.length,                         cls:"text-indigo-700" },
                    { label:"En alerte",  value:alerts.length,                             cls:"text-orange-700" },
                    { label:"Épuisés",    value:MOCK_STOCK.filter(s => s.qty === 0).length, cls:"text-red-700"    },
                ].map(k => (
                    <Card key={k.label} className="p-4 text-center">
                        <div className={`text-2xl font-bold ${k.cls}`}>{k.value}</div>
                        <div className="text-xs text-gray-400 mt-1">{k.label}</div>
                    </Card>
                ))}
            </div>

            {/* Alertes */}
            {alerts.length > 0 && (
                <Card className="p-5 border-orange-200">
                    <h3 className="font-bold text-orange-700 mb-3">⚠️ Articles nécessitant une action</h3>
                    <div className="space-y-2">
                        {alerts.map(s => (
                            <div key={s.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-xl">
                                <div>
                                    <span className="font-mono text-xs text-orange-600 font-bold">{s.sku}</span>
                                    <span className="text-sm text-orange-800 ml-2">{s.name}</span>
                                    {s.expDate && <span className="text-xs text-orange-500 ml-2">· expire {s.expDate}</span>}
                                </div>
                                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold ${s.qty === 0 ? "text-red-700" : "text-orange-700"}`}>
                    {s.qty === 0 ? "ÉPUISÉ" : `${s.qty} u.`}
                  </span>
                                    {(["ADMIN","INVENTORY_MANAGER"] as UserRole[]).includes(role) && (
                                        <Button label="Approvisionner" variant="secondary" small />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            )}

            {/* Inventaire complet */}
            <Card>
                <div className="p-5 border-b border-gray-50">
                    <h3 className="font-bold text-gray-700">Inventaire complet</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                        <tr className="border-b border-gray-100">
                            {["SKU","Produit","Localisation","Quantité","Péremption"].map(h => (
                                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">{h}</th>
                            ))}
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                        {MOCK_STOCK.map(s => (
                            <tr key={s.id} className={`hover:bg-gray-50/50 ${s.alert ? "bg-orange-50/30" : ""}`}>
                                <td className="px-5 py-3.5 font-mono text-xs font-bold text-indigo-700">{s.sku}</td>
                                <td className="px-5 py-3.5 font-medium text-gray-800">{s.name}</td>
                                <td className="px-5 py-3.5 text-gray-500">📍 {s.location}</td>
                                <td className="px-5 py-3.5">
                    <span className={`font-bold ${
                        s.qty === 0 ? "text-red-600" : s.qty <= 5 ? "text-orange-600" : "text-green-700"
                    }`}>
                      {s.qty === 0 ? "ÉPUISÉ" : `${s.qty} u.`}
                    </span>
                                </td>
                                <td className="px-5 py-3.5 text-gray-400">{s.expDate ?? "—"}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}