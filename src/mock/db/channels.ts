import type { Channel } from '@/types';

export const channels: Channel[] = [
  {
    id: 'ch1',
    name: '携程',
    code: 'CTRIP',
    type: 'ota',
    commissionRate: 0.15,
    enabled: true,
  },
  {
    id: 'ch2',
    name: '美团',
    code: 'MEITUAN',
    type: 'ota',
    commissionRate: 0.12,
    enabled: true,
  },
  {
    id: 'ch3',
    name: '飞猪',
    code: 'FLIGGY',
    type: 'ota',
    commissionRate: 0.13,
    enabled: true,
  },
  {
    id: 'ch4',
    name: 'Booking.com',
    code: 'BOOKING',
    type: 'ota',
    commissionRate: 0.18,
    enabled: true,
  },
  {
    id: 'ch5',
    name: '官网直销',
    code: 'OFFICIAL',
    type: 'direct',
    commissionRate: 0,
    enabled: true,
  },
  {
    id: 'ch6',
    name: '协议客户',
    code: 'CONTRACT',
    type: 'offline',
    commissionRate: 0.05,
    enabled: true,
  },
];
