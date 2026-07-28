import { useEffect, useState } from "react";
import { getSessionUser, logout } from "../../utils/auth.js";
import { clearAllPresupuestoStorage, setStorageUser } from "../../utils/storage.js";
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
          setStorageUser(sessionUser?.id ?? null);
          setUser(sessionUser);
        }
      } catch {
        if (!cancelled) {
          setStorageUser(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  function handleAuthSuccess(nextUser) {
    clearAllPresupuestoStorage();
    setStorageUser(nextUser.id);
    setUser(nextUser);
  }

  async function handleLogout() {
    try {
      await logout();
    } catch {
      // cerrar sesión local aunque falle el servidor
    }
    clearAllPresupuestoStorage();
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

  return <BudgetApp key={user.id} user={user} onLogout={handleLogout} />;
}
