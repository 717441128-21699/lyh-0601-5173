import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import type { ApiResponse } from '@/types';

const TOKEN_KEY = 'hotel_revenue_token';

const request: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

request.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

request.interceptors.response.use(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (response: AxiosResponse<ApiResponse<any>>) => {
    const res = response.data;

    if (res.code !== 0) {
      const errorMessage = res.message || '请求失败';

      if (res.code === 401) {
        localStorage.removeItem(TOKEN_KEY);
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }

      return Promise.reject(new Error(errorMessage));
    }

    return res.data;
  },
  (error: AxiosError) => {
    if (error.response) {
      const status = error.response.status;
      if (status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        return Promise.reject(new Error('登录已过期，请重新登录'));
      }
      if (status === 403) {
        return Promise.reject(new Error('没有权限访问该资源'));
      }
      if (status === 404) {
        return Promise.reject(new Error('请求的资源不存在'));
      }
      if (status === 500) {
        return Promise.reject(new Error('服务器内部错误'));
      }
    }

    if (error.message.includes('timeout')) {
      return Promise.reject(new Error('请求超时，请检查网络连接'));
    }

    if (error.message.includes('Network Error')) {
      return Promise.reject(new Error('网络错误，请检查网络连接'));
    }

    return Promise.reject(error);
  }
);

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export default request;
