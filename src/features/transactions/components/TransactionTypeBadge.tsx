import { TX_TYPE_META } from "../../../constants";
import type { TransactionType } from "../../../types";

interface Props { type: TransactionType; }

/** Badge type SALE / PURCHASE. */
export function TransactionTypeBadge({ type }: Props) {
    const meta = TX_TYPE_META[type];
    return (
        <span className={`inline-flex items-center gap-1 text-sm font-bold ${meta.color}`}>
            {meta.icon} {meta.label}
        </span>
    );
}