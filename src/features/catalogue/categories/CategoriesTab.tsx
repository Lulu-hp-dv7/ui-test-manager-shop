import { useState, useEffect, useCallback } from "react";
import { Button, Card, Spinner, Empty, Confirm, Pagination } from "../../../components/ui";
import { CategoryModal }  from "./CategoryModal";
import { useApi }         from "../../../hooks/useApi";
import { usePagination }  from "../../../hooks/usePagination";
import { useToast }       from "../../../hooks/useToast";
import {
    getCategories, createCategory, updateCategory, deleteCategory,
} from "../../../api/catalogue";
import type { AuthState }   from "../../../types";
import type { Category }    from "../../../types";

interface CategoriesTabProps { auth: AuthState; }

export function CategoriesTab({ auth: _auth }: CategoriesTabProps) {
    const [items,       setItems]       = useState<Category[]>([]);
    const [modalTarget, setModalTarget] = useState<Category | null | "new">(undefined as any);
    const [delTarget,   setDelTarget]   = useState<Category | null>(null);

    const { page, totalPages, size, goToPage, updateFromResponse } = usePagination(12);
    const { notify } = useToast();

    const { execute: fetchList, loading: loadingList } = useApi(getCategories);
    const { execute: doCreate,  loading: creating }    = useApi(createCategory);
    const { execute: doUpdate,  loading: updating }    = useApi(updateCategory);
    const { execute: doDelete,  loading: deleting }    = useApi(deleteCategory);

    const load = useCallback(async (p = page) => {
        const result = await fetchList(p, size);
        if (result) {
            setItems(result.content);
            updateFromResponse(result.totalPages);
        }
    }, [page, size, fetchList, updateFromResponse]);

    useEffect(() => { load(); }, [page]);

    const handleSave = async (data: any) => {
        if (modalTarget === "new") {
            const result = await doCreate(data);
            if (!result) { notify("Erreur lors de la création.", "error"); return; }
            notify(`Catégorie "${data.name}" créée !`);
        } else {
            const result = await doUpdate((modalTarget as Category).id, data);
            if (!result) { notify("Erreur lors de la mise à jour.", "error"); return; }
            notify("Catégorie mise à jour !");
        }
        setModalTarget(undefined as any);
        load(0);
    };

    const handleDelete = async () => {
        if (!delTarget) return;
        const result = await doDelete(delTarget.id);
        if (result === null) {
            notify("Impossible de supprimer cette catégorie (produits rattachés ?).", "error");
        } else {
            notify(`"${delTarget.name}" supprimée.`, "warning");
            load(0);
        }
        setDelTarget(null);
    };

    return (
        <div className="space-y-4">
            {/* En-tête avec bouton d'ajout */}
            <div className="flex justify-end">
                <Button label="Nouvelle catégorie" icon="+" onClick={() => setModalTarget("new")} />
            </div>

            {/* Liste ou état vide/chargement */}
            {loadingList ? <Spinner /> : items.length === 0
                ? <Empty icon="🏷️" message="Aucune catégorie — commencez par en créer une." />
                : (
                    <>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {items.map(c => (
                                <Card key={c.id} className="p-4 hover:shadow-md transition-shadow">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <div className="font-bold text-gray-800">{c.name}</div>
                                            {c.delayAlert > 0
                                                ? <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full mt-1 inline-block">
                            ⏰ Alerte J-{c.delayAlert}
                          </span>
                                                : <span className="text-xs bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full mt-1 inline-block">
                            Non périssable
                          </span>
                                            }
                                        </div>
                                        <div className="flex gap-1 shrink-0">
                                            <Button label="✏️" variant="ghost" small onClick={() => setModalTarget(c)} />
                                            <Button label="🗑" variant="danger" small onClick={() => setDelTarget(c)} />
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                        <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
                    </>
                )
            }

            {/* Modale create/edit */}
            {modalTarget !== undefined && (
                <CategoryModal
                    category={modalTarget === "new" ? null : modalTarget as Category}
                    onSave={handleSave}
                    onClose={() => setModalTarget(undefined as any)}
                    saving={creating || updating}
                />
            )}

            {/* Confirmation suppression */}
            {delTarget && (
                <Confirm
                    title="Supprimer la catégorie"
                    body={`Supprimer "${delTarget.name}" ? Impossible si des produits y sont rattachés.`}
                    danger
                    onConfirm={handleDelete}
                    onClose={() => setDelTarget(null)}
                    loading={deleting}
                />
            )}
        </div>
    );
}