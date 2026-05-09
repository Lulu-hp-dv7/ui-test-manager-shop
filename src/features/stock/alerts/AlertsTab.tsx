import { useState, useEffect } from "react";
import { Card, Spinner, Empty, Button } from "../../../components/ui";
import { useApi }     from "../../../hooks/useApi";
import { getAlerts }  from "../../../api/alerts";
import type { AuthState, Alert, AlertType, AlertSeverity } from "../../../types";

interface AlertsTabProps { auth: AuthState; }

const SEVERITY_STYLE: Record<AlertSeverity, string> = {
    CRITICAL: "bg-red-50    dark:bg-red-900/20    border-red-200    dark:border-red-800    text-red-800    dark:text-red-300",
    WARNING:  "bg-amber-50  dark:bg-amber-900/20  border-amber-200  dark:border-amber-800  text-amber-800  dark:text-amber-300",
    INFO:     "bg-blue-50   dark:bg-blue-900/20   border-blue-200   dark:border-blue-800   text-blue-800   dark:text-blue-300",
};

const SEVERITY_ICON: Record<AlertSeverity, string> = {
    CRITICAL: "🚨", WARNING: "⚠️", INFO: "ℹ️",
};

const TYPE_LABEL: Record<AlertType, string> = {
    LOW_STOCK:       "Stock bas",
    EXPIRY_SOON:     "Péremption proche",
    LOT_EXPIRED:     "Lot expiré",
    NO_PRICE_DEFINED:"Prix manquant",
    WAREHOUSE_EMPTY: "Entrepôt vide",
};

export function AlertsTab({ auth: _auth }: AlertsTabProps) {
    const [alerts,       setAlerts]       = useState<Alert[]>([]);
    const [severityFilt, setSeverityFilt] = useState<AlertSeverity | "">("");
    const [typeFilt,     setTypeFilt]     = useState<AlertType | "">("");

    const { execute: fetchAlerts, loading } = useApi(getAlerts);

    const load = async () => {
        const result = await fetchAlerts({
            severity: severityFilt || undefined,
            type:     typeFilt     || undefined,
        });
        if (result) setAlerts(result);
    };

    useEffect(() => { load(); }, []);

    const criticalCount = alerts.filter(a => a.severity === "CRITICAL").length;
    const warningCount  = alerts.filter(a => a.severity === "WARNING").length;

    return (
        <div className="space-y-4">
            {/* Résumé */}
            {!loading && alerts.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                    {[
                        { label:"Critiques",       value: criticalCount,                         cls:"text-red-700   bg-red-50   dark:bg-red-900/20   dark:text-red-300"   },
                        { label:"Avertissements",  value: warningCount,                          cls:"text-amber-700 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-300" },
                        { label:"Total",           value: alerts.length,                         cls:"text-gray-700  bg-gray-50  dark:bg-slate-800    dark:text-slate-200" },
                    ].map(s => (
                        <Card key={s.label} className={`p-4 text-center ${s.cls}`}>
                            <div className="text-2xl font-bold">{s.value}</div>
                            <div className="text-xs mt-1 opacity-70">{s.label}</div>
                        </Card>
                    ))}
                </div>
            )}

            {/* Filtres */}
            <Card className="p-4">
                <div className="flex flex-wrap gap-3 items-end">
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">Sévérité</label>
                        <select value={severityFilt}
                                onChange={e => setSeverityFilt(e.target.value as AlertSeverity | "")}
                                className="border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400">
                            <option value="">Toutes</option>
                            <option value="CRITICAL">🚨 Critiques</option>
                            <option value="WARNING">⚠️ Avertissements</option>
                            <option value="INFO">ℹ️ Info</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">Type</label>
                        <select value={typeFilt}
                                onChange={e => setTypeFilt(e.target.value as AlertType | "")}
                                className="border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400">
                            <option value="">Tous</option>
                            {(Object.keys(TYPE_LABEL) as AlertType[]).map(t => (
                                <option key={t} value={t}>{TYPE_LABEL[t]}</option>
                            ))}
                        </select>
                    </div>
                    <Button label="Filtrer" variant="secondary" icon="🔍" onClick={load} />
                    <Button label="Actualiser" variant="ghost" icon="↺" onClick={load} />
                </div>
            </Card>

            {/* Liste */}
            {loading ? <Spinner /> : alerts.length === 0
                ? <Empty icon="✅" message="Aucune alerte active. Tout est en ordre !" />
                : (
                    <div className="space-y-2">
                        {alerts.map((a, i) => (
                            <div key={i}
                                 className={`flex items-start gap-3 p-4 rounded-xl border ${SEVERITY_STYLE[a.severity]}`}>
                                <span className="text-xl shrink-0">{SEVERITY_ICON[a.severity]}</span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-xs font-bold uppercase tracking-wide opacity-60">
                                            {TYPE_LABEL[a.type]}
                                        </span>
                                        <span className="font-mono text-xs font-bold">
                                            {a.resourceLabel}
                                        </span>
                                    </div>
                                    <p className="text-sm mt-1">{a.message}</p>
                                    <p className="text-xs opacity-50 mt-1">
                                        {new Date(a.generatedAt).toLocaleString("fr-FR")}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            }
        </div>
    );
}