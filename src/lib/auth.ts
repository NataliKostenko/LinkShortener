import { type NextAuthOptions, type SessionStrategy } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import pool from "@/lib/db";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" as SessionStrategy },

  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "select_account",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),

    CredentialsProvider({
      name: "Credentials",
      credentials: {
        login: { label: "Login", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.login || !credentials?.password) return null;

        const result = await pool.query(
          "SELECT id, login, email, password_hash, name FROM users WHERE login = $1",
          [credentials.login],
        );
        const user = result.rows[0];
        if (!user) return null;

        const isValid = user.password_hash
          ? await bcrypt.compare(credentials.password, user.password_hash)
          : false;

        if (!isValid) return null;

        return {
          id: String(user.id),
          name: user.name ?? user.login,
          email: user.email ?? null,
        };
      },
    }),
  ],

  secret: process.env.NEXTAUTH_SECRET,

  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        const id = token.id ?? token.sub;
        if (id) session.user.id = String(id);
      }
      return session;
    },

    async signIn({ user, account }) {
      if (account?.provider === "google") {
        try {
          const email = user.email;
          const name = user.name ?? null;
          if (!email) return false;

          const existing = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email],
          );

          if ((existing.rowCount ?? 0) === 0) {
            const insert = await pool.query(
              `INSERT INTO users (login, email, name, password_hash) VALUES ($1, $2, $3, $4) RETURNING id`,
              [email, email, name, null],
            );
            user.id = String(insert.rows[0].id);
          } else {
            user.id = String(existing.rows[0].id);
          }
        } catch (err) {
          console.error("Error adding Google user:", err);
          return false;
        }
      }
      return true;
    },
  },

  pages: {
    signIn: "/login",
  },
};
