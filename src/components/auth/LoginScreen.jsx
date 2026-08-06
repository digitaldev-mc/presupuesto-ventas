import { useState } from "react";
import { login, register } from "../../utils/auth.js";
import { AuthLogo } from "./AuthLogo.jsx";

export function LoginScreen({ onSuccess }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user =
        mode === "login"
          ? await login(email.trim(), password)
          : await register(name.trim(), email.trim(), password);
      onSuccess(user);
    } catch (err) {
      setError(err.message || "No se pudo completar la operación");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-root">
      <div className="auth-backdrop" aria-hidden="true">
        <div className="auth-glow auth-glow--gold" />
        <div className="auth-glow auth-glow--teal" />
      </div>

      <div className="auth-shell">
        <AuthLogo size="lg" showTagline />

        <div className="auth-card">
          <header className="auth-header">
            <p className="auth-eyebrow">Presupuesto de ventas · 2026</p>
            <h1 className="auth-title">Accede a tu panel</h1>
            <p className="auth-lead">
              Cada cuenta guarda su propio presupuesto y ventas reales en el servidor.
            </p>
          </header>

          <div className="auth-tabs">
            <button
              type="button"
              className={mode === "login" ? "active" : ""}
              onClick={() => { setMode("login"); setError(""); }}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              className={mode === "register" ? "active" : ""}
              onClick={() => { setMode("register"); setError(""); }}
            >
              Crear cuenta
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "register" && (
              <label className="auth-field">
                <span>Nombre</span>
                <input
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre"
                  required
                />
              </label>
            )}

            <label className="auth-field">
              <span>Correo</span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                required
              />
            </label>

            <label className="auth-field">
              <span>Contraseña</span>
              <input
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "register" ? "Mínimo 8 caracteres" : "••••••••"}
                minLength={mode === "register" ? 8 : undefined}
                required
              />
            </label>

            {error && <div className="auth-error">{error}</div>}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Espera…" : mode === "login" ? "Entrar" : "Registrarme"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
