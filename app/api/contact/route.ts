import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyTurnstile } from "@/lib/turnstile";

export async function POST(req: Request) {
  try {
    const { name, surname, email, message, token } = await req.json();

    if (!name || !surname || !email || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (!token) {
      return NextResponse.json({ error: "Güvenlik doğrulaması eksik" }, { status: 400 });
    }

    if (!(await verifyTurnstile(token))) {
      return NextResponse.json(
        { error: "Güvenlik doğrulaması başarısız. Lütfen tekrar deneyin." },
        { status: 400 }
      );
    }

    const newMessage = await db.contactMessage.create({
      data: {
        name,
        surname,
        email,
        message,
      },
    });

    return NextResponse.json(newMessage, { status: 201 });
  } catch (error) {
    console.error("Error creating message:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
