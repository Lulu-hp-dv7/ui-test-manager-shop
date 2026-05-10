import type { TransactionStatus, TransactionType } from "../types";

/**
 * Métadonnées d'affichage pour les statuts de transaction.
 * Centralise les couleurs, labels et icônes en un seul endroit.
 * Le frontend n'a jamais à écrire de if/else sur les statuts.
 */
export const TX_STATUS_META: Record<
    TransactionStatus,
    { label: string; badge: string; icon: string; description: string }
> = {
    DRAFT: {
        label:       "Brouillon",
        badge:       "bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-slate-300 border-gray-200 dark:border-slate-600",
        icon:        "✏️",
        description: "Transaction en cours de saisie — stock non modifié",
    },
    CONFIRMED: {
        label:       "Confirmée",
        badge:       "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800",
        icon:        "✅",
        description: "En attente de traitement — stock non encore modifié",
    },
    COMPLETED: {
        label:       "Complétée",
        badge:       "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border-green-200 dark:border-green-800",
        icon:        "🎉",
        description: "Mouvements de stock effectués",
    },
    CANCELLED: {
        label:       "Annulée",
        badge:       "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800",
        icon:        "❌",
        description: "Transaction annulée — aucun impact sur le stock",
    },
};

/** Métadonnées des types de transaction. */
export const TX_TYPE_META: Record<
    TransactionType,
    { label: string; icon: string; color: string }
> = {
    SALE: {
        label: "Vente",
        icon:  "🛒",
        color: "text-green-700 dark:text-green-400",
    },
    PURCHASE: {
        label: "Achat",
        icon:  "📦",
        color: "text-blue-700 dark:text-blue-400",
    },
};