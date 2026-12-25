const API_BASE = import.meta.env.VITE_API_URL || "";

export function getToken() {
  return localStorage.getItem("wwchan_token");
}

export async function api(path, options = {}) {
  const headers = {
    ...(options.body && !(options.body instanceof FormData)
      ? { "Content-Type": "application/json" }
      : {}),
    ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_BASE}/api${path}`, { ...options, headers });
  } catch {
    throw new Error(
      "Не удалось подключиться к серверу. Проверь, запущен ли backend.",
    );
  }

  const raw = response.status === 204 ? "" : await response.text();
  let data = null;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = raw;
    }
  }

  if (!response.ok) {
    const message =
      typeof data === "string" ? data : data?.error || data?.message;
    throw Object.assign(
      new Error(message || `Ошибка запроса (${response.status})`),
      { status: response.status },
    );
  }
  return data;
}
