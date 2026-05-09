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