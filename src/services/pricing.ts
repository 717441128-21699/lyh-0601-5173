import request from './request';
import type { PricingStrategy, CompetitorPrice, PageResult, PageParams } from '@/types';

export interface GetStrategiesParams extends PageParams {
  enabled?: boolean;
}

export function getPricingStrategies(params: GetStrategiesParams): Promise<PageResult<PricingStrategy>> {
  return request.get('/pricing/strategies', { params });
}

export function getPricingStrategy(id: string): Promise<PricingStrategy> {
  return request.get(`/pricing/strategies/${id}`);
}

export function createPricingStrategy(data: Partial<PricingStrategy>): Promise<PricingStrategy> {
  return request.post('/pricing/strategies', data);
}

export function updatePricingStrategy(
  id: string,
  data: Partial<PricingStrategy>
): Promise<PricingStrategy> {
  return request.put(`/pricing/strategies/${id}`, data);
}

export function deletePricingStrategy(id: string): Promise<null> {
  return request.delete(`/pricing/strategies/${id}`);
}

export function togglePricingStrategy(id: string): Promise<PricingStrategy> {
  return request.post(`/pricing/strategies/${id}/toggle`);
}

export function getCompetitorPrices(params?: {
  roomTypeId?: string;
  hotelName?: string;
  days?: number;
}): Promise<CompetitorPrice[]> {
  return request.get('/pricing/competitors', { params });
}
