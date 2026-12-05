import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ loveCount: store.loveCount });
}

export async function POST() {
  store.loveCount += 1;
  return NextResponse.json({ loveCount: store.loveCount });
}
