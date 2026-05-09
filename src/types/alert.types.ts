export type AlertType     = "LOW_STOCK" | "EXPIRY_SOON" | "LOT_EXPIRED" | "NO_PRICE_DEFINED" | "WAREHOUSE_EMPTY";
export type AlertSeverity = "INFO" | "WARNING" | "CRITICAL";

export interface Alert {
    companyId:     string;
    type:          AlertType;
    severity:      AlertSeverity;
    resourceId:    string;
    resourceLabel: string;
    message:       string;
    metadata:      unknown;
    generatedAt:   string;
}

export interface AlertCountResponse {
    critical: number;
    warning:  number;
    info:     number;
    total:    number;
}
// types/reporting.types.ts
export interface DashboardStats {
    activeProducts:    number;
    activeVariants:    number;
    categoriesCount:   number;
    totalActiveLots:   number;
    expiringLotsCount: number;
    expiredLotsCount:  number;
    lowStockVariants:  number;
    totalStockValue:   number;
    activeUsers:       number;
    totalUsers:        number;
    successfulImports: number;
    failedImports:     number;
}

export interface StockSummary {
    variantId:          string;
    sku:                string;
    variantName:        string;
    productName:        string;
    totalQuantity:      number;
    expiringLotsCount:  number;
    expiredLotsCount:   number;
    totalStockValue:    number;
}

export interface MovementReport {
    date:          string;
    type:          string;
    count:         number;
    totalQuantity: number;
}