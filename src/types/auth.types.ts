import type { UserRole } from "./user.types";

/** Payload décodé du JWT (claims définis dans JwtService.java) */
export interface JwtPayload {
    sub:          string;              // userId (UUID)
    companyId?:   string;              // absent pour SUPER_ADMIN
    role:         string;
    type:         "access" | "refresh";
    iat:          number;
    exp:          number;
    email?:       string;
    companyName?: string;
    name?:        string;
}

/**
 * État de l'utilisateur connecté — stocké dans le state React de App.tsx.
 *
 * name : nom affiché dans la sidebar.
 *  - En dev : extrait des comptes démo (LoginPage.tsx)
 *  - En prod : à charger depuis GET /users/:id ou un endpoint /auth/me
 *
 * companyName : nom de l'entreprise pour l'affichage.
 *  - Absent pour SUPER_ADMIN (pas de company)
 *  - En prod : à charger depuis GET /companies/:companyId après le login
 */
export interface AuthState {
    userId:       string;
    email:        string;
    role:         UserRole;
    name:         string;
    companyId?:   string;
    companyName?: string;
    accessToken:  string;
    refreshToken: string;   // toujours "" — dans le cookie HttpOnly
}

export interface LoginRequest {
    email:      string;
    password:   string;
    rememberMe: boolean;   // ← NOUVEAU : false = 1 jour, true = 7 jours
}

export interface LoginResponse {
    accessToken:  string;
    refreshToken: string | null;  // null — dans le cookie, pas dans le JSON
    role:         string | null;
}
