import dayjs from 'dayjs';
import type { CompetitorPrice } from '@/types';
import { roomTypes } from './roomTypes';

const competitorHotels = [
  { name: '星辰国际酒店', priceFactor: 1.05 },
  { name: '海悦商务酒店', priceFactor: 0.9 },
  { name: '金茂豪华精选', priceFactor: 1.2 },
];

const sources = ['携程', '美团', '飞猪', 'Booking.com'];

function generateCompetitors(): CompetitorPrice[] {
  const result: CompetitorPrice[] = [];
  const today = dayjs();
  
  for (let dayOffset = 0; dayOffset < 14; dayOffset++) {
    const date = today.add(dayOffset, 'day');
    const dayOfWeek = date.day();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const dateStr = date.format('YYYY-MM-DD');
    
    competitorHotels.forEach(hotel => {
      roomTypes.forEach(rt => {
        const source = sources[Math.floor(Math.random() * sources.length)];
        const weekendFactor = isWeekend ? 1.2 : 1;
        const randomFactor = 0.92 + Math.random() * 0.16;
        const price = Math.round(rt.basePrice * hotel.priceFactor * weekendFactor * randomFactor);
        
        result.push({
          date: dateStr,
          hotelName: hotel.name,
          roomType: rt.name,
          price,
          source,
        });
      });
    });
  }
  
  return result;
}

export const competitors: CompetitorPrice[] = generateCompetitors();
