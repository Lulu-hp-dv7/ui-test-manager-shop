import { useState, useEffect, useCallback } from "react";
import {
    Button, Card, Spinner, Empty, Pagination, Modal
} from "../../../components/ui";
import { Input }         from "../../../components/ui";
import { useApi }        from "../../../hooks/useApi";
import { usePagination } from "../../../hooks/usePagination";
import { useToast }      from "../../../hooks/useToast";
import {
    supplyStock, getLotsByVariant, adjustLot,
    getWarehouses, getMovementsByLot,
} from "../../../api/stock";
import { searchProducts }  from "../../../api/catalogue";
import { formatDate }      from "../../../utils/format";
import type {
    AuthState, StockLot, Warehouse,
    VariantSearchResult, StockMovement,
} from "../../../types";

interface LotsTabProps { auth: AuthState; }

type Panel = "list" | "supply" | "movements";

export function LotsTab({ auth: _auth }: LotsTabProps) {
    const [panel,      setPanel]      = useState<Panel>("list");
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [lots,       setLots]       = useState<StockLot[]>([]);
    const [selectedLot, setSelectedLot] = useState<StockLot | null>(null);
    const [movements,   setMovements]   = useState<StockMovement[]>([]);

    // Recherche de variante pour l'approvisionnement
    const [variantTerm,   setVariantTerm]   = useState("");
    const [variantResults, setVariantResults] = useState<VariantSearchResult[]>([]);
    const [selectedVariant, setSelectedVariant] = useState<VariantSearchResult | null>(null);

    // Formulaire approvisionnement
    const [supplyForm, setSupplyForm] = useState({
        warehouseId:    "",
        quantity:       "",
        batchNumber:    "",
        expirationDate: "",
        unitCostPrice:  "",
    });

    // Formulaire ajustement
    const [adjustTarget,   setAdjustTarget]   = useState<StockLot | null>(null);
    const [adjustForm,     setAdjustForm]     = useState({ newQuantity: "", notes: "" });

    const { notify } = useToast();
    const { page, totalPages, goToPage, updateFromResponse } = usePagination(10);

    const { execute: fetchWarehouses }                   = useApi(getWarehouses);
    const { execute: fetchLots,    loading: loadingLots } = useApi(getLotsByVariant);
    const { execute: doSupply,     loading: supplying }   = useApi(supplyStock);
    const { execute: doAdjust,     loading: adjusting }   = useApi(adjustLot);
    const { execute: doSearch,     loading: searching }   = useApi(searchProducts);
    const { execute: fetchMovements, loading: loadingMvt } = useApi(getMovementsByLot);

    useEffect(() => {
        fetchWarehouses(0, 50).then(r => {
            if (r) setWarehouses(r.content);
        });
    }, []);

    const loadLots = useCallback(async (variantId: string, p = 0) => {
        const result = await fetchLots(variantId, p, 10);
        if (result) {
            setLots(result.content);
            updateFromResponse(result.totalPages);
        }
    }, [fetchLots, updateFromResponse]);

    const handleVariantSearch = async () => {
        if (!variantTerm.trim()) return;
        const result = await doSearch(variantTerm, 0, 10);
        if (result) setVariantResults(result.content);
    };

    const selectVariant = (v: VariantSearchResult) => {
        setSelectedVariant(v);
        setVariantResults([]);
        setVariantTerm(`${v.sku} — ${v.variantName}`);
        loadLots(v.variantId);
    };

    const handleSupply = async () => {
        if (!selectedVariant) return;
        const qty = parseInt(supplyForm.quantity);
        if (!supplyForm.warehouseId) { notify("Choisissez un entrepôt.", "error"); return; }
        if (!qty || qty <= 0)        { notify("Quantité invalide.", "error"); return; }

        const result = await doSupply({
            variantId:      selectedVariant.variantId,
            warehouseId:    supplyForm.warehouseId,
            quantity:       qty,
            batchNumber:    supplyForm.batchNumber   || undefined,
            expirationDate: supplyForm.expirationDate || undefined,
            unitCostPrice:  supplyForm.unitCostPrice
                ? parseFloat(supplyForm.unitCostPrice) : undefined,
        });

        if (!result) { notify("Erreur lors de l'approvisionnement.", "error"); return; }

        notify(`Lot créé — ${qty} unité(s) approvisionnées !`);
        setPanel("list");
        setSupplyForm({ warehouseId:"", quantity:"", batchNumber:"", expirationDate:"", unitCostPrice:"" });
        loadLots(selectedVariant.variantId);
    };

    const handleAdjust = async () => {
        if (!adjustTarget) return;
        const qty = parseInt(adjustForm.newQuantity);
        if (isNaN(qty) || qty < 0) { notify("Quantité invalide (>= 0).", "error"); return; }
        if (!adjustForm.notes.trim()) { notify("Le motif est obligatoire.", "error"); return; }

        const result = await doAdjust(adjustTarget.id, {
            newQuantity: qty, notes: adjustForm.notes,
        });
        if (!result) { notify("Erreur lors de l'ajustement.", "error"); return; }
        notify("Lot ajusté !");
        setAdjustTarget(null);
        if (selectedVariant) loadLots(selectedVariant.variantId, page);
    };

    const openMovements = async (lot: StockLot) => {
        setSelectedLot(lot);
        setPanel("movements");
        const result = await fetchMovements(lot.id, 0, 20);
        if (result) setMovements(result.content);
    };

    const sf = (k: keyof typeof supplyForm) => (v: string) =>
        setSupplyForm(f => ({ ...f, [k]: v }));

    const LOT_STATUS_STYLE: Record<string, string> = {
        ACTIVE:    "bg-green-100  text-green-700  dark:bg-green-900/30  dark:text-green-400",
        EXHAUSTED: "bg-gray-100   text-gray-500   dark:bg-slate-700     dark:text-slate-400",
        EXPIRED:   "bg-red-100    text-red-700    dark:bg-red-900/30    dark:text-red-400",
    };

    const MOVEMENT_ICON: Record<string, string> = {
        SUPPLY: "📥", SALE: "🛒", ADJUSTMENT_IN: "➕",
        ADJUSTMENT_OUT: "➖", EXPIRY: "⏰", RETURN_IN: "↩️",
        RETURN_OUT: "↪️", TRANSFER_IN: "⬅️", TRANSFER_OUT: "➡️",
    };

    return (
        <div className="space-y-4">
            {/* Sélecteur de panel */}
            <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
                {([
                    { id:"list",      label:"Lots"          },
                    { id:"supply",    label:"Approvisionner" },
                ] as const).map(p => (
                    <button key={p.id} onClick={() => setPanel(p.id)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                            ${panel === p.id
                                ? "bg-white dark:bg-slate-700 shadow text-indigo-700 dark:text-indigo-300"
                                : "text-gray-500 dark:text-slate-400 hover:text-gray-700"}`}>
                        {p.label}
                    </button>
                ))}
                {panel === "movements" && (
                    <button className="px-3 py-1.5 rounded-lg text-sm font-medium bg-white dark:bg-slate-700 shadow text-indigo-700 dark:text-indigo-300">
                        Mouvements
                    </button>
                )}
            </div>

            {/* ── Recherche de variante ────────────────────────────────────── */}
            {(panel === "list" || panel === "supply") && (
                <Card className="p-4">
                    <div className="flex gap-2">
                        <input
                            value={variantTerm}
                            onChange={e => { setVariantTerm(e.target.value); setVariantResults([]); }}
                            onKeyDown={e => e.key === "Enter" && handleVariantSearch()}
                            placeholder="Rechercher une variante (SKU, nom)…"
                            className="flex-1 border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        />
                        <Button label="Chercher" variant="secondary" loading={searching}
                                onClick={handleVariantSearch} />
                    </div>
                    {variantResults.length > 0 && (
                        <div className="mt-2 border border-gray-100 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
                            {variantResults.map(v => (
                                <button key={v.variantId} onClick={() => selectVariant(v)}
                                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-left border-b border-gray-50 dark:border-slate-700 last:border-0 transition-colors">
                                    <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded shrink-0">
                                        {v.sku}
                                    </span>
                                    <div>
                                        <div className="text-sm font-medium text-gray-800 dark:text-slate-200">{v.variantName}</div>
                                        <div className="text-xs text-gray-400">{v.productName}</div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </Card>
            )}

            {/* ── Panel LISTE ──────────────────────────────────────────────── */}
            {panel === "list" && selectedVariant && (
                <>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <span className="font-mono text-sm font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-lg">
                                {selectedVariant.sku}
                            </span>
                            <span className="text-gray-600 dark:text-slate-300 font-medium">{selectedVariant.variantName}</span>
                        </div>
                        <Button label="Approvisionner" icon="📥" small
                                onClick={() => setPanel("supply")} />
                    </div>

                    {loadingLots ? <Spinner /> : lots.length === 0
                        ? <Empty icon="📋" message="Aucun lot pour cette variante." />
                        : (
                            <div className="space-y-2">
                                {lots.map(lot => (
                                    <Card key={lot.id} className="p-4">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-4 min-w-0">
                                                <div className="text-center shrink-0">
                                                    <div className={`text-2xl font-bold ${
                                                        lot.quantity === 0 ? "text-red-600" :
                                                        lot.quantity <= 5  ? "text-orange-600" :
                                                        "text-green-700"
                                                    }`}>{lot.quantity}</div>
                                                    <div className="text-xs text-gray-400">unités</div>
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${LOT_STATUS_STYLE[lot.status]}`}>
                                                            {lot.status}
                                                        </span>
                                                        {lot.batchNumber && (
                                                            <span className="text-xs text-gray-400 dark:text-slate-500 font-mono">
                                                                Lot {lot.batchNumber}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-xs text-gray-400 dark:text-slate-500 mt-1">
                                                        {warehouses.find(w => w.id === lot.warehouseId)?.name ?? lot.warehouseId}
                                                        {lot.expirationDate && (
                                                            <span className={`ml-2 font-medium ${
                                                                new Date(lot.expirationDate) < new Date()
                                                                    ? "text-red-500" : "text-orange-500"
                                                            }`}>
                                                                · expire {formatDate(lot.expirationDate)}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-xs text-gray-300 dark:text-slate-600 mt-0.5">
                                                        Créé {formatDate(lot.createdAt)} · Initial {lot.initialQuantity} u.
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex gap-1 shrink-0">
                                                <Button label="Mouvements" variant="ghost" small
                                                        onClick={() => openMovements(lot)} />
                                                {lot.status === "ACTIVE" && (
                                                    <Button label="Ajuster" variant="secondary" small
                                                            onClick={() => {
                                                                setAdjustTarget(lot);
                                                                setAdjustForm({ newQuantity: String(lot.quantity), notes: "" });
                                                            }} />
                                                )}
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                                <Pagination page={page} totalPages={totalPages} onChange={p => {
                                    goToPage(p);
                                    if (selectedVariant) loadLots(selectedVariant.variantId, p);
                                }} />
                            </div>
                        )
                    }
                </>
            )}

            {/* ── Panel APPROVISIONNEMENT ──────────────────────────────────── */}
            {panel === "supply" && (
                <Card className="p-5">
                    <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-4">
                        Approvisionner
                        {selectedVariant && (
                            <span className="ml-2 font-mono text-sm text-indigo-600 dark:text-indigo-400">
                                {selectedVariant.sku}
                            </span>
                        )}
                    </h3>

                    {!selectedVariant ? (
                        <p className="text-sm text-gray-400 dark:text-slate-500">
                            Recherchez d'abord une variante ci-dessus.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                                    Entrepôt <span className="text-red-500">*</span>
                                </label>
                                <select value={supplyForm.warehouseId}
                                        onChange={e => sf("warehouseId")(e.target.value)}
                                        className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400">
                                    <option value="">— Choisir un entrepôt —</option>
                                    {warehouses.filter(w => w.active).map(w => (
                                        <option key={w.id} value={w.id}>{w.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <Input label="Quantité *" value={supplyForm.quantity}
                                       onChange={sf("quantity")} type="number" required placeholder="100" />
                                <Input label="Prix unitaire d'achat (€)" value={supplyForm.unitCostPrice}
                                       onChange={sf("unitCostPrice")} type="number" placeholder="1.50" />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <Input label="Numéro de lot" value={supplyForm.batchNumber}
                                       onChange={sf("batchNumber")} placeholder="LOT-2026-001" />
                                <Input label="Date d'expiration" value={supplyForm.expirationDate}
                                       onChange={sf("expirationDate")} type="date" />
                            </div>

                            <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800/30 rounded-xl p-3 text-xs text-blue-700 dark:text-blue-400">
                                ℹ️ La date d'expiration est <strong>obligatoire</strong> pour les variantes périssables.
                            </div>

                            <div className="flex gap-2 justify-end">
                                <Button label="Annuler" variant="secondary" onClick={() => setPanel("list")} />
                                <Button label={supplying ? "Approvisionnement…" : "Créer le lot"}
                                        loading={supplying} onClick={handleSupply} icon="📥" />
                            </div>
                        </div>
                    )}
                </Card>
            )}

            {/* ── Panel MOUVEMENTS ─────────────────────────────────────────── */}
            {panel === "movements" && selectedLot && (
                <div className="space-y-3">
                    <div className="flex items-center gap-3">
                        <Button label="← Retour" variant="ghost" small onClick={() => setPanel("list")} />
                        <span className="text-sm text-gray-500 dark:text-slate-400">
                            Mouvements du lot · Quantité actuelle :
                            <strong className="text-gray-800 dark:text-slate-200 ml-1">{selectedLot.quantity}</strong>
                        </span>
                    </div>

                    {loadingMvt ? <Spinner /> : movements.length === 0
                        ? <Empty icon="📋" message="Aucun mouvement enregistré." />
                        : (
                            <div className="space-y-2">
                                {movements.map(m => (
                                    <Card key={m.id} className="p-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <span className="text-xl">{MOVEMENT_ICON[m.type] ?? "📋"}</span>
                                                <div>
                                                    <div className="text-sm font-medium text-gray-800 dark:text-slate-200">{m.type}</div>
                                                    <div className="text-xs text-gray-400 dark:text-slate-500">
                                                        {formatDate(m.createdAt)}
                                                        {m.notes && ` · ${m.notes}`}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <div className="font-bold text-gray-800 dark:text-slate-200">
                                                    {["SUPPLY","ADJUSTMENT_IN","RETURN_IN","TRANSFER_IN"].includes(m.type) ? "+" : "-"}
                                                    {m.quantity}
                                                </div>
                                                <div className="text-xs text-gray-400">
                                                    {m.quantityBefore} → {m.quantityAfter}
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )
                    }
                </div>
            )}

            {/* Modal ajustement */}
            {adjustTarget && (
                <Modal title="Ajuster le lot"
                       subtitle={`Stock actuel : ${adjustTarget.quantity} unité(s)`}
                       onClose={() => setAdjustTarget(null)}>
                    <div className="space-y-4">
                        <Input label="Nouvelle quantité *" value={adjustForm.newQuantity}
                               onChange={v => setAdjustForm(f => ({ ...f, newQuantity: v }))}
                               type="number" required />
                        <Input label="Motif de la correction *" value={adjustForm.notes}
                               onChange={v => setAdjustForm(f => ({ ...f, notes: v }))}
                               required placeholder="Inventaire du 08/05/2026, casse constatée…" />

                        {adjustForm.newQuantity !== "" && (
                            <div className={`rounded-xl p-3 text-sm border ${
                                parseInt(adjustForm.newQuantity) < adjustTarget.quantity
                                    ? "bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-800 text-red-700 dark:text-red-400"
                                    : "bg-green-50 dark:bg-green-900/10 border-green-100 dark:border-green-800 text-green-700 dark:text-green-400"
                            }`}>
                                {parseInt(adjustForm.newQuantity) === adjustTarget.quantity
                                    ? "Aucun changement"
                                    : parseInt(adjustForm.newQuantity) < adjustTarget.quantity
                                        ? `Réduction de ${adjustTarget.quantity - parseInt(adjustForm.newQuantity)} unité(s)`
                                        : `Ajout de ${parseInt(adjustForm.newQuantity) - adjustTarget.quantity} unité(s)`
                                }
                            </div>
                        )}

                        <div className="flex gap-2 justify-end">
                            <Button label="Annuler" variant="secondary" onClick={() => setAdjustTarget(null)} />
                            <Button label={adjusting ? "Sauvegarde…" : "Confirmer l'ajustement"}
                                    loading={adjusting} onClick={handleAdjust} />
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}