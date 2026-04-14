import React from "react";

export type BtnVariant = "primary" | "secondary" | "danger" | "ghost" | "success" | "warning";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    label:    string;
    variant?: BtnVariant;
    icon?:    string;
    small?:   boolean;
    loading?: boolean;
}

const VARIANTS: Record<BtnVariant, string> = {
    primary:   "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm",
    secondary: "bg-white hover:bg-gray-50 text-gray-700 border border-gray-200",
    danger:    "bg-red-50 hover:bg-red-100 text-red-600 border border-red-200",
    ghost:     "text-gray-500 hover:text-gray-700 hover:bg-gray-100",
    success:   "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200",
    warning:   "bg-orange-50 hover:bg-orange-100 text-orange-600 border border-orange-200",
};

export function Button({ label, variant = "primary", icon, small = false,
                           loading = false, disabled, className = "", ...rest }: ButtonProps) {
    const size = small ? "text-xs px-2.5 py-1.5" : "text-sm px-4 py-2";
    return (
        <button disabled={disabled || loading}
                className={`inline-flex items-center gap-1.5 font-medium rounded-xl transition-all
        disabled:opacity-50 disabled:cursor-not-allowed ${size} ${VARIANTS[variant]} ${className}`}
                {...rest}>
            {loading ? <span className="animate-spin">⏳</span> : icon && <span>{icon}</span>}
            {label}
        </button>
    );
}
