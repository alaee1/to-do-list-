// In dev, this stays "/api" and Vite's proxy (vite.config.js) forwards it
// to localhost:5000. In production, set VITE_API_URL to your deployed
// backend's full URL (e.g. https://your-backend.onrender.com/api).
const BASE_URL = import.meta.env.VITE_API_URL || "/api";

// The backend's own origin (strip trailing "/api"), used to resolve
// relative image paths like "/uploads/xyz.jpg" into a full URL.
export const API_ORIGIN = BASE_URL.replace(/\/api\/?$/, "") || "";

function getToken() {
  return localStorage.getItem("token");
}

async function request(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

// Separate helper for multipart/form-data requests (file uploads).
// Crucially, we do NOT set Content-Type here — the browser sets it
// automatically with the correct multipart boundary when the body is
// a FormData object. Setting it manually breaks the upload.
async function requestForm(path, options = {}) {
  const headers = { ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

function diaryFormData({ content, date, image }) {
  const form = new FormData();
  form.append("content", content);
  if (date) form.append("date", date);
  if (image) form.append("image", image);
  return form;
}

export const api = {
  register: (name, email, password) =>
    request("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) }),

  login: (email, password) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),

  getTasks: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return request(`/tasks${params ? `?${params}` : ""}`);
  },

  createTask: (task) => request("/tasks", { method: "POST", body: JSON.stringify(task) }),

  updateTask: (id, updates) => request(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(updates) }),

  toggleTask: (id) => request(`/tasks/${id}/toggle`, { method: "PATCH" }),

  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" }),

  // ---- Diary ----
  getDiaryEntries: () => request("/diary"),

  createDiaryEntry: (entry) =>
    requestForm("/diary", { method: "POST", body: diaryFormData(entry) }),

  updateDiaryEntry: (id, entry) =>
    requestForm(`/diary/${id}`, { method: "PUT", body: diaryFormData(entry) }),

  deleteDiaryEntry: (id) => request(`/diary/${id}`, { method: "DELETE" }),
};
