export interface DateRangeFilter {
    startDate?: string;
    endDate?: string;
}

export function buildDateRangeFilter(
    dateRange?: DateRangeFilter | undefined
): { date?: { gte?: Date; lte?: Date } } {
    if (!dateRange?.startDate && !dateRange?.endDate) return {};

    const date: { gte?: Date; lte?: Date } = {};

    if (dateRange.startDate) {
        date.gte = new Date(dateRange.startDate);
    }
    if (dateRange.endDate) {
        date.lte = new Date(dateRange.endDate);
    }

    console.info('date: ', date);
    return { date };
}

