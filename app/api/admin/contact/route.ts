import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { handleRouteError, isAdmin, jsonError, parseId, readJson } from "@/lib/api";

export async function PUT(req: Request) {
  if (!(await isAdmin())) {
    return jsonError("Unauthorized", 401);
  }

  try {
    const body = await readJson(req);
    const id = parseId(body?.id);
    if (!id) {
      return jsonError("Missing or invalid ID", 400);
    }

    const updatedMessage = await db.contactMessage.update({
      where: { id },
      data: { isRead: Boolean(body?.isRead) },
    });

    return NextResponse.json(updatedMessage);
  } catch (error) {
    return handleRouteError(error, "updating message status");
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

    await db.contactMessage.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleRouteError(error, "deleting message");
  }
}
