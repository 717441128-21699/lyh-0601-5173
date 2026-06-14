import { http, HttpResponse } from 'msw';
import dayjs from 'dayjs';
import { dailyRevenue, channels, roomTypes } from '../db';
import type { ApiResponse, KPIData, OccupancyTrendPoint, ChannelContribution, RoomTypeOccupancy } from '@/types';

function successResponse<T>(data: T, message = 'success') {
  return HttpResponse.json<ApiResponse<T>>({
    code: 0,
    message,
    data,
  });
}

export const dashboardHandlers = [
  http.get('/api/dashboard/kpi', () => {
    const today = dailyRevenue[dailyRevenue.length - 1];
    const yesterday = dailyRevenue[dailyRevenue.length - 2];
    const monthStart = dayjs().startOf('month');
    const monthData = dailyRevenue.filter(d => dayjs(d.date).isSame(monthStart, 'month') || dayjs(d.date).isBefore(dayjs()));

    const monthOccupancyArr = monthData.map(d => d.occupancyRate);
    const monthRevenueArr = monthData.map(d => d.totalRevenue);

    const kpi: KPIData = {
      todayOccupancy: today.occupancyRate,
      todayOccupancyTrend: +(today.occupancyRate - yesterday.occupancyRate).toFixed(1),
      monthOccupancy: +(monthOccupancyArr.reduce((a, b) => a + b, 0) / monthOccupancyArr.length).toFixed(1),
      todayADR: today.adr,
      todayADRTrend: +(today.adr - yesterday.adr).toFixed(2),
      todayRevPAR: today.revpar,
      todayRevPARTrend: +(today.revpar - yesterday.revpar).toFixed(2),
      todayRevenue: today.totalRevenue,
      todayRevenueTrend: +((today.totalRevenue - yesterday.totalRevenue) / yesterday.totalRevenue * 100).toFixed(1),
      monthRevenue: monthRevenueArr.reduce((a, b) => a + b, 0),
      monthBudget: monthData.reduce((sum, d) => sum + d.budgetRevenue, 0),
      monthCompletionRate: +(monthRevenueArr.reduce((a, b) => a + b, 0) / monthData.reduce((sum, d) => sum + d.budgetRevenue, 0) * 100).toFixed(1),
    };

    return successResponse(kpi);
  }),

  http.get('/api/dashboard/occupancy-trend', ({ request }) => {
    const url = new URL(request.url);
    const days = parseInt(url.searchParams.get('days') || '30');
    const data = dailyRevenue.slice(-days);

    const trend: OccupancyTrendPoint[] = data.map(d => ({
      date: d.date,
      occupancyRate: d.occupancyRate,
      adr: d.adr,
      revpar: d.revpar,
    }));

    return successResponse(trend);
  }),

  http.get('/api/dashboard/channel-contribution', ({ request }) => {
    const url = new URL(request.url);
    const days = parseInt(url.searchParams.get('days') || '30');
    const data = dailyRevenue.slice(-days);

    const channelTotals = channels.map(ch => ({
      channelId: ch.id,
      channelName: ch.name,
      revenue: 0,
      bookings: 0,
    }));

    data.forEach(d => {
      channels.forEach((ch, idx) => {
        const stat = d.channels[ch.id];
        if (stat) {
          channelTotals[idx].revenue += stat.revenue;
          channelTotals[idx].bookings += stat.bookings;
        }
      });
    });

    const totalRevenue = channelTotals.reduce((sum, c) => sum + c.revenue, 0);

    const contribution: ChannelContribution[] = channelTotals.map(c => ({
      ...c,
      percentage: totalRevenue > 0 ? +(c.revenue / totalRevenue * 100).toFixed(1) : 0,
    }));

    return successResponse(contribution);
  }),

  http.get('/api/dashboard/roomtype-occupancy', () => {
    const today = dailyRevenue[dailyRevenue.length - 1];
    const occupancy: RoomTypeOccupancy[] = roomTypes.map(rt => {
      const stat = today.roomTypeStats[rt.id];
      const booked = Math.round(rt.totalRooms * (stat?.occupancy || 0) / 100);
      return {
        roomTypeId: rt.id,
        roomTypeName: rt.name,
        occupancyRate: stat?.occupancy || 0,
        available: rt.totalRooms - booked,
        booked,
        total: rt.totalRooms,
      };
    });

    return successResponse(occupancy);
  }),
];
