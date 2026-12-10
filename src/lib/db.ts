import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:password123@localhost:5448/eventgo';

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);


// adminPasswordHash nunca sale en una consulta salvo que se pida con `select`
// (solo el login y la verificación de sesión lo hacen), así no puede filtrarse
// en el API ni en la página pública.
const createClient = () => new PrismaClient({ adapter, omit: { event: { adminPasswordHash: true } } });

const globalForPrisma = globalThis as unknown as { prisma: ReturnType<typeof createClient> | undefined };

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
