import { http, HttpResponse } from 'msw';
import { pricingStrategies as strategiesData, competitors, roomTypes } from '../db';
import type { ApiResponse, PricingStrategy, CompetitorPrice, PageResult } from '@/types';

let strategiesStore = [...strategiesData];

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

export const pricingHandlers = [
  http.get('/api/pricing/strategies', ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const pageSize = parseInt(url.searchParams.get('pageSize') || '20');
    const keyword = url.searchParams.get('keyword') || '';
    const enabled = url.searchParams.get('enabled');

    let filtered = [...strategiesStore];
    if (keyword) {
      filtered = filtered.filter(s => s.name.includes(keyword));
    }
    if (enabled !== null && enabled !== undefined && enabled !== '') {
      filtered = filtered.filter(s => s.enabled === (enabled === 'true'));
    }

    filtered.sort((a, b) => b.priority - a.priority);

    const start = (page - 1) * pageSize;
    const list = filtered.slice(start, start + pageSize);

    const result: PageResult<PricingStrategy> = {
      list,
      total: filtered.length,
      page,
      pageSize,
    };

    return successResponse(result);
  }),

  http.get('/api/pricing/strategies/:id', ({ params }) => {
    const { id } = params as { id: string };
    const strategy = strategiesStore.find(s => s.id === id);

    if (!strategy) {
      return errorResponse('策略不存在');
    }

    return successResponse(strategy);
  }),

  http.post('/api/pricing/strategies', async ({ request }) => {
    const body = (await request.json()) as Partial<PricingStrategy>;

    const newStrategy: PricingStrategy = {
      id: `ps${Date.now()}`,
      name: body.name || '',
      roomTypeIds: body.roomTypeIds || [],
      channels: body.channels || [],
      minNights: body.minNights || 1,
      maxNights: body.maxNights || 30,
      ruleType: body.ruleType || 'discount',
      value: body.value || 0,
      valueType: body.valueType || 'percentage',
      startDate: body.startDate || new Date().toISOString().split('T')[0],
      endDate: body.endDate || '',
      priority: body.priority || 1,
      enabled: body.enabled !== undefined ? body.enabled : true,
      conditions: body.conditions,
    };

    strategiesStore.push(newStrategy);
    return successResponse(newStrategy, '策略创建成功');
  }),

  http.put('/api/pricing/strategies/:id', async ({ request, params }) => {
    const { id } = params as { id: string };
    const body = (await request.json()) as Partial<PricingStrategy>;
    const index = strategiesStore.findIndex(s => s.id === id);

    if (index === -1) {
      return errorResponse('策略不存在');
    }

    strategiesStore[index] = {
      ...strategiesStore[index],
      ...body,
    };

    return successResponse(strategiesStore[index], '策略更新成功');
  }),

  http.delete('/api/pricing/strategies/:id', ({ params }) => {
    const { id } = params as { id: string };
    const index = strategiesStore.findIndex(s => s.id === id);

    if (index === -1) {
      return errorResponse('策略不存在');
    }

    strategiesStore.splice(index, 1);
    return successResponse(null, '策略删除成功');
  }),

  http.post('/api/pricing/strategies/:id/toggle', ({ params }) => {
    const { id } = params as { id: string };
    const index = strategiesStore.findIndex(s => s.id === id);

    if (index === -1) {
      return errorResponse('策略不存在');
    }

    strategiesStore[index].enabled = !strategiesStore[index].enabled;
    return successResponse(strategiesStore[index], '策略状态已更新');
  }),

  http.get('/api/pricing/competitors', ({ request }) => {
    const url = new URL(request.url);
    const roomTypeId = url.searchParams.get('roomTypeId');
    const hotelName = url.searchParams.get('hotelName');
    const days = parseInt(url.searchParams.get('days') || '14');

    let filtered = [...competitors];

    if (roomTypeId) {
      const rt = roomTypes.find(r => r.id === roomTypeId);
      if (rt) {
        filtered = filtered.filter(c => c.roomType === rt.name);
      }
    }
    if (hotelName) {
      filtered = filtered.filter(c => c.hotelName === hotelName);
    }

    const uniqueDates = [...new Set(filtered.map(c => c.date))].sort().slice(-days);
    filtered = filtered.filter(c => uniqueDates.includes(c.date));

    return successResponse(filtered as CompetitorPrice[]);
  }),
];
