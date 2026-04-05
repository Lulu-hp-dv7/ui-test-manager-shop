type Props = {
  label: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  icon?: string;
  small?: boolean;
}

export const Button = ({
  label,
  onClick,
  variant = "primary",
  icon,
  small = false,
}: Props ) => {
  const base = `inline-flex items-center gap-1.5 font-medium rounded-xl transition-all cursor-pointer ${small ? "text-xs px-3 py-1.5" : "text-sm px-4 py-2"}`;
  const v = {
    primary: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm",
    secondary: "bg-white hover:bg-gray-50 text-gray-700 border border-gray-200",
    danger: "bg-red-50 hover:bg-red-100 text-red-600 border border-red-200",
    ghost: "text-gray-500 hover:text-gray-800 hover:bg-gray-100",
  };
  return (
    <button className={`${base} ${v[variant]}`} onClick={onClick}>
      {icon && <span>{icon}</span>}
      {label}
    </button>
  );
};
