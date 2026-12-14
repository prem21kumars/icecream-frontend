import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

// Centralized API Client configured for PHP REST API & MySQL Backend
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://31.220.77.166/icecream/backend/api';
export const USE_MOCK_SERVICES = import.meta.env.VITE_USE_MOCK === 'true';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor to attach JWT auth tokens
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('mountain_auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for unified backend error parsing
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    const customError = {
      message: error.response?.data?.message || error.message || 'An unexpected error occurred',
      status: error.response?.status,
      data: error.response?.data,
    };
    return Promise.reject(customError);
  }
);

// Centralized API request helper as requested in requirement #7
export async function apiRequest<T = any>(endpoint: string, options: AxiosRequestConfig = {}): Promise<T> {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  try {
    const response = await apiClient.request<ApiResponse<T>>({
      url: cleanEndpoint,
      ...options,
    });

    if (response.data && typeof response.data === 'object' && 'success' in response.data) {
      if (!response.data.success) {
        throw new Error(response.data.message || 'API request failed');
      }
      return response.data.data;
    }
    return response.data as unknown as T;
  } catch (err: any) {
    const msg = err.message || err.data?.message || 'API request failed';
    const errorObj = new Error(msg);
    (errorObj as any).status = err.status;
    (errorObj as any).isDuplicate = typeof msg === 'string' && msg.toLowerCase().includes('duplicate entry');
    throw errorObj;
  }
}

// Helper for simulated delay if needed
export const simulateDelay = (ms: number = 80): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));
