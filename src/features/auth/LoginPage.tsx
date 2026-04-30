import { useState, useEffect } from "react";
import { login }               from "../../api/auth";
import { Button, Input, Card, RoleBadge, ToastContainer } from "../../components/ui";
import { ThemeToggle }         from "../../components/ui/ThemeToggle";
import { DEMO_ACCOUNTS }       from "../../App";
import { useToast }            from "../../hooks/useToast";
import { decodeJwtPayload }    from "../../utils/jwt";
import type { AuthState, UserRole } from "../../types";
import type { AxiosError }     from "axios";

// Clé localStorage pour Remember Me (booléen uniquement — pas de token)
const REMEMBER_ME_KEY = "rememberMe";

interface LoginPageProps {
    onLogin: (auth: AuthState) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
    const [email,      setEmail]      = useState("");
    const [password,   setPassword]   = useState("");
    const [rememberMe, setRememberMe] = useState(
        // ✅ Restaurer la préférence RememberMe depuis localStorage
        () => localStorage.getItem(REMEMBER_ME_KEY) === "true"
    );
    const [loading, setLoading] = useState(false);
    const { toasts, notify, dismiss, clearAll } = useToast();

    // Pré-remplir avec le dernier email mémorisé si rememberMe était coché
    useEffect(() => {
        const savedEmail = localStorage.getItem("lastEmail");
        if (savedEmail && rememberMe) setEmail(savedEmail);
    }, []);

    const handleSubmit = async () => {
        if (!email.trim())    { notify("L'email est requis.", "error"); return; }
        if (!password)        { notify("Le mot de passe est requis.", "error"); return; }
        if (password.length < 8) { notify("Mot de passe min. 8 caractères.", "error"); return; }

        setLoading(true);
        try {
            const data = await login({ email, password, rememberMe });
            const payload = decodeJwtPayload(data.accessToken);
            const demo    = DEMO_ACCOUNTS.find(a => a.email === email);

            // ✅ Persister RememberMe + email (pas de token en localStorage)
            localStorage.setItem(REMEMBER_ME_KEY, String(rememberMe));
            if (rememberMe) {
                localStorage.setItem("lastEmail", email);
            } else {
                localStorage.removeItem("lastEmail");
            }

            onLogin({
                userId:       payload.sub,
                email,
                role:         payload.role as UserRole,
                name:         demo?.name ?? email.split("@")[0],
                companyId:    payload.companyId,
                companyName:  demo?.company,
                accessToken:  data.accessToken,
                refreshToken: "",
            });

        } catch (err) {
            const axiosErr = err as AxiosError<{ detail?: string }>;
            const status   = axiosErr.response?.status;
            if (status === 401)       notify("Email ou mot de passe incorrect.", "error");
            else if (status === 422)  notify("Ce compte est désactivé.", "error");
            else if (!axiosErr.response) notify("Serveur inaccessible.", "error");
            else notify(axiosErr.response.data?.detail ?? "Erreur inattendue.", "error");
        } finally {
            setLoading(false);
        }
    };

    const fillDemo = (acc: typeof DEMO_ACCOUNTS[0]) => {
        setEmail(acc.email);
        setPassword(acc.pass);
        clearAll();
    };

    return (
        <div className="min-h-screen flex bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
            <ToastContainer toasts={toasts} onDismiss={dismiss} />

            {/* Bouton theme en haut à droite */}
            <div className="absolute top-4 right-4">
                <ThemeToggle />
            </div>

            {/* Panel gauche */}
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
                <p className="text-indigo-400 text-xs">© 2026 Manager Shop · Clean Architecture</p>
            </div>

            {/* Panel droit — formulaire */}
            <div className="flex-1 flex items-center justify-center p-6">
                <div className="w-full max-w-sm">
                    <Card className="p-8 dark:bg-slate-900 dark:border-slate-700">
                        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-1">Connexion</h2>
                        <p className="text-sm text-gray-400 dark:text-slate-400 mb-6">Entrez vos identifiants pour continuer.</p>

                        <div className="space-y-4 mb-6">
                            <Input
                                label="Email"
                                value={email}
                                onChange={setEmail}
                                type="email"
                                placeholder="admin@demo.com"
                                required
                            />
                            <Input
                                label="Mot de passe"
                                value={password}
                                onChange={setPassword}
                                type="password"
                                placeholder="••••••••"
                                required
                            />

                            {/* ✅ Remember Me */}
                            <label className="flex items-center gap-2.5 cursor-pointer group">
                                <div
                                    onClick={() => setRememberMe(v => !v)}
                                    className={`
                                        w-10 h-5 rounded-full relative transition-colors cursor-pointer
                                        ${rememberMe ? "bg-indigo-500" : "bg-gray-300 dark:bg-slate-600"}
                                    `}
                                >
                                    <span className={`
                                        absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full
                                        shadow transition-transform
                                        ${rememberMe ? "translate-x-5" : ""}
                                    `} />
                                </div>
                                <span className="text-sm text-gray-600 dark:text-slate-300 select-none">
                                    Se souvenir de moi
                                    <span className="text-xs text-gray-400 dark:text-slate-500 ml-1">
                                        ({rememberMe ? "7 jours" : "1 jour"})
                                    </span>
                                </span>
                            </label>

                            <Button
                                label={loading ? "Connexion en cours…" : "Se connecter →"}
                                onClick={handleSubmit}
                                loading={loading}
                                className="w-full"
                            />
                        </div>

                        {/* Comptes démo */}
                        <div className="border-t border-gray-100 dark:border-slate-700 pt-5">
                            <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide mb-3">
                                Comptes de démonstration
                            </p>
                            <div className="space-y-1.5">
                                {DEMO_ACCOUNTS.map(a => (
                                    <button
                                        key={a.email}
                                        onClick={() => fillDemo(a)}
                                        className="
                                            w-full flex items-center gap-3 p-2.5 rounded-xl text-left
                                            hover:bg-indigo-50 dark:hover:bg-slate-800
                                            border border-gray-100 dark:border-slate-700
                                            hover:border-indigo-200 dark:hover:border-indigo-700
                                            transition-all
                                        "
                                    >
                                        <RoleBadge role={a.role} />
                                        <div className="min-w-0">
                                            <div className="text-xs font-medium text-gray-700 dark:text-slate-300">{a.name}</div>
                                            <div className="text-xs text-gray-400 dark:text-slate-500 truncate">{a.email}</div>
                                        </div>
                                        {a.company && (
                                            <span className="text-xs text-gray-300 dark:text-slate-600 shrink-0 hidden sm:block">
                                                {a.company}
                                            </span>
                                        )}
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