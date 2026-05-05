import { useState, useEffect, useRef, useCallback } from "react";
import { getImportJob } from "../api/imports";
import type { ImportJobResponse, ImportStatus } from "../types";

const TERMINAL_STATUSES: ImportStatus[] = ["SUCCESS", "PARTIAL", "FAILED"];
const POLL_INTERVAL_MS = 2000; // 2 secondes entre chaque poll

interface UseImportPollingOptions {
    onComplete?: (job: ImportJobResponse) => void;
}

/**
 * Hook qui poll automatiquement le statut d'un job d'import.
 *
 * Démarre dès qu'un jobId est fourni.
 * S'arrête quand le statut est terminal (SUCCESS, PARTIAL, FAILED).
 * Nettoie le timer automatiquement au unmount.
 */
export function useImportPolling(
    jobId: string | null,
    options?: UseImportPollingOptions,
) {
    const [job,      setJob]      = useState<ImportJobResponse | null>(null);
    const [polling,  setPolling]  = useState(false);
    const intervalRef             = useRef<ReturnType<typeof setInterval> | null>(null);
    const onCompleteRef           = useRef(options?.onComplete);
    onCompleteRef.current         = options?.onComplete;

    const stopPolling = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        setPolling(false);
    }, []);

    useEffect(() => {
        if (!jobId) { stopPolling(); setJob(null); return; }

        setPolling(true);

        const poll = async () => {
            try {
                const data = await getImportJob(jobId);
                setJob(data);

                if (TERMINAL_STATUSES.includes(data.status)) {
                    stopPolling();
                    onCompleteRef.current?.(data);
                }
            } catch {
                // Erreur réseau transitoire → on continue de poller
            }
        };

        poll(); // premier appel immédiat
        intervalRef.current = setInterval(poll, POLL_INTERVAL_MS);

        return stopPolling;
    }, [jobId, stopPolling]);

    return { job, polling };
}