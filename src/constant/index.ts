import type { Role, Status, View } from "../types";

export const ROLE_BADGE: Record<Role,string> = {
    ADMIN:             "bg-red-100 text-red-700 border-red-200",
    INVENTORY_MANAGER: "bg-blue-100 text-blue-700 border-blue-200",
    SALES_MANAGER:     "bg-purple-100 text-purple-700 border-purple-200",
    SELLER:            "bg-green-100 text-green-700 border-green-200",
    AUDITOR:           "bg-gray-100 text-gray-600 border-gray-200",
};
export const ROLE_LABEL: Record<Role,string> = {
    ADMIN:"Admin", INVENTORY_MANAGER:"Inv. Manager",
    SALES_MANAGER:"Sales Manager", SELLER:"Seller", AUDITOR:"Auditor",
};
export const STATUS_BADGE: Record<Status,string> = {
    VALIDATED:"bg-green-100 text-green-700",
    PENDING:  "bg-amber-100 text-amber-700",
    CREATED:  "bg-blue-100 text-blue-700",
    CANCELLED:"bg-red-100 text-red-700",
};
export const STATUS_LABEL: Record<Status,string> = {
    VALIDATED:"Validé", PENDING:"En cours", CREATED:"Créé", CANCELLED:"Annulé",
};

export const NAV = [
    {view:"dashboard"    as View, label:"Dashboard",     icon:"📊", roles:["ADMIN","INVENTORY_MANAGER","SALES_MANAGER","SELLER","AUDITOR"]},
    {view:"companies"    as View, label:"Entreprises",   icon:"🏢", roles:["ADMIN"]},
    {view:"users"        as View, label:"Utilisateurs",  icon:"👥", roles:["ADMIN"]},
    {view:"catalogue"    as View, label:"Catalogue",     icon:"📦", roles:["ADMIN","INVENTORY_MANAGER","AUDITOR"]},
    {view:"stock"        as View, label:"Stock",         icon:"🏭", roles:["ADMIN","INVENTORY_MANAGER","SELLER","AUDITOR"]},
    {view:"transactions" as View, label:"Transactions",  icon:"💰", roles:["ADMIN","SALES_MANAGER","SELLER","AUDITOR"]},
];
