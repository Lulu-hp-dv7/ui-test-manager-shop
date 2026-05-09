import { useState } from "react";
import { WarehousesTab } from "./warehouses/WarehousesTab";
import { LotsTab }       from "./lots/LotsTab";
import { AlertsTab }     from "./alerts/AlertsTab";
import type { AuthState } from "../../types";

type StockTab = "lots" | "warehouses" | "alerts";

const TABS: { id: StockTab; label: string; icon: string }[] = [
    { id:"lots",       label:"Lots de stock",  icon:"📋" },
    { id:"warehouses", label:"Entrepôts",       icon:"🏭" },
    { id:"alerts",     label:"Alertes",         icon:"⚠️" },
];

interface StockViewProps { auth: AuthState; }

export function StockView({ auth }: StockViewProps) {
    const [tab, setTab] = useState<StockTab>("lots");

    return (
        <div className="space-y-5">
            <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Stock</h2>
                <p className="text-sm text-gray-400 dark:text-slate-400">
                    Lots · Entrepôts · Alertes
                </p>
            </div>

            <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
                {TABS.map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5
                            ${tab === t.id
                                ? "bg-white dark:bg-slate-700 shadow text-indigo-700 dark:text-indigo-300"
                                : "text-gray-500 dark:text-slate-400 hover:text-gray-700"}`}>
                        <span>{t.icon}</span>
                        <span className="hidden sm:inline">{t.label}</span>
                    </button>
                ))}
            </div>

            {tab === "lots"       && <LotsTab       auth={auth} />}
            {tab === "warehouses" && <WarehousesTab auth={auth} />}
            {tab === "alerts"     && <AlertsTab     auth={auth} />}
        </div>
    );
}