import api from "./client";
import type { DashboardStats, StockSummary, MovementReport, PageResponse } from "../types";

export async function getDashboardStats(): Promise<DashboardStats> {
    const { data } = await api.get<DashboardStats>("/reports/dashboard");
    return data;
}

export async function getStockSummary(
    page = 0, size = 20
): Promise<PageResponse<StockSummary>> {
    const { data } = await api.get<PageResponse<StockSummary>>(
        `/reports/stock?page=${page}&size=${size}`
    );
    return data;
}

export async function getMovementReport(params?: {
    from?: string;
    to?:   string;
}): Promise<MovementReport[]> {
    const q = new URLSearchParams();
    if (params?.from) q.set("from", params.from);
    if (params?.to)   q.set("to",   params.to);
    const { data } = await api.get<MovementReport[]>(`/reports/movements?${q}`);
    return data;
}