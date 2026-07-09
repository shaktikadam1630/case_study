import { apiClient, type ApiResponse, ApiClientError, unwrap } from './client';
import type { AuthUser } from '../types';

export type LoginRequest = { email: string; password: string };
export type LoginResponse = { token: string; user: AuthUser };

export async function login(request: LoginRequest): Promise<LoginResponse> {
  try {
    const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', request);
    return unwrap(response.data);
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'response' in err) {
      const res = (err as { response?: { status?: number; data?: unknown } }).response;
      const status = Number(res?.status ?? 500);
      const message =
        res?.data && typeof res.data === 'object' && 'message' in res.data ? String((res.data as any).message) : 'Login failed';
      throw new ApiClientError(status, message);
    }
    throw err;
  }
}

export async function me(): Promise<AuthUser> {
  try {
    const response = await apiClient.get<ApiResponse<AuthUser>>('/auth/me');
    return unwrap(response.data);
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'response' in err) {
      const res = (err as { response?: { status?: number; data?: unknown } }).response;
      const status = Number(res?.status ?? 500);
      const message =
        res?.data && typeof res.data === 'object' && 'message' in res.data ? String((res.data as any).message) : 'Request failed';
      throw new ApiClientError(status, message);
    }
    throw err;
  }
}

