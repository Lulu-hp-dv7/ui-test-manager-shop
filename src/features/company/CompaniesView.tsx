import { useState, useEffect } from "react";
import {
    getCompanies,
    createCompanyWithAdmin,
    updateCompany,
    deleteCompany,
    getCompanyById,
    //getCompanyStats,
} from "../../api/companies";
import {
    Button, Card, Input, Modal, ToastContainer, Confirm,
} from "../../components/ui";
import { useToast }  from "../../hooks/useToast";
import { useApi }    from "../../hooks/useApi";
import type { CompanyResponse, CreateCompanyWithAdminRequest, UpdateCompanyRequest }
    from "../../types";
import type { AuthState } from "../../types";

interface CompaniesViewProps { auth: AuthState; }

const EMPTY_CREATE: CreateCompanyWithAdminRequest = {
    name:"", registrationNumber:"", address:"",
    adminFirstName:"", adminLastName:"", adminEmail:"", adminPassword:"",
};

export function CompaniesView({ auth }: CompaniesViewProps) {
    const isSA = auth.role === "SUPER_ADMIN";

    const [companies,    setCompanies]    = useState<CompanyResponse[]>([]);
    const [showCreate,   setShowCreate]   = useState(false);
    const [editTarget,   setEditTarget]   = useState<CompanyResponse | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<CompanyResponse | null>(null);
    const [form,         setForm]         = useState<CreateCompanyWithAdminRequest>(EMPTY_CREATE);
    const [editForm,     setEditForm]     = useState<UpdateCompanyRequest>({});

    // useToast retourne toasts[] (tableau) — pas un objet unique
    const { toasts, notify, dismiss } = useToast();

    const { execute: fetchList,  loading: loadingList } = useApi(getCompanies);
    const { execute: doCreate,   loading: creating }    = useApi(createCompanyWithAdmin);
    const { execute: doUpdate,   loading: updating }    = useApi(updateCompany);
    const { execute: doDelete,   loading: deleting }    = useApi(deleteCompany);

    useEffect(() => {
        if (isSA) {
            fetchList(0, 20).then(page => {
                if (page) setCompanies(page.content);
            });
        } else if (auth.companyId) {
            getCompanyById(auth.companyId).then(c => setCompanies([c])).catch(() => {});
        }
    }, []);

    const handleCreate = async () => {
        const result = await doCreate(form);
        if (!result) { notify("Erreur lors de la création.", "error"); return; }
        setCompanies(prev => [...prev, {
            id:                 result.companyId,
            name:               result.companyName,
            registrationNumber: result.registrationNumber,
            address:            result.address,
            createdAt:          result.companyCreatedAt,
        }]);
        setShowCreate(false);
        setForm(EMPTY_CREATE);
        notify(`Entreprise "${result.companyName}" créée !`);
    };

    const handleEdit = async () => {
        if (!editTarget) return;
        const result = await doUpdate(editTarget.id, editForm);
        if (!result) { notify("Erreur lors de la mise à jour.", "error"); return; }
        setCompanies(prev => prev.map(c => c.id === result.id ? result : c));
        setEditTarget(null);
        notify("Entreprise mise à jour !");
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        const ok = await doDelete(deleteTarget.id);
        if (ok === null) {
            notify("Impossible de supprimer (activité existante ?).", "error");
            setDeleteTarget(null);
            return;
        }
        setCompanies(prev => prev.filter(c => c.id !== deleteTarget.id));
        setDeleteTarget(null);
        notify(`"${deleteTarget.name}" supprimée.`, "warning");
    };

    const f  = (k: keyof CreateCompanyWithAdminRequest) =>
        (v: string) => setForm(p => ({ ...p, [k]: v }));
    const ef = (k: keyof UpdateCompanyRequest) =>
        (v: string) => setEditForm(p => ({ ...p, [k]: v }));

    return (
        <div className="space-y-5">
            {/* ToastContainer consomme le tableau toasts[] */}
            <ToastContainer toasts={toasts} onDismiss={dismiss} />

            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Entreprises</h2>
                    <p className="text-sm text-gray-400">
                        {isSA ? `${companies.length} entreprise(s)` : "Votre entreprise"}
                    </p>
                </div>
                {isSA && (
                    <Button label="Créer une entreprise" icon="+" onClick={() => setShowCreate(true)} />
                )}
            </div>

            {loadingList && <p className="text-sm text-gray-400 animate-pulse">Chargement...</p>}

            <div className="grid gap-4">
                {companies.map(c => (
                    <Card key={c.id} className="p-5 hover:shadow-md transition-shadow">
                        <div className="flex items-start gap-4">
                            <div className="w-11 h-11 bg-indigo-100 rounded-xl flex items-center justify-center text-2xl shrink-0">🏢</div>
                            <div className="flex-1 min-w-0">
                                <div className="font-bold text-gray-800">{c.name}</div>
                                <div className="text-xs text-gray-400 font-mono mt-0.5">SIRET : {c.registrationNumber}</div>
                                <div className="text-xs text-gray-400 mt-0.5">📍 {c.address}</div>
                            </div>
                        </div>
                        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-50">
                            <Button label="Modifier" variant="secondary" icon="✏️" small
                                    onClick={() => { setEditTarget(c); setEditForm({ name:c.name, registrationNumber:c.registrationNumber, address:c.address }); }} />
                            {isSA && (
                                <Button label="Supprimer" variant="danger" icon="🗑" small
                                        onClick={() => setDeleteTarget(c)} />
                            )}
                        </div>
                    </Card>
                ))}
            </div>

            {/* Modal Création */}
            {showCreate && (
                <Modal title="Nouvelle entreprise"
                       subtitle="L'administrateur est créé automatiquement"
                       onClose={() => setShowCreate(false)} wide>
                    <div className="space-y-5">
                        <p className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-2 rounded-lg uppercase">🏢 Entreprise</p>
                        <Input label="Raison sociale"       value={form.name}               onChange={f("name")}               required placeholder="Tech Solutions Sarl" />
                        <Input label="SIRET (14 chiffres)"  value={form.registrationNumber} onChange={f("registrationNumber")} required placeholder="12345678901234" hint="14 chiffres exactement" />
                        <Input label="Adresse"              value={form.address}            onChange={f("address")}            required placeholder="15 rue Victor Hugo, Lyon" />
                        <p className="text-xs font-bold text-red-700 bg-red-50 px-3 py-2 rounded-lg uppercase">🔑 Administrateur</p>
                        <div className="grid grid-cols-2 gap-3">
                            <Input label="Prénom" value={form.adminFirstName} onChange={f("adminFirstName")} required />
                            <Input label="Nom"    value={form.adminLastName}  onChange={f("adminLastName")}  required />
                        </div>
                        <Input label="Email admin"   value={form.adminEmail}    onChange={f("adminEmail")}    type="email"    required />
                        <Input label="Mot de passe"  value={form.adminPassword} onChange={f("adminPassword")} type="password" required hint="Minimum 8 caractères" />
                        <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-700">
                            ℹ️ Le rôle ADMIN est assigné automatiquement.
                        </div>
                        <div className="flex gap-2 justify-end">
                            <Button label="Annuler" variant="secondary" onClick={() => setShowCreate(false)} />
                            <Button label={creating ? "Création..." : "Créer l'entreprise + ADMIN"}
                                    loading={creating} onClick={handleCreate} />
                        </div>
                    </div>
                </Modal>
            )}

            {/* Modal Édition */}
            {editTarget && (
                <Modal title="Modifier l'entreprise" subtitle={editTarget.name} onClose={() => setEditTarget(null)}>
                    <div className="space-y-4">
                        <Input label="Raison sociale" value={editForm.name ?? ""}               onChange={ef("name")} />
                        <Input label="SIRET"          value={editForm.registrationNumber ?? ""} onChange={ef("registrationNumber")} hint="14 chiffres" />
                        <Input label="Adresse"        value={editForm.address ?? ""}            onChange={ef("address")} />
                        <div className="flex gap-2 justify-end">
                            <Button label="Annuler" variant="secondary" onClick={() => setEditTarget(null)} />
                            <Button label={updating ? "Sauvegarde..." : "Sauvegarder"}
                                    loading={updating} onClick={handleEdit} />
                        </div>
                    </div>
                </Modal>
            )}

            {/* Confirmation Suppression */}
            {deleteTarget && (
                <Confirm title="Supprimer l'entreprise" danger
                         body={`Supprimer "${deleteTarget.name}" ? Impossible si elle a de l'activité.`}
                         onConfirm={handleDelete}
                         onClose={() => setDeleteTarget(null)}
                         loading={deleting} />
            )}
        </div>
    );
}
