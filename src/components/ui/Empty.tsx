interface EmptyProps { icon?: string; message?: string; }
export function Empty({ icon = "📭", message = "Aucun résultat" }: EmptyProps) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400 gap-2">
            <span className="text-4xl">{icon}</span>
            <p className="text-sm">{message}</p>
        </div>
    );
}
