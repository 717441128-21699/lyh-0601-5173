import dayjs from 'dayjs';
import type { RoomStatus } from '@/types';
import { roomTypes } from './roomTypes';

function generateRoomStatus(): RoomStatus[] {
  const result: RoomStatus[] = [];
  const today = dayjs();
  
  for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
    const date = today.add(dayOffset, 'day');
    const dayOfWeek = date.day();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isNear = dayOffset < 7;
    
    roomTypes.forEach(rt => {
      const occupancyFactor = isWeekend ? 0.85 : 0.55;
      const nearFactor = isNear ? 0.15 : 0;
      const typeFactor = rt.id === 'rt1' || rt.id === 'rt2' ? 0.1 : (rt.id === 'rt5' ? -0.2 : 0);
      
      const randomFactor = (Math.random() - 0.5) * 0.2;
      const occupancyRate = Math.max(0.1, Math.min(0.98, occupancyFactor + nearFactor + typeFactor + randomFactor));
      
      const booked = Math.round(rt.totalRooms * occupancyRate);
      const outOfService = rt.id === 'rt5' ? 0 : Math.floor(Math.random() * 3);
      const occupied = dayOffset === 0 ? Math.round(booked * 0.7) : 0;
      const available = rt.totalRooms - booked - outOfService + (dayOffset > 14 ? Math.floor(Math.random() * 3) : 0);
      
      const overbookAllowed = occupancyRate > 0.9 ? Math.round(rt.totalRooms * 0.05) : 0;
      
      const priceFactor = isWeekend ? 1.2 : 1;
      const nearPriceFactor = isNear ? 1.1 : 1;
      const occupancyPriceFactor = occupancyRate > 0.85 ? 1.15 : (occupancyRate < 0.4 ? 0.88 : 1);
      const currentPrice = Math.round(rt.basePrice * priceFactor * nearPriceFactor * occupancyPriceFactor);
      
      result.push({
        date: date.format('YYYY-MM-DD'),
        roomTypeId: rt.id,
        available: Math.max(0, available),
        booked,
        occupied,
        outOfService,
        overbookAllowed,
        currentPrice,
      });
    });
  }
  
  return result;
}

export const roomStatus: RoomStatus[] = generateRoomStatus();
