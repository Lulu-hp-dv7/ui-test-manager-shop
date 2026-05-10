import { useState, useCallback } from "react";
import type {LineFormState} from "../../../../hooks/useTransactionForm.ts";
import type {TransactionType, VariantSearchResult, Warehouse} from "../../../../types";
import {formatPrice} from "../../../../utils/format.ts";
import {useApi} from "../../../../hooks/useApi.ts";
import {searchProducts} from "../../../../api/catalogue.ts";



interface LineFormProps {
    index:      number;
    line:       LineFormState;
    txType:     TransactionType;
    warehouses: Warehouse[];
    errors:     Record<string, string>;
    onChange:   (patch: Partial<LineFormState>) => void;
    onRemove:   () => void;
}

/**
 * Formulaire d'une ligne de transaction.
 *
 * Fonctionnalités :
 *  - Recherche de variante avec suggestions (autocomplete)
 *  - Champs prix/entrepôt conditionnels selon le type (SALE/PURCHASE)
 *  - Calcul du total estimé en temps réel (PURCHASE uniquement)
 *  - Validation inline
 */
export function LineForm({
                             index, line, txType, warehouses, errors, onChange, onRemove,
                         }: LineFormProps) {
    const [searchTerm,   setSearchTerm]   = useState(
        line.variant ? `${line.variant.sku} — ${line.variant.variantName}` : ""
    );
    const [suggestions,  setSuggestions]  = useState<VariantSearchResult[]>([]);
    const [showSugg,     setShowSugg]     = useState(false);

    const { execute: doSearch, loading: searching } = useApi(searchProducts);

    // Recherche avec debounce manuel (300ms)
    const handleSearch = useCallback(async (term: string) => {
        setSearchTerm(term);
        onChange({ variant: null }); // reset la variante sélectionnée
        setSuggestions([]);

        if (term.length < 2) { setShowSugg(false); return; }

        const result = await doSearch(term, 0, 8);
        if (result) {
            setSuggestions(result.content);
            setShowSugg(true);
        }
    }, [doSearch, onChange]);

    const selectVariant = (v: VariantSearchResult) => {
        onChange({ variant: v });
        setSearchTerm(`${v.sku} — ${v.variantName}`);
        setSuggestions([]);
        setShowSugg(false);
    };

    // Total estimé pour PURCHASE
    const qty   = parseInt(line.quantity)   || 0;
    const price = parseFloat(line.unitPrice) || 0;
    const tax   = parseFloat(line.taxRate)   || 0;
    const estimatedLineTotal = txType === "PURCHASE" ? qty * price * (1 + tax) : null;

    const errKey = (field: string) => errors[`lines[${index}].${field}`];

    return (
        <div className="p-4 border border-gray-200 dark:border-slate-700 rounded-xl space-y-3 relative">

            {/* Numéro de ligne + bouton supprimer */}
            <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
                    Ligne {index + 1}
                </span>
                <button
                    onClick={onRemove}
                    className="text-gray-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 transition-colors text-lg leading-none"
                    title="Supprimer cette ligne"
                >
                    ×
                </button>
            </div>

            {/* ── Recherche variante ──────────────────────────────────────── */}
            <div className="relative">
                <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                    Variante (SKU) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                    <input
                        value={searchTerm}
                        onChange={e => handleSearch(e.target.value)}
                        onFocus={() => suggestions.length > 0 && setShowSugg(true)}
                        onBlur={() => setTimeout(() => setShowSugg(false), 150)}
                        placeholder="Tapez un SKU ou un nom de produit…"
                        className={`
                            w-full border rounded-xl px-3 py-2 text-sm pr-8
                            bg-gray-50 dark:bg-slate-800 dark:text-slate-100
                            focus:outline-none focus:ring-2 focus:ring-indigo-400
                            ${errKey("variant")
                            ? "border-red-300 dark:border-red-700"
                            : "border-gray-200 dark:border-slate-700"}
                        `}
                    />
                    {searching && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs animate-spin">
                            ⏳
                        </span>
                    )}
                </div>
                {errKey("variant") && (
                    <p className="text-xs text-red-500 mt-1">{errKey("variant")}</p>
                )}

                {/* Suggestions */}
                {showSugg && suggestions.length > 0 && (
                    <div className="
                        absolute z-20 top-full left-0 right-0 mt-1
                        border border-gray-200 dark:border-slate-700
                        bg-white dark:bg-slate-900 rounded-xl shadow-lg
                        overflow-hidden
                    ">
                        {suggestions.map(v => (
                            <button
                                key={v.variantId}
                                onMouseDown={() => selectVariant(v)}
                                className="
                                    w-full flex items-center gap-3 px-4 py-3
                                    hover:bg-indigo-50 dark:hover:bg-indigo-900/20
                                    text-left border-b border-gray-50 dark:border-slate-800
                                    last:border-0 transition-colors
                                "
                            >
                                <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded shrink-0">
                                    {v.sku}
                                </span>
                                <div className="min-w-0">
                                    <div className="text-sm text-gray-800 dark:text-slate-200 truncate">
                                        {v.variantName}
                                    </div>
                                    <div className="text-xs text-gray-400 dark:text-slate-500">
                                        {v.productName}
                                    </div>
                                </div>
                                {!v.active && (
                                    <span className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-500 px-2 py-0.5 rounded shrink-0">
                                        Inactif
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Variante sélectionnée — confirmation visuelle */}
            {line.variant && (
                <div className="flex items-center gap-2 p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                    <span className="text-xs">✅</span>
                    <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">
                        {line.variant.sku}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-slate-400 truncate">
                        {line.variant.variantName}
                    </span>
                </div>
            )}

            {/* ── Quantité + champs PURCHASE ───────────────────────────────── */}
            <div className={`grid gap-3 ${txType === "PURCHASE" ? "grid-cols-3" : "grid-cols-1"}`}>

                {/* Quantité */}
                <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                        Quantité <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="number"
                        min={1}
                        value={line.quantity}
                        onChange={e => onChange({ quantity: e.target.value })}
                        className={`
                            w-full border rounded-xl px-3 py-2 text-sm
                            bg-gray-50 dark:bg-slate-800 dark:text-slate-100
                            focus:outline-none focus:ring-2 focus:ring-indigo-400
                            ${errKey("quantity")
                            ? "border-red-300 dark:border-red-700"
                            : "border-gray-200 dark:border-slate-700"}
                        `}
                    />
                    {errKey("quantity") && (
                        <p className="text-xs text-red-500 mt-1">{errKey("quantity")}</p>
                    )}
                </div>

                {/* Prix HT — PURCHASE uniquement */}
                {txType === "PURCHASE" && (
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                            Prix HT (€) <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            min={0.01}
                            value={line.unitPrice}
                            onChange={e => onChange({ unitPrice: e.target.value })}
                            placeholder="1.50"
                            className={`
                                w-full border rounded-xl px-3 py-2 text-sm
                                bg-gray-50 dark:bg-slate-800 dark:text-slate-100
                                focus:outline-none focus:ring-2 focus:ring-indigo-400
                                ${errKey("unitPrice")
                                ? "border-red-300 dark:border-red-700"
                                : "border-gray-200 dark:border-slate-700"}
                            `}
                        />
                        {errKey("unitPrice") && (
                            <p className="text-xs text-red-500 mt-1">{errKey("unitPrice")}</p>
                        )}
                    </div>
                )}

                {/* TVA — PURCHASE uniquement */}
                {txType === "PURCHASE" && (
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                            TVA
                        </label>
                        <select
                            value={line.taxRate}
                            onChange={e => onChange({ taxRate: e.target.value })}
                            className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        >
                            <option value="0">0% — Exonéré</option>
                            <option value="0.055">5,5% — Alimentaire</option>
                            <option value="0.10">10% — Intermédiaire</option>
                            <option value="0.20">20% — Normal</option>
                        </select>
                    </div>
                )}
            </div>

            {/* Entrepôt — PURCHASE uniquement */}
            {txType === "PURCHASE" && (
                <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                        Entrepôt de destination <span className="text-red-500">*</span>
                    </label>
                    <select
                        value={line.warehouseId}
                        onChange={e => onChange({ warehouseId: e.target.value })}
                        className={`
                            w-full border rounded-xl px-3 py-2 text-sm
                            bg-gray-50 dark:bg-slate-800 dark:text-slate-100
                            focus:outline-none focus:ring-2 focus:ring-indigo-400
                            ${errKey("warehouseId")
                            ? "border-red-300 dark:border-red-700"
                            : "border-gray-200 dark:border-slate-700"}
                        `}
                    >
                        <option value="">— Choisir un entrepôt —</option>
                        {warehouses.map(w => (
                            <option key={w.id} value={w.id}>
                                {w.name}{w.location ? ` (${w.location})` : ""}
                            </option>
                        ))}
                    </select>
                    {errKey("warehouseId") && (
                        <p className="text-xs text-red-500 mt-1">{errKey("warehouseId")}</p>
                    )}
                </div>
            )}

            {/* Total estimé de la ligne — PURCHASE */}
            {estimatedLineTotal !== null && estimatedLineTotal > 0 && (
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100 dark:border-slate-700">
                    <span className="text-xs text-gray-400 dark:text-slate-500">
                        Total ligne TTC :
                    </span>
                    <span className="text-sm font-bold text-gray-700 dark:text-slate-200">
                        {formatPrice(estimatedLineTotal)}
                    </span>
                </div>
            )}

            {/* Info FEFO pour SALE */}
            {txType === "SALE" && line.variant && (
                <div className="text-xs text-gray-400 dark:text-slate-500 bg-gray-50 dark:bg-slate-800/50 rounded-lg p-2">
                    🔄 Le lot sera sélectionné automatiquement selon la stratégie FEFO à la confirmation.
                </div>
            )}
        </div>
    );
}