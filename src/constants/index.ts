import type { UserRole, AppView } from "../types";

// ── Rôles : badge CSS + label + icône + description ───────────────────────────
export const ROLE_META: Record<
    UserRole,
    { label: string; badge: string; icon: string; desc: string }
> = {
    SUPER_ADMIN:       { label:"Super Admin",   badge:"bg-rose-100 text-rose-700 border-rose-200",     icon:"👑", desc:"Gestion globale du système"    },
    ADMIN:             { label:"Admin",          badge:"bg-red-100 text-red-700 border-red-200",        icon:"🔑", desc:"Gestion de l'entreprise"       },
    INVENTORY_MANAGER: { label:"Inv. Manager",  badge:"bg-blue-100 text-blue-700 border-blue-200",     icon:"📦", desc:"Approvisionnement & stock"     },
    SALES_MANAGER:     { label:"Sales Manager", badge:"bg-purple-100 text-purple-700 border-purple-200",icon:"📊", desc:"Supervision des ventes"       },
    SELLER:            { label:"Seller",         badge:"bg-green-100 text-green-700 border-green-200",  icon:"🛒", desc:"Enregistrement des ventes"     },
    AUDITOR:           { label:"Auditor",        badge:"bg-gray-100 text-gray-600 border-gray-200",     icon:"👁", desc:"Lecture seule"                 },
};

export const ROLE_BADGE: Record<UserRole, string> = Object.fromEntries(
    Object.entries(ROLE_META).map(([k, v]) => [k, v.badge])
) as Record<UserRole, string>;

export const ROLE_LABEL: Record<UserRole, string> = Object.fromEntries(
    Object.entries(ROLE_META).map(([k, v]) => [k, v.label])
) as Record<UserRole, string>;

// ── Statuts de transaction ────────────────────────────────────────────────────


export * from "./transaction.constants";



// ── Navigation filtrée par rôle ───────────────────────────────────────────────
export const NAV_ITEMS: {
    view:  AppView;
    label: string;
    icon:  string;
    roles: UserRole[];
}[] = [
    { view:"dashboard",    label:"Dashboard",    icon:"📊", roles:["SUPER_ADMIN","ADMIN","INVENTORY_MANAGER","SALES_MANAGER","SELLER","AUDITOR"] },
    { view:"companies",    label:"Entreprises",  icon:"🏢", roles:["SUPER_ADMIN","ADMIN"] },
    { view:"users",        label:"Utilisateurs", icon:"👥", roles:["ADMIN"] },
    { view:"catalogue",    label:"Catalogue",    icon:"📦", roles:["ADMIN","INVENTORY_MANAGER","AUDITOR"] },
    { view:"stock",        label:"Stock",        icon:"🏭", roles:["ADMIN","INVENTORY_MANAGER","SELLER","AUDITOR"] },
    { view:"transactions", label:"Transactions", icon:"💰", roles:["ADMIN","SALES_MANAGER","SELLER","AUDITOR"] },
    { view:"reports",      label:"Rapports",     icon:"📈", roles:["ADMIN","SALES_MANAGER","INVENTORY_MANAGER"] },
];

// ── Rôles créables par un ADMIN (ADMIN et SUPER_ADMIN exclus) ─────────────────
export const ASSIGNABLE_ROLES: UserRole[] = [
    "INVENTORY_MANAGER",
    "SALES_MANAGER",
    "SELLER",
    "AUDITOR",
];
