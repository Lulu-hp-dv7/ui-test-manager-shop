import { lazy } from "react";
import type { AppView, AuthState } from "../types";
import {TransactionsView} from "../features/transactions/TransactionsView.tsx";

// Lazy loading — chaque vue est chargée seulement quand l'utilisateur y navigue.
// Réduit le bundle initial et accélère le premier affichage.

const Dashboard     = lazy(() => import("../features/dashboard/Dashboard")
    .then(m => ({ default: m.Dashboard })));

const CompaniesView = lazy(() => import("../features/company/CompaniesView")
    .then(m => ({ default: m.CompaniesView })));

const UsersView     = lazy(() => import("../features/auth/UsersView")
    .then(m => ({ default: m.UsersView })));

const CatalogueView = lazy(() => import("../features/catalogue/CatalogueView")
    .then(m => ({ default: m.CatalogueView })));

const StockView     = lazy(() => import("../features/stock/StockView")
    .then(m => ({ default: m.StockView })));

const ReportsView = lazy(() => import("../features/reports/ReportsView")
    .then(m => ({ default: m.ReportsView }))
);

// Placeholder pour les modules non encore implémentés
function ComingSoon({ label }: { label: string }) {
    return (
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <span className="text-5xl mb-4">🚧</span>
            <p className="font-medium">{label}</p>
            <p className="text-sm mt-1">Module en cours de développement</p>
        </div>
    );
}

// Map vue → composant
// Chaque entrée reçoit auth et retourne un élément React
const VIEW_MAP: Record<AppView, (auth: AuthState) => React.ReactElement> = {
    dashboard:    auth => <Dashboard     auth={auth} />,
    companies:    auth => <CompaniesView auth={auth} />,
    users:        auth => <UsersView     auth={auth} />,
    catalogue:    auth => <CatalogueView auth={auth} />,
    stock:        auth => <StockView     auth={auth} />,
    transactions: auth => <TransactionsView auth={auth} />,
    reports: auth => <ReportsView auth={auth} />,
};

export function renderViewFactory(view: AppView, auth: AuthState): React.ReactElement {
    const render = VIEW_MAP[view];
    // Fallback si une vue inconnue est demandée (ne devrait pas arriver)
    if (!render) return <ComingSoon label={`Vue inconnue : ${view}`} />;
    return render(auth);
}
