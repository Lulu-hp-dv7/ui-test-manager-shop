import { useState } from "react";
import { Badge } from "../../components/ui/Badge";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Modal } from "../../components/ui/Modal";
import { Toast } from "../../components/ui/Toast";
import { ROLE_LABEL, ROLE_BADGE } from "../../constants";
import { MOCK_USERS } from "../../mock/mock";
import type { Role } from "../../types";

export default function UsersView() {
    const [modal,setModal]   = useState(false);
    const [search,setSearch] = useState("");
    const [toast,setToast]   = useState<{msg:string;type:"success"|"error"}|null>(null);
    const [form,setForm]     = useState({firstName:"",lastName:"",email:"",password:"",role:"SELLER" as Role});

    const filtered = MOCK_USERS.filter(u=>
        `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())
    );

    const save = () => {
        if(!form.firstName||!form.lastName||!form.email||!form.password){
            setToast({msg:"Tous les champs sont requis.",type:"error"});
        } else {
            setModal(false);
            setForm({firstName:"",lastName:"",email:"",password:"",role:"SELLER"});
            setToast({msg:`Utilisateur ${form.firstName} créé !`,type:"success"});
        }
        setTimeout(()=>setToast(null),3000);
    };

    return (
        <div className="space-y-5">
            {toast && <Toast message={""} onClose={function (): void {
                throw new Error("Function not implemented.");
            } } {...toast}/>}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Utilisateurs</h2>
                    <p className="text-sm text-gray-400">{MOCK_USERS.filter(u=>u.active).length} actifs · {MOCK_USERS.length} total</p>
                </div>
                <Button label="Nouvel utilisateur" icon="+" onClick={()=>setModal(true)}/>
            </div>

            <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher..."
                       className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"/>
            </div>

            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                        <tr className="border-b border-gray-100">
                            {["Utilisateur","Email","Rôle","Statut","Créé le","Actions"].map(h=>(
                                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                            ))}
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                        {filtered.map(u=>(
                            <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="px-5 py-3.5">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-700">
                                            {u.firstName[0]}{u.lastName[0]}
                                        </div>
                                        <span className="font-medium text-gray-800">{u.firstName} {u.lastName}</span>
                                    </div>
                                </td>
                                <td className="px-5 py-3.5 text-gray-500">{u.email}</td>
                                <td className="px-5 py-3.5"><Badge label={ROLE_LABEL[u.role]} cls={ROLE_BADGE[u.role]}/></td>
                                <td className="px-5 py-3.5">
                                    <Badge label={u.active?"Actif":"Inactif"} cls={u.active?"bg-green-100 text-green-700 border-green-200":"bg-gray-100 text-gray-500 border-gray-200"}/>
                                </td>
                                <td className="px-5 py-3.5 text-gray-400">{u.createdAt}</td>
                                <td className="px-5 py-3.5">
                                    <div className="flex gap-1">
                                        <Button label="Modifier" variant="ghost" small/>
                                        {u.active && <Button label="Désactiver" variant="danger" small/>}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {modal && (
                <Modal title="Nouvel utilisateur" onClose={()=>setModal(false)}>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <Input label="Prénom" value={form.firstName} onChange={v=>setForm(f=>({...f,firstName:v}))} placeholder="Jean"/>
                            <Input label="Nom" value={form.lastName} onChange={v=>setForm(f=>({...f,lastName:v}))} placeholder="Dupont"/>
                        </div>
                        <Input label="Email" value={form.email} onChange={v=>setForm(f=>({...f,email:v}))} type="email" placeholder="jean.dupont@demo.com"/>
                        <Input label="Mot de passe" value={form.password} onChange={v=>setForm(f=>({...f,password:v}))} type="password"/>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Rôle</label>
                            <select value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value as Role}))}
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50">
                                {(["ADMIN","INVENTORY_MANAGER","SALES_MANAGER","SELLER","AUDITOR"] as Role[]).map(r=>(
                                    <option key={r} value={r}>{ROLE_LABEL[r]}</option>
                                ))}
                            </select>
                        </div>
                        <p className="text-xs text-gray-400 bg-blue-50 rounded-xl p-3">
                            ℹ️ Le companyId est automatiquement tiré de votre token JWT — l'utilisateur sera créé dans votre entreprise.
                        </p>
                        <div className="flex gap-2 pt-2">
                            <Button label="Annuler" variant="secondary" onClick={()=>setModal(false)}/>
                            <Button label="Créer l'utilisateur" onClick={save}/>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}