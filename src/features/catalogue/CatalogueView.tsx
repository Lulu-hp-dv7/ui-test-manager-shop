import { useState } from "react";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Toast } from "../../components/ui/Toast";
import { MOCK_CATEGORIES, MOCK_PRODUCTS, MOCK_VARIANTS } from "../../mock/mock";

export default function CatalogueView() {
    const [tab,setTab] = useState<"categories"|"products"|"variants">("categories");
    const [toast,setToast] = useState<{msg:string;type:"success"|"error"}|null>(null);

    const notify = (msg:string,type:"success"|"error"="success") => {
        setToast({msg,type});
        setTimeout(()=>setToast(null),3000);
    };

    return (
        <div className="space-y-5">
            {toast && <Toast {...toast}/>}
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Catalogue</h2>
                <p className="text-sm text-gray-400">Gérez vos catégories, produits et variantes (SKU)</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
                {(["categories","products","variants"] as const).map(t=>(
                    <button key={t} onClick={()=>setTab(t)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${tab===t?"bg-white shadow text-indigo-700":"text-gray-500 hover:text-gray-700"}`}>
                        {t==="categories"?"Catégories":t==="products"?"Produits":"Variantes (SKU)"}
                    </button>
                ))}
            </div>

            {/* Categories */}
            {tab==="categories" && (
                <div className="space-y-3">
                    <div className="flex justify-end"><Button label="Nouvelle catégorie" icon="+" onClick={()=>notify("Catégorie créée !")}/></div>
                    <div className="grid sm:grid-cols-2 gap-3">
                        {MOCK_CATEGORIES.map(c=>(
                            <Card key={c.id} cls="p-5 hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <div className="font-bold text-gray-800">{c.name}</div>
                                        <div className="text-xs text-gray-400 mt-1">{c.products} produits</div>
                                        {c.delaiAlert>0
                                            ? <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full mt-2 inline-block">⏰ Alerte J-{c.delaiAlert}</span>
                                            : <span className="text-xs bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full mt-2 inline-block">Pas d'alerte péremption</span>
                                        }
                                    </div>
                                    <Button label="Modifier" variant="ghost" icon="✏️" small/>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Products */}
            {tab==="products" && (
                <div className="space-y-3">
                    <div className="flex justify-end"><Button label="Nouveau produit" icon="+" onClick={()=>notify("Produit créé !")}/></div>
                    <Card>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                <tr className="border-b border-gray-100">
                                    {["Produit","Catégorie","Périssable","Variantes","Statut","Actions"].map(h=>(
                                        <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">{h}</th>
                                    ))}
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                {MOCK_PRODUCTS.map(p=>(
                                    <tr key={p.id} className="hover:bg-gray-50/50">
                                        <td className="px-5 py-3.5 font-medium text-gray-800">{p.name}</td>
                                        <td className="px-5 py-3.5 text-gray-500">{p.category}</td>
                                        <td className="px-5 py-3.5">
                                            {p.isPerissable
                                                ? <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">🕐 Oui</span>
                                                : <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Non</span>}
                                        </td>
                                        <td className="px-5 py-3.5 text-gray-500">{p.variants}</td>
                                        <td className="px-5 py-3.5">
                                            <Badge label={p.active?"Actif":"Inactif"} cls={p.active?"bg-green-100 text-green-700 border-green-200":"bg-gray-100 text-gray-500 border-gray-200"}/>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex gap-1">
                                                <Button label="Modifier" variant="ghost" small/>
                                                {p.active && <Button label="Désactiver" variant="danger" small/>}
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

            {/* Variants */}
            {tab==="variants" && (
                <div className="space-y-3">
                    <div className="flex justify-end"><Button label="Nouvelle variante" icon="+" onClick={()=>notify("Variante créée !")}/></div>
                    <div className="grid gap-3">
                        {MOCK_VARIANTS.map(v=>(
                            <Card key={v.id} cls={`p-4 hover:shadow-md transition-shadow ${v.alert?"border-orange-200":""}`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="text-center">
                                            <div className="font-mono text-sm font-bold text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg">{v.sku}</div>
                                        </div>
                                        <div>
                                            <div className="font-medium text-gray-800">{v.name}</div>
                                            <div className="text-xs text-gray-400">{v.product} · {v.price.toFixed(2)}€</div>
                                            {v.expiring && <div className="text-xs text-orange-500 mt-0.5">🕐 Expire: {v.expiring}</div>}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        {v.alert && <Badge label="⚠️ Alerte" cls="bg-orange-100 text-orange-700 border-orange-200"/>}
                                        <div className="text-right">
                                            <div className="text-xl font-bold text-gray-800">{v.stock}</div>
                                            <div className="text-xs text-gray-400">en stock</div>
                                        </div>
                                        <Button label="Prix" variant="secondary" icon="💰" small/>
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