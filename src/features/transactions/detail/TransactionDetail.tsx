import { useState, useEffect } from "react";
import { Card, Spinner, Button } from "../../../components/ui";
import { TransactionStatusBadge }   from "../components/TransactionStatusBadge";
import { TransactionTypeBadge }     from "../components/TransactionTypeBadge";
import { TransactionAmountDisplay } from "../components/TransactionAmountDisplay";
import { useApi }      from "../../../hooks/useApi";
import { formatDate, formatPrice } from "../../../utils/format";
import { TX_STATUS_META }          from "../../../constants";
import type { AuthState, TransactionDetail as TxDetail } from "../../../types";
import type {ToastType} from "../../../hooks/useToast.ts";
import {cancelTransaction, confirmTransaction, getTransactionById} from "../../../api/transaction.ts";

interface Props {
    id:     string;
    auth:   AuthState;
    onBack: () => void;
    notify: (msg: string, type?: ToastType) => void;
}

export function TransactionDetail({ id, auth: _auth, notify }: Props) {
    const [tx, setTx] = useState<TxDetail | null>(null);

    const { execute: fetchDetail, loading }         = useApi(getTransactionById);
    const { execute: doConfirm,  loading: confirming } = useApi(confirmTransaction);
    const { execute: doCancel,   loading: cancelling  } = useApi(cancelTransaction);

    useEffect(() => {
        fetchDetail(id).then(r => { if (r) setTx(r); });
    }, [id]);

    const handleConfirm = async () => {
        const result = await doConfirm(id);
        if (!result) { notify("Erreur lors de la confirmation.", "error"); return; }
        setTx(result);
        notify("Transaction confirmée — mouvements de stock créés !", "success");
    };

    const handleCancel = async () => {
        const result = await doCancel(id);
        if (!result) { notify("Impossible d'annuler.", "error"); return; }
        setTx(result);
        notify("Transaction annulée.", "warning");
    };

    if (loading && !tx) return <Spinner />;
    if (!tx) return null;

    const statusMeta = TX_STATUS_META[tx.status];

    return (
        <div className="space-y-5 max-w-3xl">

            {/* ── En-tête ──────────────────────────────────────────────────── */}
            <Card className="p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 flex-wrap">
                            <TransactionTypeBadge type={tx.type} />
                            <TransactionStatusBadge status={tx.status} />
                        </div>
                        <div className="font-bold text-xl text-gray-800 dark:text-slate-200">
                            {tx.partnerName}
                        </div>
                        <div className="text-xs text-gray-400 dark:text-slate-500 font-mono">
                            ID : {tx.id}
                        </div>
                        {tx.notes && (
                            <div className="text-sm text-gray-500 dark:text-slate-400 italic">
                                💬 {tx.notes}
                            </div>
                        )}
                    </div>

                    {/* Montant total */}
                    <div className="text-right">
                        <TransactionAmountDisplay amount={tx.totalAmount} size="lg" />
                        <div className="text-xs text-gray-400 dark:text-slate-500 mt-1">
                            {tx.lines.length} ligne{tx.lines.length > 1 ? "s" : ""}
                        </div>
                    </div>
                </div>

                {/* Informations temporelles */}
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-700
                                grid grid-cols-2 gap-4 text-xs text-gray-400 dark:text-slate-500">
                    <div>
                        <span className="font-semibold uppercase tracking-wide">Créée le</span>
                        <div className="mt-0.5 text-gray-600 dark:text-slate-300">
                            {formatDate(tx.createdAt)}
                        </div>
                    </div>
                    {tx.completedAt && (
                        <div>
                            <span className="font-semibold uppercase tracking-wide">Complétée le</span>
                            <div className="mt-0.5 text-green-600 dark:text-green-400">
                                {formatDate(tx.completedAt)}
                            </div>
                        </div>
                    )}
                </div>

                {/* Explication du statut */}
                <div className={`
                    mt-4 p-3 rounded-xl text-xs border
                    ${statusMeta.badge}
                `}>
                    {statusMeta.icon} {statusMeta.description}
                </div>

                {/* Boutons d'action — guidés par les flags serveur */}
                {(tx.canConfirm || tx.canCancel) && (
                    <div className="mt-4 flex gap-2 justify-end">
                        {tx.canCancel && (
                            <Button
                                label={cancelling ? "Annulation…" : "Annuler la transaction"}
                                variant="danger"
                                loading={cancelling}
                                onClick={handleCancel}
                            />
                        )}
                        {tx.canConfirm && (
                            <Button
                                label={confirming ? "Confirmation…" : "✅ Confirmer & traiter le stock"}
                                loading={confirming}
                                onClick={handleConfirm}
                            />
                        )}
                    </div>
                )}
            </Card>

            {/* ── Lignes de transaction ─────────────────────────────────────── */}
            <Card>
                <div className="p-5 border-b border-gray-100 dark:border-slate-700">
                    <h3 className="font-bold text-gray-700 dark:text-slate-200">
                        Lignes de transaction
                    </h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                        <tr className="border-b border-gray-100 dark:border-slate-800">
                            {["Variante (SKU)", "Quantité", "Prix HT", "TVA", "Total TTC"].map(h => (
                                <th key={h} className="
                                        text-left px-5 py-3
                                        text-xs font-semibold
                                        text-gray-400 dark:text-slate-500
                                        uppercase tracking-wide
                                    ">{h}</th>
                            ))}
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-slate-800">
                        {tx.lines.map((line, i) => (
                            <tr key={line.id ?? i}
                                className="hover:bg-gray-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                {/* Variante */}
                                <td className="px-5 py-3.5">
                                    <div className="font-mono text-xs text-indigo-700 dark:text-indigo-400 font-bold">
                                        {line.variantId.slice(0, 8)}…
                                    </div>
                                </td>

                                {/* Quantité */}
                                <td className="px-5 py-3.5">
                                        <span className="font-bold text-gray-800 dark:text-slate-200">
                                            {line.quantity}
                                        </span>
                                    <span className="text-xs text-gray-400 ml-1">u.</span>
                                </td>

                                {/* Prix HT */}
                                <td className="px-5 py-3.5 text-gray-600 dark:text-slate-300">
                                    {formatPrice(line.unitPrice)}
                                </td>

                                {/* TVA */}
                                <td className="px-5 py-3.5 text-gray-500 dark:text-slate-400">
                                    {(line.taxRate * 100).toFixed(1)}%
                                </td>

                                {/* Total TTC */}
                                <td className="px-5 py-3.5">
                                        <span className="font-bold text-gray-800 dark:text-slate-200">
                                            {formatPrice(line.lineTotal)}
                                        </span>
                                </td>
                            </tr>
                        ))}
                        </tbody>

                        {/* Total général */}
                        <tfoot>
                        <tr className="border-t-2 border-gray-200 dark:border-slate-700">
                            <td colSpan={4} className="px-5 py-3.5 text-right font-semibold
                                                            text-gray-600 dark:text-slate-300 text-sm">
                                Total TTC
                            </td>
                            <td className="px-5 py-3.5">
                                <TransactionAmountDisplay
                                    amount={tx.totalAmount}
                                    size="md"
                                />
                            </td>
                        </tr>
                        </tfoot>
                    </table>
                </div>
            </Card>
        </div>
    );
}