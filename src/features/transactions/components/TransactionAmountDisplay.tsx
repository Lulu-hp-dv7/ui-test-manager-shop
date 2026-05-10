import { formatPrice } from "../../../utils/format";

interface Props {
    amount:    number;
    className?: string;
    size?:     "sm" | "md" | "lg";
}

/**
 * Affichage du montant TTC avec formatage monétaire.
 * Tailles : sm (liste), md (carte), lg (détail).
 */
export function TransactionAmountDisplay({ amount, className = "", size = "md" }: Props) {
    const sizeClass = {
        sm:  "text-sm font-semibold",
        md:  "text-base font-bold",
        lg:  "text-2xl font-bold",
    }[size];

    return (
        <span className={`${sizeClass} text-gray-800 dark:text-slate-200 ${className}`}>
            {formatPrice(amount)}
            <span className="text-xs font-normal text-gray-400 dark:text-slate-500 ml-1">
                TTC
            </span>
        </span>
    );
}