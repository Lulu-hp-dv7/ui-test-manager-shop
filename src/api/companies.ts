import api from "./client";
import type {
    CompanyResponse, CompanyStatsResponse,
    CompanyWithAdminResponse,
    CreateCompanyWithAdminRequest,
    UpdateCompanyRequest, PageResponse
} from "../types";


/**
 * POST /api/companies — SUPER_ADMIN uniquement.
 * Crée une Company ET son ADMIN en une opération atomique.
 */
export async function createCompanyWithAdmin(
    body: CreateCompanyWithAdminRequest
): Promise<CompanyWithAdminResponse> {
    const {data} = await api.post<CompanyWithAdminResponse>("/companies", body);
    return data;
}

/**
 * GET /companies — SUPER_ADMIN uniquement.
 * Retourne toutes les Companies (paginé).
 */
export async function getCompanies(
    page = 0,
    size = 20
): Promise<PageResponse<CompanyResponse>> {
    const {data} = await api.get<PageResponse<CompanyResponse>>(
        `/companies?page=${page}&size=${size}&sort=name,asc`
    );
    return data;
}

/**
 * GET /companies/:id — SUPER_ADMIN ou ADMIN (sa propre Company).
 */
export async function getCompanyById(id: string): Promise<CompanyResponse> {
    const {data} = await api.get<CompanyResponse>(`/companies/${id}`);
    return data;
}

/** GET /companies/:id/stats */
export async function getCompanyStats(id: string): Promise<CompanyStatsResponse> {
    const {data} = await api.get<CompanyStatsResponse>(`/companies/${id}/stats`);
    return data;
}

/**
 * PATCH /companies/:id — SUPER_ADMIN ou ADMIN (sa propre Company).
 * Mise à jour partielle (seuls les champs fournis sont modifiés).
 */
export async function updateCompany(
    id: string,
    body: UpdateCompanyRequest
): Promise<CompanyResponse> {
    const {data} = await api.patch<CompanyResponse>(`/companies/${id}`, body);
    return data;
}

/**
 * DELETE /companies/:id — SUPER_ADMIN uniquement.
 * Interdit si la Company a de l'activité (422).
 */
export async function deleteCompany(id: string): Promise<void> {
    await api.delete(`/companies/${id}`);
}