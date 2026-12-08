import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyTurnstile } from "@/lib/turnstile";

// Mirrored as maxLength on the inputs in components/ContactForm.tsx.
const LIMITS = { name: 100, surname: 100, email: 254, message: 5000 } as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ContactFields = { name: string; surname: string; email: string; message: string };

function parseContactFields(body: unknown): ContactFields | { error: string } {
  const raw = (body ?? {}) as Record<string, unknown>;
  const fields = {} as ContactFields;
  for (const key of Object.keys(LIMITS) as (keyof ContactFields)[]) {
    const value = typeof raw[key] === "string" ? raw[key].trim() : "";
    if (!value) return { error: "Missing required fields" };
    if (value.length > LIMITS[key]) return { error: `Field too long: ${key}` };
    fields[key] = value;
  }
  if (!EMAIL_RE.test(fields.email)) return { error: "Invalid email address" };
  return fields;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const fields = parseContactFields(body);
    if ("error" in fields) {
      return NextResponse.json({ error: fields.error }, { status: 400 });
    }
    const { name, surname, email, message } = fields;
    const token = typeof body?.token === "string" ? body.token : "";

    if (!token) {
      return NextResponse.json({ error: "Güvenlik doğrulaması eksik" }, { status: 400 });
    }

    if (!(await verifyTurnstile(token))) {
      return NextResponse.json(
        { error: "Güvenlik doğrulaması başarısız. Lütfen tekrar deneyin." },
        { status: 400 }
      );
    }

    await db.contactMessage.create({
      data: {
        name,
        surname,
        email,
        message,
      },
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Error creating message:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
