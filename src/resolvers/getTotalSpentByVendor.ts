import { TransactionType } from "@prisma/client";
import { Context } from "../server";
import { buildDateRangeFilter, DateRangeFilter } from "../utils/dateRangeFilter";
import { getSortdirection } from "../utils/getSortOrder";
import { buildTransactionFilterInput, TransactionFilterInput } from "../utils/transactionInputFilter";

export interface TransactionFilterArgs {
    dateRange: DateRangeFilter,
    transactionFilter: TransactionFilterInput,
    totalSpendSort: string,
}

export async function getTotalSpentByVendor(
    args: TransactionFilterArgs | undefined,
    context: Context
) {

    const where: any = {
        ...buildDateRangeFilter(args?.dateRange),
        ...buildTransactionFilterInput(args?.transactionFilter),
        type: TransactionType.DEBIT
    };

    // Group transactions by vendorId and sum amounts
    const grouped = await context.prisma.transaction.groupBy({
        by: ['vendorId'],
        where,
        orderBy: args?.totalSpendSort
            ? {
                _sum: {
                    amount: getSortdirection(args.totalSpendSort)
                }
            }
            : undefined,
        _sum: {
            amount: true,
        },
    });

    // Fetch the vendor info for these grouped vendorIds
    const vendorIds: number[] = grouped
        .map((g) => g.vendorId)
        .filter((item): item is number => item !== null);

    const vendors = await context.prisma.vendor.findMany({
        where: {
            id: {
                in: vendorIds,
            },
        },
    });

    // Map grouped sums with vendor names
    return grouped.map((g) => {
        const vendor = vendors.find((v) => v.id === g.vendorId);
        return {
            vendorId: g.vendorId,
            vendorName: vendor?.name ?? 'Unknown',
            totalSpent: g._sum?.amount ?? 0,
        };
    });
}