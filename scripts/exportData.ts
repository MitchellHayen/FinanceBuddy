import { PrismaClient } from '@prisma/client';
import fs from 'fs/promises';

const prisma = new PrismaClient();

async function main() {
    const vendors = await prisma.vendor.findMany();
    const vendorPatterns = await prisma.vendorPattern.findMany();
    const transactions = await prisma.transaction.findMany(); // Optional

    await fs.writeFile('backup/vendors.json', JSON.stringify(vendors, null, 2));
    await fs.writeFile('backup/vendorPatterns.json', JSON.stringify(vendorPatterns, null, 2));
    await fs.writeFile('backup/transactions.json', JSON.stringify(transactions, null, 2));

    console.log('✅ Data export complete.');
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
