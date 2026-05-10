import { useState } from "react";
import { ToastContainer }          from "../../components/ui";
import { useToast }                from "../../hooks/useToast";
import { TransactionsList }        from "./list/TransactionsList";
import { TransactionDetail }       from "./detail/TransactionDetail";
import { TransactionCreateWizard } from "./create/TransactionCreateWizard";
import type { AuthState, TransactionType } from "../../types";

/**
 * Vue principale du module Transactions.
 *
 * Navigation interne (sans React Router) :
 *   "list"   → liste paginée avec filtres
 *   "detail" → détail complet d'une transaction
 *   "create" → wizard de création
 */
type InternalView =
    | { kind: "list" }
    | { kind: "detail";  id: string }
    | { kind: "create";  txType: TransactionType };

interface TransactionsViewProps { auth: AuthState; }

export function TransactionsView({ auth }: TransactionsViewProps) {
    const [view,    setView]    = useState<InternalView>({ kind: "list" });
    const { toasts, notify, dismiss } = useToast();

    // Navigation interne
    const goList   = ()                         => setView({ kind: "list" });
    const goDetail = (id: string)               => setView({ kind: "detail", id });
    const goCreate = (txType: TransactionType)  => setView({ kind: "create", txType });

    return (
        <div className="space-y-5">
            <ToastContainer toasts={toasts} onDismiss={dismiss} />

            {/* En-tête contextuel */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                        {view.kind === "list"   && "Transactions"}
                        {view.kind === "detail" && "Détail de la transaction"}
                        {view.kind === "create" && (
                            view.txType === "SALE" ? "Nouvelle vente" : "Nouvel achat"
                        )}
                    </h2>
                    <p className="text-sm text-gray-400 dark:text-slate-400 mt-0.5">
                        {view.kind === "list" && "Ventes · Achats · Historique"}
                        {view.kind === "create" && view.txType === "SALE" &&
                            "Prix capturé automatiquement · FEFO appliqué à la confirmation"}
                        {view.kind === "create" && view.txType === "PURCHASE" &&
                            "Nouveau lot de stock créé à la confirmation"}
                    </p>
                </div>

                {/* Bouton retour */}
                {view.kind !== "list" && (
                    <button onClick={goList}
                            className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                        ← Retour à la liste
                    </button>
                )}
            </div>

            {/* Contenu selon la vue */}
            {view.kind === "list" && (
                <TransactionsList
                    auth={auth}
                    onViewDetail={goDetail}
                    onCreateSale={() => goCreate("SALE")}
                    onCreatePurchase={() => goCreate("PURCHASE")}
                    notify={notify}
                />
            )}

            {view.kind === "detail" && (
                <TransactionDetail
                    id={view.id}
                    auth={auth}
                    onBack={goList}
                    notify={notify}
                />
            )}

            {view.kind === "create" && (
                <TransactionCreateWizard
                    txType={view.txType}
                    auth={auth}
                    onSuccess={(id) => {
                        notify(
                            view.txType === "SALE"
                                ? "Vente créée ! Confirmez pour déduire le stock."
                                : "Achat créé ! Confirmez pour créer les lots.",
                            "success"
                        );
                        goDetail(id);
                    }}
                    onCancel={goList}
                    notify={notify}
                />
            )}
        </div>
    );
}