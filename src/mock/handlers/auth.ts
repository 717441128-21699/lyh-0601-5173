import { http, HttpResponse } from 'msw';
import { users, userPasswords } from '../db';
import type { ApiResponse, LoginResponse } from '@/types';

const tokenStore = new Map<string, string>();

function generateToken(): string {
  return 'token_' + Math.random().toString(36).substring(2, 15);
}

function successResponse<T>(data: T, message = 'success') {
  return HttpResponse.json<ApiResponse<T>>({
    code: 0,
    message,
    data,
  });
}

function errorResponse(message: string, code = -1) {
  return HttpResponse.json<ApiResponse<null>>({
    code,
    message,
    data: null,
  });
}

export const authHandlers = [
  http.post('/api/auth/login', async ({ request }) => {
    const body = (await request.json()) as { username: string; password: string };
    const { username, password } = body;

    const user = users.find(u => u.username === username);
    if (!user) {
      return errorResponse('用户不存在');
    }

    const expectedPassword = userPasswords[username];
    if (expectedPassword !== password) {
      return errorResponse('密码错误');
    }

    if (user.status !== 'active') {
      return errorResponse('账户已被禁用');
    }

    const token = generateToken();
    tokenStore.set(token, user.id);

    const response: LoginResponse = {
      token,
      user,
    };

    return successResponse(response, '登录成功');
  }),

  http.post('/api/auth/logout', async ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    if (token) {
      tokenStore.delete(token);
    }
    return successResponse(null, '登出成功');
  }),

  http.get('/api/auth/me', ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token || !tokenStore.has(token)) {
      return errorResponse('未登录或登录已过期', 401);
    }

    const userId = tokenStore.get(token);
    const user = users.find(u => u.id === userId);

    if (!user) {
      return errorResponse('用户不存在');
    }

    return successResponse(user);
  }),
];
