import type { UserRole, User } from '@/types';

type PermissionAction =
  | 'dashboard:view'
  | 'bookings:view'
  | 'bookings:create'
  | 'bookings:edit'
  | 'bookings:cancel'
  | 'bookings:handle-overbook'
  | 'pricing:view'
  | 'pricing:create'
  | 'pricing:edit'
  | 'pricing:delete'
  | 'pricing:toggle'
  | 'pricing:competitors'
  | 'revenue:view'
  | 'revenue:export'
  | 'system:users:view'
  | 'system:users:create'
  | 'system:users:edit'
  | 'system:users:delete'
  | 'system:channels:view'
  | 'system:channels:create'
  | 'system:channels:edit'
  | 'system:channels:delete'
  | 'system:roomtypes:view'
  | 'system:roomtypes:create'
  | 'system:roomtypes:edit'
  | 'system:roomtypes:delete'
  | 'system:roomstatus:view';

const rolePermissions: Record<UserRole, PermissionAction[]> = {
  reception: [
    'dashboard:view',
    'bookings:view',
    'bookings:create',
    'bookings:edit',
    'bookings:cancel',
    'system:roomtypes:view',
    'system:channels:view',
    'system:roomstatus:view',
  ],
  revenue: [
    'dashboard:view',
    'bookings:view',
    'bookings:create',
    'bookings:edit',
    'bookings:cancel',
    'bookings:handle-overbook',
    'pricing:view',
    'pricing:create',
    'pricing:edit',
    'pricing:delete',
    'pricing:toggle',
    'pricing:competitors',
    'revenue:view',
    'revenue:export',
    'system:roomtypes:view',
    'system:channels:view',
    'system:roomstatus:view',
  ],
  finance: [
    'dashboard:view',
    'bookings:view',
    'revenue:view',
    'revenue:export',
    'system:channels:view',
    'system:roomtypes:view',
  ],
  general: [
    'dashboard:view',
    'bookings:view',
    'bookings:create',
    'bookings:edit',
    'bookings:cancel',
    'bookings:handle-overbook',
    'pricing:view',
    'pricing:create',
    'pricing:edit',
    'pricing:delete',
    'pricing:toggle',
    'pricing:competitors',
    'revenue:view',
    'revenue:export',
    'system:users:view',
    'system:users:create',
    'system:users:edit',
    'system:users:delete',
    'system:channels:view',
    'system:channels:create',
    'system:channels:edit',
    'system:channels:delete',
    'system:roomtypes:view',
    'system:roomtypes:create',
    'system:roomtypes:edit',
    'system:roomtypes:delete',
    'system:roomstatus:view',
  ],
};

export function hasPermission(role: UserRole, action: PermissionAction): boolean {
  return rolePermissions[role]?.includes(action) ?? false;
}

export function hasAnyPermission(role: UserRole, actions: PermissionAction[]): boolean {
  return actions.some(action => hasPermission(role, action));
}

export function hasAllPermissions(role: UserRole, actions: PermissionAction[]): boolean {
  return actions.every(action => hasPermission(role, action));
}

export function canAccessRoute(role: UserRole, route: string): boolean {
  const routePermissions: Record<string, PermissionAction[]> = {
    '/dashboard': ['dashboard:view'],
    '/bookings': ['bookings:view'],
    '/bookings/create': ['bookings:create'],
    '/pricing': ['pricing:view'],
    '/pricing/strategies': ['pricing:view'],
    '/pricing/competitors': ['pricing:competitors'],
    '/revenue': ['revenue:view'],
    '/revenue/daily': ['revenue:view'],
    '/revenue/reports': ['revenue:view'],
    '/system': ['system:users:view', 'system:channels:view', 'system:roomtypes:view'],
    '/system/users': ['system:users:view'],
    '/system/channels': ['system:channels:view'],
    '/system/room-types': ['system:roomtypes:view'],
    '/system/room-status': ['system:roomstatus:view'],
  };

  const permissions = routePermissions[route];
  if (!permissions) return true;
  return hasAnyPermission(role, permissions);
}

export function getUserPermissions(role: UserRole): PermissionAction[] {
  return [...(rolePermissions[role] || [])];
}

export function requireAuth(user: User | null): user is User {
  return user !== null && user.status === 'active';
}

interface MenuItemWithRoles {
  roles: UserRole[];
  [key: string]: any;
}

export function filterMenuByRole<T extends MenuItemWithRoles>(
  items: T[],
  role?: UserRole
): T[] {
  if (!role) return [];
  return items.filter(item => item.roles.includes(role));
}
