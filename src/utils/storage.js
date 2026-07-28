const STORAGE_KEY_PREFIX = "presupuesto:state";

let activeUserId = null;

export function setStorageUser(userId) {
  activeUserId = userId != null ? String(userId) : null;
}

export function clearPresupuestoStorage(userId = activeUserId) {
  try {
    if (userId != null) {
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}:${userId}`);
    }
    localStorage.removeItem(STORAGE_KEY_PREFIX);
  } catch {
    // ignorar
  }
}

export function clearAllPresupuestoStorage() {
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_KEY_PREFIX)) {
        keys.push(key);
      }
    }
    keys.forEach((key) => localStorage.removeItem(key));
  } catch {
    // ignorar
  }
}

function storageKey() {
  return activeUserId ? `${STORAGE_KEY_PREFIX}:${activeUserId}` : STORAGE_KEY_PREFIX;
}

async function remoteGet() {
  const res = await fetch("./api/state.php", {
    credentials: "include",
    cache: "no-store",
    headers: { "Cache-Control": "no-cache" },
  });
  if (res.status === 401) return { unauthorized: true };
  if (!res.ok) return null;
  const data = await res.json();
  if (data.state == null) return { empty: true, userId: data.user_id ?? null };
  const value = typeof data.state === "string" ? data.state : JSON.stringify(data.state);
  return { value, userId: data.user_id ?? null };
}

async function remoteSet(value) {
  const res = await fetch("./api/state.php", {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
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

    if (!activeUserId) return null;

    try {
      const remote = await remoteGet();
      if (remote?.unauthorized) return null;
      if (remote?.value) {
        if (remote.userId != null && String(remote.userId) !== String(activeUserId)) {
          return null;
        }
        return { value: remote.value };
      }
      if (remote?.empty) {
        clearPresupuestoStorage(activeUserId);
        return null;
      }
    } catch {
      // Solo cache local del mismo usuario si falla la red
      try {
        const local = localStorage.getItem(storageKey());
        return local ? { value: local } : null;
      } catch {
        return null;
      }
    }

    return null;
  },

  async set(key, value) {
    if (key !== `${STORAGE_KEY_PREFIX}` && !key.startsWith(`${STORAGE_KEY_PREFIX}:`)) return;
    if (!activeUserId) return;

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
