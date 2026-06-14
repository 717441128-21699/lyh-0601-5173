import type { RoomType } from '@/types';

export const roomTypes: RoomType[] = [
  {
    id: 'rt1',
    name: '标准大床房',
    basePrice: 399,
    totalRooms: 50,
    description: '舒适大床房，配备1.8米大床，适合商务出行及休闲旅客。房间面积25平方米，配备高速WiFi、独立卫浴、液晶电视等设施。',
    facilities: ['WiFi', '空调', '独立卫浴', '液晶电视', '迷你吧', '保险箱'],
    image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&auto=format&fit=crop',
  },
  {
    id: 'rt2',
    name: '标准双床房',
    basePrice: 429,
    totalRooms: 40,
    description: '宽敞双床房，配备两张1.2米单人床，适合亲友同行或团队出差。房间面积28平方米，设施齐全。',
    facilities: ['WiFi', '空调', '独立卫浴', '液晶电视', '迷你吧', '保险箱', '办公桌'],
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&auto=format&fit=crop',
  },
  {
    id: 'rt3',
    name: '豪华大床房',
    basePrice: 599,
    totalRooms: 30,
    description: '豪华大床房，配备2.0米特大床，房内设施升级，提供更舒适的入住体验。房间面积35平方米，城市景观。',
    facilities: ['WiFi', '中央空调', '独立卫浴', '智能电视', '迷你吧', '保险箱', '浴缸', '浴袍'],
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&auto=format&fit=crop',
  },
  {
    id: 'rt4',
    name: '行政套房',
    basePrice: 899,
    totalRooms: 15,
    description: '行政套房配备独立客厅与卧室，享受行政酒廊待遇，含免费早餐及下午茶。房间面积55平方米。',
    facilities: ['WiFi', '中央空调', '独立卫浴', '智能电视', '迷你吧', '保险箱', '浴缸', '浴袍', '行政酒廊', '免费早餐'],
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&auto=format&fit=crop',
  },
  {
    id: 'rt5',
    name: '总统套房',
    basePrice: 1999,
    totalRooms: 2,
    description: '酒店顶级房型，配备私人管家服务，独立会客厅、餐厅、书房，24小时专属服务。房间面积120平方米。',
    facilities: ['WiFi', '中央空调', '独立卫浴', '家庭影院', '私人酒吧', '保险箱', '按摩浴缸', '蒸汽房', '私人管家', '专属电梯'],
    image: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800&auto=format&fit=crop',
  },
];
