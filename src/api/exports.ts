import api from "./client";
import type { ImportType } from "../types";

/**
 * Utilitaire interne — déclenche le téléchargement d'un blob.
 * Crée un lien <a> invisible, le clique, puis le supprime.
 */
function triggerDownload(blob: Blob, fileName: string): void {
    const url = URL.createObjectURL(blob);
    const a   = document.createElement("a");
    a.href     = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/**
 * GET /exports/template?type={type}
 * Télécharge un fichier Excel vierge pré-formaté pour l'import.
 */
export async function downloadTemplate(type: ImportType): Promise<void> {
    const { data, headers } = await api.get(`/exports/template?type=${type}`, {
        responseType: "blob",
    });

    // Extraire le nom de fichier depuis le header Content-Disposition si présent
    const disposition = headers["content-disposition"] as string | undefined;
    const match       = disposition?.match(/filename="?([^"]+)"?/);
    const fileName    = match?.[1] ?? `template_${type.toLowerCase()}_import.xlsx`;

    triggerDownload(data as Blob, fileName);
}

/**
 * GET /exports/catalogue?type={type}
 * Exporte les données réelles du catalogue en Excel.
 * type est optionnel : sans type = export complet.
 */
export async function exportCatalogue(type?: ImportType): Promise<void> {
    const url = type
        ? `/exports/catalogue?type=${type}`
        : `/exports/catalogue`;

    const { data, headers } = await api.get(url, { responseType: "blob" });

    const disposition = headers["content-disposition"] as string | undefined;
    const match       = disposition?.match(/filename="?([^"]+)"?/);
    const suffix      = type ? type.toLowerCase() : "complet";
    const fileName    = match?.[1] ?? `export_catalogue_${suffix}.xlsx`;

    triggerDownload(data as Blob, fileName);
}

/**
 * GET /exports/inventory
 * Génère la feuille d'inventaire physique avec colonnes éditables.
 */
export async function exportInventory(): Promise<void> {
    const { data, headers } = await api.get("/exports/inventory", {
        responseType: "blob",
    });

    const disposition = headers["content-disposition"] as string | undefined;
    const match       = disposition?.match(/filename="?([^"]+)"?/);
    const today       = new Date().toISOString().slice(0, 10);
    const fileName    = match?.[1] ?? `inventaire_physique_${today}.xlsx`;

    triggerDownload(data as Blob, fileName);
}