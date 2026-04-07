import { useState }                          from "react";
import { Badge, Button, Card, Toast }        from "../../components/ui";
import { useToast }                          from "../../hooks/useToast";
import { MOCK_CATEGORIES, MOCK_PRODUCTS, MOCK_VARIANTS } from "../../mock/mock";
import type { AuthState }                    from "../../types";

interface CatalogueViewProps { auth: AuthState; }

export function CatalogueView({ auth: _auth }: CatalogueViewProps) {
    const [tab, setTab] = useState<"categories" | "products" | "variants">("categories");
    const { toast, notify, dismiss } = useToast();

    return (
        <div className="space-y-5">
            {toast && <Toast message={toast.message} type={toast.type} onClose={dismiss} />}

            <div>
                <h2 className="text-2xl font-bold text-gray-800">Catalogue</h2>
                <p className="text-sm text-gray-400">Catégories, produits et variantes (SKU)</p>
            </div>

            {/* Onglets */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
                {(["categories","products","variants"] as const).map(t => (
                    <button key={t} onClick={() => setTab(t)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
              ${tab === t ? "bg-white shadow text-indigo-700" : "text-gray-500 hover:text-gray-700"}`}>
                        {t === "categories" ? "Catégories" : t === "products" ? "Produits" : "Variantes (SKU)"}
                    </button>
                ))}
            </div>

            {/* ── Catégories ────────────────────────────────────────────────────── */}
            {tab === "categories" && (
                <div className="space-y-3">
                    <div className="flex justify-end">
                        <Button label="Nouvelle catégorie" icon="+" onClick={() => notify("Fonctionnalité à connecter à l'API.")} />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                        {MOCK_CATEGORIES.map(c => (
                            <Card key={c.id} className="p-5 hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <div className="font-bold text-gray-800">{c.name}</div>
                                        <div className="text-xs text-gray-400 mt-1">{c.products} produits</div>
                                        {c.delayAlert > 0
                                            ? <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full mt-2 inline-block">
                          ⏰ Alerte J-{c.delayAlert} · Périssable
                        </span>
                                            : <span className="text-xs bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full mt-2 inline-block">
                          Non périssable
                        </span>
                                        }
                                    </div>
                                    <Button label="Modifier" variant="ghost" icon="✏️" small />
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* ── Produits ──────────────────────────────────────────────────────── */}
            {tab === "products" && (
                <div className="space-y-3">
                    <div className="flex justify-end">
                        <Button label="Nouveau produit" icon="+" onClick={() => notify("Fonctionnalité à connecter à l'API.")} />
                    </div>
                    <Card>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                <tr className="border-b border-gray-100">
                                    {["Produit","Catégorie","Périssable","Variantes","Statut","Actions"].map(h => (
                                        <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">{h}</th>
                                    ))}
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                {MOCK_PRODUCTS.map(p => (
                                    <tr key={p.id} className="hover:bg-gray-50/50">
                                        <td className="px-5 py-3.5 font-medium text-gray-800">{p.name}</td>
                                        <td className="px-5 py-3.5 text-gray-500">{p.category}</td>
                                        <td className="px-5 py-3.5">
                                            {p.isPerishable
                                                ? <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">🕐 Oui</span>
                                                : <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Non</span>
                                            }
                                        </td>
                                        <td className="px-5 py-3.5 text-gray-500">{p.variants}</td>
                                        <td className="px-5 py-3.5">
                                            <Badge
                                                label={p.active ? "Actif" : "Inactif"}
                                                cls={p.active ? "bg-green-100 text-green-700 border-green-200" : "bg-gray-100 text-gray-500 border-gray-200"}
                                            />
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex gap-1">
                                                <Button label="Modifier" variant="ghost" small />
                                                {p.active && <Button label="Désactiver" variant="danger" small />}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
            )}

            {/* ── Variantes ─────────────────────────────────────────────────────── */}
            {tab === "variants" && (
                <div className="space-y-3">
                    <div className="flex justify-end">
                        <Button label="Nouvelle variante" icon="+" onClick={() => notify("Fonctionnalité à connecter à l'API.")} />
                    </div>
                    <div className="grid gap-3">
                        {MOCK_VARIANTS.map(v => (
                            <Card key={v.id} className={`p-4 hover:shadow-md transition-shadow ${v.alert ? "border-orange-200" : ""}`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="font-mono text-sm font-bold text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg">
                                            {v.sku}
                                        </div>
                                        <div>
                                            <div className="font-medium text-gray-800">{v.name}</div>
                                            <div className="text-xs text-gray-400">{v.product} · {v.price.toFixed(2)}€</div>
                                            {v.expiring && <div className="text-xs text-orange-500 mt-0.5">🕐 Expire: {v.expiring}</div>}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        {v.alert && (
                                            <Badge label="⚠️ Alerte" cls="bg-orange-100 text-orange-700 border-orange-200" />
                                        )}
                                        <div className="text-right">
                                            <div className="text-xl font-bold text-gray-800">{v.stock}</div>
                                            <div className="text-xs text-gray-400">en stock</div>
                                        </div>
                                        <Button label="Prix" variant="secondary" icon="💰" small />
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
