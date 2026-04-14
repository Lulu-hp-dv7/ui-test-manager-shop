// ══════════════════════════════════════════════════════════════════════════════
// mock/mock.ts
// Données statiques pour le développement et les tests UI.
// En production, ces données viennent de l'API Spring Boot.
// ══════════════════════════════════════════════════════════════════════════════

// Import des types depuis l'unique source de vérité
// Les imports passent par le barrel types/index.ts
import type {
    UserRole,
    MockCompany,
    MockUser,
    MockCategory,
    MockProduct,
    MockVariant,
    MockStockItem,
    MockTransaction,
} from "../types";

// ── Comptes de démonstration ──────────────────────────────────────────────────
export const DEMO_ACCOUNTS: {
    email:    string;
    pass:     string;
    role:     UserRole;
    name:     string;
    company?: string;
}[] = [
    { email:"superadmin@managershop.com", pass:"SuperAdmin1234!", role:"SUPER_ADMIN", name:"Super Admin" },
    { email:"admin@techsolutions.com",    pass:"Admin1234!",      role:"ADMIN",       name:"Jean Dupont",  company:"Tech Solutions Sarl" },
    { email:"marc@techsolutions.com",     pass:"Manager123!",     role:"INVENTORY_MANAGER", name:"Marc Bernard", company:"Tech Solutions Sarl" },
    { email:"alice@techsolutions.com",    pass:"Seller123!",      role:"SELLER",      name:"Alice Dupont", company:"Tech Solutions Sarl" },
    { email:"auditor@techsolutions.com",  pass:"Audit123!",       role:"AUDITOR",     name:"Paul Auditeur", company:"Tech Solutions Sarl" },
];

// ── Entreprises ───────────────────────────────────────────────────────────────
export const MOCK_COMPANIES: MockCompany[] = [
    { id:"1", name:"Tech Solutions Sarl", regNumber:"12345678901234", address:"15 rue Victor Hugo, Lyon",      users:5, active:true  },
    { id:"2", name:"Crémerie du Coin",    regNumber:"98765432109876", address:"8 place du Marché, Bordeaux",   users:2, active:false },
];

// ── Utilisateurs ──────────────────────────────────────────────────────────────
export const MOCK_USERS: MockUser[] = [
    { id:"1", firstName:"Jean",  lastName:"Dupont",   email:"admin@techsolutions.com",   role:"ADMIN",             active:true,  createdAt:"2026-01-10" },
    { id:"2", firstName:"Marc",  lastName:"Bernard",  email:"marc@techsolutions.com",    role:"INVENTORY_MANAGER", active:true,  createdAt:"2026-01-15" },
    { id:"3", firstName:"Alice", lastName:"Dupont",   email:"alice@techsolutions.com",   role:"SELLER",            active:true,  createdAt:"2026-02-10" },
    { id:"4", firstName:"Paul",  lastName:"Auditeur", email:"auditor@techsolutions.com", role:"AUDITOR",           active:false, createdAt:"2026-03-01" },
];

// ── Catégories ────────────────────────────────────────────────────────────────
export const MOCK_CATEGORIES: MockCategory[] = [
    { id:"1", name:"Crémerie",     delayAlert:5,  products:4 },
    { id:"2", name:"Électronique", delayAlert:0,  products:6 },
    { id:"3", name:"Boulangerie",  delayAlert:2,  products:3 },
    { id:"4", name:"Boissons",     delayAlert:30, products:5 },
];

// ── Produits ──────────────────────────────────────────────────────────────────
export const MOCK_PRODUCTS: MockProduct[] = [
    { id:"1", name:"Yaourt Nature",     category:"Crémerie",     isPerishable:true,  active:true,  variants:3 },
    { id:"2", name:"Clavier Mécanique", category:"Électronique", isPerishable:false, active:true,  variants:2 },
    { id:"3", name:"Pain de Campagne",  category:"Boulangerie",  isPerishable:true,  active:true,  variants:1 },
    { id:"4", name:"Lait Entier",       category:"Crémerie",     isPerishable:true,  active:true,  variants:2 },
    { id:"5", name:"Souris Optique",    category:"Électronique", isPerishable:false, active:false, variants:4 },
    { id:"6", name:"Jus d'Orange",      category:"Boissons",     isPerishable:true,  active:true,  variants:3 },
];

// ── Variantes SKU ─────────────────────────────────────────────────────────────
export const MOCK_VARIANTS: MockVariant[] = [
    { id:"1", sku:"YNG-125G",  name:"Yaourt Nature 125g Danone", product:"Yaourt Nature",     stock:150, price:0.89,  alert:false, expiring:"2026-04-10" },
    { id:"2", sku:"YNG-500G",  name:"Yaourt Nature 500g Danone", product:"Yaourt Nature",     stock:4,   price:2.50,  alert:true,  expiring:"2026-04-06" },
    { id:"3", sku:"CLA-MEC",   name:"Clavier Mécanique RGB",     product:"Clavier Mécanique", stock:12,  price:89.99, alert:false },
    { id:"4", sku:"LAT-1L",    name:"Lait Entier 1L Président",  product:"Lait Entier",       stock:8,   price:1.20,  alert:true,  expiring:"2026-04-05" },
    { id:"5", sku:"PAIN-400G", name:"Pain de Campagne 400g",     product:"Pain de Campagne",  stock:0,   price:3.20,  alert:true,  expiring:"2026-04-04" },
    { id:"6", sku:"JUS-OR-1L", name:"Jus d'Orange 1L Tropicana", product:"Jus d'Orange",      stock:35,  price:2.80,  alert:false, expiring:"2026-05-20" },
];

// ── Stock ─────────────────────────────────────────────────────────────────────
export const MOCK_STOCK: MockStockItem[] = [
    { id:"1", sku:"YNG-125G",  name:"Yaourt Nature 125g", location:"Boutique Demo",    qty:150, alert:false, expDate:"2026-04-10" },
    { id:"2", sku:"YNG-500G",  name:"Yaourt Nature 500g", location:"Boutique Demo",    qty:4,   alert:true,  expDate:"2026-04-06" },
    { id:"3", sku:"LAT-1L",    name:"Lait Entier 1L",     location:"Entrepôt Central", qty:80,  alert:false, expDate:"2026-04-20" },
    { id:"4", sku:"CLA-MEC",   name:"Clavier Mécanique",  location:"Boutique Demo",    qty:12,  alert:false },
    { id:"5", sku:"PAIN-400G", name:"Pain de Campagne",   location:"Boutique Demo",    qty:0,   alert:true,  expDate:"2026-04-04" },
    { id:"6", sku:"JUS-OR-1L", name:"Jus d'Orange 1L",    location:"Entrepôt Central", qty:35,  alert:false, expDate:"2026-05-20" },
];

// ── Transactions ──────────────────────────────────────────────────────────────
export const MOCK_TRANSACTIONS: MockTransaction[] = [
    { id:"TXN-001", type:"SALE",     partner:"Client Martin",      amount:45.60,  date:"2026-04-04", status:"VALIDATED", lines:3, user:"alice@techsolutions.com" },
    { id:"TXN-002", type:"PURCHASE", partner:"Fournisseur Lactel", amount:320.00, date:"2026-04-03", status:"VALIDATED", lines:5, user:"marc@techsolutions.com"  },
    { id:"TXN-003", type:"SALE",     partner:"Client Dubois",      amount:12.80,  date:"2026-04-03", status:"PENDING",   lines:2, user:"alice@techsolutions.com" },
    { id:"TXN-004", type:"SALE",     partner:"Client Renard",      amount:89.99,  date:"2026-04-02", status:"CANCELLED", lines:1, user:"alice@techsolutions.com" },
    { id:"TXN-005", type:"PURCHASE", partner:"Fournisseur Danone", amount:580.00, date:"2026-04-01", status:"VALIDATED", lines:8, user:"marc@techsolutions.com"  },
];
