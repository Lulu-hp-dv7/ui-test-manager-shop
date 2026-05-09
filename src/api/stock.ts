import api from "./client";
import type {
    PageResponse, Warehouse, StockLot, StockMovement,
    QuantityResponse, CreateWarehouseRequest, SupplyRequest, AdjustRequest,
} from "../types";

// ── Entrepôts ─────────────────────────────────────────────────────────────────
export async function createWarehouse(body: CreateWarehouseRequest): Promise<Warehouse> {
    const { data } = await api.post<Warehouse>("/stock/warehouses", body);
    return data;
}

export async function getWarehouses(page = 0, size = 20): Promise<PageResponse<Warehouse>> {
    const { data } = await api.get<PageResponse<Warehouse>>(
        `/stock/warehouses?page=${page}&size=${size}`
    );
    return data;
}

export async function getWarehouseById(id: string): Promise<Warehouse> {
    const { data } = await api.get<Warehouse>(`/stock/warehouses/${id}`);
    return data;
}

// ── Lots ──────────────────────────────────────────────────────────────────────
export async function supplyStock(body: SupplyRequest): Promise<StockLot> {
    const { data } = await api.post<StockLot>("/stock/lots", body);
    return data;
}

export async function getLotsByVariant(
    variantId: string, page = 0, size = 20
): Promise<PageResponse<StockLot>> {
    const { data } = await api.get<PageResponse<StockLot>>(
        `/stock/lots/variant/${variantId}?page=${page}&size=${size}`
    );
    return data;
}

export async function getAvailableQuantity(variantId: string): Promise<QuantityResponse> {
    const { data } = await api.get<QuantityResponse>(
        `/stock/lots/variant/${variantId}/quantity`
    );
    return data;
}

export async function adjustLot(id: string, body: AdjustRequest): Promise<StockLot> {
    const { data } = await api.patch<StockLot>(`/stock/lots/${id}/adjust`, body);
    return data;
}

// ── Mouvements ────────────────────────────────────────────────────────────────
export async function getMovementsByLot(
    lotId: string, page = 0, size = 20
): Promise<PageResponse<StockMovement>> {
    const { data } = await api.get<PageResponse<StockMovement>>(
        `/stock/lots/${lotId}/movements?page=${page}&size=${size}`
    );
    return data;
}

export async function getMovementsByVariant(
    variantId: string, page = 0, size = 20
): Promise<PageResponse<StockMovement>> {
    const { data } = await api.get<PageResponse<StockMovement>>(
        `/stock/movements/variant/${variantId}?page=${page}&size=${size}`
    );
    return data;
}