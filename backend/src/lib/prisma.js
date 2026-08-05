const { PrismaClient } = require("@prisma/client");

// Reuse a single instance across hot reloads in dev
const prisma = global.prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") global.prisma = prisma;

module.exports = prisma;
