import pool from "@/lib/db";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    const { login, password } = await req.json();

    if (!login || !password) {
      return new Response(JSON.stringify({ error: "Login and password required" }), { status: 400 });
    }

    const result = await pool.query("SELECT * FROM users WHERE login = $1", [login]);
    if (result.rows.length === 0) {
      return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });
    }

    const user = result.rows[0];
    const isValid = await bcrypt.compare(password, user.password_hash);

    if (!isValid) {
      return new Response(JSON.stringify({ error: "Invalid password" }), { status: 401 });
    }

    return new Response(
      JSON.stringify({ id: user.id, login: user.login }),
      { status: 200 }
    );
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
  }
}

export async function GET() {
  return new Response(
    JSON.stringify({ message: "Login endpoint works!" }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}

