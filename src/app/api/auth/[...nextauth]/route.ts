import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import pool from "@/lib/db";

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        try {
          const email = user.email;
          const name = user.name || null;

          if (!email) {
            console.error("Google user has no email!");
            return false;
          }

            const existing = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email]
          );

          if (existing.rowCount === 0) {            
            const insert = await pool.query(
              `INSERT INTO users (login, email, name, password_hash) 
               VALUES ($1, $2, $3, $4) RETURNING id`,
              [email, email, name, null]
            );
            user.id = insert.rows[0].id; 
          } else {
            user.id = existing.rows[0].id; 
          }
        } catch (err) {
          console.error("Error adding Google user:", err);
          return false;
        }
      }
      return true;
    },
    async session({ session, token, user }) {
      if (session.user) {       
        session.user.id = token.sub;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login", 
  },
});

export { handler as GET, handler as POST };
