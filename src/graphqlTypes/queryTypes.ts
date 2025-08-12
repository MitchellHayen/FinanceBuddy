import { gql } from 'graphql-tag'

export const typeDefs = gql`
  type Query {
    credits: [Credit!]!
    vendors(vendorFilter: VendorFilterInput, sortFilter: VendorSortInput): [Vendor!]!
    transactions(transactionFilter: TransactionFilterInput, dateRange: DateRangeInput, sortFilter: TransactionSortInput): [Transaction!]!
    unmatchedTransactions: [Transaction!]!
    vendorsWithNoTransactions: [Vendor!]!
    totalSpentByVendor(transactionFilter: TransactionFilterInput, dateRange: DateRangeInput, totalSpendSort: SortDirection): [VendorSpendSummary!]!
  }
`