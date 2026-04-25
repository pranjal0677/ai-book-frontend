import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60000,
});

// ── Attach access token to every request ────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Auto-refresh on 401 ────────────────────────────────────────────
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (
        originalRequest.url.includes("/auth/login") ||
        originalRequest.url.includes("/auth/register") ||
        originalRequest.url.includes("/auth/refresh")
      ) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem("refresh_token");

      if (!refreshToken) {
        isRefreshing = false;
        _forceLogout();
        return Promise.reject(error);
      }

      try {
        const res = await axios.post(`${API_URL}/api/v1/auth/refresh`, {
          refresh_token: refreshToken,
        });

        const { access_token, refresh_token: newRefresh, user } = res.data;

        localStorage.setItem("access_token", access_token);
        localStorage.setItem("refresh_token", newRefresh);
        localStorage.setItem("user", JSON.stringify(user));

        api.defaults.headers.Authorization = `Bearer ${access_token}`;
        originalRequest.headers.Authorization = `Bearer ${access_token}`;

        processQueue(null, access_token);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        _forceLogout();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

function _forceLogout() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
  window.location.href = "/login";
}

// ── Auth ────────────────────────────────────────────────────────────
export const authAPI = {
  login: (email, password) =>
    api.post("/auth/login", { email, password }),

  register: (name, email, password) =>
    api.post("/auth/register", { name, email, password }),

  refresh: (refreshToken) =>
    api.post("/auth/refresh", { refresh_token: refreshToken }),

  getMe: () => api.get("/auth/me"),

  changePassword: (currentPassword, newPassword) =>
    api.post("/auth/change-password", {
      current_password: currentPassword,
      new_password: newPassword,
    }),
};

// ── Chat ────────────────────────────────────────────────────────────
export const askQuestion = (question, bookId = null) =>
  api.post("/chat/ask", { question, book_id: bookId });

// ── Books ───────────────────────────────────────────────────────────
export const uploadBook = (formData) =>
  api.post("/books/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 300000,
  });

export const getBooks = () => api.get("/books/");
export const getReadyBooks = () => api.get("/books/ready");           // ← NEW
export const getBookStatus = (bookId) => api.get(`/books/${bookId}/status`);
export const resetVectors = () => api.delete("/books/reset-vectors");
export const deleteBook = (bookId) => api.delete(`/books/${bookId}`); // ← NEW
export const getVectorInfo = () => api.get("/books/vectors/info");

// ── Usage ───────────────────────────────────────────────────────────
export const getUsage = () => api.get("/usage/");

// ── Health ──────────────────────────────────────────────────────────
export const healthCheck = () => api.get("/health");

export default api;