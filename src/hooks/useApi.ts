import { useState, useCallback } from "react";
import { AxiosError } from "axios";
import type { ProblemDetail } from "../types";

interface ApiState<T> {
    data:    T | null;
    loading: boolean;
    error:   string | null;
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

    const execute = useCallback(async (...args: TArgs): Promise<TResult | null> => {
        setState({ data: null, loading: true, error: null });
        try {
            const result = await apiFn(...args);
            setState({ data: result, loading: false, error: null });
            return result;
        } catch (err) {
            const axiosErr = err as AxiosError<ProblemDetail>;
            const message =
                axiosErr.response?.data?.detail ??
                axiosErr.message ??
                "Une erreur inattendue s'est produite.";
            setState({ data: null, loading: false, error: message });
            return null;
        }
    }, [apiFn]);

    return { ...state, execute };
}
