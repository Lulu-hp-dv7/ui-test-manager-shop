/** Formate une date ISO en format français. */
export function formatDate(iso: string | null | undefined): string {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString("fr-FR", {
        day: "2-digit", month: "2-digit", year: "numeric",
    });
}

/** Formate un prix avec 2 décimales et le symbole €. */
export function formatPrice(price: number): string {
    return new Intl.NumberFormat("fr-FR", {
        style: "currency", currency: "EUR",
    }).format(price);
}

/** Calcule le prix TTC depuis le prix HT et le taux de TVA. */
export function computeTTC(unitPrice: number, taxRate: number): number {
    return unitPrice * (1 + taxRate);
}

/** Formate un SIRET avec des espaces (12345678901234 → 123 456 789 01234). */
export function formatSiret(siret: string): string {
    return siret.replace(/(\d{3})(\d{3})(\d{3})(\d{5})/, "$1 $2 $3 $4");
}