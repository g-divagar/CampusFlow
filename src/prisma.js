let db;

async function getDb() {
    if (!db) {
        const prisma = await import("./prisma/db.ts");
        db = prisma.db;
    }

    return db;
}

module.exports = { getDb };