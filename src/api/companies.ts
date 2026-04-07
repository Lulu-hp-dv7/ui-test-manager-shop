import api from "./client";
import type {
    CompanyResponse,
    CompanyWithAdminResponse,
    CreateCompanyWithAdminRequest,
    UpdateCompanyRequest,
    PageResponse,
} from "../types";

/**
 * POST /api/companies — SUPER_ADMIN uniquement.
 * Crée une Company ET son ADMIN en une opération atomique.
 */
export async function createCompanyWithAdmin(
    body: CreateCompanyWithAdminRequest
): Promise<CompanyWithAdminResponse> {
    const { data } = await api.post<CompanyWithAdminResponse>("/api/companies", body);
    return data;
}

/**
 * GET /api/companies — SUPER_ADMIN uniquement.
 * Retourne toutes les Companies (paginé).
 */
export async function getCompanies(
    page = 0,
    size = 20
): Promise<PageResponse<CompanyResponse>> {
    const { data } = await api.get<PageResponse<CompanyResponse>>(
        `/api/companies?page=${page}&size=${size}&sort=name,asc`
    );
    return data;
}

/**
 * GET /api/companies/:id — SUPER_ADMIN ou ADMIN (sa propre Company).
 */
export async function getCompanyById(id: string): Promise<CompanyResponse> {
    const { data } = await api.get<CompanyResponse>(`/api/companies/${id}`);
    return data;
}

/**
 * PATCH /api/companies/:id — SUPER_ADMIN ou ADMIN (sa propre Company).
 * Mise à jour partielle (seuls les champs fournis sont modifiés).
 */
export async function updateCompany(
    id: string,
    body: UpdateCompanyRequest
): Promise<CompanyResponse> {
    const { data } = await api.patch<CompanyResponse>(`/api/companies/${id}`, body);
    return data;
}

/**
 * DELETE /api/companies/:id — SUPER_ADMIN uniquement.
 * Interdit si la Company a de l'activité (422).
 */
export async function deleteCompany(id: string): Promise<void> {
    await api.delete(`/api/companies/${id}`);
}