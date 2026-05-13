import { formatPrice } from "../../../utils/format";
import type { TopVariant } from "../../../types";

interface Props { variants: TopVariant[]; }

/** Couleurs des 3 premières places. */
const RANK_STYLE: Record<number, string> = {
    1: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 font-bold",
    2: "bg-gray-100   dark:bg-slate-700     text-gray-600   dark:text-slate-300   font-bold",
    3: "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400  font-bold",
};

export function TopVariantsTable({ variants }: Props) {
    if (!variants.length) {
        return (
            <p className="text-sm text-gray-400 dark:text-slate-500 text-center py-6">
                Aucune vente sur la période.
            </p>
        );
    }

    const maxTtc = Math.max(...variants.map(v => v.totalTtc), 1);

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                <tr className="border-b border-gray-100 dark:border-slate-800">
                    {["#", "SKU", "Variante", "Unités", "CA TTC", "Marge", "Part"].map(h => (
                        <th key={h} className="text-left px-3 py-2 text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
                            {h}
                        </th>
                    ))}
                </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-800">
                {variants.map(v => {
                    const sharePercent = ((v.totalTtc / maxTtc) * 100).toFixed(0);
                    const marginPercent = v.totalTtc > 0
                        ? ((v.margin / v.totalTtc) * 100).toFixed(1)
                        : "0";

                    return (
                        <tr key={v.variantId}
                            className="hover:bg-gray-50/50 dark:hover:bg-slate-800/50 transition-colors">

                            {/* Rang */}
                            <td className="px-3 py-3">
                                    <span className={`
                                        inline-flex items-center justify-center
                                        w-7 h-7 rounded-full text-xs
                                        ${RANK_STYLE[v.rank] ?? "bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-slate-400"}
                                    `}>
                                        {v.rank <= 3 ? ["🥇","🥈","🥉"][v.rank-1] : v.rank}
                                    </span>
                            </td>

                            {/* SKU */}
                            <td className="px-3 py-3">
                                    <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 px-2 py-0.5 rounded">
                                        {v.sku}
                                    </span>
                            </td>

                            {/* Nom variante */}
                            <td className="px-3 py-3">
                                <div className="font-medium text-gray-800 dark:text-slate-200 truncate max-w-[200px]">
                                    {v.variantName}
                                </div>
                                <div className="text-xs text-gray-400 dark:text-slate-500">
                                    {v.productName}
                                </div>
                            </td>

                            {/* Unités */}
                            <td className="px-3 py-3 font-medium text-gray-700 dark:text-slate-300">
                                {v.unitsSold}
                            </td>

                            {/* CA TTC */}
                            <td className="px-3 py-3 font-bold text-gray-800 dark:text-slate-200">
                                {formatPrice(v.totalTtc)}
                            </td>

                            {/* Marge */}
                            <td className="px-3 py-3">
                                <div className="font-medium text-emerald-600 dark:text-emerald-400">
                                    {formatPrice(v.margin)}
                                </div>
                                <div className="text-xs text-gray-400 dark:text-slate-500">
                                    {marginPercent}% du CA
                                </div>
                            </td>

                            {/* Part relative (barre) */}
                            <td className="px-3 py-3 min-w-[80px]">
                                <div className="flex items-center gap-2">
                                    <div className="flex-1 h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-indigo-400 dark:bg-indigo-500 rounded-full"
                                            style={{ width: `${sharePercent}%` }}
                                        />
                                    </div>
                                    <span className="text-xs text-gray-400 dark:text-slate-500 w-8 text-right">
                                            {sharePercent}%
                                        </span>
                                </div>
                            </td>
                        </tr>
                    );
                })}
                </tbody>
            </table>
        </div>
    );
}