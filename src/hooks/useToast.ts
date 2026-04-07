import { useState, useCallback } from "react";

type ToastType = "success" | "error" | "warning";

interface ToastState {
    message: string;
    type:    ToastType;
}

export function useToast() {
    const [toast, setToast] = useState<ToastState | null>(null);

    // useCallback évite de recréer la fonction à chaque render
    const notify = useCallback((message: string, type: ToastType = "success") => {
        setToast({ message, type });
    }, []);

    const dismiss = useCallback(() => setToast(null), []);

    return { toast, notify, dismiss };
}