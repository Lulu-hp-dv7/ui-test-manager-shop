import { useState, useEffect, useCallback } from "react";
import {
    Button, Card, Spinner, Empty, Confirm, Pagination, ActiveBadge,// Select,
} from "../../../components/ui";
import { ProductModal }   from "./ProductModal";
import { useApi }         from "../../../hooks/useApi";
import { usePagination }  from "../../../hooks/usePagination";
import { useToast }       from "../../../hooks/useToast";
import {
    getProducts, createProduct, updateProduct,
    deactivateProduct, getCategories,
} from "../../../api/catalogue";
import type { AuthState, Product, Category }       from "../../../types";

interface ProductsTabProps { auth: AuthState; }

// Valeurs par défaut des filtres
const DEFAULT_FILTERS = {
    categoryId:   "",
    isPerishable: "",   // "" | "true" | "false"
    active:       "",   // "" | "true" | "false"
};

export function ProductsTab({ auth: _auth }: ProductsTabProps) {
    const [items,        setItems]        = useState<Product[]>([]);
    const [categories,   setCategories]   = useState<Category[]>([]);
    const [filters,      setFilters]      = useState(DEFAULT_FILTERS);
    const [modalTarget,  setModalTarget]  = useState<Product | null | "new">(undefined as any);
    const [delTarget,    setDelTarget]    = useState<Product | null>(null);

    const { page, totalPages, size, goToPage, updateFromResponse, reset } = usePagination(10);
    const { notify } = useToast();

    const { execute: fetchProducts, loading: loadingList } = useApi(getProducts);
    const { execute: fetchCats }                           = useApi(getCategories);
    const { execute: doCreate,      loading: creating }    = useApi(createProduct);
    const { execute: doUpdate,      loading: updating }    = useApi(updateProduct);
    const { execute: doDeactivate,  loading: deactivating } = useApi(deactivateProduct);

    // Charger les catégories une seule fois (pour le sélecteur dans la modal et les filtres)
    useEffect(() => {
        fetchCats(0, 100).then(r => { if (r) setCategories(r.content); });
    }, []);

    // Charger les produits quand la page ou les filtres changent
    const load = useCallback(async (p = page) => {
        const catId      = filters.categoryId   || undefined;
        const perishable = filters.isPerishable === "" ? undefined : filters.isPerishable === "true";
        const activeVal  = filters.active       === "" ? undefined : filters.active === "true";

        const result = await fetchProducts(p, size, catId, perishable, activeVal);
        if (result) {
            setItems(result.content);
            updateFromResponse(result.totalPages);
        }
    }, [page, size, filters, fetchProducts, updateFromResponse]);

    useEffect(() => { load(); }, [page]);

    // Appliquer les filtres repart toujours de la page 0
    const applyFilters = () => { reset(); load(0); };

    const resetFilters = () => {
        setFilters(DEFAULT_FILTERS);
        reset();
        // On relance avec des filtres vides
        setTimeout(() => load(0), 0);
    };

    const handleSave = async (data: any) => {
        if (modalTarget === "new") {
            const result = await doCreate(data);
            if (!result) { notify("Erreur lors de la création.", "error"); return; }
            notify(`Produit "${data.name}" créé !`);
        } else {
            const result = await doUpdate((modalTarget as Product).id, data);
            if (!result) { notify("Erreur lors de la mise à jour.", "error"); return; }
            notify("Produit mis à jour !");
        }
        setModalTarget(undefined as any);
        load(0);
    };

    const handleDeactivate = async () => {
        if (!delTarget) return;
        const ok = await doDeactivate(delTarget.id);
        if (ok === null) {
            notify("Impossible de désactiver ce produit.", "error");
        } else {
            notify(`"${delTarget.name}" désactivé.`, "warning");
            load(page);
        }
        setDelTarget(null);
    };

    // Nom de la catégorie pour l'affichage dans le tableau
    const catName = (id: string) =>
        categories.find(c => c.id === id)?.name ?? id.slice(0, 8) + "…";

    return (
        <div className="space-y-4">

            {/* ── Filtres ─────────────────────────────────────────────────── */}
            <Card className="p-4">
                <div className="flex flex-wrap gap-3 items-end">
                    {/* Filtre catégorie */}
                    <div className="flex-1 min-w-36">
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                            Catégorie
                        </label>
                        <select value={filters.categoryId}
                                onChange={e => setFilters(f => ({ ...f, categoryId: e.target.value }))}
                                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-400">
                            <option value="">Toutes</option>
                            {categories.map(c => (
                                <option key={c.id} value={c.id}>
                                    {c.name}{c.delayAlert > 0 ? " 🕐" : ""}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Filtre périssable */}
                    <div className="min-w-32">
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                            Périssable
                        </label>
                        <select value={filters.isPerishable}
                                onChange={e => setFilters(f => ({ ...f, isPerishable: e.target.value }))}
                                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-400">
                            <option value="">Tous</option>
                            <option value="true">🕐 Périssable</option>
                            <option value="false">Non périssable</option>
                        </select>
                    </div>

                    {/* Filtre statut */}
                    <div className="min-w-32">
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                            Statut
                        </label>
                        <select value={filters.active}
                                onChange={e => setFilters(f => ({ ...f, active: e.target.value }))}
                                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-400">
                            <option value="">Tous</option>
                            <option value="true">✅ Actifs</option>
                            <option value="false">🚫 Désactivés</option>
                        </select>
                    </div>

                    <div className="flex gap-2">
                        <Button label="Filtrer" variant="secondary" icon="🔍" onClick={applyFilters} />
                        <Button label="Réinitialiser" variant="ghost" onClick={resetFilters} />
                    </div>
                </div>
            </Card>

            {/* ── En-tête ─────────────────────────────────────────────────── */}
            <div className="flex justify-end">
                <Button label="Nouveau produit" icon="+" onClick={() => setModalTarget("new")} />
            </div>

            {/* ── Liste ───────────────────────────────────────────────────── */}
            {loadingList ? <Spinner /> : items.length === 0
                ? <Empty icon="📦" message="Aucun produit — modifiez les filtres ou créez un produit." />
                : (
                    <>
                        <Card>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                    <tr className="border-b border-gray-100">
                                        {["Produit", "Catégorie", "Périssable", "Statut", "Actions"].map(h => (
                                            <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                                        ))}
                                    </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                    {items.map(p => (
                                        <tr key={p.id} className={`transition-colors hover:bg-gray-50/50 ${!p.active ? "opacity-60" : ""}`}>
                                            <td className="px-4 py-3.5">
                                                <div className="font-semibold text-gray-800">{p.name}</div>
                                                <div className="text-xs text-gray-400 font-mono mt-0.5">{p.id.slice(0, 8)}…</div>
                                            </td>
                                            <td className="px-4 py-3.5 text-gray-600 text-sm">
                                                {catName(p.categoryId)}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                {p.perishable
                                                    ? <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">🕐 Oui</span>
                                                    : <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Non</span>
                                                }
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <ActiveBadge active={p.active} />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex gap-1">
                                                    <Button label="✏️" variant="ghost" small
                                                            title="Modifier"
                                                            onClick={() => setModalTarget(p)} />
                                                    {p.active && (
                                                        <Button label="Désactiver" variant="danger" small
                                                                onClick={() => setDelTarget(p)} />
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                            <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
                        </Card>
                    </>
                )
            }

            {/* ── Modal create / edit ─────────────────────────────────────── */}
            {modalTarget !== undefined && (
                <ProductModal
                    product={modalTarget === "new" ? null : modalTarget as Product}
                    categories={categories}
                    onSave={handleSave}
                    onClose={() => setModalTarget(undefined as any)}
                    saving={creating || updating}
                />
            )}

            {/* ── Confirmation désactivation ──────────────────────────────── */}
            {delTarget && (
                <Confirm
                    title="Désactiver le produit"
                    body={`Désactiver "${delTarget.name}" ? Le produit restera en base pour la traçabilité mais ne sera plus proposé.`}
                    danger
                    onConfirm={handleDeactivate}
                    onClose={() => setDelTarget(null)}
                    loading={deactivating}
                />
            )}
        </div>
    );
}
