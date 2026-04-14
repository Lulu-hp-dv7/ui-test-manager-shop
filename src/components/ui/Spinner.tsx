export function Spinner() {
    return (
        <div className="flex items-center justify-center py-16 text-gray-400 gap-2">
            <span className="animate-spin text-2xl">⏳</span>
            <span className="text-sm">Chargement...</span>
        </div>
    );
}