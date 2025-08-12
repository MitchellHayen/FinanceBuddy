import { PrismaClient, Vendor, VendorPattern, Transaction } from '@prisma/client';
import fs from 'fs/promises';

const prisma = new PrismaClient();

async function main() {
    const vendors: Vendor[] = JSON.parse(await fs.readFile('backup/vendors.json', 'utf-8'));
    const vendorPatterns: VendorPattern[] = JSON.parse(await fs.readFile('backup/vendorPatterns.json', 'utf-8'));
    const transactions: Transaction[] = JSON.parse(await fs.readFile('backup/transactions.json', 'utf-8'));

    // Insert vendors first (must be in order due to foreign key dependencies)
    for (const vendor of vendors) {
        await prisma.vendor.create({
            data: {
                id: vendor.id,
                name: vendor.name,
                searchableName: vendor.searchableName,
            },
        });
    }

    // Insert patterns
    for (const pattern of vendorPatterns) {
        await prisma.vendorPattern.create({
            data: {
                id: pattern.id,
                pattern: pattern.pattern,
                vendorId: pattern.vendorId,
            },
        });
    }

    // Insert transactions (optional)
    for (const tx of transactions) {
        await prisma.transaction.create({
            data: {
                id: tx.id,
                amount: tx.amount,
                date: tx.date,
                vendorId: tx.vendorId,
            },
        });
    }

    console.log('✅ Data re-import complete.');
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
