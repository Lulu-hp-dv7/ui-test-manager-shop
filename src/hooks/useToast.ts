import { useState, useCallback } from "react";

export type ToastType = "success" | "error" | "warning";

export interface ToastItem {
    id:      number;
    message: string;
    type:    ToastType;
}

export function useToast() {
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    const notify = useCallback((message: string, type: ToastType = "success") => {
        const id = Date.now();
        setToasts(t => [...t, { id, message, type }]);
        // Auto-dismiss après 3.5s
        setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
    }, []);

    const dismiss = useCallback((id: number) => {
        setToasts(t => t.filter(x => x.id !== id));
    }, []);

    const clearAll = useCallback(()=> {
        setToasts([])
    },[])

    return { toasts, notify, dismiss, clearAll };
}