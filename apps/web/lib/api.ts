const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api";
const TOKEN_KEY = "global-autoapply-access-token";
const REFRESH_TOKEN_KEY = "global-autoapply-refresh-token";

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
  };
};

export function getAccessToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setSession(session: AuthSession) {
  window.localStorage.setItem(TOKEN_KEY, session.accessToken);
  window.localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
}

export function clearSession() {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken();
  const isFormData = options.body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  const contentType = response.headers.get("content-type");
  const body = contentType?.includes("application/json") ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof body === "object" && body && "message" in body ? String(body.message) : "Request failed";
    throw new Error(message);
  }

  return body as T;
}

export const api = {
  register: (data: unknown) => apiRequest<AuthSession>("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  login: (data: unknown) => apiRequest<AuthSession>("/auth/login", { method: "POST", body: JSON.stringify(data) }),
  me: () => apiRequest("/auth/me"),
  dashboard: () => apiRequest("/dashboard/summary"),
  profile: () => apiRequest("/profile"),
  updateProfile: (data: unknown) => apiRequest("/profile", { method: "PUT", body: JSON.stringify(data) }),
  resumes: () => apiRequest("/resumes"),
  uploadResume: (formData: FormData) => apiRequest("/resumes/upload", { method: "POST", body: formData }),
  resume: (id: string) => apiRequest(`/resumes/${id}`),
  resumePreview: (id: string) => apiRequest(`/resumes/${id}/preview`),
  setActiveResume: (id: string) => apiRequest(`/resumes/${id}/active`, { method: "PUT" }),
  jobs: () => apiRequest("/jobs"),
  createJob: (data: unknown) => apiRequest("/jobs/manual", { method: "POST", body: JSON.stringify(data) }),
  job: (id: string) => apiRequest(`/jobs/${id}`),
  runMatch: (jobId: string) => apiRequest(`/matches/run/${jobId}`, { method: "POST" }),
  matches: () => apiRequest("/matches"),
  tailorResume: (jobId: string) => apiRequest(`/ai/tailor-resume/${jobId}`, { method: "POST" }),
  coverLetter: (jobId: string) => apiRequest(`/ai/generate-cover-letter/${jobId}`, { method: "POST" })
};
