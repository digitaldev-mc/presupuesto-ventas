const STORAGE_KEY_PREFIX = "presupuesto:state";

let activeUserId = null;

export function setStorageUser(userId) {
  activeUserId = userId != null ? String(userId) : null;
}

function storageKey() {
  return activeUserId ? `${STORAGE_KEY_PREFIX}:${activeUserId}` : STORAGE_KEY_PREFIX;
}

async function remoteGet() {
  const res = await fetch("./api/state.php", { credentials: "include" });
  if (res.status === 401) return { unauthorized: true };
  if (!res.ok) return null;
  const data = await res.json();
  if (data.state == null) return null;
  return typeof data.state === "string" ? data.state : JSON.stringify(data.state);
}

async function remoteSet(value) {
  const res = await fetch("./api/state.php", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ state: value }),
  });
  if (res.status === 401) {
    throw new Error("No autenticado");
  }
  if (!res.ok) {
    throw new Error("Error al guardar en servidor");
  }
}

export const storage = {
  async get(key) {
    if (key !== `${STORAGE_KEY_PREFIX}` && !key.startsWith(`${STORAGE_KEY_PREFIX}:`)) return null;

    try {
      const remote = await remoteGet();
      if (remote?.unauthorized) return null;
      if (remote) return { value: remote };
      // Servidor respondió sin fila para este usuario → estado limpio.
      // No usar localStorage (evita mezclar datos de otro usuario en el mismo navegador).
      if (activeUserId) return null;
    } catch {
      // Solo si falla la red: cache local del mismo usuario autenticado.
      if (activeUserId) {
        try {
          const local = localStorage.getItem(storageKey());
          return local ? { value: local } : null;
        } catch {
          return null;
        }
      }
    }

    try {
      const local = localStorage.getItem(storageKey());
      return local ? { value: local } : null;
    } catch {
      return null;
    }
  },

  async set(key, value) {
    if (key !== `${STORAGE_KEY_PREFIX}` && !key.startsWith(`${STORAGE_KEY_PREFIX}:`)) return;

    try {
      localStorage.setItem(storageKey(), value);
    } catch {
      // ignorar
    }

    try {
      await remoteSet(value);
    } catch {
      // fallback silencioso si el servidor no responde
    }
  },
};

export const STORAGE_KEY = STORAGE_KEY_PREFIX;
