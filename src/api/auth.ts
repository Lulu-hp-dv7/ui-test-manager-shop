import api, { tokenStore } from "./client";
import type { LoginRequest, LoginResponse } from "../types";

/**
 * POST /api/auth/login
 * Retourne les tokens et le rôle de l'utilisateur.
 */
export async function login(body: LoginRequest): Promise<LoginResponse> {
    // On utilise axios directement (pas api) pour éviter l'intercepteur
    // qui tenterait un refresh inutile si le login échoue
    const { data } = await api.post<LoginResponse>("/api/auth/login", body);
    // Stocker les tokens pour les requêtes suivantes
    tokenStore.setTokens(data.accessToken, data.refreshToken);
    return data;
}

/**
 * Logout : supprime les tokens locaux.
 * Pas d'appel API côté serveur (tokens JWT sont stateless).
 */
export function logout(): void {
    tokenStore.clear();
}
