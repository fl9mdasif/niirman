import { PrismaClient } from "@prisma/client";

/**
 * One Prisma client for the process, or null when no database is configured.
 * With no DATABASE_URL the API keeps serving the placeholder data, so the site
 * works before any database is set up.
 */
export const db: PrismaClient | null = process.env.DATABASE_URL ? new PrismaClient() : null;

export const hasDatabase = db !== null;
