'use client';

import { useEffect, useState } from "react";
import styles from './page.module.css';
import LongLinkField from './components/LongLinkField';
import ShortLinkField from './components/ShortLinkField';
import { LinkProvider } from './context/LinkContext';
import Login from './components/Login';
import { Button } from "@mui/material";

export default function Home() {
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

  return (
    <LinkProvider>
      <div className={styles.page}>
        <main className={styles.main}>
          <div className={styles.wrapElement}>
            <p>Linkshortener — short link in 1 click</p>
            <p>Short URL tool</p>
           {isAuthenticated ? (
  <>
  <Button variant="contained"  sx={{ width:175 }} onClick={() => {
  localStorage.removeItem("user");
  setIsAuthenticated(false);  
}}>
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