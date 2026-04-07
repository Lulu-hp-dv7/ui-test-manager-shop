import React from "react";

type BtnVariant = "primary" | "secondary" | "danger" | "ghost" | "warning";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label:     string;
  variant?:  BtnVariant;
  icon?:     string;
  small?:    boolean;
  loading?:  boolean;
}

const VARIANT_CLASSES: Record<BtnVariant, string> = {
  primary:   "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm",
  secondary: "bg-white hover:bg-gray-50 text-gray-700 border border-gray-200",
  danger:    "bg-red-50 hover:bg-red-100 text-red-600 border border-red-200",
  ghost:     "text-gray-500 hover:text-gray-700 hover:bg-gray-100",
  warning:   "bg-orange-50 hover:bg-orange-100 text-orange-600 border border-orange-200",
};

export function Button({
                         label, variant = "primary", icon, small = false,
                         loading = false, disabled, ...rest
                       }: ButtonProps) {
  const sizeClass = small ? "text-xs px-2.5 py-1.5" : "text-sm px-4 py-2";
  return (
      <button
          disabled={disabled || loading}
          className={`inline-flex items-center gap-1.5 font-medium rounded-xl transition-all
        disabled:opacity-50 disabled:cursor-not-allowed
        ${sizeClass} ${VARIANT_CLASSES[variant]}`}
          {...rest}
      >
        {loading ? <span className="animate-spin">⏳</span> : icon && <span>{icon}</span>}
        {label}
      </button>
  );
}
