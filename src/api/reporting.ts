import api from "./client";
import type {DashboardStats, StockSummary, MovementReport, PageResponse, SalesReportOutput} from "../types";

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


export async function getSalesReport(params?: {
    from?: string;
    to?:   string;
    topN?: number;
}): Promise<SalesReportOutput> {
    const q = new URLSearchParams();
    if (params?.from) q.set("from",  params.from);
    if (params?.to)   q.set("to",    params.to);
    if (params?.topN) q.set("topN",  String(params.topN));
    const { data } = await api.get<SalesReportOutput>(`/reports/sales?${q}`);
    return data;
}