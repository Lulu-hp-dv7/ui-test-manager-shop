export type LotStatus    = "ACTIVE" | "EXHAUSTED" | "EXPIRED";
export type MovementType =
    | "SUPPLY" | "SALE" | "RETURN_IN" | "RETURN_OUT"
    | "ADJUSTMENT_IN" | "ADJUSTMENT_OUT" | "EXPIRY"
    | "TRANSFER_IN"   | "TRANSFER_OUT";

export interface Warehouse {
    id:        string;
    companyId: string;
    name:      string;
    location:  string | null;
    active:    boolean;
    createdAt: string;
    updatedAt: string;
}

export interface StockLot {
    id:              string;
    companyId:       string;
    variantId:       string;
    warehouseId:     string;
    quantity:        number;
    initialQuantity: number;
    batchNumber:     string | null;
    expirationDate:  string | null;  // ISO date
    unitCostPrice:   number | null;
    status:          LotStatus;
    createdAt:       string;
    updatedAt:       string;
}

export interface StockMovement {
    id:             string;
    companyId:      string;
    lotId:          string;
    variantId:      string;
    warehouseId:    string;
    type:           MovementType;
    quantity:       number;
    quantityBefore: number;
    quantityAfter:  number;
    referenceId:    string | null;
    notes:          string | null;
    performedBy:    string;
    createdAt:      string;
}

export interface QuantityResponse {
    variantId:         string;
    availableQuantity: number;
}

export interface CreateWarehouseRequest {
    name:     string;
    location?: string;
}

export interface SupplyRequest {
    variantId:      string;
    warehouseId:    string;
    quantity:       number;
    batchNumber?:   string;
    expirationDate?: string;
    unitCostPrice?:  number;
}

export interface AdjustRequest {
    newQuantity: number;
    notes:       string;
}