import { useState, useRef, useCallback, useEffect }    from "react";
import { Button, Card, Spinner, Modal }     from "../../../components/ui";
import { useApi }                           from "../../../hooks/useApi";
import { useToast }                         from "../../../hooks/useToast";
import { useImportPolling }                 from "../../../hooks/useImportPolling";
import {
    uploadImport, getImportErrors,
    getImportHistory,
}                                           from "../../../api/imports";
import {
    downloadTemplate, exportCatalogue, exportInventory,
}                                           from "../../../api/exports";
import type {
    AuthState, ImportType,
    ImportJobResponse, ImportErrorResponse,
} from "../../../types";

interface ImportExportTabProps { auth: AuthState; }

// Méta-données pour chaque type d'import/export
const IMPORT_TYPES: {
    type:    ImportType;
    label:   string;
    icon:    string;
    desc:    string;
    fields:  string;
}[] = [
    {
        type:   "CATEGORY",
        label:  "Catégories",
        icon:   "🏷️",
        desc:   "Importer des catégories avec leur délai d'alerte",
        fields: "name, delay_alert",
    },
    {
        type:   "PRODUCT",
        label:  "Produits",
        icon:   "📦",
        desc:   "Importer des produits liés à des catégories existantes",
        fields: "name, category_name",
    },
    {
        type:   "PRICE",
        label:  "Prix",
        icon:   "💰",
        desc:   "Mettre à jour les prix en masse par SKU",
        fields: "sku, unit_price, tax_rate, is_promotion",
    },
    {
        type:   "VARIANT",
        label:  "Variantes",
        icon:   "🔖",
        desc:   "Importer des variantes SKU liées à des produits existants",
        fields: "sku, product_id, complete_name",
    },
];

export function ImportExportTab({ auth }: ImportExportTabProps) {
    // Onglet interne : "import" | "export" | "history"
    const [panel, setPanel] = useState<"import" | "export" | "history">("import");

    return (
        <div className="space-y-5">
            {/* Sélecteur de panel */}
            <div className="flex gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
                {(["import", "export", "history"] as const).map(p => (
                    <button
                        key={p}
                        onClick={() => setPanel(p)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize
                            ${panel === p
                            ? "bg-white dark:bg-slate-700 shadow text-indigo-700 dark:text-indigo-300"
                            : "text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200"
                        }`}
                    >
                        {p === "import"  && "📥 Importer"}
                        {p === "export"  && "📤 Exporter"}
                        {p === "history" && "🕐 Historique"}
                    </button>
                ))}
            </div>

            {panel === "import"  && <ImportPanel  auth={auth} />}
            {panel === "export"  && <ExportPanel  auth={auth} />}
            {panel === "history" && <HistoryPanel auth={auth} />}
        </div>
    );
}

// ══════════════════════════════════════════════════════════════════════════════
// PANEL IMPORT
// ══════════════════════════════════════════════════════════════════════════════

function ImportPanel({ auth: _auth }: { auth: AuthState }) {
    const [selectedType,  setSelectedType]  = useState<ImportType>("CATEGORY");
    const [dragOver,      setDragOver]      = useState(false);
    const [selectedFile,  setSelectedFile]  = useState<File | null>(null);
    const [uploadProgress,setUploadProgress]= useState(0);
    const [activeJobId,   setActiveJobId]   = useState<string | null>(null);
    const [errorReport,   setErrorReport]   = useState<ImportErrorResponse | null>(null);
    const [showErrors,    setShowErrors]    = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const { notify }   = useToast();

    const { execute: doUpload,     loading: uploading }    = useApi(uploadImport);
    const { execute: fetchErrors,  loading: loadingErrors } = useApi(getImportErrors);

    // Polling automatique après upload
    const { job: currentJob, polling } = useImportPolling(activeJobId, {
        onComplete: async (job) => {
            if (job.status === "SUCCESS") {
                notify(`✅ Import terminé — ${job.successRows} ligne(s) importée(s) !`, "success");
                setSelectedFile(null);
                setUploadProgress(0);
            } else if (job.status === "PARTIAL") {
                notify(
                    `⚠️ Import partiel — ${job.successRows}/${job.totalRows} ligne(s) importées.`,
                    "warning",
                );
            } else if (job.status === "FAILED") {
                notify("❌ Import échoué — vérifiez le rapport d'erreurs.", "error");
            }
        },
    });

    // ── Gestion Drag & Drop ────────────────────────────────────────────────
    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file && isValidExcel(file)) {
            setSelectedFile(file);
            setActiveJobId(null);
        } else {
            notify("Format non supporté. Utilisez .xlsx ou .xls", "error");
        }
    }, [notify]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && isValidExcel(file)) {
            setSelectedFile(file);
            setActiveJobId(null);
        }
        e.target.value = "";
    };

    // ── Upload ─────────────────────────────────────────────────────────────
    const handleUpload = async () => {
        if (!selectedFile) return;

        setUploadProgress(0);
        const result = await doUpload(selectedType, selectedFile, setUploadProgress);
        if (!result) {
            notify("Erreur lors de l'envoi du fichier.", "error");
            return;
        }

        setActiveJobId(result.id);
        notify("Fichier envoyé — traitement en cours…", "success");
    };

    // ── Rapport d'erreurs ──────────────────────────────────────────────────
    const handleViewErrors = async () => {
        if (!currentJob) return;
        const report = await fetchErrors(currentJob.id);
        if (report) {
            setErrorReport(report);
            setShowErrors(true);
        }
    };

    const meta = IMPORT_TYPES.find(t => t.type === selectedType)!;

    return (
        <div className="space-y-5">

            {/* ── Étape 1 : Choisir le type ─────────────────────────────── */}
            <Card className="p-5">
                <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-full text-xs flex items-center justify-center font-bold">1</span>
                    Choisir le type de données
                </h3>
                <div className="grid grid-cols-3 gap-3">
                    {IMPORT_TYPES.map(t => (
                        <button
                            key={t.type}
                            onClick={() => { setSelectedType(t.type); setSelectedFile(null); setActiveJobId(null); }}
                            className={`p-4 rounded-xl border-2 text-left transition-all group
                                ${selectedType === t.type
                                ? "border-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 dark:border-indigo-500"
                                : "border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600"
                            }`}
                        >
                            <div className="text-2xl mb-2">{t.icon}</div>
                            <div className="font-semibold text-sm text-gray-800 dark:text-slate-200">{t.label}</div>
                            <div className="text-xs text-gray-400 dark:text-slate-500 mt-1">{t.desc}</div>
                            <div className="text-xs font-mono text-indigo-500 dark:text-indigo-400 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                {t.fields}
                            </div>
                        </button>
                    ))}
                </div>

                {/* Bouton télécharger le template */}
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-700 flex items-center justify-between">
                    <p className="text-xs text-gray-400 dark:text-slate-500">
                        💡 Téléchargez le modèle Excel pour voir le format attendu
                    </p>
                    <TemplateDownloadButton type={selectedType} label={meta.label} />
                </div>
            </Card>

            {/* ── Étape 2 : Déposer le fichier ──────────────────────────── */}
            <Card className="p-5">
                <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-full text-xs flex items-center justify-center font-bold">2</span>
                    Déposer votre fichier Excel
                </h3>

                {/* Zone Drag & Drop */}
                <div
                    onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`
                        border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all
                        ${dragOver
                        ? "border-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 scale-[1.01]"
                        : selectedFile
                            ? "border-green-300 bg-green-50 dark:bg-green-900/10 dark:border-green-700"
                            : "border-gray-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 hover:bg-gray-50 dark:hover:bg-slate-800/50"
                    }
                    `}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".xlsx,.xls"
                        className="hidden"
                        onChange={handleFileChange}
                    />

                    {selectedFile ? (
                        <div className="space-y-2">
                            <div className="text-4xl">✅</div>
                            <div className="font-semibold text-green-700 dark:text-green-400">
                                {selectedFile.name}
                            </div>
                            <div className="text-xs text-gray-400">
                                {(selectedFile.size / 1024).toFixed(1)} Ko — Cliquez pour changer
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <div className="text-4xl">📂</div>
                            <div className="font-semibold text-gray-600 dark:text-slate-300">
                                Glissez votre fichier ici
                            </div>
                            <div className="text-xs text-gray-400 dark:text-slate-500">
                                ou cliquez pour parcourir — .xlsx ou .xls · Max 10 MB
                            </div>
                        </div>
                    )}
                </div>

                {/* Barre de progression upload */}
                {uploading && uploadProgress > 0 && uploadProgress < 100 && (
                    <div className="mt-3">
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Envoi en cours…</span>
                            <span>{uploadProgress}%</span>
                        </div>
                        <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-full h-2">
                            <div
                                className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${uploadProgress}%` }}
                            />
                        </div>
                    </div>
                )}

                <div className="flex justify-end mt-4">
                    <Button
                        label={uploading ? "Envoi…" : "Lancer l'import →"}
                        loading={uploading}
                        disabled={!selectedFile || !!activeJobId}
                        onClick={handleUpload}
                    />
                </div>
            </Card>

            {/* ── Étape 3 : Suivi du job ─────────────────────────────────── */}
            {(currentJob || polling) && (
                <Card className="p-5">
                    <h3 className="font-semibold text-gray-700 dark:text-slate-200 mb-4 flex items-center gap-2">
                        <span className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-full text-xs flex items-center justify-center font-bold">3</span>
                        Suivi du traitement
                    </h3>

                    {polling && !currentJob && <Spinner />}

                    {currentJob && (
                        <div className="space-y-4">
                            {/* Barre de statut */}
                            <ImportStatusBar job={currentJob} polling={polling} />

                            {/* Statistiques */}
                            {currentJob.totalRows > 0 && (
                                <div className="grid grid-cols-3 gap-3">
                                    <StatCard
                                        label="Total lignes"
                                        value={currentJob.totalRows}
                                        color="text-gray-700 dark:text-slate-200"
                                        bg="bg-gray-50 dark:bg-slate-800"
                                    />
                                    <StatCard
                                        label="Importées"
                                        value={currentJob.successRows}
                                        color="text-green-700"
                                        bg="bg-green-50 dark:bg-green-900/20"
                                    />
                                    <StatCard
                                        label="Rejetées"
                                        value={currentJob.failedRows}
                                        color={currentJob.failedRows > 0 ? "text-red-700" : "text-gray-400"}
                                        bg={currentJob.failedRows > 0 ? "bg-red-50 dark:bg-red-900/20" : "bg-gray-50 dark:bg-slate-800"}
                                    />
                                </div>
                            )}

                            {/* Résumé */}
                            <p className="text-sm text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-800 rounded-xl p-3">
                                {currentJob.summary}
                            </p>

                            {/* Bouton rapport d'erreurs */}
                            {currentJob.failedRows > 0 && (
                                <div className="flex justify-end">
                                    <Button
                                        label={loadingErrors ? "Chargement…" : `Voir les ${currentJob.failedRows} erreur(s)`}
                                        variant="danger"
                                        icon="📋"
                                        loading={loadingErrors}
                                        onClick={handleViewErrors}
                                    />
                                </div>
                            )}

                            {/* Bouton nouvel import */}
                            {["SUCCESS", "PARTIAL", "FAILED"].includes(currentJob.status) && (
                                <div className="flex justify-end">
                                    <Button
                                        label="Nouvel import"
                                        variant="secondary"
                                        icon="↺"
                                        onClick={() => {
                                            setActiveJobId(null);
                                            setSelectedFile(null);
                                            setUploadProgress(0);
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </Card>
            )}

            {/* Modal rapport d'erreurs */}
            {showErrors && errorReport && (
                <ErrorReportModal
                    report={errorReport}
                    onClose={() => setShowErrors(false)}
                />
            )}
        </div>
    );
}

// ══════════════════════════════════════════════════════════════════════════════
// PANEL EXPORT
// ══════════════════════════════════════════════════════════════════════════════

function ExportPanel({ auth: _auth }: { auth: AuthState }) {
    return (
        <div className="space-y-5">

            {/* Section Templates */}
            <Card className="p-5">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-xl">
                        📋
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-800 dark:text-slate-200">
                            Modèles d'import
                        </h3>
                        <p className="text-xs text-gray-400 dark:text-slate-500">
                            Fichiers Excel pré-formatés avec headers et exemples
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                    {IMPORT_TYPES.map(t => (
                        <TemplateDownloadButton
                            key={t.type}
                            type={t.type}
                            label={t.label}
                            fullCard
                        />
                    ))}
                </div>
            </Card>

            {/* Section Export Catalogue */}
            <Card className="p-5">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-xl">
                        📊
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-800 dark:text-slate-200">
                            Export catalogue
                        </h3>
                        <p className="text-xs text-gray-400 dark:text-slate-500">
                            Données réelles — catégories, produits, variantes et prix actifs
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <CatalogueExportButton
                        label="Export complet"
                        icon="📦"
                        desc="Catégories + Produits + Variantes + Prix"
                        type={undefined}
                    />
                    {IMPORT_TYPES.map(t => (
                        <CatalogueExportButton
                            key={t.type}
                            label={`Export ${t.label}`}
                            icon={t.icon}
                            desc={t.desc}
                            type={t.type}
                        />
                    ))}
                </div>
            </Card>

            {/* Section Inventaire physique */}
            <Card className="p-5">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center text-xl">
                        🏭
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-800 dark:text-slate-200">
                            Feuille d'inventaire physique
                        </h3>
                        <p className="text-xs text-gray-400 dark:text-slate-500">
                            SKU · Nom · Qté système · Colonnes vides à remplir sur le terrain
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-800/30 rounded-xl">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-orange-800 dark:text-orange-300">
                            Inventaire physique du {new Date().toLocaleDateString("fr-FR")}
                        </p>
                        <p className="text-xs text-orange-500 dark:text-orange-400">
                            Colonnes éditables surlignées en jaune · Formule d'écart automatique
                        </p>
                    </div>
                    <InventoryExportButton />
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-gray-400 dark:text-slate-500">
                    {[
                        { icon: "📋", text: "Imprimer ou ouvrir sur tablette" },
                        { icon: "✏️", text: "Remplir la colonne Qté comptée" },
                        { icon: "📊", text: "L'écart se calcule automatiquement" },
                    ].map(tip => (
                        <div key={tip.text} className="flex items-start gap-1.5 p-2 bg-gray-50 dark:bg-slate-800/50 rounded-lg">
                            <span>{tip.icon}</span>
                            <span>{tip.text}</span>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
}

// ══════════════════════════════════════════════════════════════════════════════
// PANEL HISTORIQUE
// ══════════════════════════════════════════════════════════════════════════════

function HistoryPanel({ auth: _auth }: { auth: AuthState }) {
    const [items,        setItems]        = useState<ImportJobResponse[]>([]);
    const [page,         setPage]         = useState(0);
    const [totalPages,   setTotalPages]   = useState(0);
    const [selectedJob,  setSelectedJob]  = useState<ImportJobResponse | null>(null);
    const [errorReport,  setErrorReport]  = useState<ImportErrorResponse | null>(null);

    const { execute: fetchHistory, loading }        = useApi(getImportHistory);
    const { execute: fetchErrors,  loading: loadingErr } = useApi(getImportErrors);
    const { notify } = useToast();

    const load = useCallback(async (p = 0) => {
        const result = await fetchHistory(p, 10);
        if (result) {
            setItems(result.content);
            setTotalPages(result.totalPages);
        }
    }, [fetchHistory]);

    // Chargement initial
    useEffect(() => { load(0); }, []);

    const handleViewErrors = async (job: ImportJobResponse) => {
        setSelectedJob(job);
        const report = await fetchErrors(job.id);
        if (report) setErrorReport(report);
        else notify("Impossible de charger les erreurs.", "error");
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400 dark:text-slate-500">
                    Historique des imports — {items.length} entrée(s)
                </p>
                <Button
                    label="Actualiser"
                    variant="ghost"
                    icon="↺"
                    small
                    onClick={() => load(page)}
                />
            </div>

            {loading ? (
                <Spinner />
            ) : items.length === 0 ? (
                <Card className="p-12 text-center">
                    <div className="text-4xl mb-3">📭</div>
                    <p className="text-gray-400 dark:text-slate-500">Aucun import effectué</p>
                </Card>
            ) : (
                <div className="space-y-2">
                    {items.map(job => (
                        <Card key={job.id} className="p-4 hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="text-2xl shrink-0">
                                        {IMPORT_TYPES.find(t => t.type === job.type)?.icon ?? "📄"}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="font-medium text-gray-800 dark:text-slate-200 truncate">
                                            {job.originalFileName}
                                        </div>
                                        <div className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">
                                            {IMPORT_TYPES.find(t => t.type === job.type)?.label ?? job.type}
                                            {" · "}
                                            {new Date(job.createdAt).toLocaleString("fr-FR")}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                    {job.totalRows > 0 && (
                                        <div className="text-xs text-right hidden sm:block">
                                            <div className="text-green-600 font-medium">
                                                ✓ {job.successRows} importées
                                            </div>
                                            {job.failedRows > 0 && (
                                                <div className="text-red-500">
                                                    ✕ {job.failedRows} rejetées
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    <ImportStatusBadge status={job.status} />
                                    {job.failedRows > 0 && (
                                        <Button
                                            label="Erreurs"
                                            variant="danger"
                                            small
                                            loading={loadingErr && selectedJob?.id === job.id}
                                            onClick={() => handleViewErrors(job)}
                                        />
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))}

                    {/* Pagination simple */}
                    {totalPages > 1 && (
                        <div className="flex justify-center gap-2 pt-2">
                            <Button
                                label="←"
                                variant="ghost"
                                small
                                disabled={page === 0}
                                onClick={() => { setPage(p => p - 1); load(page - 1); }}
                            />
                            <span className="text-xs text-gray-400 self-center">
                                Page {page + 1} / {totalPages}
                            </span>
                            <Button
                                label="→"
                                variant="ghost"
                                small
                                disabled={page >= totalPages - 1}
                                onClick={() => { setPage(p => p + 1); load(page + 1); }}
                            />
                        </div>
                    )}
                </div>
            )}

            {/* Modal rapport d'erreurs */}
            {errorReport && (
                <ErrorReportModal
                    report={errorReport}
                    onClose={() => { setErrorReport(null); setSelectedJob(null); }}
                />
            )}
        </div>
    );
}

// ══════════════════════════════════════════════════════════════════════════════
// SOUS-COMPOSANTS RÉUTILISABLES
// ══════════════════════════════════════════════════════════════════════════════

/** Barre de progression du statut d'un job */
function ImportStatusBar({
                             job,
                             polling,
                         }: {
    job:     ImportJobResponse;
    polling: boolean;
}) {
    const steps: { key: string; label: string }[] = [
        { key: "PENDING",    label: "En attente" },
        { key: "PROCESSING", label: "Traitement" },
        { key: "SUCCESS",    label: "Terminé"    },
    ];

    const stepIndex = {
        PENDING:    0,
        PROCESSING: 1,
        SUCCESS:    2,
        PARTIAL:    2,
        FAILED:     2,
    }[job.status] ?? 0;

    return (
        <div className="space-y-2">
            {/* Steps visuels */}
            <div className="flex items-center">
                {steps.map((s, i) => (
                    <div key={s.key} className="flex items-center flex-1 last:flex-none">
                        <div className={`flex flex-col items-center`}>
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all
                                ${i < stepIndex  ? "bg-indigo-500 text-white"
                                : i === stepIndex && job.status === "FAILED" ? "bg-red-500 text-white"
                                    : i === stepIndex && ["SUCCESS","PARTIAL"].includes(job.status) ? "bg-green-500 text-white"
                                        : i === stepIndex ? "bg-indigo-200 text-indigo-700 animate-pulse"
                                            : "bg-gray-100 dark:bg-slate-700 text-gray-400"}`}
                            >
                                {i < stepIndex ? "✓"
                                    : job.status === "FAILED" && i === stepIndex ? "✕"
                                        : i + 1}
                            </div>
                            <span className="text-xs text-gray-400 mt-1 whitespace-nowrap">{s.label}</span>
                        </div>
                        {i < steps.length - 1 && (
                            <div className={`flex-1 h-0.5 mx-2 mb-4 transition-all
                                ${i < stepIndex ? "bg-indigo-400" : "bg-gray-100 dark:bg-slate-700"}`}
                            />
                        )}
                    </div>
                ))}
            </div>

            {/* Indicateur de polling */}
            {polling && (
                <div className="flex items-center gap-2 text-xs text-indigo-500 dark:text-indigo-400">
                    <span className="animate-spin">⏳</span>
                    <span>Traitement en cours — mise à jour automatique…</span>
                </div>
            )}
        </div>
    );
}

/** Badge coloré selon le statut */
function ImportStatusBadge({ status }: { status: ImportJobResponse["status"] }) {
    const CONFIG = {
        PENDING:    { label: "En attente",  cls: "bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-slate-300" },
        PROCESSING: { label: "En cours",    cls: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 animate-pulse" },
        SUCCESS:    { label: "Succès",      cls: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" },
        PARTIAL:    { label: "Partiel",     cls: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300" },
        FAILED:     { label: "Échoué",      cls: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300" },
    };
    const { label, cls } = CONFIG[status] ?? CONFIG.FAILED;
    return (
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${cls}`}>
            {label}
        </span>
    );
}

/** Carte statistique */
function StatCard({
                      label, value, color, bg,
                  }: {
    label: string; value: number; color: string; bg: string;
}) {
    return (
        <div className={`rounded-xl p-4 text-center border border-transparent ${bg}`}>
            <div className={`text-2xl font-bold ${color}`}>{value}</div>
            <div className="text-xs text-gray-400 dark:text-slate-500 mt-1">{label}</div>
        </div>
    );
}

/** Bouton téléchargement template — mode compact ou carte complète */
function TemplateDownloadButton({
                                    type, label, fullCard = false,
                                }: {
    type: ImportType; label: string; fullCard?: boolean;
}) {
    const [loading, setLoading] = useState(false);
    const { notify } = useToast();

    const handle = async (e: React.MouseEvent) => {
        e.stopPropagation();
        setLoading(true);
        try {
            await downloadTemplate(type);
        } catch {
            notify(`Impossible de télécharger le template ${label}.`, "error");
        } finally {
            setLoading(false);
        }
    };

    if (fullCard) {
        return (
            <button
                onClick={handle}
                disabled={loading}
                className="p-4 border border-gray-200 dark:border-slate-700 rounded-xl hover:border-indigo-300 dark:hover:border-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/10 transition-all text-left group disabled:opacity-50"
            >
                <div className="text-xl mb-2">
                    {IMPORT_TYPES.find(t => t.type === type)?.icon ?? "📄"}
                </div>
                <div className="text-sm font-medium text-gray-700 dark:text-slate-300">
                    Template {label}
                </div>
                <div className="text-xs text-indigo-500 dark:text-indigo-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {loading ? "Téléchargement…" : "↓ Télécharger .xlsx"}
                </div>
            </button>
        );
    }

    return (
        <Button
            label={loading ? "Téléchargement…" : `Template ${label}`}
            variant="secondary"
            icon="↓"
            small
            loading={loading}
            onClick={handle}
        />
    );
}

/** Bouton export catalogue */
function CatalogueExportButton({
                                   label, icon, desc, type,
                               }: {
    label: string; icon: string; desc: string; type?: ImportType;
}) {
    const [loading, setLoading] = useState(false);
    const { notify } = useToast();

    const handle = async () => {
        setLoading(true);
        try {
            await exportCatalogue(type);
        } catch {
            notify("Impossible de générer l'export.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handle}
            disabled={loading}
            className="flex items-center gap-3 p-4 border border-gray-200 dark:border-slate-700 rounded-xl hover:border-indigo-300 dark:hover:border-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/10 transition-all text-left disabled:opacity-50"
        >
            <span className="text-2xl shrink-0">{loading ? "⏳" : icon}</span>
            <div>
                <div className="text-sm font-medium text-gray-700 dark:text-slate-300">{label}</div>
                <div className="text-xs text-gray-400 dark:text-slate-500">{desc}</div>
            </div>
            <span className="ml-auto text-xs text-indigo-400 shrink-0">↓ .xlsx</span>
        </button>
    );
}

/** Bouton export inventaire */
function InventoryExportButton() {
    const [loading, setLoading] = useState(false);
    const { notify } = useToast();

    const handle = async () => {
        setLoading(true);
        try {
            await exportInventory();
        } catch {
            notify("Impossible de générer la feuille d'inventaire.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button
            label={loading ? "Génération…" : "Télécharger l'inventaire"}
            icon="🏭"
            loading={loading}
            onClick={handle}
        />
    );
}

/** Modal rapport d'erreurs complet */
function ErrorReportModal({
                              report, onClose,
                          }: {
    report:  ImportErrorResponse;
    onClose: () => void;
}) {
    const [search, setSearch] = useState("");

    const filtered = report.errors.filter(e =>
        search === "" ||
        e.message.toLowerCase().includes(search.toLowerCase()) ||
        String(e.rowNumber).includes(search)
    );

    return (
        <Modal
            title={`Rapport d'erreurs (${report.errorCount})`}
            subtitle="Lignes rejetées lors de l'import"
            onClose={onClose}
            wide
        >
            <div className="space-y-4">
                {/* Résumé */}
                <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-800/30 rounded-xl p-3 text-sm text-red-700 dark:text-red-400">
                    {report.errorCount} ligne(s) ont été rejetées. Corrigez les erreurs dans votre fichier
                    et relancez un nouvel import pour les lignes concernées.
                </div>

                {/* Filtre */}
                <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Filtrer par numéro de ligne ou message…"
                    className="w-full border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-gray-50 dark:bg-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />

                {/* Liste des erreurs */}
                <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                    {filtered.map((e, i) => (
                        <div
                            key={i}
                            className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-800/30 rounded-xl"
                        >
                            <div className="w-8 h-8 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg flex items-center justify-center text-xs font-bold shrink-0">
                                {e.rowNumber}
                            </div>
                            <div className="min-w-0">
                                <div className="text-xs font-mono text-red-500 dark:text-red-400">
                                    {e.code}
                                    {e.field && e.field !== "row" && (
                                        <span className="ml-2 text-gray-400">· champ : {e.field}</span>
                                    )}
                                </div>
                                <div className="text-sm text-red-700 dark:text-red-300 mt-0.5">
                                    {e.message}
                                </div>
                            </div>
                        </div>
                    ))}

                    {filtered.length === 0 && (
                        <p className="text-center text-sm text-gray-400 py-4">
                            Aucune erreur correspondante.
                        </p>
                    )}
                </div>

                <div className="flex justify-end">
                    <Button label="Fermer" variant="secondary" onClick={onClose} />
                </div>
            </div>
        </Modal>
    );
}

/** Utilitaire : vérifie qu'un fichier est un Excel valide */
function isValidExcel(file: File): boolean {
    return (
        file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        file.type === "application/vnd.ms-excel" ||
        file.name.endsWith(".xlsx") ||
        file.name.endsWith(".xls")
    );
}