import { Card } from "../../../components/ui";

type Color = "indigo" | "green" | "purple" | "amber";

interface Props {
    label:     string;
    current:   string;
    evolution: number | null;   // pourcentage, null = pas de base de comparaison
    icon:      string;
    color:     Color;
}

const COLOR_MAP: Record<Color, { bg: string; text: string; kpi: string }> = {
    indigo: {
        bg:   "bg-indigo-50 dark:bg-indigo-900/20",
        text: "text-indigo-600 dark:text-indigo-400",
        kpi:  "text-indigo-700 dark:text-indigo-300",
    },
    green: {
        bg:   "bg-green-50 dark:bg-green-900/20",
        text: "text-green-600 dark:text-green-400",
        kpi:  "text-green-700 dark:text-green-300",
    },
    purple: {
        bg:   "bg-purple-50 dark:bg-purple-900/20",
        text: "text-purple-600 dark:text-purple-400",
        kpi:  "text-purple-700 dark:text-purple-300",
    },
    amber: {
        bg:   "bg-amber-50 dark:bg-amber-900/20",
        text: "text-amber-600 dark:text-amber-400",
        kpi:  "text-amber-700 dark:text-amber-300",
    },
};

/**
 * KPI avec indicateur d'évolution vs période précédente.
 *
 * ↑ vert   = progression positive
 * ↓ rouge  = régression
 * — gris   = pas de base de comparaison (période précédente = 0)
 */
export function KpiEvolution({ label, current, evolution, icon, color }: Props) {
    const c = COLOR_MAP[color];

    const evolutionDisplay = () => {
        if (evolution === null) return null;
        const isPositive = evolution >= 0;
        return (
            <span className={`text-xs font-semibold ${
                isPositive
                    ? "text-green-600 dark:text-green-400"
                    : "text-red-600 dark:text-red-400"
            }`}>
                {isPositive ? "↑" : "↓"} {Math.abs(evolution).toFixed(1)}% vs période préc.
            </span>
        );
    };

    return (
        <Card className="p-5">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl text-xl mb-3 ${c.bg}`}>
                {icon}
            </div>
            <div className={`text-2xl font-bold ${c.kpi}`}>{current}</div>
            <div className="text-sm text-gray-400 dark:text-slate-500 mt-0.5">{label}</div>
            <div className="mt-2">{evolutionDisplay()}</div>
        </Card>
    );
}
