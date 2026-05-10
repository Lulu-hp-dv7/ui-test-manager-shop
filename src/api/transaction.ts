import api from "./client";
import type {
    PageResponse,
    TransactionSummary,
    TransactionDetail,
    CreateTransactionRequest,
    TransactionType,
    TransactionStatus,
} from "../types";

/** Paramètres de filtrage pour la liste. */
export interface TransactionFilters {
    type?:    TransactionType;
    status?:  TransactionStatus;
    from?:    string;     // ISO 8601
    to?:      string;     // ISO 8601
    partner?: string;
    page?:    number;
    size?:    number;
}

/**
 * GET /transactions — liste paginée avec filtres combinables.
 * Ne charge PAS les lignes (TransactionSummary).
 */
export async function getTransactions(
    filters: TransactionFilters = {}
): Promise<PageResponse<TransactionSummary>> {
    const q = new URLSearchParams();
    if (filters.type)    q.set("type",    filters.type);
    if (filters.status)  q.set("status",  filters.status);
    if (filters.from)    q.set("from",    filters.from);
    if (filters.to)      q.set("to",      filters.to);
    if (filters.partner) q.set("partner", filters.partner);
    q.set("page", String(filters.page ?? 0));
    q.set("size", String(filters.size ?? 20));
    q.set("sort", "createdAt,desc");

    const { data } = await api.get<PageResponse<TransactionSummary>>(
        `/transactions?${q}`
    );
    return data;
}

/**
 * GET /transactions/{id} — détail complet avec lignes.
 */
export async function getTransactionById(
    id: string
): Promise<TransactionDetail> {
    const { data } = await api.get<TransactionDetail>(`/transactions/${id}`);
    return data;
}

/**
 * POST /transactions — créer une transaction (DRAFT).
 * Stock non encore modifié à cette étape.
 */
export async function createTransaction(
    body: CreateTransactionRequest
): Promise<TransactionDetail> {
    const { data } = await api.post<TransactionDetail>("/transactions", body);
    return data;
}

/**
 * POST /transactions/{id}/confirm
 * Déclenche les mouvements de stock (FEFO pour SALE, nouveau lot pour PURCHASE).
 * Action irréversible.
 */
export async function confirmTransaction(
    id: string
): Promise<TransactionDetail> {
    const { data } = await api.post<TransactionDetail>(
        `/transactions/${id}/confirm`
    );
    return data;
}

/**
 * POST /transactions/{id}/cancel
 * Annule une transaction DRAFT ou CONFIRMED.
 * Impossible sur une transaction COMPLETED.
 */
export async function cancelTransaction(
    id: string
): Promise<TransactionDetail> {
    const { data } = await api.post<TransactionDetail>(
        `/transactions/${id}/cancel`
    );
    return data;
}