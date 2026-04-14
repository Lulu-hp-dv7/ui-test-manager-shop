export interface Category {
    id:         string;
    companyId:  string;
    name:       string;
    delayAlert: number;
    createdAt:  string;
    updatedAt:  string;
}

export interface Product {
    id:          string;
    companyId:   string;
    categoryId:  string;
    name:        string;
    perishable:  boolean;   // isPerishable en Java → Spring sérialise en "perishable"
    active:      boolean;
    createdAt:   string;
    updatedAt:   string;
}

export interface ProductVariant {
    id:           string;
    companyId:    string;
    productId:    string;
    sku:          string;
    completeName: string;
    active:       boolean;
    createdAt:    string;
    updatedAt:    string;
}

/** Résultat de la recherche full-text (JOIN variant ↔ product) */
export interface VariantSearchResult {
    productId:   string;
    productName: string;
    variantId:   string;
    sku:         string;
    variantName: string;
    active:      boolean;
}

export interface PriceHistory {
    id:               string;
    productVariantId: string;
    unitPrice:        number;
    taxRate:          number;
    promotion:        boolean;
    startDate:        string;
    endDate:          string | null;  // null = prix actif
    createdAt:        string;
}

export interface CreateCategoryRequest {
    name:       string;
    delayAlert: number;
}

export interface UpdateCategoryRequest {
    name?:       string;
    delayAlert?: number;
}

export interface CreateProductRequest {
    name:       string;
    categoryId: string;
}

export interface UpdateProductRequest {
    name?:   string;
    active?: boolean;
}

export interface CreateVariantRequest {
    sku:          string;
    productId:    string;
    completeName: string;
}

export interface UpdateVariantRequest {
    completeName?: string;
    active?:       boolean;
}

export interface SetPriceRequest {
    unitPrice:   number;
    taxRate:     number;
    isPromotion: boolean;
}