
import { useState, useEffect } from "react";
import { Modal, Input, Button } from "../../../components/ui";
import type {
    Product,
    VariantSearchResult,
    CreateVariantRequest,
    UpdateVariantRequest,
} from "../../../types";

interface VariantModalProps {
    variant:  VariantSearchResult | null;  // null = création
    products: Product[];
    onSave:   (data: CreateVariantRequest | UpdateVariantRequest) => Promise<void>;
    onClose:  () => void;
    saving:   boolean;
}

// Regex du SKU : majuscules, chiffres, tirets uniquement
const SKU_REGEX = /^[A-Z0-9-]+$/;

export function VariantModal({
                                 variant, products, onSave, onClose, saving,
                             }: VariantModalProps) {
    const isEdit = variant !== null;

    const [sku,          setSku]          = useState("");
    const [productId,    setProductId]    = useState(products[0]?.id ?? "");
    const [completeName, setCompleteName] = useState(variant?.variantName ?? "");
    const [active,       setActive]       = useState(variant?.active      ?? true);
    const [skuError,     setSkuError]     = useState("");

    useEffect(() => {
        setSku("");
        setProductId(products[0]?.id ?? "");
        setCompleteName(variant?.variantName ?? "");
        setActive(variant?.active ?? true);
        setSkuError("");
    }, [variant, products]);

    const validateSku = (value: string) => {
        const upper = value.toUpperCase();
        if (!upper) { setSkuError("Le SKU est obligatoire."); return false; }
        if (!SKU_REGEX.test(upper)) {
            setSkuError("Uniquement majuscules, chiffres et tirets. Ex : YNG-125G");
            return false;
        }
        setSkuError("");
        return true;
    };

    const handleSubmit = () => {
        if (!isEdit) {
            if (!validateSku(sku)) return;
            if (!productId)    { return; }
            if (!completeName.trim()) { return; }
            onSave({
                sku:          sku.toUpperCase(),
                productId,
                completeName: completeName.trim(),
            } satisfies CreateVariantRequest);
        } else {
            const patch: UpdateVariantRequest = { active };
            if (completeName.trim() !== variant!.variantName) {
                patch.completeName = completeName.trim();
            }
            onSave(patch);
        }
    };

    return (
        <Modal
            title={isEdit ? "Modifier la variante" : "Nouvelle variante (SKU)"}
            subtitle={isEdit
                ? `SKU immuable : ${variant!.sku}`
                : "Le SKU ne peut pas être modifié après création"}
            onClose={onClose}
        >
            <div className="space-y-4">

                {/* SKU — uniquement en création */}
                {!isEdit ? (
                    <div>
                        <Input
                            label="SKU"
                            value={sku}
                            onChange={v => { setSku(v.toUpperCase()); validateSku(v); }}
                            required
                            placeholder="Ex : YNG-125G, CLA-MEC-001"
                            error={skuError}
                            hint="Majuscules, chiffres et tirets uniquement — unique dans tout le système"
                        />
                    </div>
                ) : (
                    // En édition : SKU en lecture seule avec badge
                    <div className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-100 rounded-xl">
                        <span className="text-amber-600">⚠️</span>
                        <div>
                            <div className="text-xs font-semibold text-amber-700 uppercase tracking-wide">SKU immuable</div>
                            <div className="font-mono font-bold text-indigo-700 text-sm">{variant!.sku}</div>
                            <div className="text-xs text-amber-600 mt-0.5">
                                Changer le SKU briserait la traçabilité du stock.
                            </div>
                        </div>
                    </div>
                )}

                {/* Produit — uniquement en création */}
                {!isEdit ? (
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                            Produit <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={productId}
                            onChange={e => setProductId(e.target.value)}
                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        >
                            <option value="">— Choisir un produit —</option>
                            {products.map(p => (
                                <option key={p.id} value={p.id}>
                                    {p.name}{p.perishable ? " 🕐" : ""}
                                </option>
                            ))}
                        </select>
                    </div>
                ) : (
                    <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl">
                        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">Produit</div>
                        <div className="text-sm text-gray-700 font-medium">{variant!.productName}</div>
                    </div>
                )}

                {/* Nom complet */}
                <Input
                    label="Nom complet"
                    value={completeName}
                    onChange={setCompleteName}
                    required={!isEdit}
                    placeholder="Ex : Yaourt Nature 125g Danone"
                    hint="Nom affiché aux vendeurs (marque, contenance, variété…)"
                />

                {/* Toggle actif — uniquement en édition */}
                {isEdit && (
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <div>
                            <div className="text-sm font-semibold text-gray-700">Statut de la variante</div>
                            <div className="text-xs text-gray-400 mt-0.5">
                                {active ? "Active — disponible en stock" : "Désactivée — masquée des vendeurs"}
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setActive(v => !v)}
                            className={`relative w-11 h-6 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
                                active ? "bg-indigo-500" : "bg-gray-300"
                            }`}
                        >
                            <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                                active ? "translate-x-5" : ""
                            }`} />
                        </button>
                    </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 justify-end pt-1">
                    <Button label="Annuler" variant="secondary" onClick={onClose} />
                    <Button
                        label={saving ? "Sauvegarde…" : isEdit ? "Sauvegarder" : "Créer la variante"}
                        loading={saving}
                        onClick={handleSubmit}
                    />
                </div>
            </div>
        </Modal>
    );
}
