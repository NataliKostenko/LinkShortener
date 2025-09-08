import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import pool from "@/lib/db";
import { nanoid } from "nanoid";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { originalUrl } = await req.json();
    if (!originalUrl || typeof originalUrl !== "string") {
      return NextResponse.json({ error: "Invalid link" }, { status: 400 });
    }

    const existing = await pool.query(
      "SELECT shortlink FROM links WHERE fulllink = $1 AND user_id = $2",
      [originalUrl, userId]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json({ shortId: existing.rows[0].shortlink });
    }

    const shortId = nanoid(6);
    await pool.query(
      "INSERT INTO links (shortlink, fulllink, user_id) VALUES ($1, $2, $3)",
      [shortId, originalUrl, userId]
    );

    return NextResponse.json({ shortId });
  } catch (err) {
    console.error("Error creating link:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
