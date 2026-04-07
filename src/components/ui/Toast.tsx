import React from "react";

type ToastType = "success" | "error" | "warning";

interface ToastProps {
    message: string;
    type:    ToastType;
    onClose: () => void;
}

const TOAST_CLASSES: Record<ToastType, string> = {
    success: "bg-emerald-600",
    error:   "bg-red-600",
    warning: "bg-amber-500",
};

const TOAST_ICONS: Record<ToastType, string> = {
    success: "✓",
    error:   "✕",
    warning: "⚠",
};

export function Toast({ message, type, onClose }: ToastProps) {
    // Auto-fermeture après 3.5 secondes
    React.useEffect(() => {
        const timer = setTimeout(onClose, 3500);
        return () => clearTimeout(timer); // nettoyage si le composant est démonté avant
    }, [onClose]);

    return (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3
      rounded-xl shadow-xl text-white text-sm font-medium animate-fade-in
      ${TOAST_CLASSES[type]}`}>
            <span>{TOAST_ICONS[type]}</span>
            <span>{message}</span>
            <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100">×</button>
        </div>
    );
}
