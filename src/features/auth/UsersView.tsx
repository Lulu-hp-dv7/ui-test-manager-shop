import { useState } from "react";
import { RoleBadge, Badge, Button, Card, Input, Modal, Toast } from "../../components/ui";
import { ASSIGNABLE_ROLES, ROLE_META }                         from "../../constants";
import { MOCK_USERS }                                          from "../../mock/mock";
import { useToast }                                            from "../../hooks/useToast";
import type { AuthState, UserRole }                            from "../../types";

interface UsersViewProps { auth: AuthState; }

export function UsersView({ auth }: UsersViewProps) {
    const [modal,  setModal]  = useState(false);
    const [search, setSearch] = useState("");
    const [form,   setForm]   = useState({
        firstName: "", lastName: "", email: "", password: "", role: "SELLER" as UserRole,
    });

    const { toast, notify, dismiss } = useToast();

    const filtered = MOCK_USERS.filter(u =>
        `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())
    );

    const handleCreate = () => {
        if (!form.firstName || !form.lastName || !form.email || !form.password) {
            notify("Tous les champs sont requis.", "error");
            return;
        }
        if (form.password.length < 8) {
            notify("Mot de passe min. 8 caractères.", "error");
            return;
        }
        // TODO: appel API createUser(form)
        setModal(false);
        setForm({ firstName:"", lastName:"", email:"", password:"", role:"SELLER" });
        notify(`Utilisateur ${form.firstName} créé !`);
    };

    return (
        <div className="space-y-5">
            {toast && <Toast message={toast.message} type={toast.type} onClose={dismiss} />}

            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Utilisateurs</h2>
                    <p className="text-sm text-gray-400">
                        {auth.companyName} · {MOCK_USERS.filter(u => u.active).length} actifs
                    </p>
                </div>
                <Button label="Nouvel utilisateur" icon="+" onClick={() => setModal(true)} />
            </div>

            {/* Barre de recherche */}
            <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                <input
                    value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Rechercher par nom ou email..."
                    className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"
                />
            </div>

            {/* Tableau */}
            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                        <tr className="border-b border-gray-100">
                            {["Utilisateur","Email","Rôle","Statut","Créé le","Actions"].map(h => (
                                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                            ))}
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                        {filtered.map(u => (
                            <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="px-5 py-3.5">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                        ${u.active ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-400"}`}>
                                            {u.firstName[0]}{u.lastName[0]}
                                        </div>
                                        <span className={`font-medium ${u.active ? "text-gray-800" : "text-gray-400 line-through"}`}>
                        {u.firstName} {u.lastName}
                      </span>
                                    </div>
                                </td>
                                <td className="px-5 py-3.5 text-gray-500">{u.email}</td>
                                <td className="px-5 py-3.5">
                                    {/* RoleBadge lit ROLE_META automatiquement */}
                                    <RoleBadge role={u.role} />
                                </td>
                                <td className="px-5 py-3.5">
                                    <Badge
                                        label={u.active ? "Actif" : "Inactif"}
                                        cls={u.active
                                            ? "bg-green-100 text-green-700 border-green-200"
                                            : "bg-gray-100 text-gray-500 border-gray-200"
                                        }
                                    />
                                </td>
                                <td className="px-5 py-3.5 text-gray-400">{u.createdAt}</td>
                                <td className="px-5 py-3.5">
                                    <div className="flex gap-1">
                                        <Button label="Modifier" variant="ghost" small />
                                        {u.active && u.role !== "ADMIN" && (
                                            <Button label="Désactiver" variant="danger" small />
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Modal création */}
            {modal && (
                <Modal title="Nouvel utilisateur" subtitle={`Entreprise : ${auth.companyName}`} onClose={() => setModal(false)}>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <Input label="Prénom" value={form.firstName} onChange={v => setForm(f => ({ ...f, firstName: v }))} placeholder="Jean" required />
                            <Input label="Nom"    value={form.lastName}  onChange={v => setForm(f => ({ ...f, lastName: v }))}  placeholder="Dupont" required />
                        </div>
                        <Input label="Email"         value={form.email}    onChange={v => setForm(f => ({ ...f, email: v }))}    type="email"    required />
                        <Input label="Mot de passe"  value={form.password} onChange={v => setForm(f => ({ ...f, password: v }))} type="password" hint="Minimum 8 caractères" required />

                        {/* Sélecteur de rôle avec description */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                                Rôle <span className="text-red-500">*</span>
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                {ASSIGNABLE_ROLES.map(r => (
                                    <button key={r} type="button"
                                            onClick={() => setForm(f => ({ ...f, role: r }))}
                                            className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all
                      ${form.role === r
                                                ? "border-indigo-400 bg-indigo-50"
                                                : "border-gray-200 hover:border-gray-300"
                                            }`}>
                                        <span>{ROLE_META[r].icon}</span>
                                        <div>
                                            <div className="text-xs font-semibold text-gray-700">{ROLE_META[r].label}</div>
                                            <div className="text-xs text-gray-400">{ROLE_META[r].desc}</div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <p className="text-xs text-gray-400 bg-blue-50 rounded-xl p-3">
                            ℹ️ Le <code>companyId</code> est extrait de votre token JWT — l'utilisateur sera créé dans <strong>{auth.companyName}</strong>.
                        </p>
                        <div className="flex gap-2">
                            <Button label="Annuler" variant="secondary" onClick={() => setModal(false)} />
                            <Button label="Créer l'utilisateur" onClick={handleCreate} />
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}
