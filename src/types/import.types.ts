/** Types d'import supportés — doit correspondre à l'enum Java ImportType */
export type ImportType = "PRODUCT" | "CATEGORY" | "PRICE" | "VARIANT";

/** Statuts du pipeline d'import */
export type ImportStatus =
    | "PENDING"
    | "PROCESSING"
    | "PARTIAL"
    | "SUCCESS"
    | "FAILED";

/** Réponse d'un job d'import — correspond à ImportJobResponse.java */
export interface ImportJobResponse {
    id:               string;
    type:             ImportType;
    status:           ImportStatus;
    originalFileName: string;
    totalRows:        number;
    successRows:      number;
    failedRows:       number;
    createdAt:        string;
    completedAt:      string | null;
    summary:          string;
}

/** Ligne d'erreur individuelle */
export interface ImportErrorLine {
    rowNumber: number;
    field:     string;
    code:      string;
    message:   string;
}

/** Rapport complet des erreurs — correspond à ImportErrorResponse.java */
export interface ImportErrorResponse {
    jobId:      string;
    errorCount: number;
    errors:     ImportErrorLine[];
}