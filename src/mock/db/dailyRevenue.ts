import dayjs from 'dayjs';
import type { DailyRevenue, ChannelStats, RoomTypeStat } from '@/types';
import { channels } from './channels';
import { roomTypes } from './roomTypes';

function generateDailyRevenue(): DailyRevenue[] {
  const result: DailyRevenue[] = [];
  const today = dayjs();
  
  for (let i = 89; i >= 0; i--) {
    const date = today.subtract(i, 'day');
    const dayOfWeek = date.day();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    
    const baseOccupancy = 55 + Math.sin((89 - i) / 14 * Math.PI) * 15;
    const weekendBonus = isWeekend ? 15 : 0;
    const randomFactor = (Math.random() - 0.5) * 10;
    const occupancyRate = Math.max(25, Math.min(98, baseOccupancy + weekendBonus + randomFactor));
    
    const totalRooms = roomTypes.reduce((sum, rt) => sum + rt.totalRooms, 0);
    const bookedRooms = Math.round(totalRooms * occupancyRate / 100);
    
    const baseADR = 520 + (isWeekend ? 80 : 0) + (Math.random() - 0.5) * 60;
    const adr = Math.round(baseADR * 100) / 100;
    const revpar = Math.round(adr * occupancyRate / 100 * 100) / 100;
    
    const roomRevenue = Math.round(revpar * totalRooms);
    const otherRevenue = Math.round(roomRevenue * (0.18 + Math.random() * 0.08));
    const totalRevenue = roomRevenue + otherRevenue;
    const budgetRevenue = Math.round(roomRevenue * (0.9 + Math.random() * 0.2) + otherRevenue * (0.9 + Math.random() * 0.2));
    
    const channelsStat: Record<string, ChannelStats> = {};
    const totalCommission = channels.reduce((sum, c) => sum + (1 - c.commissionRate), 0);
    
    channels.forEach(ch => {
      const weight = (1 - ch.commissionRate) / totalCommission;
      const chBookings = Math.max(1, Math.round(bookedRooms * weight * (0.8 + Math.random() * 0.4)));
      const chRevenue = Math.round(roomRevenue * weight * (0.85 + Math.random() * 0.3));
      channelsStat[ch.id] = {
        revenue: chRevenue,
        bookings: chBookings,
      };
    });
    
    const roomTypeStats: Record<string, RoomTypeStat> = {};
    roomTypes.forEach(rt => {
      const rtOccupancy = Math.max(20, Math.min(100, occupancyRate + (Math.random() - 0.5) * 25));
      const rtRevenue = Math.round(rt.basePrice * rtOccupancy / 100 * rt.totalRooms);
      roomTypeStats[rt.id] = {
        occupancy: Math.round(rtOccupancy * 10) / 10,
        revenue: rtRevenue,
      };
    });
    
    result.push({
      date: date.format('YYYY-MM-DD'),
      occupancyRate: Math.round(occupancyRate * 10) / 10,
      adr,
      revpar,
      totalRevenue,
      roomRevenue,
      otherRevenue,
      bookingsCount: bookedRooms,
      budgetRevenue,
      channels: channelsStat,
      roomTypeStats,
    });
  }
  
  return result;
}

export const dailyRevenue: DailyRevenue[] = generateDailyRevenue();
