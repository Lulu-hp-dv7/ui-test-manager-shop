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

export interface SalesReport {
    date:             string;   // ISO date
    transactionCount: number;
    lineCount:        number;
    unitsSold:        number;
    totalHt:          number;
    totalTtc:         number;
    totalCost:        number;
    margin:           number;
}

export interface TopVariant {
    rank:        number;
    variantId:   string;
    sku:         string;
    variantName: string;
    productName: string;
    unitsSold:   number;
    totalTtc:    number;
    totalCost:   number;
    margin:      number;
}

export interface PeriodComparison {
    currentTtc:                    number;
    currentTransactions:           number;
    currentUnits:                  number;
    previousTtc:                   number;
    previousTransactions:          number;
    previousUnits:                 number;
    ttcEvolutionPercent:           number | null;
    transactionsEvolutionPercent:  number | null;
}

export interface SalesReportOutput {
    from:        string;
    to:          string;
    comparison:  PeriodComparison;
    dailySales:  SalesReport[];
    topVariants: TopVariant[];
}