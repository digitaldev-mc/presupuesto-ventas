const API_BASE = "./api";

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}/${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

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
