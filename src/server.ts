import { createSchema, createYoga } from 'graphql-yoga'
import { PrismaClient, Transaction, Vendor } from '@prisma/client'
import http from 'http'
import { typeDefs } from './graphqlTypes/typesIndex'
import { parseCsvFile } from './parseCsv'
import { getTotalSpentByVendor } from './resolvers/getTotalSpentByVendor'
import { getVendors } from './resolvers/getVendors'
import { DateResolver } from 'graphql-scalars'
import { getTransactions } from './resolvers/getTransactions'
import { createVendorLoader } from './dataLoaders/vendorLoader'

const prisma = new PrismaClient()

type TransactionWithVendor = Transaction & { vendor?: Vendor | null };

export type Context = {
  prisma: PrismaClient;
  vendorLoader: ReturnType<typeof createVendorLoader>;
};

export function createContext(): Context {
  return {
    prisma,
    vendorLoader: createVendorLoader(prisma),
  };
}

const resolvers = {
  Date: DateResolver,
  Query: {
    vendors: (_parent: any, args: any, context: Context) => getVendors(args, context),
    transactions: (_parent: any, args: any, context: Context) => getTransactions(args, context),
    unmatchedTransactions: (_parent: any, _args: any, context: Context) => {
      return context.prisma.transaction.findMany({
        where: { vendorId: { equals: null } },
      })
    },
    credits: async (_parent: any, _args: any, context: Context) => {
      return context.prisma.credit.findMany({ orderBy: { date: 'desc' } })
    },
    vendorsWithNoTransactions: async (_parent: any, _args: any, context: Context) => {
      return context.prisma.vendor.findMany({
        where: {
          transactions: {
            none: {}, // no associated transactions
          },
        },
      });
    },
    totalSpentByVendor: async (_parent: any, args: any, context: Context) => getTotalSpentByVendor(args, context)
  },
  Vendor: {
    patterns: (vendor: Vendor, _args: any, context: Context) => {
      return context.prisma.vendorPattern.findMany({
        where: { vendorId: vendor.id }
      })
    },
    transactions: (vendor: Vendor, _args: any, context: Context) => {
      return context.prisma.transaction.findMany({
        where: { vendorId: vendor.id }
      })
    },
  },
  Transaction: {
    vendor: (transaction: TransactionWithVendor, _args: any, context: Context) => {
      if (transaction.vendor) return transaction.vendor
      return transaction.vendorId ? context.vendorLoader.load(transaction.vendorId) : null;
    }
  },
  Mutation: {
    addRegexPattern: (_parent: any, args: { vendorId: number; pattern: string }, context: Context) => {
      return context.prisma.vendorPattern.create({
        data: {
          pattern: args.pattern,
          vendor: { connect: { id: args.vendorId } },
        },
        include: {
          vendor: true
        }
      })
    },
    addCredit: async (_parent: any, input: any, context: Context) => {
      const { description, amount, date } = input
      return context.prisma.credit.create({
        data: { description, amount, date: new Date(date) }
      })
    },
    importTransactions: async (_parent: any, { filePath }: { filePath: any }) => {
      return await parseCsvFile(filePath)
    },
    updateTransaction: async (_parent: any, { id, input }: { id: number, input: any }, context: Context) => {
      return context.prisma.transaction.update({
        where: { id },
        data: {
          ...input,
          date: input.date ? new Date(input.date) : undefined,
        },
        include: {
          vendor: true
        }
      });
    },
    updateVendor: async (_parent: any, { id, input }: { id: number, input: any }, context: Context) => {
      return context.prisma.vendor.update({
        where: { id },
        data: input,
      });
    }
  },
}

const schema = createSchema<Context>({
  typeDefs,
  resolvers,
})

const yoga = createYoga<Context>({
  schema,
  context: createContext,
})

const server = http.createServer(yoga)

server.listen(4000, () => {
  console.log('Server is running on http://localhost:4000/graphql')
})
