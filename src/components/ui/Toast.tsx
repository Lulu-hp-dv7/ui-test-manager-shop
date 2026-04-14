import { useEffect } from "react";
import type { ToastType } from "../../hooks/useToast";

interface ToastProps { message: string; type: ToastType; onClose: () => void; }

const TOAST_CLASSES: Record<ToastType, string> = {
    success: "bg-emerald-600",
    error:   "bg-red-600",
    warning: "bg-amber-500",
};
const TOAST_ICONS: Record<ToastType, string> = {
    success: "✓",
    error: "✕",
    warning: "⚠",
};

export function Toast({ message, type, onClose }: ToastProps) {
    useEffect(() => {
        const t = setTimeout(onClose, 3500);
        return () => clearTimeout(t);
    }, [onClose]);

    return (
        <div className={`flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-white text-sm font-medium ${TOAST_CLASSES[type]}`}>
            <span>{TOAST_ICONS[type]}</span>
            <span>{message}</span>
            <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100">×</button>
        </div>
    );
}

export function ToastContainer({ toasts, onDismiss }: {
    toasts: { id: number; message: string; type: ToastType }[];
    onDismiss: (id: number) => void;
}) {
    return (
        <div className="fixed bottom-5 right-5 z-50 space-y-2 pointer-events-none">
            {toasts.map(t => (
                <div key={t.id} className="pointer-events-auto">
                    <Toast message={t.message} type={t.type} onClose={() => onDismiss(t.id)} />
                </div>
            ))}
        </div>
    );
}
