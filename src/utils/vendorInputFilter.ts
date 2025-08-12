export interface VendorInputFilter {
    id?: number,
    name?: string
}

export function buildVendorFilterInput(
    filter?: VendorInputFilter | undefined
): Record<string, any> {
    if (!filter) return {};

    const where: Record<string, any> = {};

    if (filter.id) {
        where.id = filter.id;
    }

    if (filter.name) {
        where.searchableName = {
            contains: filter.name,
        };
    }

    return where;
}
