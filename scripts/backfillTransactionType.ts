import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function backfillTransactionType() {
    await prisma.transaction.updateMany({
        where: { amount: { gt: 0 } },
        data: { type: 'CREDIT' },
    });
    await prisma.transaction.updateMany({
        where: { amount: { lt: 0 } },
        data: { type: 'DEBIT' },
    });
}

backfillTransactionType();