import { useState, useEffect, useCallback } from "react";
import { Card, Spinner, Empty, Pagination } from "../../../components/ui";
import { useApi }        from "../../../hooks/useApi";
import { usePagination } from "../../../hooks/usePagination";
import { getStockSummary } from "../../../api/reporting";
import { formatPrice }   from "../../../utils/format";
import type { AuthState, StockSummary } from "../../../types";

interface Props { auth: AuthState; }

export function StockReportTab({ auth: _auth }: Props) {
    const [items, setItems] = useState<StockSummary[]>([]);
    const { page, totalPages, goToPage, updateFromResponse } = usePagination(20);
    const { execute: fetchStock, loading } = useApi(getStockSummary);

    const load = useCallback(async (p = page) => {
        const result = await fetchStock(p, 20);
        if (result) {
            setItems(result.content);
            updateFromResponse(result.totalPages);
        }
    }, [page, fetchStock, updateFromResponse]);

    useEffect(() => { load(); }, [page]);

    // Totaux
    const totalValue    = items.reduce((s, i) => s + i.totalStockValue, 0);
    const totalExpiring = items.reduce((s, i) => s + i.expiringLotsCount, 0);
    const totalExpired  = items.reduce((s, i) => s + i.expiredLotsCount, 0);

    return (
        <div className="space-y-4">
            {/* Résumé */}
            {!loading && items.length > 0 && (
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label:"Valeur stock (coût)", value: formatPrice(totalValue),       cls:"text-indigo-700 dark:text-indigo-400" },
                        { label:"Lots expirant (≤7j)", value: String(totalExpiring) + " lots", cls:"text-orange-600 dark:text-orange-400" },
                        { label:"Lots expirés",         value: String(totalExpired) + " lots",  cls:"text-red-600 dark:text-red-400" },
                    ].map(k => (
                        <Card key={k.label} className="p-4 text-center">
                            <div className={`text-xl font-bold ${k.cls}`}>{k.value}</div>
                            <div className="text-xs text-gray-400 dark:text-slate-500 mt-1">{k.label}</div>
                        </Card>
                    ))}
                </div>
            )}

            {/* Tableau */}
            {loading ? <Spinner /> : items.length === 0
                ? <Empty icon="📦" message="Aucune variante avec du stock." />
                : (
                    <Card>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                <tr className="border-b border-gray-100 dark:border-slate-800">
                                    {["SKU", "Variante", "Qté dispo", "Exp. bientôt",
                                        "Exp. dépassé", "Valeur stock"].map(h => (
                                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-slate-800">
                                {items.map(item => (
                                    <tr key={item.variantId}
                                        className={`hover:bg-gray-50/50 dark:hover:bg-slate-800/50 transition-colors ${
                                            item.expiredLotsCount > 0
                                                ? "bg-red-50/30 dark:bg-red-900/10"
                                                : item.expiringLotsCount > 0
                                                    ? "bg-orange-50/30 dark:bg-orange-900/10"
                                                    : ""
                                        }`}>
                                        <td className="px-4 py-3">
                                                <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 px-2 py-0.5 rounded">
                                                    {item.sku}
                                                </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-gray-800 dark:text-slate-200 truncate max-w-[180px]">
                                                {item.variantName}
                                            </div>
                                            <div className="text-xs text-gray-400 dark:text-slate-500">{item.productName}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                                <span className={`font-bold ${
                                                    item.totalQuantity === 0
                                                        ? "text-red-600 dark:text-red-400"
                                                        : item.totalQuantity <= 5
                                                            ? "text-orange-600 dark:text-orange-400"
                                                            : "text-green-700 dark:text-green-400"
                                                }`}>
                                                    {item.totalQuantity === 0 ? "ÉPUISÉ" : item.totalQuantity}
                                                </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            {item.expiringLotsCount > 0 ? (
                                                <span className="text-xs bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 px-2 py-0.5 rounded-full font-medium">
                                                        ⏰ {item.expiringLotsCount} lot(s)
                                                    </span>
                                            ) : <span className="text-gray-300 dark:text-slate-600">—</span>}
                                        </td>
                                        <td className="px-4 py-3">
                                            {item.expiredLotsCount > 0 ? (
                                                <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-2 py-0.5 rounded-full font-medium">
                                                        ❌ {item.expiredLotsCount} lot(s)
                                                    </span>
                                            ) : <span className="text-gray-300 dark:text-slate-600">—</span>}
                                        </td>
                                        <td className="px-4 py-3 font-medium text-gray-700 dark:text-slate-300">
                                            {item.totalStockValue > 0
                                                ? formatPrice(item.totalStockValue)
                                                : <span className="text-gray-300 dark:text-slate-600 text-xs">coût inconnu</span>}
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                        <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
                    </Card>
                )
            }
        </div>
    );
}