const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("smessaycoach_token");
}

export function setToken(token: string) {
  window.localStorage.setItem("smessaycoach_token", token);
}

export function clearToken() {
  window.localStorage.removeItem("smessaycoach_token");
}

export function getStoredUser() {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem("smessaycoach_user");
  return raw ? JSON.parse(raw) : null;
}

export function setStoredUser(user: unknown) {
  window.localStorage.setItem("smessaycoach_user", JSON.stringify(user));
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      detail = body.detail
        ? typeof body.detail === "string"
          ? body.detail
          : JSON.stringify(body.detail)
        : detail;
    } catch {
      // response wasn't JSON, keep default message
    }
    throw new ApiError(detail, res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  register: (data: { name: string; email: string; password: string; exam_type?: string }) =>
    request<{ user: any; token: string }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<{ user: any; token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  listPrompts: (params?: { type?: string; difficulty?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return request<any[]>(`/api/prompts${query ? `?${query}` : ""}`);
  },

  getPrompt: (id: string) => request<any>(`/api/prompts/${id}`),

  createSubmission: (data: { prompt_id: string; type: string; content: string }) =>
    request<any>("/api/submissions", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getSubmission: (id: string) => request<any>(`/api/submissions/${id}`),

  listSubmissions: () => request<any[]>("/api/submissions"),

  getProgress: () => request<any>("/api/progress"),
};
