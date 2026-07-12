import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/tarot/responses";

export const runtime = "nodejs";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", database: "connected" });
  } catch {
    return apiError(503, "DATABASE_UNAVAILABLE", "Database connection failed");
  }
}
