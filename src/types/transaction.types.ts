import type { TransactionType, TransactionStatus } from "./shared.types";

/**
 * Résumé d'une transaction pour la liste paginée.
 * Sans les lignes — chargées uniquement sur le détail.
 *
 * canConfirm / canCancel : flags calculés côté serveur.
 * Le frontend n'a pas à réimplémenter les règles métier.
 */
export interface TransactionSummary {
    id:          string;
    type:        TransactionType;
    status:      TransactionStatus;
    partnerName: string;
    lineCount:   number;
    totalAmount: number;
    createdAt:   string;
    completedAt: string | null;
    canConfirm:  boolean;
    canCancel:   boolean;
}

/**
 * Transaction complète avec ses lignes.
 * Retournée par GET /transactions/{id}.
 */
export interface TransactionDetail extends TransactionSummary {
    notes: string | null;
    lines: TransactionLineDetail[];
}

/** Ligne de transaction dans la réponse détail. */
export interface TransactionLineDetail {
    id:        string;
    variantId: string;
    unitPrice: number;
    taxRate:   number;
    quantity:  number;
    lineTotal: number;
}

/** Corps de la requête de création. */
export interface CreateTransactionRequest {
    type:        TransactionType;
    partnerName: string;
    notes?:      string;
    lines:       CreateTransactionLineRequest[];
}

/** Ligne dans la requête de création. */
export interface CreateTransactionLineRequest {
    variantId:    string;
    warehouseId?: string;   // obligatoire pour PURCHASE
    quantity:     number;
    unitPrice?:   number;   // obligatoire pour PURCHASE, ignoré pour SALE
    taxRate?:     number;   // optionnel pour PURCHASE
}