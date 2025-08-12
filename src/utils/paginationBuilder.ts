export interface PaginationArgs {
    first?: number;
    after?: string;
}

export function buildPagination(args?: PaginationArgs) {
    if (!args) return {};

    const pagination: any = {};

    if (args.first !== undefined) {
        pagination.take = args.first;
    }

    if (args.after !== undefined) {
        pagination.skip = 1;
        pagination.cursor = { id: args.after };
    }

    return pagination;
}

