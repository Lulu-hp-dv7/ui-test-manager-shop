import { useState, Suspense } from "react";
import { Sidebar }    from "./Sidebar";
import { Header }     from "./Header";
import { Spinner }    from "../ui/Spinner";
import { ToastContainer } from "../ui/Toast";
import { useToast }   from "../../hooks/useToast";
import { renderViewFactory } from "../../factory/viewFactory";
import type { AppView, AuthState } from "../../types";

interface AppShellProps {
    auth:     AuthState;
    onLogout: () => void;
}

export function AppShell({ auth, onLogout }: AppShellProps) {
    const [view,      setView]      = useState<AppView>("dashboard");
    const [collapsed, setCollapsed] = useState(false);
    const { toasts, notify: _n, dismiss } = useToast();

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-slate-950 font-sans overflow-hidden transition-colors">
            <ToastContainer toasts={toasts} onDismiss={dismiss} />

            <Sidebar
                auth={auth}
                view={view}
                collapsed={collapsed}
                onNavigate={setView}
                onLogout={onLogout}
            />

            <div className="flex-1 flex flex-col overflow-hidden">
                <Header
                    auth={auth}
                    view={view}
                    collapsed={collapsed}
                    onToggle={() => setCollapsed(c => !c)}
                />
                <main className="flex-1 overflow-y-auto p-6">
                    <Suspense fallback={
                        <div className="flex items-center justify-center h-64">
                            <Spinner />
                        </div>
                    }>
                        {renderViewFactory(view, auth)}
                    </Suspense>
                </main>
            </div>
        </div>
    );
}