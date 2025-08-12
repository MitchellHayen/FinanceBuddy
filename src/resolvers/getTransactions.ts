import { Transaction } from "@prisma/client"
import { Context } from "../server"
import { buildDateRangeFilter, DateRangeFilter } from "../utils/dateRangeFilter"
import { buildTopLevelSortFromInput, SortOptions } from "../utils/getSortOrder"
import { buildTransactionFilterInput, TransactionFilterInput } from "../utils/transactionInputFilter"
import { buildVendorFilterInput } from "../utils/vendorInputFilter"

interface TransactionInputArgs {
    transactionFilter: TransactionFilterInput,
    sortFilter: SortOptions,
    dateRange: DateRangeFilter,
}
export async function getTransactions(args: TransactionInputArgs, context: Context): Promise<Transaction[]> {
    const includeVendor = !!args.transactionFilter?.vendor
    const where = {
        ...buildTransactionFilterInput(args.transactionFilter),
        ...buildDateRangeFilter(args.dateRange),
        ...(includeVendor ?
            {
                vendor: buildVendorFilterInput(args.transactionFilter.vendor)
            } : {}
        )
    };

    const sort = buildTopLevelSortFromInput(args.sortFilter);

    const transactions = await context.prisma.transaction.findMany({
        where,
        ...sort,
        ...(includeVendor ? { include: { vendor: true } } : {})
    })

    return transactions;
}