import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const vendors = await prisma.vendor.findMany();

    for (const vendor of vendors) {
        const lowerName = vendor.name.toLowerCase();
        if (vendor.searchableName !== lowerName) {
            await prisma.vendor.update({
                where: { id: vendor.id },
                data: {
                    searchableName: lowerName,
                },
            });
        }
    }

    console.log(`✅ Updated ${vendors.length} vendors with searchableName.`);
}

main()
    .catch((e) => {
        console.error('❌ Error:', e);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
