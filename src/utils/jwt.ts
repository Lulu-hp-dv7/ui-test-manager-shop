import type {JwtPayload, UserRole} from "../types";

/**
 * Décode le payload d'un JWT et retourne les claims.
 *
 * Étapes internes :
 *  1. Découpe le token en 3 parties (header.payload.signature)
 *  2. Prend la partie du milieu (payload)
 *  3. Décode le Base64URL en string JSON
 *  4. Parse le JSON en objet JavaScript
 *
 * @param token  le JWT reçu depuis POST /api/auth/login
 * @returns l'objet payload décodé
 * @throws Error si le token est malformé
 */
export function decodeJwtPayload(token: string): JwtPayload {
    // Un JWT valide a exactement 3 parties séparées par "."
    const parts = token.split(".");
    if (parts.length !== 3) {
        throw new Error("Token JWT malformé — attendu 3 parties séparées par '.'");
    }

    // La partie [1] est le payload encodé en Base64URL
    // Base64URL utilise "-" et "_" à la place de "+" et "/"
    // On les remet dans le format Base64 standard pour atob()
    const base64 = parts[1]
        .replace(/-/g, "+")   // Base64URL → Base64 : "-" devient "+"
        .replace(/_/g, "/");  // Base64URL → Base64 : "_" devient "/"

    // atob() : décode Base64 → string JSON
    // JSON.parse : string JSON → objet JavaScript
    return JSON.parse(atob(base64)) as JwtPayload;
}

/**
 * Vérifie si un token JWT est expiré côté frontend.
 * Utile pour éviter d'envoyer une requête inutile si on sait déjà qu'il a expiré.
 *
 * @param token le JWT à vérifier
 * @returns true si expiré, false sinon
 */
export function isTokenExpired(token: string): boolean {
    try {
        const payload = decodeJwtPayload(token);
        // exp est en secondes Unix, Date.now() est en millisecondes → diviser par 1000
        return payload.exp < Date.now() / 1000;
    } catch {
        // Si on ne peut pas décoder → on considère le token comme expiré
        return true;
    }
}

/**
 * Extrait le rôle depuis un JWT sans appel API.
 */
export function getRoleFromToken(token: string): UserRole {
    const payload = decodeJwtPayload(token);
    return payload.role as UserRole;
}