
const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const TOKEN_KEY = "starCineplexToken";

export interface AuthUser {
  userId: number;
  fullName: string;
  email: string;
  phone: string;
}

interface AuthResponse {
  success: boolean;
  message?: string;
  data: {
    user: AuthUser;
    token: string;
  };
}

interface ProfileResponse {
  success: boolean;
  message?: string;
  data: AuthUser;
}

function saveSession(data: AuthResponse["data"]) {
  sessionStorage.setItem(TOKEN_KEY, data.token);
  return data.user;
}

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function getAuthHeaders(): Record<string, string> {
  const token = getToken();

  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
}

export function logout(): void {
  sessionStorage.removeItem(TOKEN_KEY);
}

export async function registerUser(input: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}): Promise<AuthUser> {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const result: AuthResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Registration failed.");
  }

  return saveSession(result.data);
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<AuthUser> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const result: AuthResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Login failed.");
  }

  return saveSession(result.data);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = getToken();

  if (!token) return null;

  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: getAuthHeaders(),
    });

    const result: ProfileResponse = await response.json();

    if (!response.ok || !result.success) {
      logout();
      return null;
    }

    return result.data;
  } catch {
    return null;
  }
}
