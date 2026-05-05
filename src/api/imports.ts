import api from "./client";
import type { ImportType, ImportJobResponse, ImportErrorResponse, PageResponse } from "../types";

/**
 * POST /imports/{type} — Upload fichier Excel + démarrage import async.
 * Le serveur retourne 202 Accepted avec le jobId pour polling.
 */
export async function uploadImport(
    type: ImportType,
    file: File,
    onProgress?: (percent: number) => void,
): Promise<ImportJobResponse> {
    const form = new FormData();
    form.append("file", file);

    const { data } = await api.post<ImportJobResponse>(
        `/imports/${type}`,
        form,
        {
            headers: { "Content-Type": "multipart/form-data" },
            onUploadProgress: (e) => {
                if (onProgress && e.total) {
                    onProgress(Math.round((e.loaded * 100) / e.total));
                }
            },
        },
    );
    return data;
}

/** GET /imports/{jobId} — Polling du statut d'un job. */
export async function getImportJob(jobId: string): Promise<ImportJobResponse> {
    const { data } = await api.get<ImportJobResponse>(`/imports/${jobId}`);
    return data;
}

/** GET /imports/{jobId}/errors — Rapport d'erreurs détaillé. */
export async function getImportErrors(jobId: string): Promise<ImportErrorResponse> {
    const { data } = await api.get<ImportErrorResponse>(`/imports/${jobId}/errors`);
    return data;
}

/** GET /imports — Historique paginé. */
export async function getImportHistory(
    page = 0,
    size = 10,
): Promise<PageResponse<ImportJobResponse>> {
    const { data } = await api.get<PageResponse<ImportJobResponse>>(
        `/imports?page=${page}&size=${size}`,
    );
    return data;
}