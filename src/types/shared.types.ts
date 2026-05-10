export type AppView =
    | "dashboard" | "companies" | "users" | "catalogue"
    | "stock"     | "transactions" | "alerts" | "reports";

export type TransactionStatus =
    | "DRAFT"
    | "CONFIRMED"
    | "COMPLETED"
    | "CANCELLED";

export type TransactionType   = "SALE" | "PURCHASE";

/** Format de pagination Spring Boot (Page<T>) */
export interface PageResponse<T> {
    content:       T[];
    totalElements: number;
    totalPages:    number;
    number:        number;   // page courante 0-based
    size:          number;
    first:         boolean;
    last:          boolean;
    empty:         boolean;
}

/** Format d'erreur RFC 7807 retourné par GlobalExceptionHandler */
export interface ProblemDetail {
    type:    string;
    title:   string;
    status:  number;
    detail:  string;
    fields?: string[]; // présent uniquement pour VALIDATION_ERROR
}