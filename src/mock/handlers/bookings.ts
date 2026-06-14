import { http, HttpResponse } from 'msw';
import dayjs from 'dayjs';
import { bookings as bookingsData, roomTypes, channels, pricingStrategies } from '../db';
import type { ApiResponse, Booking, PageResult, OverbookSuggestion } from '@/types';

let bookingsStore = [...bookingsData];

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

function calculateOptimalPrice(
  roomTypeId: string,
  checkInDate: string,
  checkOutDate: string,
  channelId: string,
): number {
  const roomType = roomTypes.find(rt => rt.id === roomTypeId);
  if (!roomType) return 0;

  const nights = dayjs(checkOutDate).diff(dayjs(checkInDate), 'day');
  if (nights <= 0) return roomType.basePrice;

  let price = roomType.basePrice;
  const dayOfWeek = dayjs(checkInDate).day();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  if (isWeekend) price = Math.round(price * 1.15);

  const leadTime = dayjs(checkInDate).diff(dayjs(), 'day');

  const applicableStrategies = pricingStrategies
    .filter(s => s.enabled)
    .filter(s => s.roomTypeIds.includes(roomTypeId) || s.roomTypeIds.length === 0)
    .filter(s => s.channels.includes(channelId) || s.channels.length === 0)
    .filter(s => nights >= s.minNights && nights <= s.maxNights)
    .filter(s => {
      const checkIn = dayjs(checkInDate);
      return checkIn.isAfter(dayjs(s.startDate).subtract(1, 'day')) &&
             checkIn.isBefore(dayjs(s.endDate).add(1, 'day'));
    })
    .sort((a, b) => b.priority - a.priority);

  let finalPrice = price;
  applicableStrategies.forEach(strategy => {
    if (strategy.conditions && strategy.conditions.length > 0) {
      const allConditionsMet = strategy.conditions.every(cond => {
        if (cond.field === 'dayOfWeek') {
          if (cond.operator === 'between' && Array.isArray(cond.value)) {
            return dayOfWeek >= cond.value[0] && dayOfWeek <= cond.value[1];
          }
        }
        if (cond.field === 'leadTime') {
          if (cond.operator === '<=') return leadTime <= (cond.value as number);
          if (cond.operator === '>=') return leadTime >= (cond.value as number);
        }
        return true;
      });
      if (!allConditionsMet) return;
    }

    if (strategy.ruleType === 'discount') {
      if (strategy.valueType === 'percentage') {
        finalPrice = Math.round(finalPrice * (1 - strategy.value / 100));
      } else {
        finalPrice = finalPrice - strategy.value;
      }
    } else {
      if (strategy.valueType === 'percentage') {
        finalPrice = Math.round(finalPrice * (1 + strategy.value / 100));
      } else {
        finalPrice = finalPrice + strategy.value;
      }
    }
  });

  if (nights >= 7) finalPrice = Math.round(finalPrice * 0.92);
  else if (nights >= 3) finalPrice = Math.round(finalPrice * 0.95);

  return Math.max(100, finalPrice);
}

function checkOverbook(roomTypeId: string, checkInDate: string, checkOutDate: string): OverbookSuggestion | null {
  const roomTypeIndex = roomTypes.findIndex(rt => rt.id === roomTypeId);
  const roomType = roomTypes[roomTypeIndex];
  if (!roomType) return null;

  const nights = dayjs(checkOutDate).diff(dayjs(checkInDate), 'day');
  let maxBooked = 0;

  for (let i = 0; i < nights; i++) {
    const date = dayjs(checkInDate).add(i, 'day').format('YYYY-MM-DD');
    const bookedCount = bookingsStore.filter(b => {
      if (b.status === 'cancelled') return false;
      if (b.roomTypeId !== roomTypeId) return false;
      return dayjs(b.checkInDate).isBefore(dayjs(date).add(1, 'day')) &&
             dayjs(b.checkOutDate).isAfter(date);
    }).length;
    maxBooked = Math.max(maxBooked, bookedCount);
  }

  const overbookThreshold = Math.round(roomType.totalRooms * 1.03);
  if (maxBooked >= overbookThreshold) {
    if (roomTypeIndex < roomTypes.length - 1) {
      const suggested = roomTypes[roomTypeIndex + 1];
      return {
        type: 'upgrade',
        suggestedRoomTypeId: suggested.id,
        suggestedRoomTypeName: suggested.name,
        priceDifference: suggested.basePrice - roomType.basePrice,
        reason: `${roomType.name}库存紧张，建议升级至${suggested.name}`,
      };
    } else if (roomTypeIndex > 0) {
      const suggested = roomTypes[roomTypeIndex - 1];
      return {
        type: 'downgrade',
        suggestedRoomTypeId: suggested.id,
        suggestedRoomTypeName: suggested.name,
        priceDifference: roomType.basePrice - suggested.basePrice,
        reason: `${roomType.name}库存紧张，建议降级并退还差价`,
      };
    }
  }

  return null;
}

export const bookingsHandlers = [
  http.get('/api/bookings', ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const pageSize = parseInt(url.searchParams.get('pageSize') || '20');
    const keyword = url.searchParams.get('keyword') || '';
    const status = url.searchParams.get('status') || '';

    let filtered = [...bookingsStore];
    if (keyword) {
      filtered = filtered.filter(b =>
        b.orderNo.includes(keyword) ||
        b.customerName.includes(keyword) ||
        b.phone.includes(keyword)
      );
    }
    if (status) {
      filtered = filtered.filter(b => b.status === status);
    }

    filtered.sort((a, b) => dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf());

    const start = (page - 1) * pageSize;
    const list = filtered.slice(start, start + pageSize);

    const result: PageResult<Booking> = {
      list,
      total: filtered.length,
      page,
      pageSize,
    };

    return successResponse(result);
  }),

  http.get('/api/bookings/:id', ({ params }) => {
    const { id } = params as { id: string };
    const booking = bookingsStore.find(b => b.id === id);

    if (!booking) {
      return errorResponse('预订不存在');
    }

    return successResponse(booking);
  }),

  http.post('/api/bookings', async ({ request }) => {
    const body = (await request.json()) as Partial<Booking>;
    const roomType = roomTypes.find(rt => rt.id === body.roomTypeId);
    const channel = channels.find(ch => ch.id === body.channel);

    if (!roomType || !channel || !body.checkInDate || !body.checkOutDate) {
      return errorResponse('参数不完整');
    }

    const nights = dayjs(body.checkOutDate).diff(dayjs(body.checkInDate), 'day');
    if (nights <= 0) {
      return errorResponse('离店日期必须晚于入住日期');
    }

    const unitPrice = calculateOptimalPrice(
      body.roomTypeId!,
      body.checkInDate,
      body.checkOutDate,
      body.channel!
    );
    const totalPrice = unitPrice * nights;

    const overbookSuggestion = checkOverbook(
      body.roomTypeId!,
      body.checkInDate,
      body.checkOutDate
    );

    const newBooking: Booking = {
      id: `bk${Date.now()}`,
      orderNo: `BK${dayjs().format('YYYYMMDDHHmmss')}`,
      customerName: body.customerName || '',
      phone: body.phone || '',
      roomTypeId: body.roomTypeId!,
      roomTypeName: roomType.name,
      checkInDate: body.checkInDate,
      checkOutDate: body.checkOutDate,
      nights,
      channel: body.channel!,
      channelName: channel.name,
      totalPrice,
      unitPrice,
      status: 'pending',
      createdAt: new Date().toISOString(),
      isOverbooked: !!overbookSuggestion,
      upgradeSuggestion: overbookSuggestion || undefined,
    };

    bookingsStore.push(newBooking);
    return successResponse(newBooking, '预订创建成功');
  }),

  http.put('/api/bookings/:id', async ({ request, params }) => {
    const { id } = params as { id: string };
    const body = (await request.json()) as Partial<Booking>;
    const index = bookingsStore.findIndex(b => b.id === id);

    if (index === -1) {
      return errorResponse('预订不存在');
    }

    bookingsStore[index] = {
      ...bookingsStore[index],
      ...body,
    };

    return successResponse(bookingsStore[index], '预订更新成功');
  }),

  http.delete('/api/bookings/:id', ({ params }) => {
    const { id } = params as { id: string };
    const index = bookingsStore.findIndex(b => b.id === id);

    if (index === -1) {
      return errorResponse('预订不存在');
    }

    bookingsStore[index].status = 'cancelled';
    return successResponse(null, '预订已取消');
  }),

  http.post('/api/bookings/:id/handle-overbook', async ({ request, params }) => {
    const { id } = params as { id: string };
    const body = (await request.json()) as { action: 'upgrade' | 'downgrade' | 'cancel' };
    const index = bookingsStore.findIndex(b => b.id === id);

    if (index === -1) {
      return errorResponse('预订不存在');
    }

    const booking = bookingsStore[index];
    if (!booking.isOverbooked || !booking.upgradeSuggestion) {
      return errorResponse('该预订无需处理超售');
    }

    if (body.action === 'upgrade' || body.action === 'downgrade') {
      const suggestion = booking.upgradeSuggestion;
      const newRoomType = roomTypes.find(rt => rt.id === suggestion.suggestedRoomTypeId);
      if (newRoomType) {
        bookingsStore[index] = {
          ...booking,
          roomTypeId: suggestion.suggestedRoomTypeId,
          roomTypeName: suggestion.suggestedRoomTypeName,
          status: body.action === 'upgrade' ? 'upgraded' : 'downgraded',
          isOverbooked: false,
          upgradeSuggestion: undefined,
          unitPrice: suggestion.type === 'upgrade'
            ? Math.round(booking.unitPrice * (newRoomType.basePrice / (roomTypes.find(rt => rt.id === booking.roomTypeId)?.basePrice || 1)))
            : booking.unitPrice,
          totalPrice: 0,
        };
        bookingsStore[index].totalPrice = bookingsStore[index].unitPrice * bookingsStore[index].nights;
      }
    } else if (body.action === 'cancel') {
      bookingsStore[index].status = 'cancelled';
      bookingsStore[index].isOverbooked = false;
      bookingsStore[index].upgradeSuggestion = undefined;
    }

    return successResponse(bookingsStore[index], '超售处理成功');
  }),

  http.post('/api/bookings/calculate-price', async ({ request }) => {
    const body = (await request.json()) as {
      roomTypeId: string;
      checkInDate: string;
      checkOutDate: string;
      channelId: string;
    };

    const unitPrice = calculateOptimalPrice(
      body.roomTypeId,
      body.checkInDate,
      body.checkOutDate,
      body.channelId
    );
    const nights = dayjs(body.checkOutDate).diff(dayjs(body.checkInDate), 'day');
    const overbookSuggestion = checkOverbook(
      body.roomTypeId,
      body.checkInDate,
      body.checkOutDate
    );

    return successResponse({
      unitPrice,
      totalPrice: unitPrice * Math.max(1, nights),
      nights: Math.max(1, nights),
      overbookSuggestion,
    });
  }),
];
