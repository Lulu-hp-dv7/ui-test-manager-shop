import api, { tokenStore } from "./client";
import type {LoginRequest, LoginResponse} from "../types";

/**
 * POST /auth/login
 *
 * Envoie email + password + rememberMe.
 * Reçoit :
 *   - accessToken dans le JSON → stocké en mémoire via tokenStore
 *   - refreshToken dans un cookie HttpOnly → géré automatiquement par le navigateur
 *
 * Plus aucun token dans localStorage.
 */
export async function login(body: LoginRequest): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>("/auth/login", body);
    // Stocker l'access token EN MÉMOIRE uniquement
    tokenStore.setAccess(data.accessToken);
    return data;
}

/**
 * POST /auth/logout
 *
 * Envoie l'access token dans le header Authorization.
 * Le serveur :
 *   1. Blackliste l'access token
 *   2. Révoque le refresh token en base
 *   3. Supprime le cookie HttpOnly (Set-Cookie: refresh_token=; Max-Age=0)
 *
 * On vide l'access token en mémoire dans tous les cas (finally).
 */
export async function logout(): Promise<void> {
    try {
        const accessToken = tokenStore.getAccess();
        if (accessToken) {
            await api.post(
                "/auth/logout",
                {},
            );
            // Le cookie est supprimé par le serveur dans la réponse
        }
    } catch {
        // Erreur réseau ignorée — le token expirera naturellement
    } finally {
        tokenStore.clearAccess();
    }
}

/**
 * POST /auth/refresh
 *
 * Appelé par :
 *   1. L'intercepteur Axios (automatique sur 401)
 *   2. restoreSession() au démarrage de l'app
 *
 * Le navigateur envoie le cookie HttpOnly automatiquement.
 * Reçoit un nouvel accessToken dans le JSON.
 */
export async function refreshSession(): Promise<LoginResponse | null> {
    try {
        const { data } = await api.post<LoginResponse>("/auth/refresh", {});
        tokenStore.setAccess(data.accessToken);
        return data;
    } catch {
        // Cookie absent ou révoqué → utilisateur déconnecté
        tokenStore.clearAccess();
        return null;
    }
}
