export const API_URL = "http://localhost/tdap-bp-cars-backend/api";

export async function apiFetch(endpoint, options = {}) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: "include", // keep cookies
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  return res.json();
}
