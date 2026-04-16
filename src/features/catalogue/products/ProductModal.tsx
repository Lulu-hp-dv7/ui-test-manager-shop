import { useState, useEffect } from "react";
import { Modal, Input, Button } from "../../../components/ui";
import type {
    Category,
    Product,
    CreateProductRequest,
    UpdateProductRequest,
} from "../../../types/catalogue.types";

interface ProductModalProps {
    product:    Product | null;           // null = mode création
    categories: Category[];               // liste pour le sélecteur
    onSave:     (data: CreateProductRequest | UpdateProductRequest) => Promise<void>;
    onClose:    () => void;
    saving:     boolean;
}

export function ProductModal({
                                 product, categories, onSave, onClose, saving,
                             }: ProductModalProps) {
    const isEdit = product !== null;

    const [name,       setName]       = useState(product?.name       ?? "");
    const [categoryId, setCategoryId] = useState(product?.categoryId ?? categories[0]?.id ?? "");
    const [active,     setActive]     = useState(product?.active     ?? true);

    // Reset si on switch entre deux produits différents
    useEffect(() => {
        setName(product?.name       ?? "");
        setCategoryId(product?.categoryId ?? categories[0]?.id ?? "");
        setActive(product?.active   ?? true);
    }, [product, categories]);

    // Catégorie sélectionnée — pour l'aperçu périssable
    const selectedCat = categories.find(c => c.id === categoryId);
    const willBePerishable = (selectedCat?.delayAlert ?? 0) > 0;

    const handleSubmit = () => {
        if (!isEdit) {
            // Création : name + categoryId obligatoires
            if (!name.trim() || !categoryId) return;
            onSave({ name: name.trim(), categoryId } satisfies CreateProductRequest);
        } else {
            // Édition : on envoie seulement les champs modifiables
            const patch: UpdateProductRequest = {};
            if (name.trim() && name.trim() !== product!.name) patch.name = name.trim();
            patch.active = active;
            onSave(patch);
        }
    };

    return (
        <Modal
            title={isEdit ? "Modifier le produit" : "Nouveau produit"}
            subtitle={isEdit ? `SKU·ID : ${product!.id.slice(0, 8)}…` : "Les champs * sont obligatoires"}
            onClose={onClose}
        >
            <div className="space-y-4">

                {/* Nom */}
                <Input
                    label="Nom du produit"
                    value={name}
                    onChange={setName}
                    required
                    placeholder="Ex : Yaourt Nature, Clavier Mécanique…"
                />

                {/* Catégorie — uniquement en création (immuable après) */}
                {!isEdit ? (
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                            Catégorie <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={categoryId}
                            onChange={e => setCategoryId(e.target.value)}
                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        >
                            <option value="">— Choisir une catégorie —</option>
                            {categories.map(c => (
                                <option key={c.id} value={c.id}>
                                    {c.name}{c.delayAlert > 0 ? ` (alerte J-${c.delayAlert})` : " (non périssable)"}
                                </option>
                            ))}
                        </select>

                        {/* Aperçu dynamique isPerishable */}
                        {categoryId && (
                            <div className={`mt-2 rounded-xl px-3 py-2 text-xs border ${
                                willBePerishable
                                    ? "bg-orange-50 text-orange-700 border-orange-100"
                                    : "bg-gray-50 text-gray-500 border-gray-100"
                            }`}>
                                {willBePerishable
                                    ? `🕐 Ce produit sera marqué périssable — alerte J-${selectedCat?.delayAlert}`
                                    : "✓ Produit non périssable — aucune gestion de péremption"}
                                <p className="mt-1 opacity-75">
                                    La catégorie ne peut pas être changée après création.
                                </p>
                            </div>
                        )}
                    </div>
                ) : (
                    // En édition : afficher la catégorie en lecture seule
                    <div className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-500">
                        <span className="text-xs font-semibold uppercase tracking-wide text-gray-400 block mb-0.5">Catégorie</span>
                        {categories.find(c => c.id === product!.categoryId)?.name ?? product!.categoryId}
                        <span className="text-xs ml-2 text-gray-400">(immuable)</span>
                    </div>
                )}

                {/* Toggle actif — uniquement en édition */}
                {isEdit && (
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <div>
                            <div className="text-sm font-semibold text-gray-700">Statut du produit</div>
                            <div className="text-xs text-gray-400 mt-0.5">
                                {active ? "Le produit est visible et utilisable" : "Produit désactivé — invisible aux vendeurs"}
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setActive(v => !v)}
                            className={`relative w-11 h-6 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
                                active ? "bg-indigo-500" : "bg-gray-300"
                            }`}
                            aria-label="Activer/désactiver"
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
                        label={saving ? "Sauvegarde…" : isEdit ? "Sauvegarder" : "Créer le produit"}
                        loading={saving}
                        onClick={handleSubmit}
                    />
                </div>
            </div>
        </Modal>
    );
}
