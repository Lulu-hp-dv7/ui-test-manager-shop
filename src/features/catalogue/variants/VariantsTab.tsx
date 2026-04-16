
import { useState, useEffect, useCallback, useRef } from "react";
import {
    Button, Card, Spinner, Empty, Pagination, ActiveBadge,
} from "../../../components/ui";
import { VariantModal }  from "./VariantModal";
import { useApi }        from "../../../hooks/useApi";
import { usePagination } from "../../../hooks/usePagination";
import { useToast }      from "../../../hooks/useToast";
import {
    searchProducts, createVariant, updateVariant, getProducts,
} from "../../../api/catalogue";
import type { AuthState, Product, VariantSearchResult } from "../../../types";

interface VariantsTabProps { auth: AuthState; }

export function VariantsTab({ auth: _auth }: VariantsTabProps) {
    const [results,     setResults]     = useState<VariantSearchResult[]>([]);
    const [searchTerm,  setSearchTerm]  = useState("");
    const [products,    setProducts]    = useState<Product[]>([]);
    const [modalTarget, setModalTarget] = useState<VariantSearchResult | null | "new">(undefined as any);

    const { page, totalPages, size, goToPage, updateFromResponse } = usePagination(12);
    const { notify } = useToast();
    const inputRef = useRef<HTMLInputElement>(null);

    const { execute: doSearch,  loading: loadingSearch } = useApi(searchProducts);
    const { execute: fetchProds }                        = useApi(getProducts);
    const { execute: doCreate,  loading: creating }      = useApi(createVariant);
    const { execute: doUpdate,  loading: updating }      = useApi(updateVariant);

    // Charger les produits actifs pour le sélecteur de la modal
    useEffect(() => {
        fetchProds(0, 100, undefined, undefined, true)
            .then(r => { if (r) setProducts(r.content); });
    }, []);

    // Recherche — déclenchée sur entrée ou changement de page
    const search = useCallback(async (p = page, term = searchTerm) => {
        const result = await doSearch(term, p, size);
        if (result) {
            setResults(result.content);
            updateFromResponse(result.totalPages);
        }
    }, [page, size, searchTerm, doSearch, updateFromResponse]);

    // Charger au montage (terme vide = toutes les variantes)
    useEffect(() => { search(); }, [page]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") { goToPage(0); search(0, searchTerm); }
    };

    const handleSave = async (data: any) => {
        if (modalTarget === "new") {
            const result = await doCreate(data);
            if (!result) { notify("Erreur lors de la création.", "error"); return; }
            notify(`Variante ${result.sku} créée !`);
        } else {
            const v = modalTarget as VariantSearchResult;
            const result = await doUpdate(v.variantId, data);
            if (!result) { notify("Erreur lors de la mise à jour.", "error"); return; }
            notify("Variante mise à jour !");
        }
        setModalTarget(undefined as any);
        search(0, searchTerm);
    };

    return (
        <div className="space-y-4">

            {/* ── Barre de recherche ──────────────────────────────────────── */}
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">🔍</span>
                    <input
                        ref={inputRef}
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Rechercher par SKU, nom de variante ou produit… (Entrée)"
                        className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    />
                </div>
                <Button label="Chercher" variant="secondary"
                        onClick={() => { goToPage(0); search(0, searchTerm); }} />
                <Button label="Nouvelle variante" icon="+"
                        onClick={() => setModalTarget("new")} />
            </div>

            {/* ── Résultats ───────────────────────────────────────────────── */}
            {loadingSearch ? <Spinner /> : results.length === 0
                ? (
                    <Empty
                        icon="🔖"
                        message={searchTerm
                            ? `Aucun résultat pour "${searchTerm}"`
                            : "Aucune variante — créez-en une depuis le bouton ci-dessus."}
                    />
                ) : (
                    <>
                        <p className="text-xs text-gray-400">
                            {searchTerm ? `Résultats pour "${searchTerm}"` : "Toutes les variantes"}
                        </p>
                        <div className="space-y-2">
                            {results.map(v => (
                                <Card key={v.variantId}
                                      className={`p-4 hover:shadow-md transition-shadow ${!v.active ? "opacity-60 border-dashed" : ""}`}>
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3 min-w-0">
                                            {/* Badge SKU */}
                                            <div className="font-mono text-sm font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-lg shrink-0">
                                                {v.sku}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="font-semibold text-gray-800 truncate">{v.variantName}</div>
                                                <div className="text-xs text-gray-400 mt-0.5">
                                                    📦 {v.productName}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <ActiveBadge active={v.active} />
                                            <Button label="✏️" variant="ghost" small
                                                    title="Modifier le nom complet"
                                                    onClick={() => setModalTarget(v)} />
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                        <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
                    </>
                )
            }

            {/* ── Modal create / edit ─────────────────────────────────────── */}
            {modalTarget !== undefined && (
                <VariantModal
                    variant={modalTarget === "new" ? null : modalTarget as VariantSearchResult}
                    products={products}
                    onSave={handleSave}
                    onClose={() => setModalTarget(undefined as any)}
                    saving={creating || updating}
                />
            )}
        </div>
    );
}
