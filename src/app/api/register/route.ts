import pool from "@/lib/db";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    const { login, password } = await req.json();

    if (!login || !password) {
      return new Response(JSON.stringify({ error: "Login and password required" }), { status: 400 });
    }

    const existing = await pool.query("SELECT id FROM users WHERE login = $1", [login]);
    if (existing.rows.length > 0) {
      return new Response(JSON.stringify({ error: "User already exists" }), { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      "INSERT INTO users (login, password_hash) VALUES ($1, $2) RETURNING id, login",
      [login, passwordHash]
    );

    return new Response(JSON.stringify(result.rows[0]), { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
  }
}

export async function GET() {
  return new Response(
    JSON.stringify({ message: "Register endpoint works!" }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}
