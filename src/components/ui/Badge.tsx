import { ROLE_META } from "../../constants";
import type { UserRole } from "../../types";

export function RoleBadge({ role }: { role: UserRole }) {
    const m = ROLE_META[role] ?? { label: role, badge: "bg-gray-100 text-gray-600", icon: "?" };
    return (
        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border ${m.badge}`}>
      {m.icon} {m.label}
    </span>
    );
}

export function Badge({ label, cls }: { label: string; cls: string }) {
    return (
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${cls}`}>
      {label}
    </span>
    );
}

export function ActiveBadge({ active }: { active: boolean }) {
    return (
        <Badge
            label={active ? "Actif" : "Inactif"}
            cls={active
                ? "bg-green-100 text-green-700 border-green-200"
                : "bg-gray-100 text-gray-500 border-gray-200"}
        />
    );
}