import { useState } from "react";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { Toast } from "../../components/ui/Toast";
import { MOCK_COMPANIES } from "../../mock/mock";

export default function CompaniesView() {
    const [modal,setModal]   = useState(false);
    const [search,setSearch] = useState("");
    const [toast,setToast]   = useState<{msg:string;type:"success"|"error"}|null>(null);
    const [form,setForm]     = useState({name:"",regNumber:"",address:""});

    const filtered = MOCK_COMPANIES.filter(c=>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.regNumber.includes(search)
    );

    const save = () => {
        if(!form.name||!form.regNumber||!form.address){
            setToast({msg:"Tous les champs sont requis.",type:"error"});
        } else {
            setModal(false);
            setForm({name:"",regNumber:"",address:""});
            setToast({msg:"Entreprise créée avec succès !",type:"success"});
        }
        setTimeout(()=>setToast(null),3000);
    };

    return (
        <div className="space-y-5">
            {toast && <Toast {...toast}/>}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Entreprises</h2>
                    <p className="text-sm text-gray-400">{MOCK_COMPANIES.length} entreprises enregistrées</p>
                </div>
                <Button label="Nouvelle entreprise" icon="+" onClick={()=>setModal(true)}/>
            </div>

            <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher par nom ou SIRET..."
                       className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"/>
            </div>

            <div className="grid gap-3">
                {filtered.map(c=>(
                    <Card key={c.id} cls="p-5 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-xl shrink-0">🏢</div>
                                <div>
                                    <div className="font-bold text-gray-800">{c.name}</div>
                                    <div className="text-xs text-gray-400 font-mono mt-0.5">SIRET: {c.regNumber}</div>
                                    <div className="text-xs text-gray-400 mt-1">📍 {c.address}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-400">{c.users} utilisateurs</span>
                                <Badge label={c.active?"Actif":"Inactif"} cls={c.active?"bg-green-100 text-green-700 border-green-200":"bg-gray-100 text-gray-500 border-gray-200"}/>
                            </div>
                        </div>
                        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-50">
                            <Button label="Modifier" variant="secondary" icon="✏️" small/>
                            <Button label="Voir les utilisateurs" variant="ghost" icon="👥" small/>
                        </div>
                    </Card>
                ))}
            </div>

            {modal && (
                <Modal title="Nouvelle entreprise" onClose={()=>setModal(false)}>
                    <div className="space-y-4">
                        <Input label="Raison sociale" value={form.name} onChange={v=>setForm(f=>({...f,name:v}))} placeholder="Ex: Tech Solutions Sarl"/>
                        <Input label="Numéro SIRET (14 chiffres)" value={form.regNumber} onChange={v=>setForm(f=>({...f,regNumber:v}))} placeholder="12345678901234"/>
                        <Input label="Adresse" value={form.address} onChange={v=>setForm(f=>({...f,address:v}))} placeholder="12 rue du Commerce, Paris"/>
                        <div className="flex gap-2 pt-2">
                            <Button label="Annuler" variant="secondary" onClick={()=>setModal(false)}/>
                            <Button label="Créer l'entreprise" onClick={save}/>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}