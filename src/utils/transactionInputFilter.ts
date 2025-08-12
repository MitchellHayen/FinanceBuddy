import { buildVendorFilterInput, VendorInputFilter } from "./vendorInputFilter";

export interface TransactionFilterInput {
    minAmount?: number;
    maxAmount?: number;
    vendor?: VendorInputFilter
}

export function buildTransactionFilterInput(
    filter?: TransactionFilterInput | undefined
): Record<string, any> {
    if (!filter) return {};

    const where: Record<string, any> = {};

    if (filter.vendor) {
        where.vendor = buildVendorFilterInput(filter.vendor);
    }

    if (filter.minAmount !== undefined || filter.maxAmount !== undefined) {
        where.amount = {};
        if (filter.minAmount !== undefined) {
            where.amount.gte = filter.minAmount;
        }
        if (filter.maxAmount !== undefined) {
            where.amount.lte = filter.maxAmount;
        }
    }

    return where;
}
