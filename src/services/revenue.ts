import request from './request';
import type { DailyRevenue } from '@/types';

export function getDailyRevenue(params?: {
  startDate?: string;
  endDate?: string;
  days?: number;
}): Promise<DailyRevenue[]> {
  return request.get('/revenue/daily', { params });
}

export interface BudgetComparisonResult {
  period: string;
  actualRevenue: number;
  budgetRevenue: number;
  variance: number;
  variancePercentage: number;
  roomRevenue: number;
  otherRevenue: number;
  averageADR: number;
  averageOccupancy: number;
  averageRevPAR: number;
  monthlyData: { month: string; actual: number; budget: number }[];
  channelBreakdown: {
    channelId: string;
    channelName: string;
    revenue: number;
    bookings: number;
    commissionRate: number;
    netRevenue: number;
  }[];
}

export function getBudgetComparison(period: 'week' | 'month' | 'quarter' = 'month'): Promise<BudgetComparisonResult> {
  return request.get('/revenue/budget-comparison', { params: { period } });
}

export interface MonthlyReportResult {
  year: number;
  months: {
    month: string;
    label: string;
    revenue: number;
    budget: number;
    occupancy: number;
    adr: number;
    revpar: number;
  }[];
  roomTypeBreakdown: {
    roomTypeId: string;
    roomTypeName: string;
    basePrice: number;
    totalRooms: number;
    revenue: number;
    averageOccupancy: number;
  }[];
  totalRevenue: number;
  totalBudget: number;
}

export function getMonthlyReport(year?: number): Promise<MonthlyReportResult> {
  return request.get('/revenue/monthly-report', { params: { year } });
}

export interface ExportResult {
  format: string;
  filename: string;
  data: string;
  downloadUrl: string;
  recordCount: number;
}

export function exportRevenue(params?: {
  format?: 'csv' | 'excel';
  startDate?: string;
  endDate?: string;
}): Promise<ExportResult> {
  return request.get('/revenue/export', { params });
}
