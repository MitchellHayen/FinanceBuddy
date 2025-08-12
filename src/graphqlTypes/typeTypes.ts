import { gql } from 'graphql-tag'

export const typeDefs = gql`
  type Vendor {
    id: ID!
    name: String!
    transactions: [Transaction!]!
    patterns: [VendorPattern!]!
  }

  type Transaction {
    id: ID!
    amount: Float!
    date: Date!
    vendor: Vendor
  }

  type VendorPattern {
    id: ID!
    pattern: String!
    vendor: Vendor!
  }

  type Credit {
    id: ID!
    amount: Float!
    date: Date!
    description: String
    recurring: Boolean!
    recurrenceInterval: String
    recurrenceEndDate: String
  }

  type VendorSpendSummary {
    vendorId: Int!
    vendorName: String!
    totalSpent: Float!
  }
  
  type PaginatedVendors {
    items: [Vendor!]!
    pageInfo: PageInfo!
  }

  type PageInfo {
    endCursor: String
    hasNextPage: Boolean!
  }
`