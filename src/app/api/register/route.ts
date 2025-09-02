import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import pool from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { login, password, name, email } = await req.json();

    if (!login || !password) {
      return NextResponse.json(
        { error: "Login and password are required" },
        { status: 400 }
      );
    }

    const existing = await pool.query("SELECT id FROM users WHERE login = $1", [
      login,
    ]);

    if (existing.rowCount && existing.rowCount > 0) {
      return NextResponse.json(
        { error: "This login is already taken" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      "INSERT INTO users (login, password_hash, name, email) VALUES ($1, $2, $3, $4) RETURNING id, login, name, email",
      [login, hashedPassword, name || null, email || null]
    );

    return NextResponse.json(
      { message: "Registration successful", user: result.rows[0] },
      { status: 201 }
    );
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
