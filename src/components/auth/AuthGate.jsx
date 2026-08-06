import { useEffect, useState } from "react";
import { getSessionUser, logout } from "../../utils/auth.js";
import { clearAllPresupuestoStorage, setStorageUser } from "../../utils/storage.js";
import { LoginScreen } from "./LoginScreen.jsx";
import { AuthLogo } from "./AuthLogo.jsx";
import { BudgetApp } from "../../app/BudgetApp.jsx";
import "../../styles/auth.css";

const PRODUCTION_HOST = "presupuesto.manizalescomparte.com";

function isLocalDevHost(hostname) {
  return hostname === "localhost" || hostname === "127.0.0.1";
}

function isSupportedHost(hostname) {
  return hostname === PRODUCTION_HOST || isLocalDevHost(hostname);
}

function WrongHostScreen() {
  const hostname = window.location.hostname;
  const productionUrl = `https://${PRODUCTION_HOST}/`;

  return (
    <div className="auth-root">
      <div className="auth-backdrop" aria-hidden="true">
        <div className="auth-glow auth-glow--gold" />
        <div className="auth-glow auth-glow--teal" />
      </div>
      <div className="auth-shell">
        <AuthLogo size="md" />
        <div className="auth-card auth-host-warning">
          <header className="auth-header">
            <h1 className="auth-title">URL incorrecta</h1>
            <p className="auth-lead">Estás en <strong>{hostname}</strong></p>
          </header>
          <p className="auth-host-text">
            Esta app solo funciona en DreamHost. En otros dominios la API responde
            <strong> 403 Forbidden</strong> y el login no puede completarse.
          </p>
          <a className="auth-submit auth-host-link" href={productionUrl}>
            Abrir {PRODUCTION_HOST}
          </a>
        </div>
      </div>
    </div>
  );
}

export function AuthGate() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  if (!isSupportedHost(window.location.hostname)) {
    return <WrongHostScreen />;
  }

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
      <div className="auth-loading">
        <AuthLogo size="md" />
        <p className="auth-loading-text">Cargando sesión…</p>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onSuccess={handleAuthSuccess} />;
  }

  return <BudgetApp key={user.id} user={user} onLogout={handleLogout} />;
}
