import request from './request';
import type { LoginResponse, User, UserRole } from '@/types';

export interface LoginParams {
  username: string;
  password: string;
  role?: UserRole;
}

export function login(params: LoginParams): Promise<LoginResponse> {
  return request.post('/auth/login', params);
}

export function logout(): Promise<null> {
  return request.post('/auth/logout');
}

export function getCurrentUser(): Promise<User> {
  return request.get('/auth/me');
}

export const authApi = {
  login,
  logout,
  getCurrentUser,
};
