import { TX_STATUS_META } from "../../../constants";
import type { TransactionStatus } from "../../../types";

interface Props {
    status: TransactionStatus;
    showIcon?: boolean;
}

/**
 * Badge coloré pour le statut d'une transaction.
 * Réutilisé dans la liste, le détail et les confirmations.
 */
export function TransactionStatusBadge({ status, showIcon = true }: Props) {
    const meta = TX_STATUS_META[status];
    return (
        <span className={`
            inline-flex items-center gap-1 text-xs font-semibold
            px-2.5 py-1 rounded-full border
            ${meta.badge}
        `}>
            {showIcon && <span>{meta.icon}</span>}
            {meta.label}
        </span>
    );
}