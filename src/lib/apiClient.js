async function request(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    credentials: "include",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json?.success === false) {
    const message = json?.error?.message || "Request failed";
    const err = new Error(message);
    err.status = res.status;
    err.details = json?.error?.details;
    throw err;
  }
  return json.data;
}

export const api = {
  // Auth
  register: (body) =>
    request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  login: (body) =>
    request("/api/auth/login", { method: "POST", body: JSON.stringify(body) }),
  logout: () => request("/api/auth/logout", { method: "POST" }),
  me: () => request("/api/auth/me"),

  // Tasks
  listTasks: (date) => request(`/api/tasks${date ? `?date=${date}` : ""}`),
  searchTasks: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, v);
    });
    return request(`/api/tasks?${qs.toString()}`);
  },
  createTask: (body) =>
    request("/api/tasks", { method: "POST", body: JSON.stringify(body) }),
  updateTask: (id, body) =>
    request(`/api/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  deleteTask: (id) => request(`/api/tasks/${id}`, { method: "DELETE" }),

  // Reflections
  getReflection: (date) =>
    request(`/api/reflections${date ? `?date=${date}` : ""}`),
  searchReflections: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, v);
    });
    return request(`/api/reflections?${qs.toString()}`);
  },
  saveReflection: (body) =>
    request("/api/reflections", { method: "POST", body: JSON.stringify(body) }),
  deleteReflection: (id) =>
    request(`/api/reflections/${id}`, { method: "DELETE" }),

  // Stats
  todayStats: () => request("/api/stats"),
  weekly: () => request("/api/stats/weekly"),
};
