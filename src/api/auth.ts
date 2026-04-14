import api, { tokenStore } from "./client";
import type {LoginRequest, LoginResponse} from "../types";

/**
 * POST /auth/login
 * Retourne les tokens et le rôle de l'utilisateur.
 */
export async function login(body: LoginRequest): Promise<LoginResponse> {
    // On utilise axios directement (pas api) pour éviter l'intercepteur
    // qui tenterait un refresh inutile si le login échoue
    const { data } = await api.post<LoginResponse>("/auth/login", body);
    // Stocker les tokens pour les requêtes suivantes
    tokenStore.setTokens(data.accessToken, data.refreshToken);
    return data;
}

/**
 * POST /auth/logout
 * Logout : supprime les tokens locaux.
 *
 * Blackliste les tokens côté serveur, puis vide le localStorage.
 * try/finally garantit que le localStorage est vidé même si l'API échoue.
 * Pas d'appel API côté serveur (tokens JWT sont stateless).
 */
export async function logout(refreshToken?: string): Promise<void> {
    try {
        const accessToken = tokenStore.getAccess();
        if (accessToken) {
            await api.post(
                "/auth/logout",
                refreshToken ? { refreshToken } : {},
                { headers: { Authorization: `Bearer ${accessToken}` } },
            );
        }
    } catch {
        // Erreur réseau ignorée — le token expirera naturellement
    } finally {
        tokenStore.clear();
    }
}

/**
 * POST /auth/refresh — exposé pour les tests.
 * En usage normal, c'est l'intercepteur Axios de client.ts qui l'appelle.
 */
export async function refreshAccessToken(
    refreshToken: string,
): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>("/auth/refresh", {
        refreshToken,
    });
    return data;
}
