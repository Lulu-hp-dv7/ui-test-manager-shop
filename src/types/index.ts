export type Role = "ADMIN"|"INVENTORY_MANAGER"|"SALES_MANAGER"|"SELLER"|"AUDITOR";
export type View = "dashboard"|"companies"|"users"|"catalogue"|"stock"|"transactions"|"profile";
export type Status = "CREATED"|"PENDING"|"VALIDATED"|"CANCELLED";
export type TxType = "SALE"|"PURCHASE";

export interface AuthState { email: string; role: Role; name: string; companyName: string; }
export interface Company   { id:string; name:string; regNumber:string; address:string; users:number; active:boolean; }
export interface User      { id:string; firstName:string; lastName:string; email:string; role:Role; active:boolean; createdAt:string; }
export interface Category  { id:string; name:string; delaiAlert:number; products:number; }
export interface Product   { id:string; name:string; category:string; isPerissable:boolean; active:boolean; variants:number; }
export interface Variant   { id:string; sku:string; name:string; product:string; stock:number; price:number; alert:boolean; expiring?:string; }
export interface Transaction { id:string; type:TxType; partner:string; amount:number; date:string; status:Status; lines:number; user:string; }
export interface StockItem { id:string; sku:string; name:string; location:string; qty:number; alert:boolean; expDate?:string; }
