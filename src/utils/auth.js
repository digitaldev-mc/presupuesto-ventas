const API_BASE = "/api";

async function parseResponse(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    if (text.trimStart().startsWith("<!DOCTYPE") || text.trimStart().startsWith("<html")) {
      throw new Error(
        "El servidor no respondió con JSON. Abre https://presupuesto.manizalescomparte.com"
      );
    }
    throw new Error("Respuesta inválida del servidor");
  }
}

async function apiFetch(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}/${path}`, {
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error(
      "No se pudo conectar al servidor. Si estás en local, ejecuta: php -S 127.0.0.1:8080 -t ."
    );
  }

  const data = await parseResponse(res);

  if (!res.ok) {
    const message = data?.error || `Error ${res.status}`;
    throw new Error(message);
  }

  return data;
}

export async function getSessionUser() {
  const data = await apiFetch("auth.php");
  return data.user || null;
}

export async function login(email, password) {
  const data = await apiFetch("auth.php", {
    method: "POST",
    body: JSON.stringify({ action: "login", email, password }),
  });
  return data.user;
}

export async function register(name, email, password) {
  const data = await apiFetch("auth.php", {
    method: "POST",
    body: JSON.stringify({ action: "register", name, email, password }),
  });
  return data.user;
}

export async function logout() {
  await apiFetch("auth.php", {
    method: "POST",
    body: JSON.stringify({ action: "logout" }),
  });
}
