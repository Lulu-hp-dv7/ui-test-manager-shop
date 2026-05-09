import { useState, useCallback } from "react";
import { AxiosError } from "axios";
import type { ProblemDetail } from "../types";

export interface ApiError {
    status:  number;
    code:    string;
    detail:  string;
    fields?: string[];
}

interface ApiState<T> {
    data:    T | null;
    loading: boolean;
    error:   ApiError | null;
}

/**
 * Hook qui encapsule un appel API avec gestion automatique de :
 *  - l'état loading (true pendant l'appel, false après)
 *  - l'extraction du message d'erreur RFC 7807
 *  - le retour null en cas d'erreur (pour les conditions dans les composants)
 *
 * Usage :
 *   const { execute, loading } = useApi(getCompanies);
 *   const result = await execute(0, 20); // null si erreur
 */
export function useApi<TArgs extends unknown[], TResult>(
    apiFn: (...args: TArgs) => Promise<TResult>
) {
    const [state, setState] = useState<ApiState<TResult>>({
        data: null, loading: false, error: null,
    });

    const execute = useCallback(
        async (...args: TArgs): Promise<TResult | null> => {
            setState(s => ({ ...s, loading: true, error: null }));
            try {
                const result = await apiFn(...args);
                setState({ data: result, loading: false, error: null });
                return result;
            } catch (err) {
                const ax  = err as AxiosError<ProblemDetail>;
                const res = ax.response;
                const apiError: ApiError = {
                    status: res?.status ?? 0,
                    code:   res?.data?.title  ?? "UNKNOWN",
                    detail: res?.data?.detail ?? ax.message ?? "Erreur inattendue.",
                    fields: res?.data?.fields,
                };
                setState({ data: null, loading: false, error: apiError });
                return null;
            }
        },
        [apiFn]
    );

    return { ...state, execute };
}
