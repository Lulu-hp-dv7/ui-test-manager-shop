import { useState, useCallback } from "react";

export function usePagination(defaultSize = 10) {
    const [page, setPage]         = useState(0);
    const [totalPages, setTotal]  = useState(0);
    const [size]                  = useState(defaultSize);

    const updateFromResponse = useCallback((totalPagesFromApi: number) => {
        setTotal(totalPagesFromApi);
    }, []);

    const goToPage = useCallback((newPage: number) => {
        setPage(newPage);
    }, []);

    const reset = useCallback(() => {
        setPage(0);
    }, []);

    return { page, totalPages, size, goToPage, updateFromResponse, reset };
}
