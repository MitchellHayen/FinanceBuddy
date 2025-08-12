import { PrismaClient, Vendor } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';

enum TransactionType {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT'
}

const prisma = new PrismaClient();

// Match vendor name against known regex patterns
async function matchVendorByPattern(rawName: string): Promise<Vendor | null> {
  const patterns = await prisma.vendorPattern.findMany({
    include: { vendor: true },
  });

  for (const { pattern, vendor } of patterns) {
    const regex = new RegExp(pattern, 'i'); // case-insensitive
    if (regex.test(rawName)) {
      return vendor;
    }
  }

  return null;
}

// Fallback: create new vendor with raw name
async function getOrCreateVendor(rawName: string): Promise<Vendor> {
  const matchedVendor = await matchVendorByPattern(rawName);
  if (matchedVendor) return matchedVendor;

  return await prisma.vendor.upsert({
    where: { name: rawName },
    update: {},
    create: { name: rawName, searchableName: rawName.toLowerCase() },
  });
}

export async function parseCsvFile(filePath: string): Promise<number> {
  const absolutePath = path.isAbsolute(filePath)
    ? filePath
    : path.join(process.cwd(), filePath);

  const transactions: {
    date: Date;
    amount: number;
    rawVendorName: string;
  }[] = [];

  return new Promise<number>((resolve, reject) => {
    fs.createReadStream(absolutePath)
      .pipe(csv())
      .on('data', (row) => {
        const rawVendorName = row['Vendor']?.trim() ?? '';
        const amount = parseFloat(row['Amount']);
        const date = new Date(row['Date']);

        if (rawVendorName && !isNaN(amount) && !isNaN(date.getTime())) {
          transactions.push({ date, amount, rawVendorName });
        }
      })
      .on('end', async () => {
        try {
          for (const { rawVendorName, amount, date } of transactions) {
            const vendor = await getOrCreateVendor(rawVendorName);
            const type = amount > 0 ? TransactionType.CREDIT : TransactionType.DEBIT
            const newRecord = await prisma.transaction.create({
              data: {
                amount,
                date,
                vendorId: vendor.id,
                type,
              },
            });
          }

          console.log(`✅ Imported ${transactions.length} transactions.`);
          resolve(transactions.length);
        } catch (err) {
          reject(err);
        }
      })
      .on('error', reject);
  });
}