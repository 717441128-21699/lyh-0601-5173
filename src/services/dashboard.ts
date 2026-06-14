import request from './request';
import type { KPIData, OccupancyTrendPoint, ChannelContribution, RoomTypeOccupancy } from '@/types';

export function getKPI(): Promise<KPIData> {
  return request.get('/dashboard/kpi');
}

export function getOccupancyTrend(days = 30): Promise<OccupancyTrendPoint[]> {
  return request.get('/dashboard/occupancy-trend', { params: { days } });
}

export function getChannelContribution(days = 30): Promise<ChannelContribution[]> {
  return request.get('/dashboard/channel-contribution', { params: { days } });
}

export function getRoomTypeOccupancy(): Promise<RoomTypeOccupancy[]> {
  return request.get('/dashboard/roomtype-occupancy');
}
