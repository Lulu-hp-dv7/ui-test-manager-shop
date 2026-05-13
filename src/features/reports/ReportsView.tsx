import { useState } from "react";
import { SalesReportTab }  from "./tabs/SalesReportTab";
import { StockReportTab }  from "./tabs/StockReportTab";
import type { AuthState }  from "../../types";

type ReportTab = "sales" | "stock";

const TABS: { id: ReportTab; label: string; icon: string }[] = [
    { id: "sales", label: "Ventes",       icon: "📈" },
    { id: "stock", label: "Stock",        icon: "📦" },
];

export function ReportsView({ auth }: { auth: AuthState }) {
    const [tab, setTab] = useState<ReportTab>("sales");

    return (
        <div className="space-y-5">
            <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                    Rapports
                </h2>
                <p className="text-sm text-gray-400 dark:text-slate-400">
                    Ventes · Stock · Comparaisons
                </p>
            </div>

            <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
                {TABS.map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5
                            ${tab === t.id
                                ? "bg-white dark:bg-slate-700 shadow text-indigo-700 dark:text-indigo-300"
                                : "text-gray-500 dark:text-slate-400 hover:text-gray-700"}`}>
                        {t.icon} {t.label}
                    </button>
                ))}
            </div>

            {tab === "sales" && <SalesReportTab auth={auth} />}
            {tab === "stock" && <StockReportTab auth={auth} />}
        </div>
    );
}