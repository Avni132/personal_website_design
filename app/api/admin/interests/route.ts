import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { handleRouteError, isAdmin, jsonError, parseId, readJson } from "@/lib/api";

function parseInterest(body: Record<string, unknown> | null) {
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  if (!title || !description) return null;
  return { title, description, order: Number(body?.order) || 0 };
}

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return jsonError("Unauthorized", 401);
  }

  try {
    const data = parseInterest(await readJson(req));
    if (!data) {
      return jsonError("Missing required fields", 400);
    }

    const newInterest = await db.interest.create({ data });

    revalidatePath("/");
    return NextResponse.json(newInterest, { status: 201 });
  } catch (error) {
    return handleRouteError(error, "creating interest");
  }
}

export async function PUT(req: Request) {
  if (!(await isAdmin())) {
    return jsonError("Unauthorized", 401);
  }

  try {
    const body = await readJson(req);
    const id = parseId(body?.id);
    const data = parseInterest(body);
    if (!id || !data) {
      return jsonError("Missing or invalid fields", 400);
    }

    const updatedInterest = await db.interest.update({
      where: { id },
      data,
    });

    revalidatePath("/");
    return NextResponse.json(updatedInterest);
  } catch (error) {
    return handleRouteError(error, "updating interest");
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) {
    return jsonError("Unauthorized", 401);
  }

  try {
    const body = await readJson(req);
    const id = parseId(body?.id);
    if (!id) {
      return jsonError("Missing or invalid ID", 400);
    }

    await db.interest.delete({
      where: { id },
    });

    revalidatePath("/");
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleRouteError(error, "deleting interest");
  }
}
