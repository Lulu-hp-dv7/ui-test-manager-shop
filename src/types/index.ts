// ══════════════════════════════════════════════════════════════════════════════
// types/index.ts
// Source unique de vérité pour tous les types TypeScript du projet.
// ══════════════════════════════════════════════════════════════════════════════

// ── Rôles utilisateur ─────────────────────────────────────────────────────────
export type UserRole =
    | "SUPER_ADMIN"
    | "ADMIN"
    | "INVENTORY_MANAGER"
    | "SALES_MANAGER"
    | "SELLER"
    | "AUDITOR";

// Alias pour compatibilité avec les anciens composants qui utilisent "Role"
// PRÉFÉRER UserRole dans le nouveau code
export type Role = UserRole;

// ── Navigation ────────────────────────────────────────────────────────────────
export type AppView =
    | "dashboard"
    | "companies"
    | "users"
    | "catalogue"
    | "stock"
    | "transactions";

// ── Transactions ──────────────────────────────────────────────────────────────
export type TransactionStatus = "CREATED" | "PENDING" | "VALIDATED" | "CANCELLED";
export type TransactionType   = "SALE" | "PURCHASE";

// ── Auth ──────────────────────────────────────────────────────────────────────
export interface AuthState {
    userId:       string;
    email:        string;
    role:         UserRole;
    name:         string;
    companyId?:   string;   // undefined pour SUPER_ADMIN
    companyName?: string;   // undefined pour SUPER_ADMIN
    accessToken:  string;
    refreshToken: string;
}

// ── Réponses API ──────────────────────────────────────────────────────────────
export interface LoginResponse {
    accessToken:  string;
    refreshToken: string;
    role:         string;
}

export interface CompanyResponse {
    id:                 string;
    name:               string;
    registrationNumber: string;
    address:            string;
    createdAt:          string;
}

export interface AdminInfo {
    id:        string;
    firstName: string;
    lastName:  string;
    email:     string;
    role:      UserRole;
}

// Réponse de POST /api/companies (Company + Admin créés ensemble)
export interface CompanyWithAdminResponse {
    companyId:        string;
    companyName:      string;
    registrationNumber: string;
    address:          string;
    companyCreatedAt: string;
    admin:            AdminInfo;
}

export interface UserResponse {
    id:        string;
    firstName: string;
    lastName:  string;
    email:     string;
    role:      UserRole;
    companyId: string;
    active:    boolean;
    createdAt: string;
}

// Format de pagination Spring Boot
export interface PageResponse<T> {
    content:       T[];
    totalElements: number;
    totalPages:    number;
    number:        number;   // page courante (0-based)
    size:          number;
    first:         boolean;
    last:          boolean;
    empty:         boolean;
}

// ── Requêtes API ──────────────────────────────────────────────────────────────
export interface LoginRequest {
    email:    string;
    password: string;
}

export interface CreateCompanyWithAdminRequest {
    name:               string;
    registrationNumber: string;
    address:            string;
    adminFirstName:     string;
    adminLastName:      string;
    adminEmail:         string;
    adminPassword:      string;
}

export interface UpdateCompanyRequest {
    name?:               string;
    registrationNumber?: string;
    address?:            string;
}

export interface CreateUserRequest {
    firstName: string;
    lastName:  string;
    email:     string;
    password:  string;
    role:      UserRole;
}

export interface UpdateUserRequest {
    firstName?: string;
    lastName?:  string;
    email?:     string;
    password?:  string;
    role?:      UserRole;
}

// ── Format d'erreur RFC 7807 ──────────────────────────────────────────────────
export interface ProblemDetail {
    type:   string;
    title:  string;
    status: number;
    detail: string;
}

// ── Types des données mock ─────────────────────────────────────────────────────
// Ces types correspondent aux données de mock/mock.ts
// En production ils seront remplacés par les types API ci-dessus

export interface MockCompany {
    id:       string;
    name:     string;
    regNumber: string;
    address:  string;
    users:    number;
    active:   boolean;
}

export interface MockUser {
    id:        string;
    firstName: string;
    lastName:  string;
    email:     string;
    role:      UserRole;
    active:    boolean;
    createdAt: string;
}

export interface Category {
    id:         string;
    name:       string;
    delayAlert: number;
    products:   number;
}

export interface Product {
    id:          string;
    name:        string;
    category:    string;
    isPerishable: boolean;
    active:      boolean;
    variants:    number;
}

export interface Variant {
    id:       string;
    sku:      string;
    name:     string;
    product:  string;
    stock:    number;
    price:    number;
    alert:    boolean;
    expiring?: string;
}

export interface StockItem {
    id:       string;
    sku:      string;
    name:     string;
    location: string;
    qty:      number;
    alert:    boolean;
    expDate?: string;
}

export interface Transaction {
    id:      string;
    type:    TransactionType;
    partner: string;
    amount:  number;
    date:    string;
    status:  TransactionStatus;
    lines:   number;
    user:    string;
}