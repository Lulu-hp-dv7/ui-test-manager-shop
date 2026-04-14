import { Button } from "./Button";

interface PaginationProps {
    page:       number;
    totalPages: number;
    onChange:   (page: number) => void;
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
    if (totalPages <= 1) return null;
    return (
        <div className="flex items-center justify-center gap-2 py-3 border-t border-gray-50">
            <Button label="←" variant="ghost" small disabled={page === 0}
                    onClick={() => onChange(page - 1)} />
            <span className="text-xs text-gray-500">
        Page {page + 1} / {totalPages}
      </span>
            <Button label="→" variant="ghost" small disabled={page >= totalPages - 1}
                    onClick={() => onChange(page + 1)} />
        </div>
    );
}