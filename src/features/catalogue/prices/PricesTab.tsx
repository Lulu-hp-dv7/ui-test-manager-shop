
import { useState, useCallback } from "react";
import { Button, Card, Spinner, Empty, Modal, Input } from "../../../components/ui";
import { useApi }   from "../../../hooks/useApi";
import { useToast } from "../../../hooks/useToast";
import {
    searchProducts, getActivePrice, getPriceHistory, setPrice,
} from "../../../api/catalogue";
import { computeTTC, formatPrice, formatDate } from "../../../utils/format";
import type { AuthState }                      from "../../../types";
import type {
    VariantSearchResult,
    PriceHistory,
    SetPriceRequest,
} from "../../../types";

interface PricesTabProps { auth: AuthState; }

export function PricesTab({ auth: _auth }: PricesTabProps) {
    // ── Recherche de variante ────────────────────────────────────────────────
    const [searchTerm,    setSearchTerm]    = useState("");
    const [suggestions,   setSuggestions]   = useState<VariantSearchResult[]>([]);
    const [selectedVariant, setSelectedVariant] = useState<VariantSearchResult | null>(null);

    // ── Prix ─────────────────────────────────────────────────────────────────
    const [activePrice,  setActivePrice]  = useState<PriceHistory | null | undefined>(undefined);
    // undefined = non chargé, null = 204 (aucun prix défini)
    const [history,      setHistory]      = useState<PriceHistory[]>([]);
    const [showSetPrice, setShowSetPrice] = useState(false);

    // ── Formulaire nouveau prix ───────────────────────────────────────────────
    const [priceForm, setPriceForm] = useState({
        unitPrice:   "",
        taxRate:     "0.20",
        isPromotion: false,
    });

    const { notify } = useToast();

    const { execute: doSearch,      loading: searching }  = useApi(searchProducts);
    const { execute: fetchActive,   loading: loadingActive } = useApi(getActivePrice);
    const { execute: fetchHistory,  loading: loadingHist }   = useApi(getPriceHistory);
    const { execute: doSetPrice,    loading: settingPrice }  = useApi(setPrice);

    // Recherche de variantes
    const handleSearch = useCallback(async () => {
        if (!searchTerm.trim()) return;
        const result = await doSearch(searchTerm, 0, 15);
        if (result) setSuggestions(result.content);
    }, [searchTerm, doSearch]);

    // Sélectionner une variante → charger son prix
    const selectVariant = async (v: VariantSearchResult) => {
        setSelectedVariant(v);
        setSuggestions([]);
        setSearchTerm(v.sku + " — " + v.variantName);
        setActivePrice(undefined);  // loading state
        setHistory([]);

        const [ap, hist] = await Promise.all([
            fetchActive(v.variantId),
            fetchHistory(v.variantId).catch(() => []),
        ]);
        setActivePrice(ap ?? null);
        setHistory(hist ?? []);
    };

    // Définir un nouveau prix
    const handleSetPrice = async () => {
        if (!selectedVariant) return;
        const unitPriceNum = parseFloat(priceForm.unitPrice);
        const taxRateNum   = parseFloat(priceForm.taxRate);

        if (isNaN(unitPriceNum) || unitPriceNum <= 0) {
            notify("Le prix doit être un nombre positif.", "error");
            return;
        }
        if (isNaN(taxRateNum) || taxRateNum < 0 || taxRateNum > 1) {
            notify("Le taux de TVA doit être entre 0 et 1.", "error");
            return;
        }

        const body: SetPriceRequest = {
            unitPrice:   unitPriceNum,
            taxRate:     taxRateNum,
            isPromotion: priceForm.isPromotion,
        };

        const result = await doSetPrice(selectedVariant.variantId, body);
        if (!result) { notify("Erreur lors de la définition du prix.", "error"); return; }

        notify("Prix défini avec succès !");
        setShowSetPrice(false);

        // Recharger les données de prix
        const [ap, hist] = await Promise.all([
            fetchActive(selectedVariant.variantId),
            fetchHistory(selectedVariant.variantId).catch(() => []),
        ]);
        setActivePrice(ap ?? null);
        setHistory(hist ?? []);
    };

    // Pré-remplir le formulaire avec le prix actuel
    const openSetPrice = () => {
        if (activePrice) {
            setPriceForm({
                unitPrice:   String(activePrice.unitPrice),
                taxRate:     String(activePrice.taxRate),
                isPromotion: activePrice.promotion,
            });
        } else {
            setPriceForm({ unitPrice: "", taxRate: "0.20", isPromotion: false });
        }
        setShowSetPrice(true);
    };

    // Calculs TTC pour l'aperçu en temps réel
    const previewPrice   = parseFloat(priceForm.unitPrice)  || 0;
    const previewTaxRate = parseFloat(priceForm.taxRate)     || 0;
    const previewTTC     = computeTTC(previewPrice, previewTaxRate);

    return (
        <div className="space-y-5">

            {/* ── Étape 1 : chercher une variante ─────────────────────────── */}
            <Card className="p-5">
                <h3 className="font-semibold text-gray-700 mb-3">
                    1️⃣ Rechercher une variante (SKU)
                </h3>
                <div className="flex gap-2">
                    <input
                        value={searchTerm}
                        onChange={e => { setSearchTerm(e.target.value); setSuggestions([]); }}
                        onKeyDown={e => e.key === "Enter" && handleSearch()}
                        placeholder="Tapez un SKU, un nom de variante ou un produit…"
                        className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    />
                    <Button label="Chercher" variant="secondary" loading={searching} onClick={handleSearch} />
                </div>

                {/* Suggestions */}
                {suggestions.length > 0 && (
                    <div className="mt-2 border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                        {suggestions.map(v => (
                            <button key={v.variantId} onClick={() => selectVariant(v)}
                                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-indigo-50 text-left transition-colors border-b border-gray-50 last:border-0">
                                <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-1 rounded shrink-0">
                                    {v.sku}
                                </span>
                                <div className="min-w-0">
                                    <div className="text-sm font-medium text-gray-800 truncate">{v.variantName}</div>
                                    <div className="text-xs text-gray-400">{v.productName}</div>
                                </div>
                                {!v.active && (
                                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded shrink-0">Inactif</span>
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </Card>

            {/* ── Étape 2 : prix de la variante sélectionnée ──────────────── */}
            {selectedVariant && (
                <>
                    {/* En-tête variante sélectionnée */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="font-mono text-sm font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-lg">
                                {selectedVariant.sku}
                            </div>
                            <div>
                                <div className="font-semibold text-gray-800">{selectedVariant.variantName}</div>
                                <div className="text-xs text-gray-400">{selectedVariant.productName}</div>
                            </div>
                        </div>
                        <Button label="Définir un prix" icon="💰" onClick={openSetPrice} />
                    </div>

                    {/* Prix actif */}
                    <Card className="p-5">
                        <h3 className="font-semibold text-gray-700 mb-4">2️⃣ Prix actuel</h3>

                        {activePrice === undefined ? (
                            <Spinner />
                        ) : activePrice === null ? (
                            <Empty icon="💸" message="Aucun prix défini pour cette variante." />
                        ) : (
                            <div className="grid grid-cols-3 gap-3">
                                <div className="bg-gray-50 rounded-xl p-4 text-center border border-gray-100">
                                    <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Prix HT</div>
                                    <div className="text-2xl font-bold text-gray-800">
                                        {formatPrice(Number(activePrice.unitPrice))}
                                    </div>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4 text-center border border-gray-100">
                                    <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">TVA</div>
                                    <div className="text-2xl font-bold text-gray-600">
                                        {(Number(activePrice.taxRate) * 100).toFixed(0)}%
                                    </div>
                                </div>
                                <div className="bg-indigo-50 rounded-xl p-4 text-center border border-indigo-100">
                                    <div className="text-xs text-indigo-500 uppercase tracking-wide mb-1">Prix TTC</div>
                                    <div className="text-2xl font-bold text-indigo-700">
                                        {formatPrice(computeTTC(Number(activePrice.unitPrice), Number(activePrice.taxRate)))}
                                    </div>
                                </div>
                                {activePrice.promotion && (
                                    <div className="col-span-3">
                                        <span className="text-xs bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1 rounded-full font-semibold">
                                            🏷️ Prix promotionnel — valide jusqu'à modification
                                        </span>
                                    </div>
                                )}
                                <div className="col-span-3 text-xs text-gray-400">
                                    Appliqué depuis le {formatDate(activePrice.startDate)}
                                </div>
                            </div>
                        )}
                    </Card>

                    {/* Historique */}
                    {(loadingHist || history.length > 0) && (
                        <Card className="p-5">
                            <h3 className="font-semibold text-gray-700 mb-4">📜 Historique des prix</h3>
                            {loadingHist ? <Spinner /> : (
                                <div className="space-y-2">
                                    {history.map((h, i) => (
                                        <div key={h.id ?? i}
                                             className={`flex items-center justify-between p-3 rounded-xl border ${
                                                 !h.endDate
                                                     ? "bg-indigo-50 border-indigo-100"
                                                     : "bg-gray-50 border-gray-100"
                                             }`}>
                                            <div className="flex items-center gap-3">
                                                <div>
                                                    <span className="font-bold text-gray-800">
                                                        {formatPrice(Number(h.unitPrice))} HT
                                                    </span>
                                                    <span className="text-xs text-gray-400 ml-2">
                                                        TVA {(Number(h.taxRate) * 100).toFixed(0)}%
                                                    </span>
                                                    <span className="text-xs text-gray-500 ml-2">
                                                        → {formatPrice(computeTTC(Number(h.unitPrice), Number(h.taxRate)))} TTC
                                                    </span>
                                                </div>
                                                {h.promotion && (
                                                    <span className="text-xs bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full">Promo</span>
                                                )}
                                            </div>
                                            <div className="text-xs text-gray-400 text-right shrink-0">
                                                <div>{formatDate(h.startDate)}</div>
                                                <div>{h.endDate
                                                    ? `→ ${formatDate(h.endDate)}`
                                                    : <span className="text-indigo-600 font-semibold">ACTIF</span>}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card>
                    )}
                </>
            )}

            {!selectedVariant && (
                <Empty icon="💰" message="Sélectionnez une variante ci-dessus pour gérer ses prix." />
            )}

            {/* ── Modal : définir un prix ──────────────────────────────────── */}
            {showSetPrice && (
                <Modal
                    title={activePrice ? "Modifier le prix" : "Définir le prix initial"}
                    subtitle="L'ancien prix sera automatiquement clôturé"
                    onClose={() => setShowSetPrice(false)}
                >
                    <div className="space-y-4">

                        <Input
                            label="Prix unitaire HT (€)"
                            value={priceForm.unitPrice}
                            onChange={v => setPriceForm(f => ({ ...f, unitPrice: v }))}
                            type="number"
                            required
                            placeholder="Ex : 2.50"
                            hint="Doit être supérieur à 0"
                        />

                        <Input
                            label="Taux de TVA (0 à 1)"
                            value={priceForm.taxRate}
                            onChange={v => setPriceForm(f => ({ ...f, taxRate: v }))}
                            type="number"
                            hint="Ex : 0.20 = 20% · 0.055 = 5,5% · 0 = exonéré"
                        />

                        {/* Aperçu TTC en temps réel */}
                        {previewPrice > 0 && (
                            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 flex items-center justify-between">
                                <div className="text-sm text-indigo-600">
                                    <span className="font-medium">{formatPrice(previewPrice)}</span>
                                    <span className="text-indigo-400 mx-1">HT</span>
                                    <span>+</span>
                                    <span className="font-medium mx-1">{(previewTaxRate * 100).toFixed(1)}%</span>
                                    <span>TVA</span>
                                </div>
                                <div className="text-lg font-bold text-indigo-700">
                                    = {formatPrice(previewTTC)} TTC
                                </div>
                            </div>
                        )}

                        {/* Toggle promotion */}
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                            <div>
                                <div className="text-sm font-semibold text-gray-700">Prix promotionnel</div>
                                <div className="text-xs text-gray-400 mt-0.5">
                                    Marquer ce prix comme une promotion temporaire
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPriceForm(f => ({ ...f, isPromotion: !f.isPromotion }))}
                                className={`relative w-11 h-6 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-rose-400 ${
                                    priceForm.isPromotion ? "bg-rose-400" : "bg-gray-300"
                                }`}
                            >
                                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                                    priceForm.isPromotion ? "translate-x-5" : ""
                                }`} />
                            </button>
                        </div>

                        {activePrice && (
                            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-700">
                                ℹ️ Le prix actuel ({formatPrice(Number(activePrice.unitPrice))} HT) sera
                                clôturé automatiquement et conservé dans l'historique.
                            </div>
                        )}

                        <div className="flex gap-2 justify-end pt-1">
                            <Button label="Annuler" variant="secondary" onClick={() => setShowSetPrice(false)} />
                            <Button
                                label={settingPrice ? "Sauvegarde…" : "Définir le prix"}
                                loading={settingPrice}
                                onClick={handleSetPrice}
                            />
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}

