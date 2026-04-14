
import api from "./client";
import type {CreateUserRequest, UpdateUserRequest, UserResponse, UserRole, PageResponse} from "../types";

const BASE = "/users";

/**
 * POST /api/users — ADMIN uniquement.
 * Le companyId est extrait du token JWT côté serveur.
 */
export async function createUser(body: CreateUserRequest): Promise<UserResponse> {
    const { data } = await api.post<UserResponse>(BASE , body);
    return data;
}

/**
 * GET /api/users — ADMIN uniquement.
 * Retourne uniquement les Users de la Company de l'ADMIN connecté.
 * Filtres optionnels combinables : email (partial), role, active.
 */
export async function getUsers(params?: {
    page?:   number;
    size?:   number;
    email?:  string;
    role?:   UserRole;
    active?: boolean;
}): Promise<PageResponse<UserResponse>> {
    const q = new URLSearchParams();
    if (params?.page  != null)  q.set("page",   String(params.page));
    if (params?.size  != null)  q.set("size",   String(params.size));
    if (params?.email)           q.set("email",  params.email);
    if (params?.role)            q.set("role",   params.role);
    if (params?.active != null)  q.set("active", String(params.active));

    const { data } = await api.get<PageResponse<UserResponse>>(`/users?${q}`);
    return data;
}

/** GET /users/:id */
export async function getUserById(id: string): Promise<UserResponse> {
    const { data } = await api.get<UserResponse>(`/users/${id}`);
    return data;
}

/**
 * PATCH /users/:id — ADMIN uniquement.
 * Mise à jour partielle.
 */
export async function updateUser(
    id: string,
    body: UpdateUserRequest
): Promise<UserResponse> {
    const { data } = await api.patch<UserResponse>(`/users/${id}`, body);
    return data;
}

/**
 * PATCH /users/:id/deactivated — ADMIN uniquement.
 * Soft delete (active = false).
 */
export async function deactivateUser(id: string): Promise<UserResponse> {
    const { data } = await api.patch<UserResponse>(`/users/${id}/deactivated`);
    return data;
}

/**
 * PATCH /users/:id/activate — réactivation.
 */
export async function reactivateUser(id: string): Promise<UserResponse> {
    const { data } = await api.patch<UserResponse>(`/users/${id}/activate`);
    return data;
}