import { useState, useCallback } from "react";
import type {
    TransactionType,
    CreateTransactionLineRequest,
    VariantSearchResult,
   // Warehouse,
} from "../types";

/**
 * Hook qui gère l'état du formulaire de création de transaction.
 *
 * Sépare la logique d'état du composant UI.
 * Chaque étape du wizard est représentée dans ce hook.
 */

export type FormStep = "type" | "partner" | "lines" | "review";

export interface LineFormState {
    // Données de la variante sélectionnée (enrichissement UI)
    variant:      VariantSearchResult | null;
    warehouseId:  string;
    quantity:     string;
    unitPrice:    string;   // PURCHASE uniquement
    taxRate:      string;   // PURCHASE uniquement
}

export function useTransactionForm(txType: TransactionType) {

    const [step,        setStep]        = useState<FormStep>("partner");
    const [partnerName, setPartnerName] = useState("");
    const [notes,       setNotes]       = useState("");
    const [lines,       setLines]       = useState<LineFormState[]>([]);

    /** Ajoute une ligne vide au formulaire. */
    const addLine = useCallback(() => {
        setLines(prev => [...prev, {
            variant:     null,
            warehouseId: "",
            quantity:    "1",
            unitPrice:   "",
            taxRate:     "0.20",
        }]);
    }, []);

    /** Met à jour une ligne par son index. */
    const updateLine = useCallback((index: number, patch: Partial<LineFormState>) => {
        setLines(prev => prev.map((l, i) => i === index ? { ...l, ...patch } : l));
    }, []);

    /** Supprime une ligne par son index. */
    const removeLine = useCallback((index: number) => {
        setLines(prev => prev.filter((_, i) => i !== index));
    }, []);

    /**
     * Valide le formulaire et retourne les erreurs par champ.
     * Retourne un objet vide si tout est valide.
     */
    const validate = useCallback((): Record<string, string> => {
        const errors: Record<string, string> = {};

        if (!partnerName.trim()) {
            errors.partnerName = "Le nom du partenaire est obligatoire.";
        }
        if (lines.length === 0) {
            errors.lines = "Au moins une ligne est requise.";
        }

        lines.forEach((line, i) => {
            if (!line.variant) {
                errors[`lines[${i}].variant`] = "Sélectionnez une variante.";
            }
            const qty = parseInt(line.quantity);
            if (isNaN(qty) || qty <= 0) {
                errors[`lines[${i}].quantity`] = "Quantité invalide (>= 1).";
            }
            if (txType === "PURCHASE") {
                if (!line.warehouseId) {
                    errors[`lines[${i}].warehouseId`] = "Entrepôt obligatoire pour un achat.";
                }
                const price = parseFloat(line.unitPrice);
                if (isNaN(price) || price <= 0) {
                    errors[`lines[${i}].unitPrice`] = "Prix obligatoire (> 0).";
                }
            }
        });

        return errors;
    }, [partnerName, lines, txType]);

    /**
     * Construit le payload final pour l'API.
     * Appelé uniquement après validation réussie.
     */
    const buildPayload = useCallback((): {
        partnerName: string;
        notes:       string | undefined;
        lines:       CreateTransactionLineRequest[];
    } => ({
        partnerName: partnerName.trim(),
        notes:       notes.trim() || undefined,
        lines: lines.map(l => ({
            variantId:   l.variant!.variantId,
            warehouseId: l.warehouseId || undefined,
            quantity:    parseInt(l.quantity),
            unitPrice:   txType === "PURCHASE" ? parseFloat(l.unitPrice) : undefined,
            taxRate:     txType === "PURCHASE" ? parseFloat(l.taxRate)   : undefined,
        })),
    }), [partnerName, notes, lines, txType]);

    return {
        step, setStep,
        partnerName, setPartnerName,
        notes, setNotes,
        lines,
        addLine, updateLine, removeLine,
        validate, buildPayload,
    };
}