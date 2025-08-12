import { gql } from 'graphql-tag'

export const typeDefs = gql`
  type Mutation {
    addRegexPattern(vendorId: Int!, pattern: String!): VendorPattern!
    addCredit(
        amount: Float!
        date: String!
        description: String
        recurring: Boolean
        recurrenceInterval: String
        recurrenceEndDate: String
    ): Credit!
    importTransactions(filePath: String!): Int!
    updateTransaction(id: Int!, input: UpdateTransactionInput!): Transaction!
    updateVendor(id: Int!, input: UpdateVendorInput!): Vendor!
  }
`