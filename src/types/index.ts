import type {UserRole} from "./user.types.ts";
import type {TransactionStatus, TransactionType} from "./shared.types.ts";

export type {ImportType, ImportStatus, ImportErrorLine, ImportJobResponse, ImportErrorResponse } from './import.types.ts'

export type { UserRole, Role, UserResponse, CreateUserRequest, UpdateUserRequest }
    from "./user.types";

export type {
    AppView,
    TransactionStatus,
    TransactionType,
    PageResponse,
    ProblemDetail,
}   from "./shared.types";

export type { AuthState, LoginRequest, LoginResponse, JwtPayload }
    from "./auth.types";

export type {
    CompanyResponse,
    CompanyWithAdminResponse,
    CompanyStatsResponse,
    AdminInfo,
    CreateCompanyWithAdminRequest,
    UpdateCompanyRequest,
}   from "./company.types";

export type {
    Category,
    Product,
    ProductVariant,
    VariantSearchResult,
    PriceHistory,
    CreateCategoryRequest,
    UpdateCategoryRequest,
    CreateProductRequest,
    UpdateProductRequest,
    CreateVariantRequest,
    UpdateVariantRequest,
    SetPriceRequest,
}   from "./catalogue.types";

export type {
    TransactionSummary,
    TransactionDetail,
    TransactionLineDetail,
    CreateTransactionRequest,
    CreateTransactionLineRequest,
} from "./transaction.types";

// ── Types mock (compatibilité mock/mock.ts) ───────────────────────────────────
// Ces interfaces sont utilisées uniquement par mock/mock.ts
// Elles seront supprimées quand les vues seront toutes connectées à l'API réelle

export interface MockCompany {
    id:        string;
    name:      string;
    regNumber: string;
    address:   string;
    users:     number;
    active:    boolean;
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

// Types mock catalogue (structure simplifiée pour les données statiques)
export interface MockCategory {
    id:         string;
    name:       string;
    delayAlert: number;
    products:   number;   // compteur dénormalisé, absent de l'API réelle
}

export interface MockProduct {
    id:           string;
    name:         string;
    category:     string;  // nom de la catégorie (pas l'UUID)
    isPerishable: boolean;
    active:       boolean;
    variants:     number;
}

export interface MockVariant {
    id:       string;
    sku:      string;
    name:     string;
    product:  string;
    stock:    number;
    price:    number;
    alert:    boolean;
    expiring?: string;
}

export interface MockStockItem {
    id:       string;
    sku:      string;
    name:     string;
    location: string;
    qty:      number;
    alert:    boolean;
    expDate?: string;
}

export interface MockTransaction {
    id:      string;
    type:    TransactionType;
    partner: string;
    amount:  number;
    date:    string;
    status:  TransactionStatus;
    lines:   number;
    user:    string;
}


export type { Warehouse, StockLot, StockMovement, QuantityResponse,
              CreateWarehouseRequest, SupplyRequest, AdjustRequest,
              LotStatus, MovementType }          from "./stock.types";

export type { Alert, AlertCountResponse,
              AlertType, AlertSeverity }         from "./alert.types";

export type { DashboardStats, StockSummary,
              MovementReport, SalesReport, TopVariant,
              PeriodComparison, SalesReportOutput}                   from "./reporting.types";