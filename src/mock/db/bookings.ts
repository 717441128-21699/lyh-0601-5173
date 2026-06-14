import dayjs from 'dayjs';
import type { Booking, BookingStatus, OverbookSuggestion } from '@/types';
import { roomTypes } from './roomTypes';
import { channels } from './channels';

const customerNames = [
  '张三', '李四', '王五', '赵六', '陈七', '刘八', '周九', '吴十',
  '郑十一', '钱十二', '孙十三', '李十四', '周十五', '吴十六',
  'Johnson', 'Smith', 'Williams', 'Brown', 'Jones', 'Garcia',
  'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez',
  '佐藤', '铃木', '高桥', '田中', '伊藤',
];

const phonePrefixes = ['138', '139', '150', '151', '152', '158', '159', '186', '187', '188'];

function generatePhone(): string {
  const prefix = phonePrefixes[Math.floor(Math.random() * phonePrefixes.length)];
  let suffix = '';
  for (let i = 0; i < 8; i++) {
    suffix += Math.floor(Math.random() * 10);
  }
  return prefix + suffix;
}

const statuses: BookingStatus[] = ['pending', 'confirmed', 'checkedIn', 'checkedOut', 'cancelled', 'upgraded', 'downgraded'];

const today = dayjs();

function generateBookings(): Booking[] {
  const bookings: Booking[] = [];
  let orderCounter = 1;

  for (let i = 0; i < 60; i++) {
    const roomTypeIndex = i % roomTypes.length;
    const roomType = roomTypes[roomTypeIndex];
    const channelIndex = i % channels.length;
    const channel = channels[channelIndex];
    
    const daysOffset = Math.floor(Math.random() * 60) - 20;
    const checkInDate = today.add(daysOffset, 'day');
    const nights = Math.floor(Math.random() * 5) + 1;
    const checkOutDate = checkInDate.add(nights, 'day');
    
    let status: BookingStatus;
    const daysDiff = checkInDate.diff(today, 'day');
    
    if (daysDiff > 2) {
      status = Math.random() > 0.3 ? 'confirmed' : 'pending';
    } else if (daysDiff >= 0 && daysDiff <= 2) {
      const rand = Math.random();
      if (rand < 0.2) status = 'pending';
      else if (rand < 0.7) status = 'confirmed';
      else status = 'checkedIn';
    } else if (checkOutDate.diff(today, 'day') < 0) {
      status = Math.random() > 0.15 ? 'checkedOut' : 'cancelled';
    } else {
      status = Math.random() > 0.5 ? 'checkedIn' : 'cancelled';
    }
    
    if (i === 42 || i === 43) status = 'upgraded';
    if (i === 44) status = 'downgraded';
    
    const unitPrice = Math.round(roomType.basePrice * (0.85 + Math.random() * 0.5));
    const totalPrice = unitPrice * nights;
    
    const orderNo = `BK${today.format('YYYYMMDD')}${String(orderCounter).padStart(4, '0')}`;
    orderCounter++;
    
    let isOverbooked = false;
    let upgradeSuggestion: OverbookSuggestion | undefined;
    
    const overbookIndices = [10, 25, 41, 52, 58];
    if (overbookIndices.includes(i) && status === 'confirmed') {
      isOverbooked = true;
      
      if (roomTypeIndex < roomTypes.length - 1 && Math.random() > 0.3) {
        const suggestedType = roomTypes[roomTypeIndex + 1];
        upgradeSuggestion = {
          type: 'upgrade',
          suggestedRoomTypeId: suggestedType.id,
          suggestedRoomTypeName: suggestedType.name,
          priceDifference: suggestedType.basePrice - roomType.basePrice,
          reason: `${roomType.name}已超售，可免费升级至${suggestedType.name}`,
        };
      } else if (roomTypeIndex > 0) {
        const suggestedType = roomTypes[roomTypeIndex - 1];
        upgradeSuggestion = {
          type: 'downgrade',
          suggestedRoomTypeId: suggestedType.id,
          suggestedRoomTypeName: suggestedType.name,
          priceDifference: roomType.basePrice - suggestedType.basePrice,
          reason: `${roomType.name}已超售，建议降级并退还差价¥${roomType.basePrice - suggestedType.basePrice}`,
        };
      }
    }
    
    const createdAt = checkInDate.subtract(Math.floor(Math.random() * 30) + 1, 'day');
    
    bookings.push({
      id: `bk${i + 1}`,
      orderNo,
      customerName: customerNames[i % customerNames.length],
      phone: generatePhone(),
      roomTypeId: roomType.id,
      roomTypeName: roomType.name,
      checkInDate: checkInDate.format('YYYY-MM-DD'),
      checkOutDate: checkOutDate.format('YYYY-MM-DD'),
      nights,
      channel: channel.id,
      channelName: channel.name,
      totalPrice,
      unitPrice,
      status,
      createdAt: createdAt.format('YYYY-MM-DDTHH:mm:ss.SSSZ'),
      isOverbooked,
      upgradeSuggestion,
    });
  }
  
  return bookings;
}

export const bookings: Booking[] = generateBookings();
