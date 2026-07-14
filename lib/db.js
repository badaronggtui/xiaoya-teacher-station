import { PrismaClient } from '@/lib/generated/prisma';

const g = globalThis;
export const prisma = g.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') g.prisma = prisma;
