import { useState }         from "react";
import { ToastContainer }   from "../../components/ui";
import { CategoriesTab }    from "./categories/CategoriesTab";
import { useToast }         from "../../hooks/useToast";
import type { AuthState }   from "../../types";
import { ProductsTab }   from "./products/ProductsTab";   // à créer
import { VariantsTab }   from "./variants/VariantsTab";   // à créer
import { PricesTab }     from "./prices/PricesTab";       // à créer
import { ImportExportTab } from "./imports/ImportExportTab";


type CatalogueTab = "categories" | "products" | "variants" | "prices" | "imports";

const TABS: { id: CatalogueTab; label: string; icon: string }[] = [
    { id: "categories", label: "Catégories",       icon: "🏷️" },
    { id: "products",   label: "Produits",         icon: "📦" },
    { id: "variants",   label: "Variantes (SKU)",  icon: "🔖" },
    { id: "prices",     label: "Prix",             icon: "💰" },
    { id: "imports",    label: "Import / Export",  icon: "📥" },
];

interface CatalogueViewProps { auth: AuthState; }

export function CatalogueView({ auth }: CatalogueViewProps) {
    const [tab, setTab] = useState<CatalogueTab>("categories");
    const { toasts, dismiss } = useToast();

    return (
        <div className="space-y-5">
            <ToastContainer toasts={toasts} onDismiss={dismiss} />

            <div>
                <h2 className="text-2xl font-bold text-gray-800">Catalogue</h2>
                <p className="text-sm text-gray-400">Catégories · Produits · Variantes · Prix</p>
            </div>

            {/* Sélecteur d'onglets */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
                {TABS.map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5
              ${tab === t.id
                                ? "bg-white shadow text-indigo-700"
                                : "text-gray-500 hover:text-gray-700"}`}>
                        <span>{t.icon}</span>
                        <span className="hidden sm:inline">{t.label}</span>
                    </button>
                ))}
            </div>

            {/* Contenu de l'onglet actif */}
            {tab === "categories" && <CategoriesTab auth={auth} />}
            {tab === "products"   && <ProductsTab   auth={auth} />}
            {tab === "variants"   && <VariantsTab   auth={auth} />}
            {tab === "prices"     && <PricesTab     auth={auth} />}
            {tab === "products"   && (
                <div className="text-center py-16 text-gray-400">
                    <p className="text-4xl mb-3">🚧</p>
                    <p className="font-medium">ProductsTab — à créer dans features/catalogue/products/</p>
                </div>
            )}
            {tab === "variants" && (
                <div className="text-center py-16 text-gray-400">
                    <p className="text-4xl mb-3">🚧</p>
                    <p className="font-medium">VariantsTab — à créer dans features/catalogue/variants/</p>
                </div>
            )}
            {tab === "prices" && (
                <div className="text-center py-16 text-gray-400">
                    <p className="text-4xl mb-3">🚧</p>
                    <p className="font-medium">PricesTab — à créer dans features/catalogue/prices/</p>
                </div>
            )}
            {tab === "imports" && <ImportExportTab auth={auth} />}
        </div>
    );
}