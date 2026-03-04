import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../../src/generated/prisma/client";

const connectionLimit = parseInt(process.env.DB_CONNECTION_LIMIT || '5', 10)

function createAdapterFromDatabaseUrl() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
        throw new Error("DATABASE_URL is required for seeding.");
    }

    const parsed = new URL(databaseUrl);
    return new PrismaMariaDb({
        host: parsed.hostname,
        port: parsed.port ? Number(parsed.port) : 3306,
        user: decodeURIComponent(parsed.username || ""),
        password: decodeURIComponent(parsed.password || ""),
        database: parsed.pathname.replace(/^\//, ""),
        connectionLimit: connectionLimit,
        // Railway MySQL requires SSL for external connections
        ssl: {
            rejectUnauthorized: false, // Railway uses self-signed certificates
        },
        // Increase connection timeout for external connections
        connectTimeout: 30000, // 30 seconds
        socketTimeout: 30000, // 30 seconds
    });

}

async function seedAdmins() {
    const prisma = new PrismaClient({
        adapter: createAdapterFromDatabaseUrl(),
    });

    const plainPassword = process.env.ADMIN_SEED_PASSWORD || "Admin@123";
    const password_hash = await bcrypt.hash(plainPassword, 10);

    const admins = [
        {
            full_name: "Reviewer User",
            email: "reviewer@gmail.com",
            role: "reviewer",
        },
        {
            full_name: "Admin User",
            email: "admin@gmail.com",
            role: "admin",
        },
        {
            full_name: "Super Admin",
            email: "superadmin@gmail.com",
            role: "superadmin",
        },
    ] as const;

    for (const admin of admins) {
        await prisma.admin.upsert({
            where: { email: admin.email },
            update: {
                full_name: admin.full_name,
                role: admin.role,
                password_hash,
            },
            create: {
                full_name: admin.full_name,
                email: admin.email,
                role: admin.role,
                password_hash,
            },
        });
    }

    await prisma.$disconnect();
    console.log(`Seeded ${admins.length} admins.`);
}

seedAdmins().catch(async (error) => {
    console.error("Admin seed failed:", error);
    process.exitCode = 1;
});
