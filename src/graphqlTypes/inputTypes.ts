import { gql } from 'graphql-tag'

export const typeDefs = gql`
  input DateRangeInput {
    startDate: String
    endDate: String
  }

  input VendorFilterInput {
    id: Int
    name: String
  }

  input VendorSortInput {
    direction: SortDirection
    field: VendorSortField!
  }

  input TransactionFilterInput {
    minAmount: Float
    maxAmount: Float
    vendor: VendorFilterInput
  }

  input TransactionSortInput {
    direction: SortDirection
    field: TransactionSortField!
  }

  input PaginationInput {
    first: Int
    after: String
  }

input UpdateTransactionInput {
    amount: Float
    date: String
    vendorId: Int
  }

  input UpdateVendorInput {
    name: String
  }
`