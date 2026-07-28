import { useEffect, useState } from "react";
import { getSessionUser } from "../../utils/auth.js";
import { setStorageUser } from "../../utils/storage.js";
import { LoginScreen } from "./LoginScreen.jsx";
import { BudgetApp } from "../../app/BudgetApp.jsx";
import "../../styles/auth.css";

export function AuthGate() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const sessionUser = await getSessionUser();
        if (!cancelled) {
          setUser(sessionUser);
          setStorageUser(sessionUser?.id ?? null);
        }
      } catch {
        if (!cancelled) {
          setUser(null);
          setStorageUser(null);
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  function handleAuthSuccess(nextUser) {
    setStorageUser(nextUser.id);
    setUser(nextUser);
  }

  function handleLogout() {
    setStorageUser(null);
    setUser(null);
  }

  if (checking) {
    return (
      <div className="app-root loading-root">
        <div className="loading-mark">MC</div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onSuccess={handleAuthSuccess} />;
  }

  return <BudgetApp user={user} onLogout={handleLogout} />;
}
