import logoUrl from "../../assets/logo.png";

export function AuthLogo({ size = "md", showTagline = false }) {
  return (
    <div className={`auth-logo-block auth-logo-block--${size}`}>
      <div className="auth-logo-well">
        <img src={logoUrl} alt="Manizales Comparte" className="auth-logo" />
      </div>
      {showTagline && (
        <p className="auth-logo-tagline">La ruta de nuestra historia</p>
      )}
    </div>
  );
}
