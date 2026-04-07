// ══════════════════════════════════════════════════════════════════════════════
// constants/index.ts
// Toutes les constantes statiques de l'UI centralisées ici.
// Aucun import depuis des composants — uniquement depuis types/.
// ══════════════════════════════════════════════════════════════════════════════

import type { UserRole, AppView, TransactionStatus } from "../types";

// ── Rôles : badge CSS + label + icône + description ───────────────────────────
export const ROLE_META: Record<
    UserRole,
    { label: string; badge: string; icon: string; desc: string }
> = {
    SUPER_ADMIN: {
        label: "Super Admin",
        badge: "bg-rose-100 text-rose-700 border-rose-200",
        icon:  "👑",
        desc:  "Gestion globale du système",
    },
    ADMIN: {
        label: "Admin",
        badge: "bg-red-100 text-red-700 border-red-200",
        icon:  "🔑",
        desc:  "Gestion de l'entreprise",
    },
    INVENTORY_MANAGER: {
        label: "Inv. Manager",
        badge: "bg-blue-100 text-blue-700 border-blue-200",
        icon:  "📦",
        desc:  "Approvisionnement & stock",
    },
    SALES_MANAGER: {
        label: "Sales Manager",
        badge: "bg-purple-100 text-purple-700 border-purple-200",
        icon:  "📊",
        desc:  "Supervision des ventes",
    },
    SELLER: {
        label: "Seller",
        badge: "bg-green-100 text-green-700 border-green-200",
        icon:  "🛒",
        desc:  "Enregistrement des ventes",
    },
    AUDITOR: {
        label: "Auditor",
        badge: "bg-gray-100 text-gray-600 border-gray-200",
        icon:  "👁",
        desc:  "Lecture seule",
    },
};

// Raccourcis extraits de ROLE_META — utilisés dans les anciens composants
// Préférer ROLE_META[role].badge dans le nouveau code
export const ROLE_BADGE: Record<UserRole, string> = Object.fromEntries(
    Object.entries(ROLE_META).map(([k, v]) => [k, v.badge])
) as Record<UserRole, string>;

export const ROLE_LABEL: Record<UserRole, string> = Object.fromEntries(
    Object.entries(ROLE_META).map(([k, v]) => [k, v.label])
) as Record<UserRole, string>;

// ── Statuts de transaction ────────────────────────────────────────────────────
export const STATUS_META: Record<
    TransactionStatus,
    { label: string; badge: string }
> = {
    VALIDATED: { label: "Validé",   badge: "bg-green-100 text-green-700"  },
    PENDING:   { label: "En cours", badge: "bg-amber-100 text-amber-700"  },
    CREATED:   { label: "Créé",     badge: "bg-blue-100 text-blue-700"    },
    CANCELLED: { label: "Annulé",   badge: "bg-red-100 text-red-700"      },
};

// Raccourcis — utilisés dans Dashboard.tsx et les anciens composants
export const STATUS_BADGE: Record<TransactionStatus, string> = Object.fromEntries(
    Object.entries(STATUS_META).map(([k, v]) => [k, v.badge])
) as Record<TransactionStatus, string>;

export const STATUS_LABEL: Record<TransactionStatus, string> = Object.fromEntries(
    Object.entries(STATUS_META).map(([k, v]) => [k, v.label])
) as Record<TransactionStatus, string>;

// ── Navigation filtrée par rôle ───────────────────────────────────────────────
export const NAV_ITEMS: {
    view:  AppView;
    label: string;
    icon:  string;
    roles: UserRole[];
}[] = [
    {
        view:  "dashboard",
        label: "Dashboard",
        icon:  "📊",
        roles: ["SUPER_ADMIN","ADMIN","INVENTORY_MANAGER","SALES_MANAGER","SELLER","AUDITOR"],
    },
    {
        view:  "companies",
        label: "Entreprises",
        icon:  "🏢",
        roles: ["SUPER_ADMIN", "ADMIN"],
    },
    {
        view:  "users",
        label: "Utilisateurs",
        icon:  "👥",
        roles: ["ADMIN"],
    },
    {
        view:  "catalogue",
        label: "Catalogue",
        icon:  "📦",
        roles: ["ADMIN", "INVENTORY_MANAGER", "AUDITOR"],
    },
    {
        view:  "stock",
        label: "Stock",
        icon:  "🏭",
        roles: ["ADMIN", "INVENTORY_MANAGER", "SELLER", "AUDITOR"],
    },
    {
        view:  "transactions",
        label: "Transactions",
        icon:  "💰",
        roles: ["ADMIN", "SALES_MANAGER", "SELLER", "AUDITOR"],
    },
];

// ── Rôles créables par un ADMIN ───────────────────────────────────────────────
// ADMIN et SUPER_ADMIN sont exclus intentionnellement
export const ASSIGNABLE_ROLES: UserRole[] = [
    "INVENTORY_MANAGER",
    "SALES_MANAGER",
    "SELLER",
    "AUDITOR",
];