import { http, HttpResponse } from 'msw';
import { users as usersData, channels as channelsData, roomTypes as roomTypesData, roomStatus } from '../db';
import type { ApiResponse, User, Channel, RoomType, RoomStatus, PageResult } from '@/types';

let usersStore = [...usersData];
let channelsStore = [...channelsData];
let roomTypesStore = [...roomTypesData];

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

export const systemHandlers = [
  http.get('/api/system/users', ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const pageSize = parseInt(url.searchParams.get('pageSize') || '20');
    const keyword = url.searchParams.get('keyword') || '';
    const role = url.searchParams.get('role') || '';

    let filtered = [...usersStore];
    if (keyword) {
      filtered = filtered.filter(u =>
        u.username.includes(keyword) ||
        u.name.includes(keyword)
      );
    }
    if (role) {
      filtered = filtered.filter(u => u.role === role);
    }

    const start = (page - 1) * pageSize;
    const list = filtered.slice(start, start + pageSize);

    const result: PageResult<User> = {
      list,
      total: filtered.length,
      page,
      pageSize,
    };

    return successResponse(result);
  }),

  http.get('/api/system/users/:id', ({ params }) => {
    const { id } = params as { id: string };
    const user = usersStore.find(u => u.id === id);

    if (!user) {
      return errorResponse('用户不存在');
    }

    return successResponse(user);
  }),

  http.post('/api/system/users', async ({ request }) => {
    const body = (await request.json()) as Partial<User> & { password?: string };

    if (!body.username || !body.name || !body.role) {
      return errorResponse('参数不完整');
    }

    const exists = usersStore.find(u => u.username === body.username);
    if (exists) {
      return errorResponse('用户名已存在');
    }

    const newUser: User = {
      id: `u${Date.now()}`,
      username: body.username,
      name: body.name,
      role: body.role,
      avatar: body.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${body.username}`,
      status: body.status || 'active',
      createdAt: new Date().toISOString(),
    };

    usersStore.push(newUser);
    return successResponse(newUser, '用户创建成功');
  }),

  http.put('/api/system/users/:id', async ({ request, params }) => {
    const { id } = params as { id: string };
    const body = (await request.json()) as Partial<User>;
    const index = usersStore.findIndex(u => u.id === id);

    if (index === -1) {
      return errorResponse('用户不存在');
    }

    usersStore[index] = {
      ...usersStore[index],
      ...body,
    };

    return successResponse(usersStore[index], '用户更新成功');
  }),

  http.delete('/api/system/users/:id', ({ params }) => {
    const { id } = params as { id: string };
    const index = usersStore.findIndex(u => u.id === id);

    if (index === -1) {
      return errorResponse('用户不存在');
    }

    usersStore[index].status = 'disabled';
    return successResponse(null, '用户已禁用');
  }),

  http.get('/api/system/channels', () => {
    return successResponse(channelsStore as Channel[]);
  }),

  http.post('/api/system/channels', async ({ request }) => {
    const body = (await request.json()) as Partial<Channel>;

    if (!body.name || !body.code || !body.type) {
      return errorResponse('参数不完整');
    }

    const newChannel: Channel = {
      id: `ch${Date.now()}`,
      name: body.name,
      code: body.code,
      type: body.type,
      commissionRate: body.commissionRate || 0,
      enabled: body.enabled !== undefined ? body.enabled : true,
    };

    channelsStore.push(newChannel);
    return successResponse(newChannel, '渠道创建成功');
  }),

  http.put('/api/system/channels/:id', async ({ request, params }) => {
    const { id } = params as { id: string };
    const body = (await request.json()) as Partial<Channel>;
    const index = channelsStore.findIndex(c => c.id === id);

    if (index === -1) {
      return errorResponse('渠道不存在');
    }

    channelsStore[index] = {
      ...channelsStore[index],
      ...body,
    };

    return successResponse(channelsStore[index], '渠道更新成功');
  }),

  http.delete('/api/system/channels/:id', ({ params }) => {
    const { id } = params as { id: string };
    const index = channelsStore.findIndex(c => c.id === id);

    if (index === -1) {
      return errorResponse('渠道不存在');
    }

    channelsStore.splice(index, 1);
    return successResponse(null, '渠道删除成功');
  }),

  http.get('/api/system/room-types', () => {
    return successResponse(roomTypesStore as RoomType[]);
  }),

  http.post('/api/system/room-types', async ({ request }) => {
    const body = (await request.json()) as Partial<RoomType>;

    if (!body.name || !body.basePrice || !body.totalRooms) {
      return errorResponse('参数不完整');
    }

    const newRoomType: RoomType = {
      id: `rt${Date.now()}`,
      name: body.name,
      basePrice: body.basePrice,
      totalRooms: body.totalRooms,
      description: body.description || '',
      facilities: body.facilities || [],
      image: body.image || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
    };

    roomTypesStore.push(newRoomType);
    return successResponse(newRoomType, '房型创建成功');
  }),

  http.put('/api/system/room-types/:id', async ({ request, params }) => {
    const { id } = params as { id: string };
    const body = (await request.json()) as Partial<RoomType>;
    const index = roomTypesStore.findIndex(r => r.id === id);

    if (index === -1) {
      return errorResponse('房型不存在');
    }

    roomTypesStore[index] = {
      ...roomTypesStore[index],
      ...body,
    };

    return successResponse(roomTypesStore[index], '房型更新成功');
  }),

  http.delete('/api/system/room-types/:id', ({ params }) => {
    const { id } = params as { id: string };
    const index = roomTypesStore.findIndex(r => r.id === id);

    if (index === -1) {
      return errorResponse('房型不存在');
    }

    roomTypesStore.splice(index, 1);
    return successResponse(null, '房型删除成功');
  }),

  http.get('/api/system/room-status', ({ request }) => {
    const url = new URL(request.url);
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');
    const roomTypeId = url.searchParams.get('roomTypeId');

    let filtered = [...roomStatus];

    if (startDate) {
      filtered = filtered.filter(r => r.date >= startDate);
    }
    if (endDate) {
      filtered = filtered.filter(r => r.date <= endDate);
    }
    if (roomTypeId) {
      filtered = filtered.filter(r => r.roomTypeId === roomTypeId);
    }

    return successResponse(filtered as RoomStatus[]);
  }),
];
