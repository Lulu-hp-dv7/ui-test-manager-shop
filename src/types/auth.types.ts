import type { UserRole } from "./user.types";

/** Payload décodé du JWT (claims définis dans JwtService.java) */
export interface JwtPayload {
    sub:        string;              // userId (UUID)
    companyId?: string;              // absent pour SUPER_ADMIN
    role:       string;
    type:       "access" | "refresh";
    iat:        number;
    exp:        number;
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
    name:         string;            // ← requis par App.tsx (initiales avatar + sidebar)
    companyId?:   string;            // absent pour SUPER_ADMIN
    companyName?: string;            // absent pour SUPER_ADMIN
    accessToken:  string;
    refreshToken: string;
}

export interface LoginRequest {
    email:    string;
    password: string;
    rememberMe: boolean;
}

export interface LoginResponse {
    accessToken:  string;
    refreshToken: string;
    role:         string;
}
