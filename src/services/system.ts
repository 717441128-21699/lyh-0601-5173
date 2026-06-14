import request from './request';
import type { User, Channel, RoomType, RoomStatus, PageResult, PageParams } from '@/types';

export interface GetUsersParams extends PageParams {
  role?: string;
}

export function getUsers(params: GetUsersParams): Promise<PageResult<User>> {
  return request.get('/system/users', { params });
}

export function getUser(id: string): Promise<User> {
  return request.get(`/system/users/${id}`);
}

export function createUser(data: Partial<User> & { password?: string }): Promise<User> {
  return request.post('/system/users', data);
}

export function updateUser(id: string, data: Partial<User>): Promise<User> {
  return request.put(`/system/users/${id}`, data);
}

export function deleteUser(id: string): Promise<null> {
  return request.delete(`/system/users/${id}`);
}

export function getChannels(): Promise<Channel[]> {
  return request.get('/system/channels');
}

export function createChannel(data: Partial<Channel>): Promise<Channel> {
  return request.post('/system/channels', data);
}

export function updateChannel(id: string, data: Partial<Channel>): Promise<Channel> {
  return request.put(`/system/channels/${id}`, data);
}

export function deleteChannel(id: string): Promise<null> {
  return request.delete(`/system/channels/${id}`);
}

export function getRoomTypes(): Promise<RoomType[]> {
  return request.get('/system/room-types');
}

export function createRoomType(data: Partial<RoomType>): Promise<RoomType> {
  return request.post('/system/room-types', data);
}

export function updateRoomType(id: string, data: Partial<RoomType>): Promise<RoomType> {
  return request.put(`/system/room-types/${id}`, data);
}

export function deleteRoomType(id: string): Promise<null> {
  return request.delete(`/system/room-types/${id}`);
}

export function getRoomStatus(params?: {
  startDate?: string;
  endDate?: string;
  roomTypeId?: string;
}): Promise<RoomStatus[]> {
  return request.get('/system/room-status', { params });
}
