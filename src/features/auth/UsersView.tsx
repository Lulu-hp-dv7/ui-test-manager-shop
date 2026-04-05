import { Badge } from "../../components/ui/Badge";
import { Input } from "../../components/ui/Input";
import { Card } from "../../components/ui/Card";
import { useState } from "react";
import { ROLE_LABEL, ROLE_BADGE } from "../../constant";
import { DEMO_ACCOUNTS } from "../../mock/mock";
import type { AuthState } from "../../types";

type Props = {
    onLogin: (a:AuthState) => void
}

export default function LoginPage({onLogin}: Props) {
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