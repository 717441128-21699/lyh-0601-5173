import type { UserRole } from '@/types';

export interface RouteConfig {
  path: string;
  element?: React.ReactNode;
  children?: RouteConfig[];
  allowedRoles?: UserRole[];
  isPublic?: boolean;
}

export const routeConfig: RouteConfig[] = [
  {
    path: '/login',
    isPublic: true,
  },
  {
    path: '/403',
    isPublic: true,
  },
  {
    path: '/',
    children: [
      {
        path: '',
        allowedRoles: ['reception', 'revenue', 'finance', 'general'],
      },
      {
        path: 'dashboard',
        allowedRoles: ['reception', 'revenue', 'finance', 'general'],
      },
      {
        path: 'room-status',
        allowedRoles: ['reception', 'revenue', 'general'],
      },
      {
        path: 'bookings',
        children: [
          {
            path: '',
            allowedRoles: ['reception', 'revenue', 'general'],
          },
          {
            path: 'new',
            allowedRoles: ['reception', 'revenue', 'general'],
          },
          {
            path: 'overbooking',
            allowedRoles: ['reception', 'revenue', 'general'],
          },
        ],
      },
      {
        path: 'pricing',
        children: [
          {
            path: '',
            allowedRoles: ['revenue', 'general'],
          },
          {
            path: 'rules',
            allowedRoles: ['revenue', 'general'],
          },
          {
            path: 'competitor',
            allowedRoles: ['revenue', 'general'],
          },
        ],
      },
      {
        path: 'revenue',
        children: [
          {
            path: '',
            allowedRoles: ['finance', 'general'],
          },
          {
            path: 'budget',
            allowedRoles: ['finance', 'general'],
          },
          {
            path: 'reports',
            allowedRoles: ['finance', 'general'],
          },
        ],
      },
      {
        path: 'system',
        children: [
          {
            path: 'users',
            allowedRoles: ['general'],
          },
          {
            path: 'channels',
            allowedRoles: ['general'],
          },
          {
            path: 'rooms',
            allowedRoles: ['revenue', 'general'],
          },
        ],
      },
    ],
  },
  {
    path: '*',
    isPublic: true,
  },
];

export const ROLE_PERMISSIONS_MAP: Record<string, UserRole[]> = {
  '/dashboard': ['reception', 'revenue', 'finance', 'general'],
  '/room-status': ['reception', 'revenue', 'general'],
  '/bookings': ['reception', 'revenue', 'general'],
  '/bookings/new': ['reception', 'revenue', 'general'],
  '/bookings/overbooking': ['reception', 'revenue', 'general'],
  '/pricing': ['revenue', 'general'],
  '/pricing/rules': ['revenue', 'general'],
  '/pricing/competitor': ['revenue', 'general'],
  '/revenue': ['finance', 'general'],
  '/revenue/budget': ['finance', 'general'],
  '/revenue/reports': ['finance', 'general'],
  '/system/users': ['general'],
  '/system/channels': ['general'],
  '/system/rooms': ['revenue', 'general'],
};
