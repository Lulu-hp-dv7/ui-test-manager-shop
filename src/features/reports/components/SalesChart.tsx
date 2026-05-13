
import type { SalesReport } from "../../../types";
import { formatPrice }      from "../../../utils/format";

interface Props { data: SalesReport[]; }

/**
 * Graphe en barres SVG — sans dépendance externe.
 *
 * Choix délibéré : SVG natif plutôt que recharts/Chart.js
 * pour garder le bundle léger et rester cohérent avec l'architecture.
 * Pour des graphes complexes → utiliser recharts (déjà disponible).
 *
 * Affiche : CA TTC (barre bleue) + marge (barre verte superposée).
 */
export function SalesChart({ data }: Props) {
    if (!data.length) {
        return (
            <div className="flex items-center justify-center h-40 text-gray-400 dark:text-slate-500 text-sm">
                Aucune vente sur la période sélectionnée.
            </div>
        );
    }

    const maxTtc   = Math.max(...data.map(d => d.totalTtc), 1);
    const barWidth = Math.max(8, Math.min(40, 600 / data.length - 4));
    const chartH   = 160;
    //const chartW   = data.length * (barWidth + 4);

    return (
        <div className="overflow-x-auto">
            <div className="flex items-end gap-1 min-w-0" style={{ height: chartH + 40 }}>
                {data.map((d, i) => {
                    const ttcH    = (d.totalTtc  / maxTtc) * chartH;
                    const marginH = (d.margin    / maxTtc) * chartH;
                    const date    = new Date(d.date).toLocaleDateString("fr-FR", {
                        day: "2-digit", month: "2-digit"
                    });

                    return (
                        <div key={i}
                             className="flex flex-col items-center group relative"
                             style={{ width: barWidth + 4 }}>

                            {/* Tooltip au survol */}
                            <div className="
                                absolute bottom-full mb-2 hidden group-hover:flex
                                flex-col items-center z-10 pointer-events-none
                            ">
                                <div className="bg-gray-800 dark:bg-slate-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap shadow-xl">
                                    <div className="font-bold">{date}</div>
                                    <div>CA TTC : {formatPrice(d.totalTtc)}</div>
                                    <div>Marge : {formatPrice(d.margin)}</div>
                                    <div>{d.unitsSold} unités · {d.transactionCount} vente(s)</div>
                                </div>
                                <div className="w-2 h-2 bg-gray-800 dark:bg-slate-900 rotate-45 -mt-1" />
                            </div>

                            {/* Barre CA TTC (bleue) */}
                            <div
                                className="w-full rounded-t-sm bg-indigo-400 dark:bg-indigo-500 transition-all hover:bg-indigo-500 dark:hover:bg-indigo-400 relative"
                                style={{ height: ttcH }}
                            >
                                {/* Barre marge (verte) — superposée en bas */}
                                {d.margin > 0 && (
                                    <div
                                        className="absolute bottom-0 left-0 right-0 rounded-t-sm bg-emerald-400 dark:bg-emerald-500 opacity-70"
                                        style={{ height: marginH }}
                                    />
                                )}
                            </div>

                            {/* Label date */}
                            <div className="text-xs text-gray-400 dark:text-slate-500 mt-1 rotate-0 truncate"
                                 style={{ fontSize: barWidth < 20 ? "9px" : "11px" }}>
                                {data.length <= 15 ? date : (i % 5 === 0 ? date : "")}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Légende */}
            <div className="flex gap-4 mt-3 text-xs text-gray-400 dark:text-slate-500">
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-sm bg-indigo-400 dark:bg-indigo-500" />
                    CA TTC
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-sm bg-emerald-400 dark:bg-emerald-500 opacity-70" />
                    Marge brute
                </div>
            </div>
        </div>
    );
}