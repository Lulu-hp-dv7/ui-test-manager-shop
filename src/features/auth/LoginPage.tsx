import {useState} from "react";
import {login} from "../../api/auth";
import {Button, Input, Card, RoleBadge, ToastContainer} from "../../components/ui";
import type {AuthState, UserRole} from "../../types";
import {decodeJwtPayload} from "../../utils/jwt.ts";
import type {AxiosError} from "axios";
import {useToast} from "../../hooks/useToast.ts";

// Comptes de démonstration (dev uniquement)
const DEMO_ACCOUNTS = [
    {
        email: "superadmin@managershop.com",
        pass: "SuperAdmin1234!",
        role: "SUPER_ADMIN" as UserRole,
        name: "Super Admin",
        company: undefined
    },
    {
        email: "admin@techsolutions.com",
        pass: "Admin1234!",
        role: "ADMIN" as UserRole,
        name: "Jean Dupont",
        company: "Tech Solutions"
    },
    {
        email: "alice@techsolutions.com",
        pass: "Seller123!",
        role: "SELLER" as UserRole,
        name: "Alice Dupont",
        company: "Tech Solutions"
    },
    {
        email: "marc@techsolutions.com",
        pass: "Manager123!",
        role: "INVENTORY_MANAGER" as UserRole,
        name: "Marc Bernard",
        company: "Tech Solutions"
    },
];

interface LoginPageProps {
    onLogin: (auth: AuthState) => void;
}

export function LoginPage({onLogin}: LoginPageProps) {
    // ── État local du formulaire ────────────────────────────────────────────────
    // Valeurs pré-remplies avec le compte SUPER_ADMIN pour faciliter les tests
    const [email, setEmail] = useState("superadmin@managershop.com");
    const [password, setPassword] = useState("SuperAdmin1234!");
    const [loading, setLoading] = useState(false);

    const {toasts, notify, dismiss, clearAll} = useToast();

    const handleSubmit = async () => {
        // ── ÉTAPE 1 : Validation locale (avant tout appel API) ──────────────────
        // Évite un appel API inutile si l'utilisateur a oublié de remplir un champ.
        if (!email.trim()) {
            notify("L'email est requis.", "error");
            return; // on arrête tout
        }
        if (!password) {
            notify("Le mot de passe est requis.", "error");
            return;
        }
        if (password.length < 8) {
            notify("Le mot de passe doit faire au moins 8 caractères.", "error");
            return;
        }

        // ── ÉTAPE 2 : Indicateur de chargement ─────────────────────────────────
        // Désactive le bouton pour éviter un double-clic
        // Affiche le spinner ⏳ dans le bouton
        setLoading(true);

        try {
            // ── ÉTAPE 3 : Appel API POST /api/auth/login ──────────────────────────
            // login() est dans api/auth.ts
            // Il appelle axios.post("/api/auth/login", { email, password })
            // Il stocke automatiquement les tokens dans localStorage via tokenStore.setTokens()
            //
            // Réponse attendue (LoginResponse) :
            // {
            //   "accessToken":  "eyJhbGci...",
            //   "refreshToken": "eyJhbGci...",
            //   "role":         "ADMIN"
            // }
            const data = await login({email, password});

            // ── ÉTAPE 4 : Décodage du JWT ─────────────────────────────────────────
            // Le JWT accessToken contient dans son payload (lisible sans clé secrète) :

            // On décode pour extraire userId et companyId
            // sans faire un GET /api/users/me supplémentaire
            const payload = decodeJwtPayload(data.accessToken);

            // ── ÉTAPE 5 : Construction de l'AuthState ─────────────────────────────
            // AuthState est l'objet qui sera stocké dans le state React de App.tsx
            // Il représente "qui est connecté" pour tout le reste de l'application.
            //
            // On cherche d'abord dans les comptes démo pour avoir le vrai nom.
            // En production, il faudrait faire GET /api/users/profile pour le nom.
            const demoAccount = DEMO_ACCOUNTS.find(a => a.email === email);

            const authState: AuthState = {
                // sub du JWT = UUID de l'utilisateur en base
                userId: payload.sub,
                email,
                // role vient du JWT — cohérent avec ce que Spring Security a signé
                role: payload.role as UserRole,
                // Nom affiché dans la sidebar
                // Priorité : compte démo → email avant @ → fallback "Utilisateur"
                name: demoAccount?.name ?? email.split("@")[0],
                // companyId : extrait du JWT
                // undefined pour SUPER_ADMIN (le claim est absent du token)
                companyId: payload.companyId ?? undefined,
                // companyName : vient du compte démo pour l'instant
                // En production : charger depuis GET /api/companies/{companyId}
                companyName: demoAccount?.company,
                // Tokens stockés pour les requêtes suivantes
                accessToken: data.accessToken,
                refreshToken: data.refreshToken,
            };

            // ── ÉTAPE 6 : Notification de succès (optionnelle) ───────────────────
            notify(`Bienvenue ${authState.name} !`, "success");

            // ── ÉTAPE 7 : Appel du callback parent ───────────────────────────────
            // onLogin() est défini dans App.tsx :
            //   const handleLogin = (a: AuthState) => {
            //     setAuth(a);          ← met à jour le state global
            //     setView("dashboard") ← navigue vers le dashboard
            //   }
            //
            // Quand setAuth(authState) est appelé dans App.tsx :
            //  - React re-render App
            //  - `if (!auth) return <LoginPage />` devient faux
            //  - Le layout principal (sidebar + contenu) s'affiche
            //  - allowedNav filtre les items selon authState.role
            //  - La sidebar affiche le bon nom, rôle, entreprise
            onLogin(authState);

        } catch (err) {
            // ── ÉTAPE 8 : Gestion des erreurs ────────────────────────────────────
            // Différents scénarios d'erreur :

            const axiosErr = err as AxiosError<{ detail?: string; title?: string }>;
            const status = axiosErr.response?.status;

            if (status === 401) {
                // 401 = AuthException.badCredentials() côté Spring
                // Message intentionnellement vague (pas "email inconnu" ni "mauvais mdp")
                notify("Email ou mot de passe incorrect.", "error");

            } else if (status === 422) {
                // 422 = compte désactivé (AuthException.accountDisabled())
                notify("Ce compte est désactivé. Contactez votre administrateur.", "error");

            } else if (!axiosErr.response) {
                // Pas de réponse = serveur inaccessible, pas de réseau
                notify("Impossible de contacter le serveur. Vérifiez votre connexion.", "error");

            } else {
                // Toute autre erreur inattendue
                const detail = axiosErr.response?.data?.detail ?? "Une erreur s'est produite.";
                notify(detail, "error");
            }
        } finally {
            // ── ÉTAPE 9 : Fin du chargement (toujours exécuté) ───────────────────
            // Même si le login a échoué, on réactive le bouton
            setLoading(false);
        }
    };

    // ── Remplissage automatique depuis un compte démo ──────────────────────────
    const fillDemo = (acc: typeof DEMO_ACCOUNTS[0]) => {
        setEmail(acc.email);
        setPassword(acc.pass);
        //dismiss(acc.email); // efface le toast d'erreur précédent s'il y en a un
        clearAll()
    };

    return (
        <div className="min-h-screen flex bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
            {/* Toast d'erreur ou de succès */}
            <ToastContainer toasts={toasts} onDismiss={dismiss}/>

            {/* ── Panel gauche : présentation (visible seulement sur grands écrans) */}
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
                                <RoleBadge role={a.role}/>
                                <span className="text-sm text-indigo-200">{a.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <p className="text-indigo-400 text-xs">© 2026 Manager Shop · Clean Architecture</p>
            </div>

            {/* ── Panel droit : formulaire de connexion */}
            <div className="flex-1 flex items-center justify-center p-6">
                <div className="w-full max-w-sm">

                    <Card className="p-8">
                        <h2 className="text-xl font-bold text-gray-800 mb-1">Connexion</h2>
                        <p className="text-sm text-gray-400 mb-6">Entrez vos identifiants pour continuer.</p>

                        {/* ── Champs du formulaire ────────────────────────────────────── */}
                        <div className="space-y-4 mb-6">

                            {/* Champ email : onChange met à jour email à chaque frappe */}
                            <Input
                                label="Email"
                                value={email}
                                onChange={setEmail}        // équivalent à (v) => setEmail(v)
                                type="email"
                                placeholder="admin@demo.com"
                                required
                            />

                            {/* Champ mot de passe : type="password" masque les caractères */}
                            <Input
                                label="Mot de passe"
                                value={password}
                                onChange={setPassword}
                                type="password"
                                placeholder="••••••••"
                                required
                            />
                            {/* Bouton de connexion
                              - loading=true → spinner + bouton désactivé (disabled)
                              - onClick → déclenche handleSubmit
                              - className="w-full" → pleine largeur (style passé via ...rest dans Button) */}
                            <Button
                                label={loading ? "Connexion en cours..." : "Se connecter →"}
                                onClick={handleSubmit}
                                loading={loading}
                                className="w-full"
                            />
                        </div>

                        {/* ── Comptes de démonstration ────────────────────────────────── */}
                        <div className="border-t border-gray-100 pt-5">
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                                Comptes de démonstration
                            </p>
                            <div className="space-y-1.5">
                                {DEMO_ACCOUNTS.map(a => (
                                    // Clic → remplit email + password avec les valeurs du compte démo
                                    // L'utilisateur voit les champs se remplir, puis clique "Se connecter"
                                    <button
                                        key={a.email}
                                        onClick={() => fillDemo(a)}
                                        className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-indigo-50 border border-gray-100 hover:border-indigo-200 transition-all text-left"
                                    >
                                        <RoleBadge role={a.role}/>
                                        <div className="min-w-0">
                                            <div className="text-xs font-medium text-gray-700">{a.name}</div>
                                            <div className="text-xs text-gray-400 truncate">{a.email}</div>
                                        </div>
                                        {/* Indicateur entreprise (absent pour SUPER_ADMIN) */}
                                        {a.company && (
                                            <span className="text-xs text-gray-300 shrink-0 hidden sm:block">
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