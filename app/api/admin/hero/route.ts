import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { handleRouteError, isAdmin, jsonError, readJson } from "@/lib/api";

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return jsonError("Unauthorized", 401);
  }

  try {
    const body = await readJson(req);
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const description = typeof body?.description === "string" ? body.description.trim() : "";

    if (!title || !description) {
      return jsonError("Missing required fields", 400);
    }

    const updatedHero = await db.heroContent.upsert({
      where: { id: 1 },
      update: { title, description },
      create: { id: 1, title, description },
    });

    revalidatePath("/");
    return NextResponse.json(updatedHero);
  } catch (error) {
    return handleRouteError(error, "updating hero content");
  }
}
