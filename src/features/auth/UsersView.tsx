import { useState, useEffect, useCallback } from "react";
import {
    Button, Card, Spinner, Empty, Confirm, Pagination,
    Input, Modal, ActiveBadge, RoleBadge,
} from "../../components/ui";
import { useApi }        from "../../hooks/useApi";
import { usePagination } from "../../hooks/usePagination";
import { useToast }      from "../../hooks/useToast";
import { ASSIGNABLE_ROLES, ROLE_META } from "../../constants";
import {
    getUsers, createUser, updateUser,
    deactivateUser, reactivateUser,
} from "../../api/users";
import type { AuthState, UserResponse, UserRole, CreateUserRequest, UpdateUserRequest } from "../../types";

interface UsersViewProps { auth: AuthState; }

// Formulaire création vide
const EMPTY_CREATE: CreateUserRequest = {
    firstName: "", lastName: "", email: "", password: "", role: "SELLER",
};

export function UsersView({ auth }: UsersViewProps) {
    const [items, setItems] = useState<UserResponse[]>([]);
    const [searchEmail, setSearchEmail] = useState("");
    const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
    const [activeFilter, setActiveFilter] = useState<"" | "true" | "false">("");

    // Modales
    const [createModal, setCreateModal] = useState(false);
    const [editTarget, setEditTarget] = useState<UserResponse | null>(null);
    const [deactTarget, setDeactTarget] = useState<UserResponse | null>(null);
    const [reactTarget, setReactTarget] = useState<UserResponse | null>(null);

    // Formulaires
    const [createForm, setCreateForm] = useState<CreateUserRequest>(EMPTY_CREATE);
    const [editForm, setEditForm] = useState<UpdateUserRequest>({});

    const {notify} = useToast();
    const {page, totalPages, size, goToPage, updateFromResponse, reset} = usePagination(10);

    const {execute: fetchUsers, loading: loadingList} = useApi(getUsers);
    const {execute: doCreate, loading: creating} = useApi(createUser);
    const {execute: doUpdate, loading: updating} = useApi(updateUser);
    const {execute: doDeactivate, loading: deactivating} = useApi(deactivateUser);
    const {execute: doReactivate, loading: reactivating} = useApi(reactivateUser);

    const load = useCallback(async (p = page) => {
        const result = await fetchUsers({
            page: p,
            size,
            email: searchEmail || undefined,
            role: roleFilter || undefined,
            active: activeFilter === "" ? undefined : activeFilter === "true",
        });
        if (result) {
            setItems(result.content);
            updateFromResponse(result.totalPages);
        }
    }, [page, size, searchEmail, roleFilter, activeFilter, fetchUsers, updateFromResponse]);

    useEffect(() => {
        load();
    }, [page]);

    const applyFilters = () => {
        reset();
        load(0);
    };
    const resetFilters = () => {
        setSearchEmail("");
        setRoleFilter("");
        setActiveFilter("");
        reset();
        setTimeout(() => load(0), 0);
    };

    // ── Création ─────────────────────────────────────────────────────
    const handleCreate = async () => {
        if (!createForm.firstName || !createForm.lastName || !createForm.email || !createForm.password) {
            notify("Tous les champs sont requis.", "error");
            return;
        }
        if (createForm.password.length < 8) {
            notify("Mot de passe min. 8 caractères.", "error");
            return;
        }
        const result = await doCreate(createForm);
        if (!result) {
            notify("Erreur lors de la création.", "error");
            return;
        }
        notify(`Utilisateur ${result.firstName} créé !`);
        setCreateModal(false);
        setCreateForm(EMPTY_CREATE);
        load(0);
    };

    // ── Mise à jour ──────────────────────────────────────────────────
    const handleUpdate = async () => {
        if (!editTarget) return;
        const result = await doUpdate(editTarget.id, editForm);
        if (!result) {
            notify("Erreur lors de la mise à jour.", "error");
            return;
        }
        notify("Utilisateur mis à jour !");
        setEditTarget(null);
        load(page);
    };

    // ── Désactivation ────────────────────────────────────────────────
    const handleDeactivate = async () => {
        if (!deactTarget) return;
        const result = await doDeactivate(deactTarget.id);
        if (!result) {
            notify("Impossible de désactiver.", "error");
        } else notify(`${deactTarget.firstName} désactivé.`, "warning");
        setDeactTarget(null);
        load(page);
    };

    // ── Réactivation ─────────────────────────────────────────────────
    const handleReactivate = async () => {
        if (!reactTarget) return;
        const result = await doReactivate(reactTarget.id);
        if (!result) {
            notify("Impossible de réactiver.", "error");
        } else notify(`${reactTarget.firstName} réactivé !`);
        setReactTarget(null);
        load(page);
    };

    const cf = (k: keyof CreateUserRequest) => (v: string) =>
        setCreateForm(f => ({...f, [k]: v}));
    const ef = (k: keyof UpdateUserRequest) => (v: string) =>
        setEditForm(f => ({...f, [k]: v}));

    const activeCount = items.filter(u => u.active).length;

    return (
        <div className="space-y-5">
            {/* En-tête */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Utilisateurs</h2>
                    <p className="text-sm text-gray-400 dark:text-slate-400">
                        {auth.companyName} · {activeCount} actif(s) sur {items.length}
                    </p>
                </div>
                <Button label="Nouvel utilisateur" icon="+" onClick={() => setCreateModal(true)}/>
            </div>

            {/* Filtres */}
            <Card className="p-4">
                <div className="flex flex-wrap gap-3 items-end">
                    <div className="flex-1 min-w-48">
                        <label
                            className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                            Email
                        </label>
                        <input
                            value={searchEmail}
                            onChange={e => setSearchEmail(e.target.value)}
                            onKeyDown={e => e.key === "Enter" && applyFilters()}
                            placeholder="Rechercher par email…"
                            className="
                                w-full border border-gray-200 dark:border-slate-700
                                rounded-xl px-3 py-2 text-sm
                                bg-gray-50 dark:bg-slate-800
                                text-gray-900 dark:text-slate-100
                                focus:outline-none focus:ring-2 focus:ring-indigo-400
                            "
                        />
                    </div>

                    <div className="min-w-40">
                        <label
                            className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                            Rôle
                        </label>
                        <select
                            value={roleFilter}
                            onChange={e => setRoleFilter(e.target.value as UserRole | "")}
                            className="
                                w-full border border-gray-200 dark:border-slate-700
                                rounded-xl px-3 py-2 text-sm
                                bg-gray-50 dark:bg-slate-800
                                text-gray-900 dark:text-slate-100
                                focus:outline-none focus:ring-2 focus:ring-indigo-400
                            "
                        >
                            <option value="">Tous</option>
                            {(["ADMIN", "INVENTORY_MANAGER", "SALES_MANAGER", "SELLER", "AUDITOR"] as UserRole[]).map(r => (
                                <option key={r} value={r}>{ROLE_META[r].label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="min-w-32">
                        <label
                            className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                            Statut
                        </label>
                        <select
                            value={activeFilter}
                            onChange={e => setActiveFilter(e.target.value as "" | "true" | "false")}
                            className="
                                w-full border border-gray-200 dark:border-slate-700
                                rounded-xl px-3 py-2 text-sm
                                bg-gray-50 dark:bg-slate-800
                                text-gray-900 dark:text-slate-100
                                focus:outline-none focus:ring-2 focus:ring-indigo-400
                            "
                        >
                            <option value="">Tous</option>
                            <option value="true">✅ Actifs</option>
                            <option value="false">🚫 Inactifs</option>
                        </select>
                    </div>

                    <div className="flex gap-2">
                        <Button label="Filtrer" variant="secondary" icon="🔍" onClick={applyFilters}/>
                        <Button label="Reset" variant="ghost" onClick={resetFilters}/>
                    </div>
                </div>
            </Card>

            {/* Tableau */}
            {loadingList ? <Spinner/> : items.length === 0 ? (
                <Empty icon="👥" message="Aucun utilisateur trouvé."/>
            ) : (
                <Card>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                            <tr className="border-b border-gray-100 dark:border-slate-800">
                                {["Utilisateur", "Email", "Rôle", "Statut", "Créé le", "Actions"].map(h => (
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
                            {items.map(u => (
                                <tr key={u.id} className={`
                                    hover:bg-gray-50/50 dark:hover:bg-slate-800/50 transition-colors
                                    ${!u.active ? "opacity-60" : ""}
                                `}>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <div className={`
                                                w-8 h-8 rounded-full flex items-center justify-center
                                                text-xs font-bold shrink-0
                                                ${u.active
                                                ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300"
                                                : "bg-gray-100 text-gray-400 dark:bg-slate-800 dark:text-slate-500"}
                                            `}>
                                                {u.firstName[0]}{u.lastName[0]}
                                            </div>
                                            <span
                                                className={`font-medium ${u.active ? "text-gray-800 dark:text-slate-200" : "text-gray-400 dark:text-slate-500 line-through"}`}>
                                                {u.firstName} {u.lastName}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5 text-gray-500 dark:text-slate-400">{u.email}</td>
                                    <td className="px-5 py-3.5"><RoleBadge role={u.role}/></td>
                                    <td className="px-5 py-3.5"><ActiveBadge active={u.active}/></td>
                                    <td className="px-5 py-3.5 text-gray-400 dark:text-slate-500 text-xs">
                                        {new Date(u.createdAt).toLocaleDateString("fr-FR")}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex gap-1">
                                            <Button
                                                label="✏️" variant="ghost" small
                                                title="Modifier"
                                                onClick={() => {
                                                    setEditTarget(u);
                                                    setEditForm({
                                                        firstName: u.firstName,
                                                        lastName: u.lastName,
                                                        email: u.email,
                                                        role: u.role
                                                    });
                                                }}
                                            />
                                            {u.active && u.role !== "ADMIN" && (
                                                <Button label="Désactiver" variant="danger" small
                                                        onClick={() => setDeactTarget(u)}/>
                                            )}
                                            {!u.active && (
                                                <Button label="Activer" variant="success" small
                                                        onClick={() => setReactTarget(u)}/>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                    <Pagination page={page} totalPages={totalPages} onChange={goToPage}/>
                </Card>
            )}

            {/* ── Modal Création ──────────────────────────────────────────── */}
            {createModal && (
                <Modal
                    title="Nouvel utilisateur"
                    subtitle={`Entreprise : ${auth.companyName}`}
                    onClose={() => {
                        setCreateModal(false);
                        setCreateForm(EMPTY_CREATE);
                    }}
                    wide
                >
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <Input label="Prénom" value={createForm.firstName} onChange={cf("firstName")}
                                   placeholder="Jean" required/>
                            <Input label="Nom" value={createForm.lastName} onChange={cf("lastName")}
                                   placeholder="Dupont" required/>
                        </div>
                        <Input label="Email" value={createForm.email} onChange={cf("email")} type="email" required/>
                        <Input label="Mot de passe" value={createForm.password} onChange={cf("password")}
                               type="password" hint="Minimum 8 caractères" required/>

                        <div>
                            <label
                                className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-2">
                                Rôle <span className="text-red-500">*</span>
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                {ASSIGNABLE_ROLES.map(r => (
                                    <button key={r} type="button"
                                            onClick={() => setCreateForm(f => ({...f, role: r}))}
                                            className={`
                                                flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all
                                                ${createForm.role === r
                                                ? "border-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 dark:border-indigo-600"
                                                : "border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600"}
                                            `}>
                                        <span>{ROLE_META[r].icon}</span>
                                        <div>
                                            <div
                                                className="text-xs font-semibold text-gray-700 dark:text-slate-300">{ROLE_META[r].label}</div>
                                            <div
                                                className="text-xs text-gray-400 dark:text-slate-500">{ROLE_META[r].desc}</div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <p className="text-xs text-gray-400 dark:text-slate-500 bg-blue-50 dark:bg-slate-800 rounded-xl p-3">
                            ℹ️ L'utilisateur sera créé dans <strong>{auth.companyName}</strong> automatiquement.
                        </p>
                        <div className="flex gap-2 justify-end">
                            <Button label="Annuler" variant="secondary" onClick={() => setCreateModal(false)}/>
                            <Button label={creating ? "Création…" : "Créer"} loading={creating} onClick={handleCreate}/>
                        </div>
                    </div>
                </Modal>
            )}

            {/* ── Modal Édition ────────────────────────────────────────────── */}
            {editTarget && (
                <Modal title="Modifier l'utilisateur" subtitle={editTarget.email} onClose={() => setEditTarget(null)}>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <Input label="Prénom" value={editForm.firstName ?? ""} onChange={ef("firstName")}/>
                            <Input label="Nom" value={editForm.lastName ?? ""} onChange={ef("lastName")}/>
                        </div>
                        <Input label="Email" value={editForm.email ?? ""} onChange={ef("email")} type="email"/>
                        <Input label="Nouveau mot de passe" value={editForm.password ?? ""} onChange={ef("password")}
                               type="password" hint="Laisser vide pour ne pas changer"/>
                        <div className="flex gap-2 justify-end">
                            <Button label="Annuler" variant="secondary" onClick={() => setEditTarget(null)}/>
                            <Button label={updating ? "Sauvegarde…" : "Sauvegarder"} loading={updating}
                                    onClick={handleUpdate}/>
                        </div>
                    </div>
                </Modal>
            )}

            {/* ── Confirmation Désactivation ────────────────────────────────── */}
            {deactTarget && (
                <Confirm
                    title="Désactiver l'utilisateur"
                    body={`Désactiver "${deactTarget.firstName} ${deactTarget.lastName}" ? Il ne pourra plus se connecter.`}
                    danger
                    onConfirm={handleDeactivate}
                    onClose={() => setDeactTarget(null)}
                    loading={deactivating}
                />
            )}

            {/* ── Confirmation Réactivation ─────────────────────────────────── */}
            {reactTarget && (
                <Confirm
                    title="Réactiver l'utilisateur"
                    body={`Réactiver "${reactTarget.firstName} ${reactTarget.lastName}" ?`}
                    onConfirm={handleReactivate}
                    onClose={() => setReactTarget(null)}
                    loading={reactivating}
                />
            )}
        </div>
    );
}