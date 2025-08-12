// src/loaders/vendorLoader.ts
import DataLoader from "dataloader";
import { PrismaClient, Vendor } from "@prisma/client";

export function createVendorLoader(prisma: PrismaClient) {
    return new DataLoader<number, Vendor | null>(async (vendorIds) => {
        const vendors = await prisma.vendor.findMany({
            where: { id: { in: [...vendorIds] } },
        });

        const vendorMap = new Map(vendors.map((v) => [v.id, v]));
        return vendorIds.map((id) => vendorMap.get(id) || null);
    });
}
