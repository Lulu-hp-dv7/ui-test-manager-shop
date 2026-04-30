import { RoleBadge }    from "../ui/Badge";
import { ThemeToggle }  from "../ui/ThemeToggle";
import { NAV_ITEMS }    from "../../constants";
import type { AppView, AuthState } from "../../types";

interface HeaderProps {
    auth:      AuthState;
    view:      AppView;
    collapsed: boolean;
    onToggle:  () => void;
}

export function Header({ auth, view, collapsed, onToggle }: HeaderProps) {
    const currentNav = NAV_ITEMS.find(n => n.view === view);

    return (
        <header className="
            bg-white dark:bg-slate-900
            border-b border-gray-100 dark:border-slate-800
            px-6 h-14 flex items-center justify-between shrink-0
            transition-colors
        ">
            <div className="flex items-center gap-3">
                <button
                    onClick={onToggle}
                    title={collapsed ? "Ouvrir le menu" : "Réduire le menu"}
                    className="
                        text-gray-400 dark:text-slate-400
                        hover:text-gray-600 dark:hover:text-slate-200
                        w-8 h-8 flex items-center justify-center rounded-lg
                        hover:bg-gray-100 dark:hover:bg-slate-800
                        transition-all
                    "
                >
                    {collapsed ? "▶" : "◀"}
                </button>
                {currentNav && (
                    <span className="text-sm">
                        {currentNav.icon}{" "}
                        <span className="font-semibold text-gray-700 dark:text-slate-200">
                            {currentNav.label}
                        </span>
                    </span>
                )}
            </div>

            <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500">
                    <span className="w-2 h-2 bg-green-400 rounded-full inline-block" />
                    API connectée
                </span>
                <RoleBadge role={auth.role} />
                <ThemeToggle />
            </div>
        </header>
    );
}