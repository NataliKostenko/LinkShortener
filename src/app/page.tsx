"use client";

import { useEffect, useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import styles from "./page.module.css";
import LongLinkField from "./components/LongLinkField";
import ShortLinkField from "./components/ShortLinkField";
import { LinkProvider } from "./context/LinkContext";
import Login from "./components/Login";
import { Button } from "@mui/material";

export default function Home() {
  const { data: session } = useSession();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user && user.id && user.login) {
          setIsAuthenticated(true);
        }
      } catch {
        localStorage.removeItem("user");
      }
    }
  }, []);

  const handleGoogleLogin = () => {
    signIn("google", { callbackUrl: "/" });
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setIsAuthenticated(false);
    if (session) signOut({ callbackUrl: "/" });
  };

  const isLogged = isAuthenticated || !!session;

  return (
    <LinkProvider>
      <div className={styles.page}>
        <main className={styles.main}>
          <div className={styles.wrapElement}>
            <p>Linkshortener — short link in 1 click</p>
            <p>Short URL tool</p>

            {isLogged ? (
              <>
                {session && <p>Welcome, {session.user?.name}</p>}

                <Button
                  variant="contained"
                  sx={{ width: 175 }}
                  onClick={handleLogout}
                >
                  Exit
                </Button>

                <LongLinkField />
                <ShortLinkField />
              </>
            ) : (                         
                <Login onLoginSuccess={() => setIsAuthenticated(true)} />             
            )}
          </div>
        </main>
      </div>
    </LinkProvider>
  );
}
