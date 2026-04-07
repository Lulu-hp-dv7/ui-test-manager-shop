import { useState } from "react";
import { login }    from "../../api/auth";
import { Button, Input, Card, Toast, RoleBadge } from "../../components/ui";
import { useToast } from "../../hooks/useToast";
import type { AuthState, UserRole } from "../../types";

// Comptes de démonstration (dev uniquement)
const DEMO_ACCOUNTS = [
    { email: "superadmin@managershop.com", pass: "SuperAdmin1234!", role: "SUPER_ADMIN" as UserRole, name: "Super Admin",    company: undefined },
    { email: "admin@techsolutions.com",    pass: "Admin1234!",      role: "ADMIN" as UserRole,       name: "Jean Dupont",    company: "Tech Solutions" },
    { email: "alice@techsolutions.com",    pass: "Seller123!",      role: "SELLER" as UserRole,      name: "Alice Dupont",   company: "Tech Solutions" },
    { email: "marc@techsolutions.com",     pass: "Manager123!",     role: "INVENTORY_MANAGER" as UserRole, name: "Marc Bernard", company: "Tech Solutions" },
];

interface LoginPageProps {
    onLogin: (auth: AuthState) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
    const [email,    setEmail]   = useState("superadmin@managershop.com");
    const [password, setPassword] = useState("SuperAdmin1234!");
    const [loading,  setLoading]  = useState(false);
    const { toast, notify, dismiss } = useToast();

    const handleSubmit = async () => {
        if (!email || !password) { notify("Email et mot de passe requis.", "error"); return; }
        setLoading(true);
        try {
            // Appel API réel — POST /api/auth/login
            const data = await login({ email, password });
            // Construire l'AuthState depuis la réponse
            onLogin({
                userId:      "from-jwt",  // extrait du JWT décodé en prod
                email,
                role:        data.role as UserRole,
                name:        email.split("@")[0],
                accessToken: data.accessToken,
                refreshToken: data.refreshToken,
            });
        } catch {
            notify("Email ou mot de passe incorrect.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
            {toast && <Toast message={toast.message} type={toast.type} onClose={dismiss} />}

            {/* Panel gauche (large écran) */}
            <div className="hidden lg:flex flex-col justify-between w-5/12 p-12 text-white">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-xl">📦</div>
                    <span className="font-bold text-lg">Manager Shop</span>
                </div>
                <div>
                    <h1 className="text-4xl font-bold leading-tight mb-4">
                        Gestion des stocks<br/>multi-entreprise
                    </h1>
                    <p className="text-indigo-300 mb-6">Architecture sécurisée · JWT · Spring Boot 3.5</p>
                    <div className="space-y-2">
                        {DEMO_ACCOUNTS.map(a => (
                            <div key={a.email} className="flex items-center gap-3 bg-white/10 rounded-xl px-4 py-2.5">
                                <RoleBadge role={a.role} />
                                <span className="text-sm text-indigo-200">{a.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <p className="text-indigo-400 text-xs">© 2026 Manager Shop</p>
            </div>

            {/* Panel droit — formulaire */}
            <div className="flex-1 flex items-center justify-center p-6">
                <div className="w-full max-w-sm">
                    <Card className="p-8">
                        <h2 className="text-xl font-bold text-gray-800 mb-1">Connexion</h2>
                        <p className="text-sm text-gray-400 mb-6">Entrez vos identifiants.</p>

                        <div className="space-y-4 mb-6">
                            <Input label="Email"         value={email}    onChange={setEmail}    type="email"    required />
                            <Input label="Mot de passe"  value={password} onChange={setPassword} type="password" required />
                            <Button label={loading ? "Connexion..." : "Se connecter →"}
                                    onClick={handleSubmit} loading={loading} className="w-full" />
                        </div>

                        {/* Comptes démo */}
                        <div className="border-t border-gray-100 pt-5">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                                Comptes de démonstration
                            </p>
                            <div className="space-y-1.5">
                                {DEMO_ACCOUNTS.map(a => (
                                    <button key={a.email}
                                            onClick={() => { setEmail(a.email); setPassword(a.pass); }}
                                            className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-indigo-50 border border-gray-100 hover:border-indigo-200 transition-all text-left">
                                        <RoleBadge role={a.role} />
                                        <div className="min-w-0">
                                            <div className="text-xs font-medium text-gray-700">{a.name}</div>
                                            <div className="text-xs text-gray-400 truncate">{a.email}</div>
                                        </div>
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