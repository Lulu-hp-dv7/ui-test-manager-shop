import { useState, useCallback } from "react";
import { Card, Button } from "../../../components/ui";
import { useTransactionForm }    from "../../../hooks/useTransactionForm";
import { useApi }                from "../../../hooks/useApi";
import { getWarehouses }         from "../../../api/stock";
import { formatPrice }           from "../../../utils/format";
import { TX_TYPE_META }          from "../../../constants";
import type { AuthState, TransactionType, Warehouse } from "../../../types";
import type {ToastType} from "../../../hooks/useToast.ts";
import {LineForm} from "../transactions/create/LineForm.tsx";
import {createTransaction} from "../../../api/transaction.ts";

interface Props {
    txType:    TransactionType;
    auth:      AuthState;
    onSuccess: (id: string) => void;
    onCancel:  () => void;
    notify:    (msg: string, type?: ToastType) => void;
}

export function TransactionCreateWizard({
                                            txType, auth: _auth, onSuccess, onCancel, notify,
                                        }: Props) {
    const form = useTransactionForm(txType);
    const [errors,     setErrors]     = useState<Record<string, string>>({});
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [whLoaded,   setWhLoaded]   = useState(false);

    const { execute: doCreate,       loading: creating }  = useApi(createTransaction);
    const { execute: fetchWarehouses }                    = useApi(getWarehouses);

    // Charger les entrepôts une seule fois (nécessaire pour PURCHASE)
    const ensureWarehouses = useCallback(async () => {
        if (whLoaded) return;
        const result = await fetchWarehouses(0, 50);
        if (result) {
            setWarehouses(result.content.filter(w => w.active));
            setWhLoaded(true);
        }
    }, [whLoaded, fetchWarehouses]);

    // Ajouter une ligne et charger les entrepôts si besoin
    const handleAddLine = async () => {
        if (txType === "PURCHASE") await ensureWarehouses();
        form.addLine();
    };

    // ── Soumission ────────────────────────────────────────────────────────────
    const handleSubmit = async () => {
        const validationErrors = form.validate();
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            notify("Corrigez les erreurs avant de continuer.", "error");
            return;
        }

        const payload = form.buildPayload();
        const result  = await doCreate({ type: txType, ...payload });

        if (!result) {
            notify("Erreur lors de la création de la transaction.", "error");
            return;
        }

        onSuccess(result.id);
    };

    // ── Calcul du total prévisionnel ──────────────────────────────────────────
    // Pour SALE : on ne connaît pas encore le prix (capturé au moment de la requête)
    // Pour PURCHASE : on peut calculer depuis les champs du formulaire
    const estimatedTotal = txType === "PURCHASE"
        ? form.lines.reduce((sum, l) => {
            const qty   = parseInt(l.quantity)   || 0;
            const price = parseFloat(l.unitPrice) || 0;
            const tax   = parseFloat(l.taxRate)   || 0;
            return sum + qty * price * (1 + tax);
        }, 0)
        : null;

    const typeMeta = TX_TYPE_META[txType];

    return (
        <div className="space-y-5 max-w-2xl">

            {/* ── Informations générales ───────────────────────────────────── */}
            <Card className="p-5">
                <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300
                                     rounded-full text-xs flex items-center justify-center font-bold shrink-0">
                        1
                    </span>
                    Informations générales
                </h3>

                <div className="space-y-4">
                    {/* Nom du partenaire */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                            {txType === "SALE" ? "Client" : "Fournisseur"}
                            <span className="text-red-500 ml-0.5">*</span>
                        </label>
                        <input
                            value={form.partnerName}
                            onChange={e => form.setPartnerName(e.target.value)}
                            placeholder={txType === "SALE"
                                ? "Ex : Client Dupont, Épicerie du marché…"
                                : "Ex : Fournisseur Danone, Lactel…"}
                            className={`
                                w-full border rounded-xl px-3 py-2.5 text-sm
                                bg-gray-50 dark:bg-slate-800 dark:text-slate-100
                                focus:outline-none focus:ring-2 focus:ring-indigo-400
                                ${errors.partnerName
                                ? "border-red-300 dark:border-red-700"
                                : "border-gray-200 dark:border-slate-700"}
                            `}
                        />
                        {errors.partnerName && (
                            <p className="text-xs text-red-500 mt-1">{errors.partnerName}</p>
                        )}
                    </div>

                    {/* Notes */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                            Notes (optionnel)
                        </label>
                        <textarea
                            value={form.notes}
                            onChange={e => form.setNotes(e.target.value)}
                            placeholder={txType === "SALE"
                                ? "Bon de livraison, référence commande…"
                                : "Numéro BL, référence facture fournisseur…"}
                            rows={2}
                            className="
                                w-full border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm
                                bg-gray-50 dark:bg-slate-800 dark:text-slate-100
                                focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none
                            "
                        />
                    </div>

                    {/* Info contextuelle selon le type */}
                    <div className={`
                        rounded-xl p-3 text-xs border
                        ${txType === "SALE"
                        ? "bg-green-50 dark:bg-green-900/10 border-green-100 dark:border-green-800 text-green-700 dark:text-green-400"
                        : "bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-800 text-blue-700 dark:text-blue-400"}
                    `}>
                        {txType === "SALE" ? (
                            <>
                                🛒 <strong>Vente :</strong> le prix est capturé automatiquement
                                depuis le prix actif de chaque variante.
                                Le stock sera déduit selon la stratégie <strong>FEFO</strong> à la confirmation.
                            </>
                        ) : (
                            <>
                                📦 <strong>Achat :</strong> saisissez le prix d'achat HT pour chaque ligne.
                                Un nouveau lot de stock sera créé à la confirmation.
                            </>
                        )}
                    </div>
                </div>
            </Card>

            {/* ── Lignes de transaction ─────────────────────────────────────── */}
            <Card className="p-5">
                <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300
                                     rounded-full text-xs flex items-center justify-center font-bold shrink-0">
                        2
                    </span>
                    Lignes
                    {errors.lines && (
                        <span className="text-xs text-red-500 font-normal ml-2">
                            {errors.lines}
                        </span>
                    )}
                </h3>

                <div className="space-y-3">
                    {form.lines.map((line, i) => (
                        <LineForm
                            key={i}
                            index={i}
                            line={line}
                            txType={txType}
                            warehouses={warehouses}
                            errors={errors}
                            onChange={patch => form.updateLine(i, patch)}
                            onRemove={() => form.removeLine(i)}
                        />
                    ))}

                    {form.lines.length === 0 && (
                        <div className="text-center py-8 text-gray-400 dark:text-slate-500 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-xl">
                            <div className="text-3xl mb-2">{typeMeta.icon}</div>
                            <p className="text-sm">Aucune ligne — ajoutez une variante ci-dessous</p>
                        </div>
                    )}
                </div>

                <Button
                    label={`Ajouter une ligne ${typeMeta.icon}`}
                    variant="secondary"
                    icon="+"
                    className="mt-3 w-full"
                    onClick={handleAddLine}
                />
            </Card>

            {/* ── Récapitulatif ─────────────────────────────────────────────── */}
            {form.lines.length > 0 && (
                <Card className="p-5">
                    <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-3 flex items-center gap-2">
                        <span className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300
                                         rounded-full text-xs flex items-center justify-center font-bold shrink-0">
                            3
                        </span>
                        Récapitulatif
                    </h3>

                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between text-gray-600 dark:text-slate-300">
                            <span>Partenaire</span>
                            <span className="font-medium">
                                {form.partnerName || "—"}
                            </span>
                        </div>
                        <div className="flex justify-between text-gray-600 dark:text-slate-300">
                            <span>Nombre de lignes</span>
                            <span className="font-medium">{form.lines.length}</span>
                        </div>

                        {/* Total estimé — uniquement pour PURCHASE (prix connus) */}
                        {estimatedTotal !== null && estimatedTotal > 0 && (
                            <div className="flex justify-between font-bold text-gray-800 dark:text-slate-200 pt-2 border-t border-gray-100 dark:border-slate-700">
                                <span>Total estimé TTC</span>
                                <span>{formatPrice(estimatedTotal)}</span>
                            </div>
                        )}

                        {/* Pour SALE : mention du prix capturé auto */}
                        {txType === "SALE" && (
                            <div className="flex justify-between text-gray-400 dark:text-slate-500 pt-2 border-t border-gray-100 dark:border-slate-700 text-xs">
                                <span>Montant total</span>
                                <span>Calculé à la création (prix actifs)</span>
                            </div>
                        )}
                    </div>

                    {/* Rappel : la transaction est créée en DRAFT */}
                    <div className="mt-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800 rounded-xl p-3 text-xs text-amber-700 dark:text-amber-400">
                        ℹ️ La transaction sera créée en <strong>DRAFT</strong>.
                        Le stock ne sera modifié qu'après <strong>confirmation</strong>.
                    </div>
                </Card>
            )}

            {/* ── Boutons d'action ──────────────────────────────────────────── */}
            <div className="flex gap-3 justify-end pb-6">
                <Button
                    label="Annuler"
                    variant="secondary"
                    onClick={onCancel}
                    disabled={creating}
                />
                <Button
                    label={creating ? "Création…" : `Créer la ${typeMeta.label.toLowerCase()}`}
                    loading={creating}
                    disabled={form.lines.length === 0}
                    onClick={handleSubmit}
                    icon={typeMeta.icon}
                />
            </div>
        </div>
    );
}