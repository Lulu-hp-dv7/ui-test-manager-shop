import { useState, useEffect, useCallback } from "react";
import {
    Button, Card, Spinner, Empty, Pagination,
} from "../../../components/ui";
import { TransactionStatusBadge } from "../components/TransactionStatusBadge";
import { TransactionTypeBadge }   from "../components/TransactionTypeBadge";
import { TransactionAmountDisplay } from "../components/TransactionAmountDisplay";
import { useApi }        from "../../../hooks/useApi";
import { usePagination } from "../../../hooks/usePagination";

import { formatDate } from "../../../utils/format";
import type {
    AuthState, TransactionSummary,
    TransactionType, TransactionStatus,
} from "../../../types";
import {cancelTransaction, confirmTransaction, getTransactions} from "../../../api/transaction.ts";
import type {ToastType} from "../../../hooks/useToast.ts";

interface TransactionsListProps {
    auth:              AuthState;
    onViewDetail:      (id: string) => void;
    onCreateSale:      () => void;
    onCreatePurchase:  () => void;
    notify:            (msg: string, type?: ToastType) => void;
}

// Valeurs initiales des filtres
const DEFAULT_FILTERS = {
    type:    "" as TransactionType | "",
    status:  "" as TransactionStatus | "",
    partner: "",
    from:    "",
    to:      "",
};

export function TransactionsList({
                                     auth, onViewDetail, onCreateSale, onCreatePurchase, notify,
                                 }: TransactionsListProps) {
    const [items,   setItems]   = useState<TransactionSummary[]>([]);
    const [filters, setFilters] = useState(DEFAULT_FILTERS);

    const { page, totalPages, size, goToPage, updateFromResponse, reset } =
        usePagination(20);

    const { execute: fetchList,   loading }   = useApi(getTransactions);
    const { execute: doConfirm,   loading: confirming } = useApi(confirmTransaction);
    const { execute: doCancel,    loading: cancelling } = useApi(cancelTransaction);

    // Indique quelle ligne est en train d'être traitée (pour les boutons)
    const [processingId, setProcessingId] = useState<string | null>(null);

    const load = useCallback(async (p = page) => {
        const result = await fetchList({
            type:    filters.type    || undefined,
            status:  filters.status  || undefined,
            partner: filters.partner || undefined,
            from:    filters.from    || undefined,
            to:      filters.to      || undefined,
            page:    p,
            size,
        });
        if (result) {
            setItems(result.content);
            updateFromResponse(result.totalPages);
        }
    }, [page, size, filters, fetchList, updateFromResponse]);

    useEffect(() => { load(); }, [page]);

    const applyFilters = () => { reset(); load(0); };
    const resetFilters = () => {
        setFilters(DEFAULT_FILTERS);
        reset();
        setTimeout(() => load(0), 0);
    };

    // ── Actions inline (confirmer / annuler depuis la liste) ─────────────────
    const handleConfirm = async (tx: TransactionSummary) => {
        setProcessingId(tx.id);
        const result = await doConfirm(tx.id);
        setProcessingId(null);
        if (!result) {
            notify("Erreur lors de la confirmation.", "error");
            return;
        }
        notify("Transaction confirmée — mouvements de stock créés !", "success");
        load(page);
    };

    const handleCancel = async (tx: TransactionSummary) => {
        setProcessingId(tx.id);
        const result = await doCancel(tx.id);
        setProcessingId(null);
        if (!result) {
            notify("Impossible d'annuler cette transaction.", "error");
            return;
        }
        notify("Transaction annulée.", "warning");
        load(page);
    };

    // ── Résumé compteurs ─────────────────────────────────────────────────────
    const draftCount     = items.filter(t => t.status === "DRAFT").length;
    const completedCount = items.filter(t => t.status === "COMPLETED").length;

    return (
        <div className="space-y-4">

            {/* ── Boutons de création ──────────────────────────────────────── */}
            <div className="flex flex-wrap gap-3 items-center justify-between">
                <div className="flex gap-2 text-xs text-gray-400 dark:text-slate-500">
                    {draftCount > 0 && (
                        <span className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-2 py-1 rounded-lg">
                            {draftCount} brouillon(s)
                        </span>
                    )}
                    {completedCount > 0 && (
                        <span className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-2 py-1 rounded-lg">
                            {completedCount} complétée(s) sur cette page
                        </span>
                    )}
                </div>
                <div className="flex gap-2">
                    <Button label="Nouvelle vente"  icon="🛒" onClick={onCreateSale} />
                    <Button label="Nouvel achat" icon="📦" variant="secondary"
                            onClick={onCreatePurchase} />
                </div>
            </div>

            {/* ── Filtres ──────────────────────────────────────────────────── */}
            <Card className="p-4">
                <div className="flex flex-wrap gap-3 items-end">

                    {/* Filtre type */}
                    <div className="min-w-32">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                            Type
                        </label>
                        <select
                            value={filters.type}
                            onChange={e => setFilters(f => ({
                                ...f, type: e.target.value as TransactionType | ""
                            }))}
                            className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        >
                            <option value="">Tous</option>
                            <option value="SALE">🛒 Vente</option>
                            <option value="PURCHASE">📦 Achat</option>
                        </select>
                    </div>

                    {/* Filtre statut */}
                    <div className="min-w-36">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                            Statut
                        </label>
                        <select
                            value={filters.status}
                            onChange={e => setFilters(f => ({
                                ...f, status: e.target.value as TransactionStatus | ""
                            }))}
                            className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        >
                            <option value="">Tous</option>
                            <option value="DRAFT">✏️ Brouillon</option>
                            <option value="CONFIRMED">✅ Confirmée</option>
                            <option value="COMPLETED">🎉 Complétée</option>
                            <option value="CANCELLED">❌ Annulée</option>
                        </select>
                    </div>

                    {/* Filtre partenaire */}
                    <div className="flex-1 min-w-40">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                            Partenaire
                        </label>
                        <input
                            value={filters.partner}
                            onChange={e => setFilters(f => ({ ...f, partner: e.target.value }))}
                            onKeyDown={e => e.key === "Enter" && applyFilters()}
                            placeholder="Nom client ou fournisseur…"
                            className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        />
                    </div>

                    {/* Filtres dates */}
                    <div className="min-w-36">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                            Du
                        </label>
                        <input
                            type="date"
                            value={filters.from ? filters.from.slice(0, 10) : ""}
                            onChange={e => setFilters(f => ({
                                ...f, from: e.target.value
                                    ? e.target.value + "T00:00:00" : ""
                            }))}
                            className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        />
                    </div>
                    <div className="min-w-36">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                            Au
                        </label>
                        <input
                            type="date"
                            value={filters.to ? filters.to.slice(0, 10) : ""}
                            onChange={e => setFilters(f => ({
                                ...f, to: e.target.value
                                    ? e.target.value + "T23:59:59" : ""
                            }))}
                            className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        />
                    </div>

                    <div className="flex gap-2">
                        <Button label="Filtrer" variant="secondary" icon="🔍"
                                onClick={applyFilters} />
                        <Button label="Reset" variant="ghost" onClick={resetFilters} />
                    </div>
                </div>
            </Card>

            {/* ── Tableau ──────────────────────────────────────────────────── */}
            {loading ? <Spinner /> : items.length === 0
                ? (
                    <Empty
                        icon="💰"
                        message="Aucune transaction — créez une vente ou un achat."
                    />
                ) : (
                    <Card>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                <tr className="border-b border-gray-100 dark:border-slate-800">
                                    {["Type", "Partenaire", "Lignes", "Montant TTC",
                                        "Statut", "Date", "Actions"].map(h => (
                                        <th key={h} className="
                                                text-left px-4 py-3
                                                text-xs font-semibold
                                                text-gray-400 dark:text-slate-500
                                                uppercase tracking-wide
                                            ">{h}</th>
                                    ))}
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-slate-800">
                                {items.map(tx => (
                                    <TransactionRow
                                        key={tx.id}
                                        tx={tx}
                                        isProcessing={processingId === tx.id}
                                        onView={() => onViewDetail(tx.id)}
                                        onConfirm={() => handleConfirm(tx)}
                                        onCancel={() => handleCancel(tx)}
                                    />
                                ))}
                                </tbody>
                            </table>
                        </div>
                        <Pagination
                            page={page}
                            totalPages={totalPages}
                            onChange={goToPage}
                        />
                    </Card>
                )
            }
        </div>
    );
}

// ── Ligne de tableau ──────────────────────────────────────────────────────────

interface RowProps {
    tx:           TransactionSummary;
    isProcessing: boolean;
    onView:       () => void;
    onConfirm:    () => void;
    onCancel:     () => void;
}

function TransactionRow({ tx, isProcessing, onView, onConfirm, onCancel }: RowProps) {
    return (
        <tr className={`
            hover:bg-gray-50/50 dark:hover:bg-slate-800/50 transition-colors
            ${tx.status === "CANCELLED" ? "opacity-60" : ""}
        `}>
            {/* Type */}
            <td className="px-4 py-3.5">
                <TransactionTypeBadge type={tx.type} />
            </td>

            {/* Partenaire */}
            <td className="px-4 py-3.5">
                <div className="font-medium text-gray-800 dark:text-slate-200 truncate max-w-[180px]">
                    {tx.partnerName}
                </div>
                <div className="text-xs text-gray-400 dark:text-slate-500 font-mono">
                    {tx.id.slice(0, 8)}…
                </div>
            </td>

            {/* Nombre de lignes */}
            <td className="px-4 py-3.5 text-center">
                <span className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 px-2 py-0.5 rounded-full font-medium">
                    {tx.lineCount} ligne{tx.lineCount > 1 ? "s" : ""}
                </span>
            </td>

            {/* Montant */}
            <td className="px-4 py-3.5">
                <TransactionAmountDisplay amount={tx.totalAmount} size="sm" />
            </td>

            {/* Statut */}
            <td className="px-4 py-3.5">
                <TransactionStatusBadge status={tx.status} />
            </td>

            {/* Date */}
            <td className="px-4 py-3.5 text-xs text-gray-400 dark:text-slate-500">
                <div>{formatDate(tx.createdAt)}</div>
                {tx.completedAt && (
                    <div className="text-green-600 dark:text-green-400">
                        ✓ {formatDate(tx.completedAt)}
                    </div>
                )}
            </td>

            {/* Actions */}
            <td className="px-4 py-3.5">
                <div className="flex gap-1 flex-wrap">
                    {/* Voir le détail */}
                    <Button
                        label="Détail"
                        variant="ghost"
                        small
                        onClick={onView}
                    />

                    {/* Confirmer — uniquement si canConfirm (flag serveur) */}
                    {tx.canConfirm && (
                        <Button
                            label={isProcessing ? "…" : "Valider"}
                            variant="success"
                            small
                            loading={isProcessing}
                            onClick={onConfirm}
                            title="Déclenche les mouvements de stock"
                        />
                    )}

                    {/* Annuler — uniquement si canCancel (flag serveur) */}
                    {tx.canCancel && (
                        <Button
                            label={isProcessing ? "…" : "Annuler"}
                            variant="danger"
                            small
                            loading={isProcessing}
                            onClick={onCancel}
                        />
                    )}
                </div>
            </td>
        </tr>
    );
}