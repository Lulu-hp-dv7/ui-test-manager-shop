import { ROLE_META, STATUS_META } from "../../constants";
import type { UserRole, TransactionStatus } from "../../types";

interface RoleBadgeProps { role: UserRole; }
interface StatusBadgeProps { status: TransactionStatus; }

/** Badge de rôle utilisateur (icône + label coloré). */
export function RoleBadge({ role }: RoleBadgeProps) {
    const m = ROLE_META[role];
    return (
        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border ${m.badge}`}>
      {m.icon} {m.label}
    </span>
    );
}

/** Badge de statut de transaction. */
export function StatusBadge({ status }: StatusBadgeProps) {
    const m = STATUS_META[status];
    return (
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${m.badge}`}>
      {m.label}
    </span>
    );
}

/** Badge générique (texte + classes CSS personnalisées). */
export function Badge({ label, cls }: { label: string; cls: string }) {
    return (
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${cls}`}>
      {label}
    </span>
    );
}
