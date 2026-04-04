import { useState } from "react";

// ══════════════════════════════════════════════════════════════
// TYPES
// ══════════════════════════════════════════════════════════════
type Role = "ADMIN"|"INVENTORY_MANAGER"|"SALES_MANAGER"|"SELLER"|"AUDITOR";
type View = "dashboard"|"companies"|"users"|"catalogue"|"stock"|"transactions"|"profile";
type Status = "CREATED"|"PENDING"|"VALIDATED"|"CANCELLED";
type TxType = "SALE"|"PURCHASE";

interface AuthState { email: string; role: Role; name: string; companyName: string; }
interface Company   { id:string; name:string; regNumber:string; address:string; users:number; active:boolean; }
interface User      { id:string; firstName:string; lastName:string; email:string; role:Role; active:boolean; createdAt:string; }
interface Category  { id:string; name:string; delaiAlert:number; products:number; }
interface Product   { id:string; name:string; category:string; isPerissable:boolean; active:boolean; variants:number; }
interface Variant   { id:string; sku:string; name:string; product:string; stock:number; price:number; alert:boolean; expiring?:string; }
interface Transaction { id:string; type:TxType; partner:string; amount:number; date:string; status:Status; lines:number; user:string; }
interface StockItem { id:string; sku:string; name:string; location:string; qty:number; alert:boolean; expDate?:string; }

// ══════════════════════════════════════════════════════════════
// MOCK DATA
// ══════════════════════════════════════════════════════════════
const DEMO_ACCOUNTS: {email:string;pass:string;role:Role;name:string;company:string}[] = [
    {email:"admin@demo.com",      pass:"Admin1234!",   role:"ADMIN",             name:"Super Admin",    company:"Boutique Demo"},
    {email:"marc@demo.com",       pass:"Manager123!",  role:"INVENTORY_MANAGER", name:"Marc Bernard",   company:"Boutique Demo"},
    {email:"sophie@demo.com",     pass:"Sales123!",    role:"SALES_MANAGER",     name:"Sophie Martin",  company:"Boutique Demo"},
    {email:"alice@demo.com",      pass:"Seller123!",   role:"SELLER",            name:"Alice Dupont",   company:"Boutique Demo"},
    {email:"auditor@demo.com",    pass:"Audit123!",    role:"AUDITOR",           name:"Paul Auditeur",  company:"Boutique Demo"},
];

const MOCK_COMPANIES: Company[] = [
    {id:"1",name:"Boutique Demo",      regNumber:"12345678901234",address:"12 rue du Commerce, Paris",   users:5,  active:true},
    {id:"2",name:"Tech Solutions Sarl",regNumber:"98765432109876",address:"5 avenue Victor Hugo, Lyon",  users:3,  active:true},
    {id:"3",name:"Crémerie du Coin",   regNumber:"11223344556677",address:"8 place du Marché, Bordeaux", users:2,  active:false},
];

const MOCK_USERS: User[] = [
    {id:"1",firstName:"Super",  lastName:"Admin",    email:"admin@demo.com",   role:"ADMIN",             active:true,  createdAt:"2026-01-10"},
    {id:"2",firstName:"Marc",   lastName:"Bernard",  email:"marc@demo.com",    role:"INVENTORY_MANAGER", active:true,  createdAt:"2026-01-15"},
    {id:"3",firstName:"Sophie", lastName:"Martin",   email:"sophie@demo.com",  role:"SALES_MANAGER",     active:true,  createdAt:"2026-02-01"},
    {id:"4",firstName:"Alice",  lastName:"Dupont",   email:"alice@demo.com",   role:"SELLER",            active:true,  createdAt:"2026-02-10"},
    {id:"5",firstName:"Paul",   lastName:"Auditeur", email:"auditor@demo.com", role:"AUDITOR",           active:false, createdAt:"2026-03-01"},
];

const MOCK_CATEGORIES: Category[] = [
    {id:"1",name:"Crémerie",     delaiAlert:5,  products:4},
    {id:"2",name:"Électronique", delaiAlert:0,  products:6},
    {id:"3",name:"Boulangerie",  delaiAlert:2,  products:3},
    {id:"4",name:"Boissons",     delaiAlert:30, products:5},
];

const MOCK_PRODUCTS: Product[] = [
    {id:"1",name:"Yaourt Nature",      category:"Crémerie",     isPerissable:true,  active:true,  variants:3},
    {id:"2",name:"Clavier Mécanique",  category:"Électronique", isPerissable:false, active:true,  variants:2},
    {id:"3",name:"Pain de Campagne",   category:"Boulangerie",  isPerissable:true,  active:true,  variants:1},
    {id:"4",name:"Lait Entier",        category:"Crémerie",     isPerissable:true,  active:true,  variants:2},
    {id:"5",name:"Souris Optique",     category:"Électronique", isPerissable:false, active:false, variants:4},
    {id:"6",name:"Jus d'Orange",       category:"Boissons",     isPerissable:true,  active:true,  variants:3},
];

const MOCK_VARIANTS: Variant[] = [
    {id:"1",sku:"YNG-125G", name:"Yaourt Nature 125g Danone",  product:"Yaourt Nature",     stock:150, price:0.89, alert:false, expiring:"2026-04-10"},
    {id:"2",sku:"YNG-500G", name:"Yaourt Nature 500g Danone",  product:"Yaourt Nature",     stock:4,   price:2.50, alert:true,  expiring:"2026-04-06"},
    {id:"3",sku:"CLA-MEC",  name:"Clavier Mécanique RGB",      product:"Clavier Mécanique", stock:12,  price:89.99,alert:false},
    {id:"4",sku:"LAT-1L",   name:"Lait Entier 1L Président",   product:"Lait Entier",       stock:8,   price:1.20, alert:true,  expiring:"2026-04-05"},
    {id:"5",sku:"PAIN-400G",name:"Pain de Campagne 400g",      product:"Pain de Campagne",  stock:0,   price:3.20, alert:true,  expiring:"2026-04-04"},
    {id:"6",sku:"JUS-OR-1L",name:"Jus d'Orange 1L Tropicana",  product:"Jus d'Orange",      stock:35,  price:2.80, alert:false, expiring:"2026-05-20"},
];

const MOCK_STOCK: StockItem[] = [
    {id:"1",sku:"YNG-125G", name:"Yaourt Nature 125g",  location:"Boutique Demo",  qty:150, alert:false, expDate:"2026-04-10"},
    {id:"2",sku:"YNG-500G", name:"Yaourt Nature 500g",  location:"Boutique Demo",  qty:4,   alert:true,  expDate:"2026-04-06"},
    {id:"3",sku:"LAT-1L",   name:"Lait Entier 1L",      location:"Entrepôt Central",qty:80, alert:false, expDate:"2026-04-20"},
    {id:"4",sku:"CLA-MEC",  name:"Clavier Mécanique",   location:"Boutique Demo",  qty:12,  alert:false},
    {id:"5",sku:"PAIN-400G",name:"Pain de Campagne",     location:"Boutique Demo",  qty:0,   alert:true,  expDate:"2026-04-04"},
    {id:"6",sku:"JUS-OR-1L",name:"Jus d'Orange 1L",     location:"Entrepôt Central",qty:35, alert:false, expDate:"2026-05-20"},
];

const MOCK_TRANSACTIONS: Transaction[] = [
    {id:"TXN-001",type:"SALE",     partner:"Client Martin",    amount:45.60, date:"2026-04-04",status:"VALIDATED",lines:3,user:"alice@demo.com"},
    {id:"TXN-002",type:"PURCHASE", partner:"Fournisseur Lactel",amount:320.00,date:"2026-04-03",status:"VALIDATED",lines:5,user:"marc@demo.com"},
    {id:"TXN-003",type:"SALE",     partner:"Client Dubois",    amount:12.80, date:"2026-04-03",status:"PENDING",  lines:2,user:"alice@demo.com"},
    {id:"TXN-004",type:"SALE",     partner:"Client Renard",    amount:89.99, date:"2026-04-02",status:"CANCELLED",lines:1,user:"alice@demo.com"},
    {id:"TXN-005",type:"PURCHASE", partner:"Fournisseur Danone",amount:580.00,date:"2026-04-01",status:"VALIDATED",lines:8,user:"marc@demo.com"},
];

// ══════════════════════════════════════════════════════════════
// CONSTANTS
// ══════════════════════════════════════════════════════════════
const ROLE_BADGE: Record<Role,string> = {
    ADMIN:             "bg-red-100 text-red-700 border-red-200",
    INVENTORY_MANAGER: "bg-blue-100 text-blue-700 border-blue-200",
    SALES_MANAGER:     "bg-purple-100 text-purple-700 border-purple-200",
    SELLER:            "bg-green-100 text-green-700 border-green-200",
    AUDITOR:           "bg-gray-100 text-gray-600 border-gray-200",
};
const ROLE_LABEL: Record<Role,string> = {
    ADMIN:"Admin", INVENTORY_MANAGER:"Inv. Manager",
    SALES_MANAGER:"Sales Manager", SELLER:"Seller", AUDITOR:"Auditor",
};
const STATUS_BADGE: Record<Status,string> = {
    VALIDATED:"bg-green-100 text-green-700",
    PENDING:  "bg-amber-100 text-amber-700",
    CREATED:  "bg-blue-100 text-blue-700",
    CANCELLED:"bg-red-100 text-red-700",
};
const STATUS_LABEL: Record<Status,string> = {
    VALIDATED:"Validé", PENDING:"En cours", CREATED:"Créé", CANCELLED:"Annulé",
};

const NAV = [
    {view:"dashboard"    as View, label:"Dashboard",     icon:"📊", roles:["ADMIN","INVENTORY_MANAGER","SALES_MANAGER","SELLER","AUDITOR"]},
    {view:"companies"    as View, label:"Entreprises",   icon:"🏢", roles:["ADMIN"]},
    {view:"users"        as View, label:"Utilisateurs",  icon:"👥", roles:["ADMIN"]},
    {view:"catalogue"    as View, label:"Catalogue",     icon:"📦", roles:["ADMIN","INVENTORY_MANAGER","AUDITOR"]},
    {view:"stock"        as View, label:"Stock",         icon:"🏭", roles:["ADMIN","INVENTORY_MANAGER","SELLER","AUDITOR"]},
    {view:"transactions" as View, label:"Transactions",  icon:"💰", roles:["ADMIN","SALES_MANAGER","SELLER","AUDITOR"]},
];

// ══════════════════════════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════════════════════════
const Badge = ({label,cls}:{label:string;cls:string}) => (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${cls}`}>{label}</span>
);

const Card = ({children,cls=""}:{children:React.ReactNode;cls?:string}) => (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm ${cls}`}>{children}</div>
);

const Btn = ({label,onClick,variant="primary",icon,small=false}:{
    label:string;onClick?:()=>void;variant?:"primary"|"secondary"|"danger"|"ghost";icon?:string;small?:boolean
}) => {
    const base = `inline-flex items-center gap-1.5 font-medium rounded-xl transition-all cursor-pointer ${small?"text-xs px-3 py-1.5":"text-sm px-4 py-2"}`;
    const v = {
        primary:"bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm",
        secondary:"bg-white hover:bg-gray-50 text-gray-700 border border-gray-200",
        danger:"bg-red-50 hover:bg-red-100 text-red-600 border border-red-200",
        ghost:"text-gray-500 hover:text-gray-800 hover:bg-gray-100",
    };
    return <button className={`${base} ${v[variant]}`} onClick={onClick}>{icon&&<span>{icon}</span>}{label}</button>;
};

const Input = ({label,value,onChange,type="text",placeholder=""}:{
    label:string;value:string;onChange:(v:string)=>void;type?:string;placeholder?:string
}) => (
    <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</label>
        <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
               className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"/>
    </div>
);

const Modal = ({title,children,onClose}:{title:string;children:React.ReactNode;onClose:()=>void}) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
                <h3 className="font-bold text-gray-800">{title}</h3>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
            </div>
            <div className="p-5">{children}</div>
        </div>
    </div>
);

const Toast = ({msg,type}:{msg:string;type:"success"|"error"}) => (
    <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium
    ${type==="success"?"bg-green-600 text-white":"bg-red-600 text-white"}`}>
        {type==="success"?"✓":"✕"} {msg}
    </div>
);

// ══════════════════════════════════════════════════════════════
// LOGIN PAGE
// ══════════════════════════════════════════════════════════════
function LoginPage({onLogin}:{onLogin:(a:AuthState)=>void}) {
    const [email,setEmail]   = useState("admin@demo.com");
    const [pass,setPass]     = useState("Admin1234!");
    const [err,setErr]       = useState("");
    const [loading,setLoad]  = useState(false);

    const submit = async () => {
        if(!email||!pass){setErr("Champs requis.");return;}
        setLoad(true);setErr("");
        await new Promise(r=>setTimeout(r,700));
        const acc = DEMO_ACCOUNTS.find(a=>a.email===email&&a.pass===pass);
        if(acc) onLogin({email:acc.email,role:acc.role,name:acc.name,companyName:acc.company});
        else setErr("Email ou mot de passe incorrect.");
        setLoad(false);
    };

    return (
        <div className="min-h-screen flex bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
            {/* Left panel */}
            <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 text-white">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-xl">📦</div>
                    <span className="font-bold text-lg">Manager Shop</span>
                </div>
                <div>
                    <h1 className="text-4xl font-bold leading-tight mb-4">
                        Gérez vos stocks<br/>en toute simplicité
                    </h1>
                    <p className="text-indigo-300 text-lg mb-8">Multi-boutique · Multi-rôles · Traçabilité complète</p>
                    <div className="grid grid-cols-2 gap-4">
                        {[
                            {icon:"🏢",label:"Multi-entreprise",desc:"Isolation complète par tenant"},
                            {icon:"🔐",label:"JWT Sécurisé",    desc:"Access + Refresh tokens"},
                            {icon:"📊",label:"Temps réel",      desc:"Stock et alertes péremption"},
                            {icon:"👥",label:"5 rôles métier",  desc:"ADMIN → AUDITOR"},
                        ].map(f=>(
                            <div key={f.label} className="bg-white/10 rounded-xl p-4">
                                <div className="text-2xl mb-1">{f.icon}</div>
                                <div className="font-semibold text-sm">{f.label}</div>
                                <div className="text-indigo-300 text-xs">{f.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>
                <p className="text-indigo-400 text-sm">© 2026 Manager Shop · Clean Architecture · Spring Boot 3.5</p>
            </div>

            {/* Right panel */}
            <div className="flex-1 flex items-center justify-center p-6">
                <div className="w-full max-w-sm">
                    <div className="lg:hidden text-center mb-8">
                        <div className="w-14 h-14 bg-indigo-500 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3">📦</div>
                        <h1 className="text-2xl font-bold text-white">Manager Shop</h1>
                    </div>

                    <Card cls="p-8">
                        <h2 className="text-xl font-bold text-gray-800 mb-1">Connexion</h2>
                        <p className="text-sm text-gray-400 mb-6">Bienvenue ! Entrez vos identifiants.</p>

                        {err && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-3 mb-4">⚠️ {err}</div>}

                        <div className="space-y-4 mb-6">
                            <Input label="Email" value={email} onChange={setEmail} type="email" placeholder="admin@demo.com"/>
                            <Input label="Mot de passe" value={pass} onChange={setPass} type="password"/>
                            <button onClick={submit} disabled={loading}
                                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition-all">
                                {loading ? <span className="flex items-center justify-center gap-2"><span className="animate-spin">⏳</span> Connexion...</span> : "Se connecter →"}
                            </button>
                        </div>

                        <div className="border-t border-gray-100 pt-5">
                            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-3">Comptes démo</p>
                            <div className="space-y-2">
                                {DEMO_ACCOUNTS.map(a=>(
                                    <button key={a.email} onClick={()=>{setEmail(a.email);setPass(a.pass);setErr("");}}
                                            className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 border border-gray-100 hover:border-indigo-200 transition-all text-left">
                                        <Badge label={ROLE_LABEL[a.role]} cls={ROLE_BADGE[a.role]}/>
                                        <span className="text-xs text-gray-500 truncate">{a.email}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}

// ══════════════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════════════
function Dashboard({role}:{role:Role}) {
    const stats = [
        {label:"Produits actifs", value:"42",    icon:"📦", color:"bg-indigo-50 text-indigo-700", roles:["ADMIN","INVENTORY_MANAGER","AUDITOR"]},
        {label:"Stock faible",    value:"3",     icon:"⚠️",  color:"bg-orange-50 text-orange-700",roles:["ADMIN","INVENTORY_MANAGER","SELLER"]},
        {label:"Ventes du jour",  value:"12",    icon:"🛒",  color:"bg-green-50 text-green-700",  roles:["ADMIN","SALES_MANAGER","SELLER"]},
        {label:"CA du mois",      value:"4 820€",icon:"📈",  color:"bg-purple-50 text-purple-700",roles:["ADMIN","SALES_MANAGER"]},
        {label:"Utilisateurs",    value:"5",     icon:"👥",  color:"bg-blue-50 text-blue-700",    roles:["ADMIN"]},
        {label:"Alertes",         value:"3",     icon:"🔴",  color:"bg-red-50 text-red-700",      roles:["ADMIN","INVENTORY_MANAGER"]},
    ].filter(s=>(s.roles as Role[]).includes(role));

    const alerts = MOCK_VARIANTS.filter(v=>v.alert);

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Tableau de bord</h2>
                <p className="text-sm text-gray-400 mt-1">Vue d'ensemble — {new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {stats.map(s=>(
                    <Card key={s.label} cls="p-5">
                        <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl text-xl mb-3 ${s.color}`}>{s.icon}</div>
                        <div className="text-2xl font-bold text-gray-800">{s.value}</div>
                        <div className="text-sm text-gray-400 mt-0.5">{s.label}</div>
                    </Card>
                ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
                {/* Alertes péremption */}
                {(["ADMIN","INVENTORY_MANAGER","SELLER"] as Role[]).includes(role) && (
                    <Card cls="p-5">
                        <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">⚠️ Alertes stock & péremption</h3>
                        <div className="space-y-2">
                            {alerts.map(v=>(
                                <div key={v.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-xl border border-orange-100">
                                    <div>
                                        <div className="text-sm font-semibold text-orange-800">{v.name}</div>
                                        <div className="text-xs text-orange-500 font-mono">{v.sku} {v.expiring && `· expire ${v.expiring}`}</div>
                                    </div>
                                    <span className="text-sm font-bold text-orange-700 bg-orange-200 px-2 py-0.5 rounded-lg">{v.stock} u.</span>
                                </div>
                            ))}
                        </div>
                    </Card>
                )}

                {/* Dernières transactions */}
                {(["ADMIN","SALES_MANAGER","SELLER"] as Role[]).includes(role) && (
                    <Card cls="p-5">
                        <h3 className="font-bold text-gray-700 mb-4">💰 Dernières transactions</h3>
                        <div className="space-y-2">
                            {MOCK_TRANSACTIONS.slice(0,4).map(t=>(
                                <div key={t.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50">
                                    <div>
                                        <div className="text-sm font-medium text-gray-700">{t.partner}</div>
                                        <div className="text-xs text-gray-400">{t.date} · {t.type==="SALE"?"Vente":"Achat"}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm font-bold text-gray-800">{t.amount.toFixed(2)}€</div>
                                        <Badge label={STATUS_LABEL[t.status]} cls={STATUS_BADGE[t.status]}/>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                )}
            </div>
        </div>
    );
}

// ══════════════════════════════════════════════════════════════
// COMPANIES
// ══════════════════════════════════════════════════════════════
function CompaniesView() {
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
                <Btn label="Nouvelle entreprise" icon="+" onClick={()=>setModal(true)}/>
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
                            <Btn label="Modifier" variant="secondary" icon="✏️" small/>
                            <Btn label="Voir les utilisateurs" variant="ghost" icon="👥" small/>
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
                            <Btn label="Annuler" variant="secondary" onClick={()=>setModal(false)}/>
                            <Btn label="Créer l'entreprise" onClick={save}/>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}

// ══════════════════════════════════════════════════════════════
// USERS
// ══════════════════════════════════════════════════════════════
function UsersView() {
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
            {toast && <Toast {...toast}/>}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Utilisateurs</h2>
                    <p className="text-sm text-gray-400">{MOCK_USERS.filter(u=>u.active).length} actifs · {MOCK_USERS.length} total</p>
                </div>
                <Btn label="Nouvel utilisateur" icon="+" onClick={()=>setModal(true)}/>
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
                                        <Btn label="Modifier" variant="ghost" small/>
                                        {u.active && <Btn label="Désactiver" variant="danger" small/>}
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
                            <Btn label="Annuler" variant="secondary" onClick={()=>setModal(false)}/>
                            <Btn label="Créer l'utilisateur" onClick={save}/>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
}

// ══════════════════════════════════════════════════════════════
// CATALOGUE
// ══════════════════════════════════════════════════════════════
function CatalogueView() {
    const [tab,setTab] = useState<"categories"|"products"|"variants">("categories");
    const [toast,setToast] = useState<{msg:string;type:"success"|"error"}|null>(null);

    const notify = (msg:string,type:"success"|"error"="success") => {
        setToast({msg,type});
        setTimeout(()=>setToast(null),3000);
    };

    return (
        <div className="space-y-5">
            {toast && <Toast {...toast}/>}
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Catalogue</h2>
                <p className="text-sm text-gray-400">Gérez vos catégories, produits et variantes (SKU)</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
                {(["categories","products","variants"] as const).map(t=>(
                    <button key={t} onClick={()=>setTab(t)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${tab===t?"bg-white shadow text-indigo-700":"text-gray-500 hover:text-gray-700"}`}>
                        {t==="categories"?"Catégories":t==="products"?"Produits":"Variantes (SKU)"}
                    </button>
                ))}
            </div>

            {/* Categories */}
            {tab==="categories" && (
                <div className="space-y-3">
                    <div className="flex justify-end"><Btn label="Nouvelle catégorie" icon="+" onClick={()=>notify("Catégorie créée !")}/></div>
                    <div className="grid sm:grid-cols-2 gap-3">
                        {MOCK_CATEGORIES.map(c=>(
                            <Card key={c.id} cls="p-5 hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <div className="font-bold text-gray-800">{c.name}</div>
                                        <div className="text-xs text-gray-400 mt-1">{c.products} produits</div>
                                        {c.delaiAlert>0
                                            ? <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full mt-2 inline-block">⏰ Alerte J-{c.delaiAlert}</span>
                                            : <span className="text-xs bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full mt-2 inline-block">Pas d'alerte péremption</span>
                                        }
                                    </div>
                                    <Btn label="Modifier" variant="ghost" icon="✏️" small/>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Products */}
            {tab==="products" && (
                <div className="space-y-3">
                    <div className="flex justify-end"><Btn label="Nouveau produit" icon="+" onClick={()=>notify("Produit créé !")}/></div>
                    <Card>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                <tr className="border-b border-gray-100">
                                    {["Produit","Catégorie","Périssable","Variantes","Statut","Actions"].map(h=>(
                                        <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">{h}</th>
                                    ))}
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                {MOCK_PRODUCTS.map(p=>(
                                    <tr key={p.id} className="hover:bg-gray-50/50">
                                        <td className="px-5 py-3.5 font-medium text-gray-800">{p.name}</td>
                                        <td className="px-5 py-3.5 text-gray-500">{p.category}</td>
                                        <td className="px-5 py-3.5">
                                            {p.isPerissable
                                                ? <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">🕐 Oui</span>
                                                : <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Non</span>}
                                        </td>
                                        <td className="px-5 py-3.5 text-gray-500">{p.variants}</td>
                                        <td className="px-5 py-3.5">
                                            <Badge label={p.active?"Actif":"Inactif"} cls={p.active?"bg-green-100 text-green-700 border-green-200":"bg-gray-100 text-gray-500 border-gray-200"}/>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex gap-1">
                                                <Btn label="Modifier" variant="ghost" small/>
                                                {p.active && <Btn label="Désactiver" variant="danger" small/>}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
            )}

            {/* Variants */}
            {tab==="variants" && (
                <div className="space-y-3">
                    <div className="flex justify-end"><Btn label="Nouvelle variante" icon="+" onClick={()=>notify("Variante créée !")}/></div>
                    <div className="grid gap-3">
                        {MOCK_VARIANTS.map(v=>(
                            <Card key={v.id} cls={`p-4 hover:shadow-md transition-shadow ${v.alert?"border-orange-200":""}`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="text-center">
                                            <div className="font-mono text-sm font-bold text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg">{v.sku}</div>
                                        </div>
                                        <div>
                                            <div className="font-medium text-gray-800">{v.name}</div>
                                            <div className="text-xs text-gray-400">{v.product} · {v.price.toFixed(2)}€</div>
                                            {v.expiring && <div className="text-xs text-orange-500 mt-0.5">🕐 Expire: {v.expiring}</div>}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        {v.alert && <Badge label="⚠️ Alerte" cls="bg-orange-100 text-orange-700 border-orange-200"/>}
                                        <div className="text-right">
                                            <div className="text-xl font-bold text-gray-800">{v.stock}</div>
                                            <div className="text-xs text-gray-400">en stock</div>
                                        </div>
                                        <Btn label="Prix" variant="secondary" icon="💰" small/>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// ══════════════════════════════════════════════════════════════
// STOCK
// ══════════════════════════════════════════════════════════════
function StockView({role}:{role:Role}) {
    const alerts = MOCK_STOCK.filter(s=>s.alert);
    const ok     = MOCK_STOCK.filter(s=>!s.alert);

    return (
        <div className="space-y-5">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Stock</h2>
                <p className="text-sm text-gray-400">Vue consolidée — {MOCK_STOCK.length} références</p>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    {label:"Références",  value:MOCK_STOCK.length, icon:"📦", cls:"bg-indigo-50 text-indigo-700"},
                    {label:"En alerte",   value:alerts.length,     icon:"⚠️",  cls:"bg-orange-50 text-orange-700"},
                    {label:"Épuisés",     value:MOCK_STOCK.filter(s=>s.qty===0).length, icon:"🚫", cls:"bg-red-50 text-red-700"},
                ].map(k=>(
                    <Card key={k.label} cls="p-4 text-center">
                        <div className={`text-2xl font-bold ${k.cls.split(" ")[1]}`}>{k.value}</div>
                        <div className="text-xs text-gray-400 mt-1">{k.label}</div>
                    </Card>
                ))}
            </div>

            {/* Alertes */}
            {alerts.length>0 && (
                <Card cls="p-5 border-orange-200">
                    <h3 className="font-bold text-orange-700 mb-3">⚠️ Articles nécessitant une action</h3>
                    <div className="space-y-2">
                        {alerts.map(s=>(
                            <div key={s.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-xl">
                                <div>
                                    <span className="font-mono text-xs text-orange-600 font-bold">{s.sku}</span>
                                    <span className="text-sm text-orange-800 ml-2">{s.name}</span>
                                    {s.expDate && <span className="text-xs text-orange-500 ml-2">· expire {s.expDate}</span>}
                                </div>
                                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold ${s.qty===0?"text-red-700":"text-orange-700"}`}>
                    {s.qty===0?"ÉPUISÉ":`${s.qty} u.`}
                  </span>
                                    {(["ADMIN","INVENTORY_MANAGER"] as Role[]).includes(role) &&
                                        <Btn label="Approvisionner" variant="secondary" small/>}
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            )}

            {/* Tableau stock normal */}
            <Card>
                <div className="p-5 border-b border-gray-50">
                    <h3 className="font-bold text-gray-700">Inventaire complet</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                        <tr className="border-b border-gray-100">
                            {["SKU","Produit","Localisation","Quantité","Péremption"].map(h=>(
                                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase">{h}</th>
                            ))}
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                        {MOCK_STOCK.map(s=>(
                            <tr key={s.id} className={`hover:bg-gray-50/50 ${s.alert?"bg-orange-50/30":""}`}>
                                <td className="px-5 py-3.5 font-mono text-xs font-bold text-indigo-700">{s.sku}</td>
                                <td className="px-5 py-3.5 font-medium text-gray-800">{s.name}</td>
                                <td className="px-5 py-3.5 text-gray-500">📍 {s.location}</td>
                                <td className="px-5 py-3.5">
                    <span className={`font-bold ${s.qty===0?"text-red-600":s.qty<=5?"text-orange-600":"text-green-700"}`}>
                      {s.qty} unités
                    </span>
                                </td>
                                <td className="px-5 py-3.5 text-gray-400">{s.expDate||"—"}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}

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
                    <Btn label="Nouvelle transaction" icon="+" onClick={()=>setModal(true)}/>}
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
                            <Btn label="Annuler" variant="secondary" onClick={()=>setModal(false)}/>
                            <Btn label="Créer la transaction" onClick={save}/>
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
            case "users":        return <UsersView/>;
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