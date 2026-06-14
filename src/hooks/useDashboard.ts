import { useState, useEffect, useCallback } from 'react';
import type {
  KPIData,
  OccupancyTrendPoint,
  RoomTypeOccupancy,
  ChannelContribution,
  Booking,
  RoomType,
  Channel
} from '@/types';
import dayjs, { Dayjs } from 'dayjs';
import { BOOKING_STATUS_LABELS } from '@/types';

export interface DashboardFilters {
  dateRange: [Dayjs, Dayjs] | null;
  roomTypeIds: string[];
  channelIds: string[];
}

export interface DashboardData {
  kpi: KPIData;
  trend: OccupancyTrendPoint[];
  roomTypeOccupancy: RoomTypeOccupancy[];
  channelContribution: ChannelContribution[];
  recentBookings: Booking[];
  roomTypes: RoomType[];
  channels: Channel[];
}

const mockRoomTypes: RoomType[] = [
  { id: 'rt-1', name: '标准大床房', basePrice: 388, totalRooms: 50, description: '', facilities: [], image: '' },
  { id: 'rt-2', name: '豪华双床房', basePrice: 488, totalRooms: 40, description: '', facilities: [], image: '' },
  { id: 'rt-3', name: '行政套房', basePrice: 888, totalRooms: 20, description: '', facilities: [], image: '' },
  { id: 'rt-4', name: '商务单人房', basePrice: 298, totalRooms: 30, description: '', facilities: [], image: '' },
  { id: 'rt-5', name: '总统套房', basePrice: 2888, totalRooms: 5, description: '', facilities: [], image: '' },
  { id: 'rt-6', name: '家庭亲子房', basePrice: 588, totalRooms: 15, description: '', facilities: [], image: '' }
];

const mockChannels: Channel[] = [
  { id: 'ch-1', name: '携程旅行', code: 'ctrip', type: 'ota', commissionRate: 0.15, enabled: true },
  { id: 'ch-2', name: '美团酒店', code: 'meituan', type: 'ota', commissionRate: 0.12, enabled: true },
  { id: 'ch-3', name: '飞猪旅行', code: 'fliggy', type: 'ota', commissionRate: 0.10, enabled: true },
  { id: 'ch-4', name: '官方微信', code: 'wechat', type: 'direct', commissionRate: 0.02, enabled: true },
  { id: 'ch-5', name: '前台散客', code: 'walkin', type: 'offline', commissionRate: 0, enabled: true },
  { id: 'ch-6', name: '协议公司', code: 'corporate', type: 'offline', commissionRate: 0.05, enabled: true }
];

const generateMockTrend = (): OccupancyTrendPoint[] => {
  const data: OccupancyTrendPoint[] = [];
  const today = dayjs();
  for (let i = 29; i >= 0; i--) {
    const date = today.subtract(i, 'day');
    const dayOfWeek = date.day();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const baseOccupancy = isWeekend ? 75 + Math.random() * 20 : 55 + Math.random() * 25;
    const baseADR = isWeekend ? 550 + Math.random() * 150 : 420 + Math.random() * 120;
    data.push({
      date: date.format('YYYY-MM-DD'),
      occupancyRate: Number(baseOccupancy.toFixed(1)),
      adr: Math.round(baseADR),
      revpar: Math.round(baseADR * (baseOccupancy / 100))
    });
  }
  return data;
};

const generateMockRoomTypeOccupancy = (): RoomTypeOccupancy[] => {
  return mockRoomTypes.map(rt => {
    const occupancyRate = Number((40 + Math.random() * 55).toFixed(1));
    const booked = Math.round(rt.totalRooms * (occupancyRate / 100));
    return {
      roomTypeId: rt.id,
      roomTypeName: rt.name,
      occupancyRate,
      booked,
      available: rt.totalRooms - booked,
      total: rt.totalRooms
    };
  });
};

const generateMockChannelContribution = (): ChannelContribution[] => {
  const mockData = [
    { revenue: 385000, bookings: 286 },
    { revenue: 256000, bookings: 198 },
    { revenue: 168000, bookings: 142 },
    { revenue: 298000, bookings: 215 },
    { revenue: 125000, bookings: 88 },
    { revenue: 189000, bookings: 76 }
  ];
  const totalRevenue = mockData.reduce((s, d) => s + d.revenue, 0);
  return mockChannels.map((ch, idx) => ({
    channelId: ch.id,
    channelName: ch.name,
    revenue: mockData[idx].revenue,
    bookings: mockData[idx].bookings,
    percentage: Number(((mockData[idx].revenue / totalRevenue) * 100).toFixed(1))
  }));
};

const statusArray: Array<keyof typeof BOOKING_STATUS_LABELS> = [
  'confirmed', 'checkedIn', 'pending', 'checkedOut', 'upgraded'
];

const generateMockBookings = (): Booking[] => {
  const bookings: Booking[] = [];
  const surnames = ['张', '李', '王', '刘', '陈', '杨', '黄', '赵'];
  const givenNames = ['伟', '芳', '娜', '敏', '静', '丽', '强', '军'];

  for (let i = 0; i < 20; i++) {
    const rtIdx = i % mockRoomTypes.length;
    const chIdx = i % mockChannels.length;
    const nights = 1 + Math.floor(Math.random() * 4);
    const offsetDays = Math.floor(Math.random() * 7);
    const checkIn = dayjs().subtract(offsetDays, 'day');
    const unitPrice = mockRoomTypes[rtIdx].basePrice + Math.round((Math.random() - 0.3) * 100);
    const status = statusArray[i % statusArray.length];

    bookings.push({
      id: 'bk-' + (1000 + i),
      orderNo: 'HT' + dayjs().format('YYYYMMDD') + String(1000 + i),
      customerName: surnames[i % 8] + givenNames[i % 8],
      phone: '138****' + String(1000 + i * 137),
      roomTypeId: mockRoomTypes[rtIdx].id,
      roomTypeName: mockRoomTypes[rtIdx].name,
      checkInDate: checkIn.format('YYYY-MM-DD'),
      checkOutDate: checkIn.add(nights, 'day').format('YYYY-MM-DD'),
      nights,
      channel: mockChannels[chIdx].code,
      channelName: mockChannels[chIdx].name,
      totalPrice: Math.round(unitPrice * nights),
      unitPrice: Math.round(unitPrice),
      status,
      createdAt: dayjs().subtract(i * 3, 'hour').format('YYYY-MM-DD HH:mm:ss'),
      isOverbooked: i === 5 || i === 12
    });
  }
  return bookings;
};

const generateMockKPI = (): KPIData => {
  const todayOccupancy = Number((68 + Math.random() * 20).toFixed(1));
  const todayADR = Math.round(480 + Math.random() * 150);
  const todayRevPAR = Math.round(todayADR * (todayOccupancy / 100));
  const todayRevenue = Math.round(85000 + Math.random() * 40000);
  const monthRevenue = Math.round(1850000 + Math.random() * 600000);
  const monthBudget = 2500000;

  return {
    todayOccupancy,
    todayOccupancyTrend: Number((-5 + Math.random() * 15).toFixed(1)),
    monthOccupancy: Number((62 + Math.random() * 18).toFixed(1)),
    todayADR,
    todayADRTrend: Number((-3 + Math.random() * 12).toFixed(1)),
    todayRevPAR,
    todayRevPARTrend: Number((-4 + Math.random() * 14).toFixed(1)),
    todayRevenue,
    todayRevenueTrend: Number((-6 + Math.random() * 18).toFixed(1)),
    monthRevenue,
    monthBudget,
    monthCompletionRate: Number(((monthRevenue / monthBudget) * 100).toFixed(1))
  };
};

function useDashboard(autoRefresh: boolean = true, refreshInterval: number = 10000) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState<DashboardFilters>({
    dateRange: null,
    roomTypeIds: [],
    channelIds: []
  });
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchData = useCallback(async (isRefresh: boolean = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 400));

    const dashboardData: DashboardData = {
      kpi: generateMockKPI(),
      trend: generateMockTrend(),
      roomTypeOccupancy: generateMockRoomTypeOccupancy(),
      channelContribution: generateMockChannelContribution(),
      recentBookings: generateMockBookings(),
      roomTypes: mockRoomTypes,
      channels: mockChannels
    };

    setData(dashboardData);
    setLastUpdated(new Date());
    setLoading(false);
    setRefreshing(false);
  }, []);

  const refresh = useCallback(() => {
    fetchData(true);
  }, [fetchData]);

  const exportReport = useCallback(() => {
    console.log('Exporting dashboard report with filters:', filters);
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!autoRefresh) return;

    const timer = setInterval(() => {
      fetchData(true);
    }, refreshInterval);

    return () => clearInterval(timer);
  }, [autoRefresh, refreshInterval, fetchData]);

  return {
    data,
    loading,
    refreshing,
    filters,
    setFilters,
    refresh,
    exportReport,
    lastUpdated
  };
}

export default useDashboard;
