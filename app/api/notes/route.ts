import { NextRequest, NextResponse } from "next/server";
import { store, type LoveNote } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ notes: [...store.notes].reverse() });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body?.name ?? "").trim().slice(0, 40);
    const message = String(body?.message ?? "").trim().slice(0, 280);
    if (!message) return NextResponse.json({ error: "Message is required" }, { status: 400 });
    const note: LoveNote = {
      id: `note-${Date.now()}`,
      name: name || "Someone who loves her",
      message,
      createdAt: new Date().toISOString(),
    };
    store.notes.push(note);
    return NextResponse.json({ note }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
