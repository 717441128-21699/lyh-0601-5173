import type { User } from '@/types';

export const users: User[] = [
  {
    id: '1',
    username: 'admin',
    name: '系统管理员',
    role: 'general',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    status: 'active',
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    username: 'revenue',
    name: '张收益',
    role: 'revenue',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=revenue',
    status: 'active',
    createdAt: '2024-01-02T00:00:00.000Z',
  },
  {
    id: '3',
    username: 'finance',
    name: '李财务',
    role: 'finance',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=finance',
    status: 'active',
    createdAt: '2024-01-03T00:00:00.000Z',
  },
  {
    id: '4',
    username: 'reception',
    name: '王前台',
    role: 'reception',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=reception',
    status: 'active',
    createdAt: '2024-01-04T00:00:00.000Z',
  },
];

export const userPasswords: Record<string, string> = {
  admin: '123456',
  revenue: '123456',
  finance: '123456',
  reception: '123456',
};
