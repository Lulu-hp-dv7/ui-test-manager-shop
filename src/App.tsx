import { useState } from "react";
import { DEMO_ACCOUNTS, MOCK_VARIANTS, MOCK_TRANSACTIONS, MOCK_COMPANIES, MOCK_USERS, MOCK_CATEGORIES, MOCK_PRODUCTS, MOCK_STOCK } from "./mock/mock";
import type { Role, Status, View, AuthState, TxType } from "./types";
import { Badge } from "./components/ui/Badge";
import { Input } from "./components/ui/Input";
import { Button } from "./components/ui/Button";
import { Card } from "./components/ui/Card";
import { Modal } from "./components/ui/Modal";
import { Toast } from "./components/ui/Toast";
import { NAV, ROLE_BADGE, ROLE_LABEL, STATUS_BADGE, STATUS_LABEL } from "./constant";
import LoginPage from "./features/auth/UsersView";
import Dashboard from "./features/dashboard/Dashboard";
import UsersView from "./features/auth/UsersView";
import CatalogueView from "./features/catalogue/CatalogueView";
import CompaniesView from "./features/company/CompaniesView";
import StockView from "./features/stock/StockView";


// ══════════════════════════════════════════════════════════════
// LOGIN PAGE
// ══════════════════════════════════════════════════════════════


// ══════════════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════════════


// ══════════════════════════════════════════════════════════════
// COMPANIES
// ══════════════════════════════════════════════════════════════


// ══════════════════════════════════════════════════════════════
// USERS
// ══════════════════════════════════════════════════════════════


// ══════════════════════════════════════════════════════════════
// CATALOGUE
// ══════════════════════════════════════════════════════════════


// ══════════════════════════════════════════════════════════════
// STOCK
// ══════════════════════════════════════════════════════════════

// ══════════════════════════════════════════════════════════════
// TRANSACTIONS
// ══════════════════════════════════════════════════════════════
function TransactionsView({role}:{role:Role}) {
    const [filter,setFilter] = useState<"ALL"|TxType>("ALL");
    const [toast,setToast]   = useState<{msg:string;type:"success"|"error"}|null>(null);
    const [modal,setModal]   = useState(false);
    const [form,setForm]     = useState({type:"SALE" as TxType,partner:"",amount:""});

    const filtered = MOCK_TRANSACTIONS.filter(t=>filter==="ALL"||t.type===filter);

    const save = () => {
        if(!form.partner||!form.amount){
            setToast({msg:"Champs requis.",type:"error"});
        } else {
            setModal(false);
            setForm({type:"SALE",partner:"",amount:""});
            setToast({msg:`Transaction ${form.type==="SALE"?"de vente":"d'achat"} créée !`,type:"success"});
        }
        setTimeout(()=>setToast(null),3000);
    };

    const totaux = {
        ventes: MOCK_TRANSACTIONS.filter(t=>t.type==="SALE"&&t.status==="VALIDATED").reduce((s,t)=>s+t.amount,0),
        achats: MOCK_TRANSACTIONS.filter(t=>t.type==="PURCHASE"&&t.status==="VALIDATED").reduce((s,t)=>s+t.amount,0),
    };

    return (
        <div className="space-y-5">
            {toast && <Toast {...toast}/>}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Transactions</h2>
                    <p className="text-sm text-gray-400">{MOCK_TRANSACTIONS.length} transactions enregistrées</p>
                </div>
                {(["ADMIN","SELLER","SALES_MANAGER"] as Role[]).includes(role) &&
                    <Button label="Nouvelle transaction" icon="+" onClick={()=>setModal(true)}/>}
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-4">
                <Card cls="p-5">
                    <div className="text-sm text-gray-400 mb-1">Ventes validées</div>
                    <div className="text-2xl font-bold text-green-700">{totaux.ventes.toFixed(2)}€</div>
                </Card>
                <Card cls="p-5">
                    <div className="text-sm text-gray-400 mb-1">Achats validés</div>
                    <div className="text-2xl font-bold text-blue-700">{totaux.achats.toFixed(2)}€</div>
                </Card>
            </div>

            {/* Filtres */}
            <div className="flex gap-2">
                {(["ALL","SALE","PURCHASE"] as const).map(f=>(
                    <button key={f} onClick={()=>setFilter(f)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter===f?"bg-indigo-600 text-white":"bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                        {f==="ALL"?"Toutes":f==="SALE"?"Ventes":"Achats"}
                    </button>
                ))}
            </div>

            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                        <tr className="border-b border-gray-100">
                            {["Référence","Type","Partenaire","Montant","Date","Lignes","Statut"].map(h=>(
                                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">{h}</th>
                            ))}
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                        {filtered.map(t=>(
                            <tr key={t.id} className="hover:bg-gray-50/50">
                                <td className="px-5 py-3.5 font-mono text-xs font-bold text-gray-600">{t.id}</td>
                                <td className="px-5 py-3.5">
                                    <Badge label={t.type==="SALE"?"🛒 Vente":"📥 Achat"}
                                           cls={t.type==="SALE"?"bg-green-100 text-green-700 border-green-200":"bg-blue-100 text-blue-700 border-blue-200"}/>
                                </td>
                                <td className="px-5 py-3.5 font-medium text-gray-800">{t.partner}</td>
                                <td className="px-5 py-3.5 font-bold text-gray-800">{t.amount.toFixed(2)}€</td>
                                <td className="px-5 py-3.5 text-gray-400">{t.date}</td>
                                <td className="px-5 py-3.5 text-gray-500">{t.lines} lignes</td>
                                <td className="px-5 py-3.5"><Badge label={STATUS_LABEL[t.status]} cls={STATUS_BADGE[t.status]}/></td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {modal && (
                <Modal title="Nouvelle transaction" onClose={()=>setModal(false)}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Type</label>
                            <div className="flex gap-2">
                                {(["SALE","PURCHASE"] as TxType[]).map(t=>(
                                    <button key={t} onClick={()=>setForm(f=>({...f,type:t}))}
                                            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all border ${form.type===t?"border-indigo-500 bg-indigo-50 text-indigo-700":"border-gray-200 text-gray-600"}`}>
                                        {t==="SALE"?"🛒 Vente":"📥 Achat"}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <Input label="Partenaire (client ou fournisseur)" value={form.partner} onChange={v=>setForm(f=>({...f,partner:v}))} placeholder="Client Martin"/>
                        <Input label="Montant (€)" value={form.amount} onChange={v=>setForm(f=>({...f,amount:v}))} type="number" placeholder="0.00"/>
                        <p className="text-xs text-gray-400 bg-blue-50 rounded-xl p-3">
                            ℹ️ En production, la sélection des lots FEFO (premier expiré = premier sorti) est automatique.
                        </p>
                        <div className="flex gap-2 pt-2">
                            <Button label="Annuler" variant="secondary" onClick={()=>setModal(false)}/>
                            <Button label="Créer la transaction" onClick={save}/>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}

// ══════════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════════
export default function App() {
    const [auth,setAuth]       = useState<AuthState|null>(null);
    const [view,setView]       = useState<View>("dashboard");
    const [collapsed,setCol]   = useState(false);
    const [profileOpen,setPro] = useState(false);

    if(!auth) return <LoginPage onLogin={a=>{setAuth(a);setView("dashboard");}}/>;

    const allowed = NAV.filter(n=>(n.roles as Role[]).includes(auth.role));

    const renderView = () => {
        switch(view){
            case "dashboard":    return <Dashboard role={auth.role}/>;
            case "companies":    return <CompaniesView/>;
            case "users":        return <UsersView onLogin={
                function (auth: AuthState): void {
                    throw new Error("Function not implemented.");
                } 
            }/>;
            case "catalogue":    return <CatalogueView/>;
            case "stock":        return <StockView role={auth.role}/>;
            case "transactions": return <TransactionsView role={auth.role}/>;
            default: return (
                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                    <div className="text-5xl mb-4">🚧</div>
                    <p className="font-medium">Module en développement (M4–M8)</p>
                </div>
            );
        }
    };

    return (
        <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
            {/* ── SIDEBAR ─────────────────────────────────────────── */}
            <aside className={`${collapsed?"w-16":"w-60"} bg-slate-900 flex flex-col shrink-0 transition-all duration-200`}>
                {/* Logo */}
                <div className={`flex items-center gap-3 p-4 border-b border-slate-800 ${collapsed?"justify-center":""}`}>
                    <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-base shrink-0">📦</div>
                    {!collapsed && <span className="font-bold text-white text-sm">Manager Shop</span>}
                </div>

                {/* Nav */}
                <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
                    {allowed.map(item=>(
                        <button key={item.view} onClick={()=>setView(item.view)}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all
                ${view===item.view?"bg-indigo-600 text-white":"text-slate-400 hover:bg-slate-800 hover:text-white"}
                ${collapsed?"justify-center":""}`}
                                title={collapsed?item.label:""}>
                            <span className="text-base shrink-0">{item.icon}</span>
                            {!collapsed && <span className="font-medium truncate">{item.label}</span>}
                        </button>
                    ))}
                </nav>

                {/* User area */}
                <div className="p-2 border-t border-slate-800">
                    {!collapsed && (
                        <div className="px-3 py-2 mb-1">
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                    {auth.name.split(" ").map(n=>n[0]).join("").slice(0,2)}
                                </div>
                                <div className="min-w-0">
                                    <div className="text-xs font-semibold text-white truncate">{auth.name}</div>
                                    <Badge label={ROLE_LABEL[auth.role]} cls={`${ROLE_BADGE[auth.role]} !text-[10px]`}/>
                                </div>
                            </div>
                        </div>
                    )}
                    <button onClick={()=>setAuth(null)}
                            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-red-400 hover:bg-slate-800 transition-all ${collapsed?"justify-center":""}`}
                            title="Déconnexion">
                        <span>🚪</span>
                        {!collapsed && <span>Déconnexion</span>}
                    </button>
                </div>
            </aside>

            {/* ── MAIN ────────────────────────────────────────────── */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Topbar */}
                <header className="bg-white border-b border-gray-100 px-6 h-14 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        <button onClick={()=>setCol(!collapsed)}
                                className="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100">
                            {collapsed?"▶":"◀"}
                        </button>
                        <div className="text-sm text-gray-400">
                            {allowed.find(n=>n.view===view)?.icon}{" "}
                            <span className="font-semibold text-gray-700">{allowed.find(n=>n.view===view)?.label}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <span className="w-2 h-2 bg-green-400 rounded-full"></span>
              API connectée
            </span>
                        <span className="text-xs font-mono text-gray-400 hidden md:block">
              JWT · {auth.companyName}
            </span>
                    </div>
                </header>

                {/* Content */}
                <main className="flex-1 overflow-y-auto p-6">
                    {renderView()}
                </main>
            </div>
        </div>
    );
}