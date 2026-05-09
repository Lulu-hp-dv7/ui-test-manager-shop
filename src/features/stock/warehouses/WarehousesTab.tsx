import { useState, useEffect, useCallback } from "react";
import { Button, Card, Spinner, Empty, Modal } from "../../../components/ui";
import { Input }        from "../../../components/ui";
import { useApi }       from "../../../hooks/useApi";
import { useToast }     from "../../../hooks/useToast";
import { createWarehouse, getWarehouses } from "../../../api/stock";
import type { AuthState, Warehouse } from "../../../types";

interface WarehousesTabProps { auth: AuthState; }

export function WarehousesTab({ auth: _auth }: WarehousesTabProps) {
    const [items,       setItems]       = useState<Warehouse[]>([]);
    const [showCreate,  setShowCreate]  = useState(false);
    const [form,        setForm]        = useState({ name: "", location: "" });

    const { notify } = useToast();
    const { execute: fetchList, loading }   = useApi(getWarehouses);
    const { execute: doCreate, loading: creating } = useApi(createWarehouse);

    const load = useCallback(async () => {
        const result = await fetchList(0, 50);
        if (result) setItems(result.content);
    }, [fetchList]);

    useEffect(() => { load(); }, []);

    const handleCreate = async () => {
        if (!form.name.trim()) { notify("Le nom est obligatoire.", "error"); return; }
        const result = await doCreate({ name: form.name.trim(), location: form.location || undefined });
        if (!result) { notify("Erreur lors de la création.", "error"); return; }
        notify(`Entrepôt "${result.name}" créé !`);
        setShowCreate(false);
        setForm({ name: "", location: "" });
        load();
    };

    const activeCount = items.filter(w => w.active).length;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400 dark:text-slate-400">
                    {activeCount} actif(s) sur {items.length}
                </p>
                <Button label="Nouvel entrepôt" icon="+" onClick={() => setShowCreate(true)} />
            </div>

            {loading ? <Spinner /> : items.length === 0
                ? <Empty icon="🏭" message="Aucun entrepôt — créez-en un pour commencer." />
                : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {items.map(w => (
                            <Card key={w.id} className={`p-4 ${!w.active ? "opacity-60" : ""}`}>
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-xl shrink-0">
                                        🏭
                                    </div>
                                    <div className="min-w-0">
                                        <div className="font-bold text-gray-800 dark:text-slate-200 truncate">{w.name}</div>
                                        {w.location && (
                                            <div className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
                                                📍 {w.location}
                                            </div>
                                        )}
                                        <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block font-medium ${
                                            w.active
                                                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                                : "bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-slate-400"
                                        }`}>
                                            {w.active ? "Actif" : "Inactif"}
                                        </span>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )
            }

            {showCreate && (
                <Modal title="Nouvel entrepôt" onClose={() => setShowCreate(false)}>
                    <div className="space-y-4">
                        <Input label="Nom" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))}
                               required placeholder="Entrepôt Central, Boutique Paris…" />
                        <Input label="Localisation (optionnel)" value={form.location}
                               onChange={v => setForm(f => ({ ...f, location: v }))}
                               placeholder="15 rue du Commerce, Lyon" />
                        <div className="flex gap-2 justify-end">
                            <Button label="Annuler" variant="secondary" onClick={() => setShowCreate(false)} />
                            <Button label={creating ? "Création…" : "Créer"} loading={creating} onClick={handleCreate} />
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}