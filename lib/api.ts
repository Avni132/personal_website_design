import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { Prisma } from "@prisma/client";
import { authOptions } from "@/lib/auth";

export async function isAdmin(): Promise<boolean> {
  return !!(await getServerSession(authOptions));
}

export function jsonError(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

/** Parses the JSON body; returns null when it is missing or malformed. */
export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  const body = await req.json().catch(() => null);
  return body && typeof body === "object" && !Array.isArray(body) ? body : null;
}

/** Returns a positive integer id, or null for anything else ("abc", 1.5, -1). */
export function parseId(value: unknown): number | null {
  const id = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  return typeof id === "number" && Number.isInteger(id) && id > 0 ? id : null;
}

/** Maps "record not found" to 404; logs anything else and answers 500. */
export function handleRouteError(error: unknown, context: string) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
    return jsonError("Not found", 404);
  }
  console.error(`Error ${context}:`, error);
  return jsonError("Internal Server Error", 500);
}
