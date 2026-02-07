const API_BASE = "/api";

interface ApiOptions {
  method?: string;
  body?: unknown;
  token?: string | null;
}

async function apiRequest<T>(
  endpoint: string,
  options: ApiOptions = {},
): Promise<T> {
  const { method = "GET", body, token } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    method,
    headers,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

// Auth
export const register = (display_name?: string) =>
  apiRequest<any>("/auth/register", { method: "POST", body: { display_name } });

export const getProfile = (token: string) =>
  apiRequest<any>("/auth/profile", { token });

export const validateUserId = (user_id: string) =>
  apiRequest<any>(`/auth/validate/${encodeURIComponent(user_id)}`);

// Deeds
export const createDeed = (
  token: string,
  data: { receiver_user_id: string; category: string; description: string },
) => apiRequest<any>("/deeds", { method: "POST", body: data, token });

export const getFeed = (params: {
  page?: number;
  limit?: number;
  category?: string;
  sort?: string;
}) => {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.category) searchParams.set("category", params.category);
  if (params.sort) searchParams.set("sort", params.sort);
  return apiRequest<any>(`/deeds?${searchParams.toString()}`);
};

export const getDeed = (deed_id: string) =>
  apiRequest<any>(`/deeds/${deed_id}`);

// Leaderboard
export const getLeaderboard = (params: {
  period?: string;
  limit?: number;
  page?: number;
}) => {
  const searchParams = new URLSearchParams();
  if (params.period) searchParams.set("period", params.period);
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.page) searchParams.set("page", String(params.page));
  return apiRequest<any>(`/leaderboard?${searchParams.toString()}`);
};

// Analytics
export const getStats = () => apiRequest<any>("/analytics/stats");
export const getDeedsOverTime = (days?: number) =>
  apiRequest<any>(`/analytics/deeds-over-time${days ? `?days=${days}` : ""}`);
export const getCategoryBreakdown = () =>
  apiRequest<any>("/analytics/categories");
export const getTopContributors = (limit?: number) =>
  apiRequest<any>(
    `/analytics/top-contributors${limit ? `?limit=${limit}` : ""}`,
  );
export const getPointsDistribution = () =>
  apiRequest<any>("/analytics/points-distribution");

// Categories
export const getCategories = () => apiRequest<any>("/categories");
