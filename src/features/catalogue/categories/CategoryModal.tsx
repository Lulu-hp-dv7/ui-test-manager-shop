import { useState, useEffect } from "react";
import { Modal, Input, Button } from "../../../components/ui";
import type { Category, CreateCategoryRequest, UpdateCategoryRequest } from "../../../types";

interface CategoryModalProps {
    /**
     * Si "category" est fourni → mode EDIT (formulaire pré-rempli).
     * Si null → mode CREATE (formulaire vide).
     */
    category: Category | null;
    onSave:   (data: CreateCategoryRequest | UpdateCategoryRequest) => Promise<void>;
    onClose:  () => void;
    saving:   boolean;
}

export function CategoryModal({ category, onSave, onClose, saving }: CategoryModalProps) {
    const isEdit = category !== null;

    const [name,       setName]       = useState(category?.name       ?? "");
    const [delayAlert, setDelayAlert] = useState(String(category?.delayAlert ?? 0));

    // Si la catégorie change (ex: on ouvre une autre), reset le formulaire
    useEffect(() => {
        setName(category?.name ?? "");
        setDelayAlert(String(category?.delayAlert ?? 0));
    }, [category]);

    const handleSubmit = () => {
        const data = {
            name:       name.trim() || undefined,
            delayAlert: Number(delayAlert),
        };
        // En mode CREATE, name est obligatoire
        if (!isEdit && !name.trim()) return;
        onSave(isEdit ? data : { name: name.trim(), delayAlert: Number(delayAlert) });
    };

    return (
        <Modal
            title={isEdit ? "Modifier la catégorie" : "Nouvelle catégorie"}
            subtitle={isEdit ? `ID : ${category!.id}` : "Les champs * sont obligatoires"}
            onClose={onClose}
        >
            <div className="space-y-4">
                <Input
                    label="Nom de la catégorie"
                    value={name}
                    onChange={setName}
                    required={!isEdit}
                    placeholder="Ex : Crémerie, Électronique..."
                />
                <Input
                    label="Délai d'alerte (jours)"
                    value={delayAlert}
                    onChange={setDelayAlert}
                    type="number"
                    hint="0 = aucune alerte (non périssable). > 0 = alerte péremption active."
                />

                {/* Aperçu du comportement en temps réel */}
                <div className={`rounded-xl p-3 text-xs border
          ${Number(delayAlert) > 0
                    ? "bg-orange-50 text-orange-700 border-orange-100"
                    : "bg-gray-50 text-gray-500 border-gray-100"}`}>
                    {Number(delayAlert) > 0
                        ? `⏰ Les produits de cette catégorie seront périssables — alerte J-${delayAlert}`
                        : "✓ Catégorie non périssable — aucune alerte de péremption"}
                </div>

                <div className="flex gap-2 justify-end pt-2">
                    <Button label="Annuler" variant="secondary" onClick={onClose} />
                    <Button
                        label={saving ? "Sauvegarde..." : isEdit ? "Sauvegarder" : "Créer"}
                        loading={saving}
                        onClick={handleSubmit}
                    />
                </div>
            </div>
        </Modal>
    );
}
