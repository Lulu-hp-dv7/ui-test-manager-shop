import { useState, useEffect } from "react";
import {
    getCompanies, createCompanyWithAdmin,
    /* updateCompany*/ deleteCompany,
} from "../../api/companies";
import { Button, Card, Input, Modal, Toast, /*RoleBadge, Badge*/ } from "../../components/ui";
import { useToast }  from "../../hooks/useToast";
import { useApi }    from "../../hooks/useApi";
import type { AuthState, CompanyResponse, CreateCompanyWithAdminRequest } from "../../types";

interface CompaniesViewProps { auth: AuthState; }

// Formulaire de création vide
const EMPTY_CREATE: CreateCompanyWithAdminRequest = {
    name: "", registrationNumber: "", address: "",
    adminFirstName: "", adminLastName: "", adminEmail: "", adminPassword: "",
};

export function CompaniesView({ auth }: CompaniesViewProps) {
    const isSuperAdmin = auth.role === "SUPER_ADMIN";

    // État local de la liste
    const [companies, setCompanies] = useState<CompanyResponse[]>([]);
    const [showCreate, setShowCreate] = useState(false);
    const [form, setForm] = useState<CreateCompanyWithAdminRequest>(EMPTY_CREATE);
    const [deleteTarget, setDeleteTarget] = useState<CompanyResponse | null>(null);

    const { toast, notify, dismiss } = useToast();

    // Hooks API avec gestion d'état intégrée
    const { execute: fetchCompanies, loading: loadingList } = useApi(getCompanies);
    const { execute: doCreate,       loading: creating }    = useApi(createCompanyWithAdmin);
    const { execute: doDelete,       loading: deleting }    = useApi(deleteCompany);
    //const { execute: doUpdate,       loading: updating }    = useApi(updateCompany);

    // Charger la liste au montage
    useEffect(() => {
        if (isSuperAdmin) {
            fetchCompanies().then(page => {
                if (page) setCompanies(page.content);
            });
        } else if (auth.companyId) {
            // ADMIN → charger uniquement son entreprise
            import("../../api/companies").then(m =>
                m.getCompanyById(auth.companyId!).then(c => setCompanies([c]))
            );
        }
    }, []); // exécuté une seule fois au montage

    const handleCreate = async () => {
        console.log(form)
        const result = await doCreate(form);
        if (!result) { notify("Erreur lors de la création.", "error"); return; }
        setCompanies(c => [...c, {
            id: result.companyId, name: result.companyName,
            registrationNumber: result.registrationNumber,
            address: result.address, createdAt: result.companyCreatedAt,
        }]);
        setShowCreate(false);
        setForm(EMPTY_CREATE);
        notify(`Entreprise "${result.companyName}" créée !`);
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        const ok = await doDelete(deleteTarget.id);
        if (ok === null) { notify("Impossible de supprimer cette entreprise.", "error"); return; }
        setCompanies(c => c.filter(x => x.id !== deleteTarget.id));
        setDeleteTarget(null);
        notify(`"${deleteTarget.name}" supprimée.`, "warning");
    };

    const f = (k: keyof CreateCompanyWithAdminRequest) =>
        (v: string) => setForm(p => ({ ...p, [k]: v }));

    return (
        <div className="space-y-5">
            {toast && <Toast message={toast.message} type={toast.type} onClose={dismiss} />}

            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Entreprises</h2>
                    <p className="text-sm text-gray-400">
                        {isSuperAdmin ? `${companies.length} entreprises` : "Votre entreprise"}
                    </p>
                </div>
                {isSuperAdmin && (
                    <Button label="Créer une entreprise" icon="+" onClick={() => setShowCreate(true)} />
                )}
            </div>

            {loadingList && <p className="text-sm text-gray-400">Chargement...</p>}

            <div className="grid gap-4">
                {companies.map(c => (
                    <Card key={c.id} className="p-5 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className="w-11 h-11 bg-indigo-100 rounded-xl flex items-center justify-center text-2xl shrink-0">🏢</div>
                                <div>
                                    <div className="font-bold text-gray-800">{c.name}</div>
                                    <div className="text-xs text-gray-400 font-mono mt-0.5">SIRET: {c.registrationNumber}</div>
                                    <div className="text-xs text-gray-400 mt-0.5">📍 {c.address}</div>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-50">
                            <Button label="Modifier" variant="secondary" icon="✏️" small />
                            {isSuperAdmin && (
                                <Button label="Supprimer" variant="danger" icon="🗑" small
                                        onClick={() => setDeleteTarget(c)} />
                            )}
                        </div>
                    </Card>
                ))}
            </div>

            {/* Modal création */}
            {showCreate && (
                <Modal title="Nouvelle entreprise"
                       subtitle="L'administrateur est créé automatiquement"
                       onClose={() => setShowCreate(false)} wide>
                    <div className="space-y-5">
                        <div>
                            <p className="text-xs font-bold text-indigo-700 uppercase tracking-wide mb-3 bg-indigo-50 px-3 py-2 rounded-lg">🏢 Entreprise</p>
                            <div className="space-y-3">
                                <Input label="Raison sociale" value={form.name} onChange={f("name")} required placeholder="Tech Solutions Sarl" />
                                <Input label="SIRET (14 chiffres)" value={form.registrationNumber} onChange={f("registrationNumber")} required placeholder="12345678901234" hint="14 chiffres exactement" />
                                <Input label="Adresse" value={form.address} onChange={f("address")} required placeholder="15 rue Victor Hugo, Lyon" />
                            </div>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-red-700 uppercase tracking-wide mb-3 bg-red-50 px-3 py-2 rounded-lg">🔑 Administrateur</p>
                            <div className="space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <Input label="Prénom" value={form.adminFirstName} onChange={f("adminFirstName")} required placeholder="Jean" />
                                    <Input label="Nom"    value={form.adminLastName}  onChange={f("adminLastName")}  required placeholder="Dupont" />
                                </div>
                                <Input label="Email admin"    value={form.adminEmail}    onChange={f("adminEmail")}    type="email"    required />
                                <Input label="Mot de passe"   value={form.adminPassword} onChange={f("adminPassword")} type="password" required hint="Minimum 8 caractères" />
                            </div>
                        </div>
                        <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-700">
                            ℹ️ Le rôle ADMIN est assigné automatiquement. Il pourra créer les autres utilisateurs.
                        </div>
                        <div className="flex gap-2">
                            <Button label="Annuler" variant="secondary" onClick={() => setShowCreate(false)} />
                            <Button label={creating ? "Création..." : "Créer l'entreprise + ADMIN"}
                                    onClick={handleCreate} loading={creating} />
                        </div>
                    </div>
                </Modal>
            )}

            {/* Modal confirmation suppression */}
            {deleteTarget && (
                <Modal title="Confirmer la suppression" onClose={() => setDeleteTarget(null)}>
                    <div className="space-y-4">
                        <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-sm text-red-700">
                            ⚠️ Vous allez supprimer <strong>{deleteTarget.name}</strong>. Action irréversible.
                        </div>
                        <div className="flex gap-2">
                            <Button label="Annuler" variant="secondary" onClick={() => setDeleteTarget(null)} />
                            <Button label={deleting ? "Suppression..." : "Supprimer définitivement"}
                                    variant="danger" onClick={handleDelete} loading={deleting} />
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}