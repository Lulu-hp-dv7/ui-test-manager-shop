import React from "react";

interface ModalProps {
    title:     string;
    subtitle?: string;
    children:  React.ReactNode;
    onClose:   () => void;
    wide?:     boolean;
}

export function Modal({ title, subtitle, children, onClose, wide = false }: ModalProps) {
    // Fermer avec Escape
    React.useEffect(() => {
        const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [onClose]);

    return (
        // Overlay sombre avec blur
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && onClose()} // clic hors modal → fermer
        >
            <div className={`bg-white rounded-2xl shadow-2xl w-full ${wide ? "max-w-xl" : "max-w-md"} max-h-[90vh] overflow-y-auto`}>
                {/* Header sticky */}
                <div className="flex items-start justify-between p-5 border-b border-gray-100 sticky top-0 bg-white z-10">
                    <div>
                        <h3 className="font-bold text-gray-800">{title}</h3>
                        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-lg"
                        aria-label="Fermer"
                    >
                        ×
                    </button>
                </div>
                <div className="p-5">{children}</div>
            </div>
        </div>
    );
}