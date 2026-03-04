import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../../src/generated/prisma/client";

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
    });
}

async function seedVehicles() {
    const prisma = new PrismaClient({
        adapter: createAdapterFromDatabaseUrl(),
    });

    const vehicles = [
        {
            id: 1,
            name: "Toyota Fortuner 1",
            type: "Bulletproof",
            vehicle_number: "GPB-572",
            daily_rent: 175000,
            late_charges: 8000,
            unavailable_dates: [],
            status: "active" as const,
        },
        {
            id: 2,
            name: "Toyota Fortuner 2",
            type: "Bulletproof",
            vehicle_number: "GPB-573",
            daily_rent: 175000,
            late_charges: 8000,
            unavailable_dates: [
            ],
            status: "active" as const,
        },
        {
            id: 3,
            name: "Toyota Coaster (B6) 1",
            type: "Bulletproof",
            vehicle_number: "GPB-571",
            daily_rent: 350000,
            late_charges: 20000,
            unavailable_dates: [],
            status: "active" as const,
        },
        {
            id: 4,
            name: "Toyota Coaster (B6) 2",
            type: "Bulletproof",
            vehicle_number: "GPB-574",
            daily_rent: 350000,
            late_charges: 20000,
            unavailable_dates: [],
            status: "active" as const,
        },
    ];

    for (const vehicle of vehicles) {
        await prisma.vehicle.upsert({
            where: { id: vehicle.id },
            update: {
                name: vehicle.name,
                type: vehicle.type,
                vehicle_number: vehicle.vehicle_number,
                daily_rent: vehicle.daily_rent,
                late_charges: vehicle.late_charges,
                unavailable_dates: vehicle.unavailable_dates,
                status: vehicle.status,
            },
            create: vehicle,
        });
    }

    await prisma.$disconnect();
    console.log(`Seeded ${vehicles.length} vehicles.`);
}

seedVehicles().catch(async (error) => {
    console.error("Vehicle seed failed:", error);
    process.exitCode = 1;
});
