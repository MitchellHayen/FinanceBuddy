import { gql } from 'graphql-tag'

export const typeDefs = gql`
  enum SortDirection {
    asc
    ascending
    desc
    descending
  }

  enum VendorSortField {
    id
    name
  }

  enum TransactionSortField {
    id
    amount
    date
  }
`