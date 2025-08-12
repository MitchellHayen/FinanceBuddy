export interface SortOptions {
    direction: string;
    field: string;
}

export function getSortdirection(order: string) {
    const normalized = order.toLowerCase();

    switch (normalized) {
        case 'asc':
        case 'ascending':
            return 'asc';
        case 'desc':
        case 'descending':
            return 'desc'
        default:
            return 'asc'
    }
}


export function buildTopLevelSortFromInput(sortOptions: SortOptions | undefined): object {
    if (!sortOptions) return {}
    return {
        orderBy: {
            [sortOptions.field]: getSortdirection(sortOptions.direction)
        }
    }
}