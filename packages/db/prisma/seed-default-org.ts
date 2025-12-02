import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: "postgresql://postgres:postgres@localhost:5432/postgres"
        }
    }
});

async function main() {
    console.log('Seeding default organization...');
    try {
        const org = await prisma.org.upsert({
            where: { id: 1 },
            update: {},
            create: {
                id: 1,
                name: 'default',
                domain: '~',
                isOnboarded: false,
                memberApprovalRequired: true,
                inviteLinkEnabled: false,
            },
        });
        console.log('Default organization seeded:', org);
    } catch (e) {
        console.error('Error seeding default organization:', e);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
