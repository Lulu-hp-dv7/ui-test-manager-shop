import { lazy } from "react";
import type { AppView, AuthState } from "../types";

// Chaque vue est chargée seulement quand l'utilisateur y navigue.

// ── Lazy loading (code splitting) ─────────────────────────────────────────────
// Cela réduit le bundle initial et accélère le premier affichage.
const Dashboard     = lazy(() => import("../features/dashboard/Dashboard")
    .then(m => ({ default: m.Dashboard })));

const UsersView     = lazy(() => import("../features/auth/UsersView")
    .then(m => ({ default: m.UsersView })));

const CompaniesView = lazy(() => import("../features/company/CompaniesView")
    .then(m => ({ default: m.CompaniesView })));

const CatalogueView = lazy(() => import("../features/catalogue/CatalogueView")
    .then(m => ({ default: m.CatalogueView })));

const StockView     = lazy(() => import("../features/stock/StockView")
    .then(m => ({ default: m.StockView })));

// Décommenter quand TransactionsView est créée :
// const TransactionsView = lazy(() => import("./features/transactions/TransactionsView")
//   .then(m => ({ default: m.TransactionsView })));

const viewMap = {
    dashboard: (auth: AuthState) => <Dashboard auth={auth} />,
    users: (auth: AuthState) => <UsersView     auth={auth} />,
    companies : (auth: AuthState) => <CompaniesView auth={auth} />,
    catalogue: (auth: AuthState) => <CatalogueView auth={auth} />,
    stock: (auth: AuthState) => <StockView     auth={auth} />,
    //temporaire
    transactions: () => (
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <span className="text-5xl mb-4">🚧</span>
            <p className="font-medium">Transactions — Module M7</p>
            <p className="text-sm mt-1">À implémenter avec FEFO + lot selection</p>
        </div>
    )
}





export const renderViewFactory = (view: AppView, auth: AuthState) => {
    
    const render = viewMap[view];

    if (!render) {
        <div>Vue inconnue</div>
    }

    return render(auth)
}