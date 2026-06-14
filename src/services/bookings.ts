import request from './request';
import type { Booking, PageResult, PageParams, OverbookSuggestion } from '@/types';

export interface GetBookingsParams extends PageParams {
  status?: string;
}

export interface CreateBookingParams {
  customerName: string;
  phone: string;
  roomTypeId: string;
  checkInDate: string;
  checkOutDate: string;
  channel: string;
}

export interface CalculatePriceParams {
  roomTypeId: string;
  checkInDate: string;
  checkOutDate: string;
  channelId: string;
}

export interface CalculatePriceResult {
  unitPrice: number;
  totalPrice: number;
  nights: number;
  overbookSuggestion: OverbookSuggestion | null;
}

export function getBookings(params: GetBookingsParams): Promise<PageResult<Booking>> {
  return request.get('/bookings', { params });
}

export function getBooking(id: string): Promise<Booking> {
  return request.get(`/bookings/${id}`);
}

export function createBooking(data: CreateBookingParams): Promise<Booking> {
  return request.post('/bookings', data);
}

export function updateBooking(id: string, data: Partial<Booking>): Promise<Booking> {
  return request.put(`/bookings/${id}`, data);
}

export function cancelBooking(id: string): Promise<null> {
  return request.delete(`/bookings/${id}`);
}

export function handleOverbook(
  id: string,
  action: 'upgrade' | 'downgrade' | 'cancel'
): Promise<Booking> {
  return request.post(`/bookings/${id}/handle-overbook`, { action });
}

export function calculateOptimalPrice(params: CalculatePriceParams): Promise<CalculatePriceResult> {
  return request.post('/bookings/calculate-price', params);
}
