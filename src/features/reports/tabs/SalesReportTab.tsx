import { useState, useEffect, useCallback } from "react";
import { Card, Spinner, Button }   from "../../../components/ui";
import { useApi }                  from "../../../hooks/useApi";
import { getSalesReport }          from "../../../api/reporting";
import { formatPrice, formatDate } from "../../../utils/format";
import { KpiEvolution }            from "../components/KpiEvolution";
import { SalesChart }              from "../components/SalesChart";
import { TopVariantsTable }        from "../components/TopVariantsTable";
import type { AuthState, SalesReportOutput } from "../../../types";

interface Props { auth: AuthState; }

/** Préréglages de période pour navigation rapide. */
const PRESETS = [
    { label: "7j",    days: 7   },
    { label: "30j",   days: 30  },
    { label: "90j",   days: 90  },
    { label: "365j",  days: 365 },
] as const;

export function SalesReportTab({ auth: _auth }: Props) {
    const [report,  setReport]  = useState<SalesReportOutput | null>(null);
    const [from,    setFrom]    = useState(
        new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10)
    );
    const [to,      setTo]      = useState(new Date().toISOString().slice(0, 10));

    const { execute: fetchReport, loading } = useApi(getSalesReport);

    const load = useCallback(async (f = from, t = to) => {
        const result = await fetchReport({ from: f, to: t });
        if (result) setReport(result);
    }, [from, to, fetchReport]);

    useEffect(() => { load(); }, []);

    const applyPreset = (days: number) => {
        const t = new Date().toISOString().slice(0, 10);
        const f = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
        setFrom(f); setTo(t);
        load(f, t);
    };

    // Totaux de la période
    const totalTtc   = report?.dailySales.reduce((s, d) => s + d.totalTtc,  0) ?? 0;
    const totalUnits = report?.dailySales.reduce((s, d) => s + d.unitsSold, 0) ?? 0;
    const totalMargin = report?.dailySales.reduce((s, d) => s + d.margin,   0) ?? 0;

    return (
        <div className="space-y-5">

            {/* ── Sélecteur de période ─────────────────────────────────────── */}
            <Card className="p-4">
                <div className="flex flex-wrap items-end gap-3">

                    {/* Préréglages rapides */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">
                            Période rapide
                        </label>
                        <div className="flex gap-1">
                            {PRESETS.map(p => (
                                <button key={p.label} onClick={() => applyPreset(p.days)}
                                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Dates personnalisées */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">Du</label>
                        <input type="date" value={from}
                               onChange={e => setFrom(e.target.value)}
                               className="border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-1">Au</label>
                        <input type="date" value={to}
                               onChange={e => setTo(e.target.value)}
                               className="border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                    </div>

                    <Button label="Appliquer" variant="secondary" icon="🔍"
                            loading={loading} onClick={() => load()} />
                </div>
            </Card>

            {loading && !report ? <Spinner /> : report && (
                <>
                    {/* ── KPIs avec évolution ──────────────────────────────── */}
                    <div className="grid grid-cols-3 gap-4">
                        <KpiEvolution
                            label="CA TTC"
                            current={formatPrice(report.comparison.currentTtc)}
                            evolution={report.comparison.ttcEvolutionPercent}
                            icon="💰"
                            color="indigo"
                        />
                        <KpiEvolution
                            label="Transactions"
                            current={String(report.comparison.currentTransactions)}
                            evolution={report.comparison.transactionsEvolutionPercent}
                            icon="🛒"
                            color="green"
                        />
                        <KpiEvolution
                            label="Unités vendues"
                            current={String(report.comparison.currentUnits)}
                            evolution={null}
                            icon="📦"
                            color="purple"
                        />
                    </div>

                    {/* ── Résumé période ───────────────────────────────────── */}
                    <div className="grid grid-cols-3 gap-4">
                        {[
                            { label:"CA TTC total",    value: formatPrice(totalTtc),   cls:"text-indigo-700 dark:text-indigo-400" },
                            { label:"Unités vendues",  value: String(totalUnits) + " u.", cls:"text-green-700 dark:text-green-400" },
                            { label:"Marge brute",     value: formatPrice(totalMargin), cls:"text-emerald-700 dark:text-emerald-400" },
                        ].map(k => (
                            <Card key={k.label} className="p-4 text-center">
                                <div className={`text-xl font-bold ${k.cls}`}>{k.value}</div>
                                <div className="text-xs text-gray-400 dark:text-slate-500 mt-1">{k.label}</div>
                                <div className="text-xs text-gray-300 dark:text-slate-600 mt-0.5">
                                    {formatDate(report.from)} → {formatDate(report.to)}
                                </div>
                            </Card>
                        ))}
                    </div>

                    {/* ── Graphe des ventes ────────────────────────────────── */}
                    <Card className="p-5">
                        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-4">
                            📈 Évolution du CA TTC
                        </h3>
                        <SalesChart data={report.dailySales} />
                    </Card>

                    {/* ── Top variantes ────────────────────────────────────── */}
                    <Card className="p-5">
                        <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-4">
                            🏆 Top variantes par CA TTC
                        </h3>
                        <TopVariantsTable variants={report.topVariants} />
                    </Card>
                </>
            )}
        </div>
    );
}