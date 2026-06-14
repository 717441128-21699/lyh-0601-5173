import { http, HttpResponse } from 'msw';
import dayjs from 'dayjs';
import { dailyRevenue, channels, roomTypes } from '../db';
import type { ApiResponse, DailyRevenue } from '@/types';

function successResponse<T>(data: T, message = 'success') {
  return HttpResponse.json<ApiResponse<T>>({
    code: 0,
    message,
    data,
  });
}

export const revenueHandlers = [
  http.get('/api/revenue/daily', ({ request }) => {
    const url = new URL(request.url);
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');
    const days = parseInt(url.searchParams.get('days') || '30');

    let data = [...dailyRevenue];

    if (startDate && endDate) {
      data = data.filter(d =>
        dayjs(d.date).isAfter(dayjs(startDate).subtract(1, 'day')) &&
        dayjs(d.date).isBefore(dayjs(endDate).add(1, 'day'))
      );
    } else {
      data = data.slice(-days);
    }

    return successResponse(data as DailyRevenue[]);
  }),

  http.get('/api/revenue/budget-comparison', ({ request }) => {
    const url = new URL(request.url);
    const period = url.searchParams.get('period') || 'month';

    const today = dayjs();
    let data: DailyRevenue[];

    if (period === 'week') {
      data = dailyRevenue.slice(-7);
    } else if (period === 'quarter') {
      data = dailyRevenue.slice(-90);
    } else {
      const monthStart = today.startOf('month');
      data = dailyRevenue.filter(d =>
        dayjs(d.date).isSame(monthStart, 'month') ||
        (dayjs(d.date).isBefore(today.add(1, 'day')) && dayjs(d.date).isSame(monthStart.subtract(1, 'month'), 'month'))
      );
    }

    const actualRevenue = data.reduce((sum, d) => sum + d.totalRevenue, 0);
    const budgetRevenue = data.reduce((sum, d) => sum + d.budgetRevenue, 0);
    const roomRevenue = data.reduce((sum, d) => sum + d.roomRevenue, 0);
    const otherRevenue = data.reduce((sum, d) => sum + d.otherRevenue, 0);

    const monthlyData: { month: string; actual: number; budget: number }[] = [];
    const monthMap = new Map<string, { actual: number; budget: number }>();

    data.forEach(d => {
      const monthKey = dayjs(d.date).format('YYYY-MM');
      const existing = monthMap.get(monthKey) || { actual: 0, budget: 0 };
      existing.actual += d.totalRevenue;
      existing.budget += d.budgetRevenue;
      monthMap.set(monthKey, existing);
    });

    monthMap.forEach((value, key) => {
      monthlyData.push({ month: key, ...value });
    });

    const channelBreakdown = channels.map(ch => {
      let revenue = 0;
      let bookings = 0;
      data.forEach(d => {
        const stat = d.channels[ch.id];
        if (stat) {
          revenue += stat.revenue;
          bookings += stat.bookings;
        }
      });
      return {
        channelId: ch.id,
        channelName: ch.name,
        revenue,
        bookings,
        commissionRate: ch.commissionRate,
        netRevenue: Math.round(revenue * (1 - ch.commissionRate)),
      };
    });

    return successResponse({
      period,
      actualRevenue,
      budgetRevenue,
      variance: actualRevenue - budgetRevenue,
      variancePercentage: budgetRevenue > 0 ? +((actualRevenue - budgetRevenue) / budgetRevenue * 100).toFixed(1) : 0,
      roomRevenue,
      otherRevenue,
      averageADR: +(data.reduce((s, d) => s + d.adr, 0) / Math.max(1, data.length)).toFixed(2),
      averageOccupancy: +(data.reduce((s, d) => s + d.occupancyRate, 0) / Math.max(1, data.length)).toFixed(1),
      averageRevPAR: +(data.reduce((s, d) => s + d.revpar, 0) / Math.max(1, data.length)).toFixed(2),
      monthlyData,
      channelBreakdown,
    });
  }),

  http.get('/api/revenue/monthly-report', ({ request }) => {
    const url = new URL(request.url);
    const year = parseInt(url.searchParams.get('year') || dayjs().format('YYYY'));

    const months: { month: string; label: string; revenue: number; budget: number; occupancy: number; adr: number; revpar: number }[] = [];

    for (let m = 0; m < 12; m++) {
      const monthDate = dayjs(`${year}-${String(m + 1).padStart(2, '0')}-01`);
      const monthData = dailyRevenue.filter(d => dayjs(d.date).isSame(monthDate, 'month'));

      const revenue = monthData.reduce((s, d) => s + d.totalRevenue, 0);
      const budget = monthData.reduce((s, d) => s + d.budgetRevenue, 0);
      const occupancy = monthData.length > 0 ? +(monthData.reduce((s, d) => s + d.occupancyRate, 0) / monthData.length).toFixed(1) : 0;
      const adr = monthData.length > 0 ? +(monthData.reduce((s, d) => s + d.adr, 0) / monthData.length).toFixed(2) : 0;
      const revpar = monthData.length > 0 ? +(monthData.reduce((s, d) => s + d.revpar, 0) / monthData.length).toFixed(2) : 0;

      months.push({
        month: monthDate.format('YYYY-MM'),
        label: monthDate.format('M月'),
        revenue,
        budget,
        occupancy,
        adr,
        revpar,
      });
    }

    const roomTypeBreakdown = roomTypes.map(rt => {
      let revenue = 0;
      let avgOccupancy = 0;
      let count = 0;

      dailyRevenue.forEach(d => {
        if (dayjs(d.date).format('YYYY') === String(year)) {
          const stat = d.roomTypeStats[rt.id];
          if (stat) {
            revenue += stat.revenue;
            avgOccupancy += stat.occupancy;
            count++;
          }
        }
      });

      return {
        roomTypeId: rt.id,
        roomTypeName: rt.name,
        basePrice: rt.basePrice,
        totalRooms: rt.totalRooms,
        revenue,
        averageOccupancy: count > 0 ? +(avgOccupancy / count).toFixed(1) : 0,
      };
    });

    return successResponse({
      year,
      months,
      roomTypeBreakdown,
      totalRevenue: months.reduce((s, m) => s + m.revenue, 0),
      totalBudget: months.reduce((s, m) => s + m.budget, 0),
    });
  }),

  http.get('/api/revenue/export', ({ request }) => {
    const url = new URL(request.url);
    const format = url.searchParams.get('format') || 'csv';
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');

    let data = [...dailyRevenue];
    if (startDate && endDate) {
      data = data.filter(d =>
        dayjs(d.date).isAfter(dayjs(startDate).subtract(1, 'day')) &&
        dayjs(d.date).isBefore(dayjs(endDate).add(1, 'day'))
      );
    }

    const headers = ['日期', '入住率(%)', 'ADR', 'RevPAR', '客房收入', '其他收入', '总收入', '预算收入', '预订数'];
    const rows = data.map(d => [
      d.date,
      d.occupancyRate,
      d.adr,
      d.revpar,
      d.roomRevenue,
      d.otherRevenue,
      d.totalRevenue,
      d.budgetRevenue,
      d.bookingsCount,
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const base64 = btoa(unescape(encodeURIComponent(csvContent)));

    return successResponse({
      format,
      filename: `revenue_report_${dayjs().format('YYYYMMDD')}.${format}`,
      data: base64,
      downloadUrl: `data:text/csv;charset=utf-8;base64,${base64}`,
      recordCount: data.length,
    });
  }),
];
