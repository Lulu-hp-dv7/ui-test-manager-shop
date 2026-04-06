import type { Role, Company, User, Category, Product, Variant, StockItem, Transaction } from "../types";

export const DEMO_ACCOUNTS: {email:string;pass:string;role:Role;name:string;company:string}[] = [
    {email:"admin@demo.com",      pass:"Admin1234!",   role:"ADMIN",             name:"Super Admin",    company:"Boutique Demo"},
    {email:"marc@demo.com",       pass:"Manager123!",  role:"INVENTORY_MANAGER", name:"Marc Bernard",   company:"Boutique Demo"},
    {email:"sophie@demo.com",     pass:"Sales123!",    role:"SALES_MANAGER",     name:"Sophie Martin",  company:"Boutique Demo"},
    {email:"alice@demo.com",      pass:"Seller123!",   role:"SELLER",            name:"Alice Dupont",   company:"Boutique Demo"},
    {email:"auditor@demo.com",    pass:"Audit123!",    role:"AUDITOR",           name:"Paul Auditeur",  company:"Boutique Demo"},
];

export const MOCK_COMPANIES: Company[] = [
    {id:"1",name:"Boutique Demo",      regNumber:"12345678901234",address:"12 rue du Commerce, Paris",   users:5,  active:true},
    {id:"2",name:"Tech Solutions Sarl",regNumber:"98765432109876",address:"5 avenue Victor Hugo, Lyon",  users:3,  active:true},
    {id:"3",name:"Crémerie du Coin",   regNumber:"11223344556677",address:"8 place du Marché, Bordeaux", users:2,  active:false},
];

export const MOCK_USERS: User[] = [
    {id:"1",firstName:"Super",  lastName:"Admin",    email:"admin@demo.com",   role:"ADMIN",             active:true,  createdAt:"2026-01-10"},
    {id:"2",firstName:"Marc",   lastName:"Bernard",  email:"marc@demo.com",    role:"INVENTORY_MANAGER", active:true,  createdAt:"2026-01-15"},
    {id:"3",firstName:"Sophie", lastName:"Martin",   email:"sophie@demo.com",  role:"SALES_MANAGER",     active:true,  createdAt:"2026-02-01"},
    {id:"4",firstName:"Alice",  lastName:"Dupont",   email:"alice@demo.com",   role:"SELLER",            active:true,  createdAt:"2026-02-10"},
    {id:"5",firstName:"Paul",   lastName:"Auditeur", email:"auditor@demo.com", role:"AUDITOR",           active:false, createdAt:"2026-03-01"},
];

export const MOCK_CATEGORIES: Category[] = [
    {id:"1",name:"Crémerie",     delayAlert:5,  products:4},
    {id:"2",name:"Électronique", delayAlert:0,  products:6},
    {id:"3",name:"Boulangerie",  delayAlert:2,  products:3},
    {id:"4",name:"Boissons",     delayAlert:30, products:5},
];

export const MOCK_PRODUCTS: Product[] = [
    {id:"1",name:"Yaourt Nature",      category:"Crémerie",     isPerishable:true,  active:true,  variants:3},
    {id:"2",name:"Clavier Mécanique",  category:"Électronique", isPerishable:false, active:true,  variants:2},
    {id:"3",name:"Pain de Campagne",   category:"Boulangerie",  isPerishable:true,  active:true,  variants:1},
    {id:"4",name:"Lait Entier",        category:"Crémerie",     isPerishable:true,  active:true,  variants:2},
    {id:"5",name:"Souris Optique",     category:"Électronique", isPerishable:false, active:false, variants:4},
    {id:"6",name:"Jus d'Orange",       category:"Boissons",     isPerishable:true,  active:true,  variants:3},
];

export const MOCK_VARIANTS: Variant[] = [
    {id:"1",sku:"YNG-125G", name:"Yaourt Nature 125g Danone",  product:"Yaourt Nature",     stock:150, price:0.89, alert:false, expiring:"2026-04-10"},
    {id:"2",sku:"YNG-500G", name:"Yaourt Nature 500g Danone",  product:"Yaourt Nature",     stock:4,   price:2.50, alert:true,  expiring:"2026-04-06"},
    {id:"3",sku:"CLA-MEC",  name:"Clavier Mécanique RGB",      product:"Clavier Mécanique", stock:12,  price:89.99,alert:false},
    {id:"4",sku:"LAT-1L",   name:"Lait Entier 1L Président",   product:"Lait Entier",       stock:8,   price:1.20, alert:true,  expiring:"2026-04-05"},
    {id:"5",sku:"PAIN-400G",name:"Pain de Campagne 400g",      product:"Pain de Campagne",  stock:0,   price:3.20, alert:true,  expiring:"2026-04-04"},
    {id:"6",sku:"JUS-OR-1L",name:"Jus d'Orange 1L Tropicana",  product:"Jus d'Orange",      stock:35,  price:2.80, alert:false, expiring:"2026-05-20"},
];

export const MOCK_STOCK: StockItem[] = [
    {id:"1",sku:"YNG-125G", name:"Yaourt Nature 125g",  location:"Boutique Demo",  qty:150, alert:false, expDate:"2026-04-10"},
    {id:"2",sku:"YNG-500G", name:"Yaourt Nature 500g",  location:"Boutique Demo",  qty:4,   alert:true,  expDate:"2026-04-06"},
    {id:"3",sku:"LAT-1L",   name:"Lait Entier 1L",      location:"Entrepôt Central",qty:80, alert:false, expDate:"2026-04-20"},
    {id:"4",sku:"CLA-MEC",  name:"Clavier Mécanique",   location:"Boutique Demo",  qty:12,  alert:false},
    {id:"5",sku:"PAIN-400G",name:"Pain de Campagne",     location:"Boutique Demo",  qty:0,   alert:true,  expDate:"2026-04-04"},
    {id:"6",sku:"JUS-OR-1L",name:"Jus d'Orange 1L",     location:"Entrepôt Central",qty:35, alert:false, expDate:"2026-05-20"},
];

export const MOCK_TRANSACTIONS: Transaction[] = [
    {id:"TXN-001",type:"SALE",     partner:"Client Martin",    amount:45.60, date:"2026-04-04",status:"VALIDATED",lines:3,user:"alice@demo.com"},
    {id:"TXN-002",type:"PURCHASE", partner:"Fournisseur Lactel",amount:320.00,date:"2026-04-03",status:"VALIDATED",lines:5,user:"marc@demo.com"},
    {id:"TXN-003",type:"SALE",     partner:"Client Dubois",    amount:12.80, date:"2026-04-03",status:"PENDING",  lines:2,user:"alice@demo.com"},
    {id:"TXN-004",type:"SALE",     partner:"Client Renard",    amount:89.99, date:"2026-04-02",status:"CANCELLED",lines:1,user:"alice@demo.com"},
    {id:"TXN-005",type:"PURCHASE", partner:"Fournisseur Danone",amount:580.00,date:"2026-04-01",status:"VALIDATED",lines:8,user:"marc@demo.com"},
];