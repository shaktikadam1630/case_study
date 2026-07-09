import axios from 'axios';
import { config } from '../config';

export const TOKEN_STORAGE_KEY = 'erpcrm_token';

export const apiClient = axios.create({
  baseURL: config.apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((request) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) request.headers.Authorization = `Bearer ${token}`;
  return request;
});

type ApiSuccess<T> = { success: true; data: T; meta?: unknown };
type ApiFailure = { success: false; message: string };
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export class ApiClientError extends Error {
  status: number;
  constructor(
    status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
  }
}

export const unwrap = <T>(payload: ApiResponse<T>): T => {
  if (payload.success) return payload.data;
  throw new ApiClientError(400, payload.message);
};

