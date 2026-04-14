import api from "./client";
import type {
    PageResponse,
    Category,
    CreateCategoryRequest, CreateProductRequest, CreateVariantRequest,
    PriceHistory, Product, ProductVariant,
    SetPriceRequest,
    UpdateCategoryRequest, UpdateProductRequest, UpdateVariantRequest, VariantSearchResult
} from "../types";



/**
 * GET /catalogue/categories.
 * Lister les catégories
 * @param page Number
 * @param size Number
 * @param name String
 * @param minDelayAlert Number
 * Filtres optionnels :
 *  - name → recherche partielle insensible à la casse
 *  - minDelayAlert → catégories dont delayAlert >= valeur (périssables)
 */
export async function getCategories(
    page = 0,
    size = 20,
    name?: string,
    minDelayAlert?: number,
): Promise<PageResponse<Category>> {
    const q = new URLSearchParams({page: String(page), size: String(size)});
    if (name) q.set("name", name);
    if (minDelayAlert !== undefined) q.set("minDelayAlert", String(minDelayAlert));
    const {data} = await api.get<PageResponse<Category>>(
        `/catalogue/categories?${q}`,
    );
    return data;
}

/**
 * GET catalogue/categories/:id
 * @param id String
 * Récupère une Category par ID
 */
export async function getCategoryById(id: string): Promise<Category> {
    const { data } = await api.get<Category>(`/catalogue/categories/${id}`);
    return data;
}

export async function createCategory(
    body: CreateCategoryRequest,
): Promise<Category> {
    const { data } = await api.post<Category>("/catalogue/categories", body);
    return data;
}

export async function updateCategory(
    id:   string,
    body: UpdateCategoryRequest,
): Promise<Category> {
    const { data } = await api.patch<Category>(
        `/catalogue/categories/${id}`,
        body,
    );
    return data;
}

/** DELETE 422 si des produits sont rattachés à la catégorie. */
export async function deleteCategory(id: string): Promise<void> {
    await api.delete(`/catalogue/categories/${id}`);
}

// ══════════════════════════════════════════════════════════════════
// PRODUITS  —  /catalogue/products
// ══════════════════════════════════════════════════════════════════

export async function getProducts(
    page:           number  = 0,
    size:           number  = 20,
    categoryId?:    string,
    isPerishable?:  boolean,
    active?:        boolean,
): Promise<PageResponse<Product>> {
    const q = new URLSearchParams({ page: String(page), size: String(size) });
    if (categoryId   !== undefined) q.set("categoryId",   categoryId);
    if (isPerishable !== undefined) q.set("isPerishable", String(isPerishable));
    if (active       !== undefined) q.set("active",       String(active));
    const { data } = await api.get<PageResponse<Product>>(
        `/catalogue/products?${q}`,
    );
    return data;
}

export async function getProductById(id: string): Promise<Product> {
    const { data } = await api.get<Product>(`/catalogue/products/${id}`);
    return data;
}

/**
 * Recherche full-text sur SKU, completeName et product.name.
 * Retourne des VariantSearchResult (JOIN variant ↔ product côté serveur).
 */
export async function searchProducts(
    term: string,
    page = 0,
    size = 20,
): Promise<PageResponse<VariantSearchResult>> {
    const q = new URLSearchParams({
        term,
        page: String(page),
        size: String(size),
    });
    const { data } = await api.get<PageResponse<VariantSearchResult>>(
        `/catalogue/products/search?${q}`,
    );
    return data;
}

/** POST — isPerishable déduit automatiquement du delayAlert de la catégorie. */
export async function createProduct(
    body: CreateProductRequest,
): Promise<Product> {
    const { data } = await api.post<Product>("/catalogue/products", body);
    return data;
}

/** PATCH — seuls name et active sont modifiables. categoryId est immuable. */
export async function updateProduct(
    id:   string,
    body: UpdateProductRequest,
): Promise<Product> {
    const { data } = await api.patch<Product>(`/catalogue/products/${id}`, body);
    return data;
}

/** DELETE — soft delete (active → false). 422 si déjà désactivé. */
export async function deactivateProduct(id: string): Promise<void> {
    await api.delete(`/catalogue/products/${id}`);
}

// ══════════════════════════════════════════════════════════════════
// VARIANTES (SKU)  —  /catalogue/variants
// ══════════════════════════════════════════════════════════════════

export async function getVariantById(id: string): Promise<ProductVariant> {
    const { data } = await api.get<ProductVariant>(`/catalogue/variants/${id}`);
    return data;
}

/** POST — SKU unique globalement, normalisé en majuscules côté serveur. */
export async function createVariant(
    body: CreateVariantRequest,
): Promise<ProductVariant> {
    const { data } = await api.post<ProductVariant>("/catalogue/variants", body);
    return data;
}

/** PATCH — SKU intentionnellement absent (immuable métier). */
export async function updateVariant(
    id:   string,
    body: UpdateVariantRequest,
): Promise<ProductVariant> {
    const { data } = await api.patch<ProductVariant>(
        `/catalogue/variants/${id}`,
        body,
    );
    return data;
}

// ══════════════════════════════════════════════════════════════════
// PRIX  —  /catalogue/variants/:variantId/price
// ══════════════════════════════════════════════════════════════════

/**
 * Retourne le prix actif (endDate IS NULL).
 * @param variantId
 * Le serveur retourne 204 si aucun prix n'a encore été défini.
 * On normalise en null pour simplifier les composants.
 */
export async function getActivePrice(
    variantId: string,
): Promise<PriceHistory | null> {
    const { data, status } = await api.get<PriceHistory>(
        `/catalogue/variants/${variantId}/price`,
        { validateStatus: s => s === 200 || s === 204 },
    );
    return status === 204 ? null : data;
}

/**
 * Historique complet trié par startDate DESC.
 * Accès : ADMIN + SALES_MANAGER.
 * @param variantId
 */
export async function getPriceHistory(
    variantId: string,
): Promise<PriceHistory[]> {
    const { data } = await api.get<PriceHistory[]>(
        `/catalogue/variants/${variantId}/price/history`,
    );
    return data;
}

/**
 * Définit un nouveau prix — ferme automatiquement l'ancien (endDate = now).
 * unitPrice > 0, taxRate entre 0 et 1.
 */
export async function setPrice(
    variantId: string,
    body:      SetPriceRequest,
): Promise<PriceHistory> {
    const { data } = await api.post<PriceHistory>(
        `/catalogue/variants/${variantId}/price`,
        body,
    );
    return data;
}