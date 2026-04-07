
import api from "./client";
import type {
    UserResponse,
    CreateUserRequest,
    UpdateUserRequest,
    PageResponse,
} from "../types";

/**
 * POST /api/users — ADMIN uniquement.
 * Le companyId est extrait du token JWT côté serveur.
 */
export async function createUser(body: CreateUserRequest): Promise<UserResponse> {
    const { data } = await api.post<UserResponse>("/api/users", body);
    return data;
}

/**
 * GET /api/users — ADMIN uniquement.
 * Retourne uniquement les Users de la Company de l'ADMIN connecté.
 */
export async function getUsers(
    page = 0,
    size = 20
): Promise<PageResponse<UserResponse>> {
    const { data } = await api.get<PageResponse<UserResponse>>(
        `/api/users?page=${page}&size=${size}`
    );
    return data;
}

/**
 * PATCH /api/users/:id — ADMIN uniquement.
 * Mise à jour partielle.
 */
export async function updateUser(
    id: string,
    body: UpdateUserRequest
): Promise<UserResponse> {
    const { data } = await api.patch<UserResponse>(`/api/users/${id}`, body);
    return data;
}

/**
 * PATCH /api/users/:id/deactivated — ADMIN uniquement.
 * Soft delete (active = false).
 */
export async function deactivateUser(id: string): Promise<UserResponse> {
    const { data } = await api.patch<UserResponse>(`/api/users/${id}/deactivated`);
    return data;
}