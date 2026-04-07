import { useState, useCallback } from "react";
import { AxiosError } from "axios";
import type { ProblemDetail } from "../types";

interface ApiState<T> {
    data:     T | null;
    loading:  boolean;
    error:    string | null;
}

/**
 * Hook générique pour wraper un appel API.
 *
 * Exemple d'utilisation :
 *   const { execute, loading, error } = useApi(createUser);
 *   await execute(body);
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
            // Extraire le message d'erreur RFC 7807 si disponible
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