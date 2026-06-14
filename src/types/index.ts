export type UserRole = 'reception' | 'revenue' | 'finance' | 'general';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  avatar?: string;
  status: 'active' | 'disabled';
  createdAt: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RoomType {
  id: string;
  name: string;
  basePrice: number;
  totalRooms: number;
  area: number;
  bedType: string;
  maxGuests: number;
  floor: string;
  amenities: string[];
  image: string;
  description: string;
  enabled: boolean;
}

export const ROOM_AMENITIES = [
  'wifi', 'breakfast', 'window', 'tv', 'ac',
  'minibar', 'bathtub', 'lounge', 'desk', 'safe',
  'parking', 'kids', 'balcony', 'nosmoke', 'butler'
] as const;

export const AMENITY_LABELS: Record<typeof ROOM_AMENITIES[number], string> = {
  wifi: '高速WiFi',
  breakfast: '含早餐',
  window: '有窗户',
  tv: '智能电视',
  ac: '空调',
  minibar: '迷你吧',
  bathtub: '浴缸',
  lounge: '行政酒廊',
  desk: '办公桌',
  safe: '保险箱',
  parking: '免费停车',
  kids: '儿童设施',
  balcony: '阳台',
  nosmoke: '无烟房',
  butler: '管家服务'
};

export interface RoomStatus {
  date: string;
  roomTypeId: string;
  available: number;
  booked: number;
  occupied: number;
  outOfService: number;
  overbookAllowed: number;
  currentPrice: number;
}

export type BookingStatus = 'pending' | 'confirmed' | 'checkedIn' | 'checkedOut' | 'cancelled' | 'upgraded' | 'downgraded';

export interface OverbookSuggestion {
  type: 'upgrade' | 'downgrade';
  suggestedRoomTypeId: string;
  suggestedRoomTypeName: string;
  priceDifference: number;
  reason: string;
}

export interface Booking {
  id: string;
  orderNo: string;
  customerName: string;
  phone: string;
  roomTypeId: string;
  roomTypeName: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  channel: string;
  channelName: string;
  totalPrice: number;
  unitPrice: number;
  status: BookingStatus;
  createdAt: string;
  isOverbooked?: boolean;
  upgradeSuggestion?: OverbookSuggestion;
}

export type RuleType = 'discount' | 'surcharge';
export type ValueType = 'percentage' | 'fixed';
export type ConditionField = 'occupancyRate' | 'leadTime' | 'dayOfWeek';
export type ConditionOperator = '>' | '<' | '>=' | '<=' | '==' | 'between';

export interface PricingCondition {
  field: ConditionField;
  operator: ConditionOperator;
  value: number | number[];
}

export interface PricingStrategy {
  id: string;
  name: string;
  roomTypeIds: string[];
  channels: string[];
  minNights: number;
  maxNights: number;
  ruleType: RuleType;
  value: number;
  valueType: ValueType;
  startDate: string;
  endDate: string;
  priority: number;
  enabled: boolean;
  conditions?: PricingCondition[];
}

export type ChannelType = 'ota' | 'direct' | 'offline';

export interface Channel {
  id: string;
  name: string;
  code: string;
  type: ChannelType;
  commissionRate: number;
  enabled: boolean;
}

export interface CompetitorPrice {
  date: string;
  hotelName: string;
  roomType: string;
  price: number;
  source: string;
}

export interface ChannelStats {
  revenue: number;
  bookings: number;
}

export interface RoomTypeStat {
  occupancy: number;
  revenue: number;
}

export interface DailyRevenue {
  date: string;
  occupancyRate: number;
  adr: number;
  revpar: number;
  totalRevenue: number;
  roomRevenue: number;
  otherRevenue: number;
  bookingsCount: number;
  budgetRevenue: number;
  channels: Record<string, ChannelStats>;
  roomTypeStats: Record<string, RoomTypeStat>;
}

export interface KPIData {
  todayOccupancy: number;
  todayOccupancyTrend: number;
  monthOccupancy: number;
  todayADR: number;
  todayADRTrend: number;
  todayRevPAR: number;
  todayRevPARTrend: number;
  todayRevenue: number;
  todayRevenueTrend: number;
  monthRevenue: number;
  monthBudget: number;
  monthCompletionRate: number;
}

export interface OccupancyTrendPoint {
  date: string;
  occupancyRate: number;
  adr: number;
  revpar: number;
}

export interface ChannelContribution {
  channelId: string;
  channelName: string;
  revenue: number;
  bookings: number;
  percentage: number;
}

export interface RoomTypeOccupancy {
  roomTypeId: string;
  roomTypeName: string;
  occupancyRate: number;
  available: number;
  booked: number;
  total: number;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface PageParams {
  page: number;
  pageSize: number;
  keyword?: string;
}

export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  reception: '前台',
  revenue: '收益经理',
  finance: '财务',
  general: '总经理',
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: '待确认',
  confirmed: '已确认',
  checkedIn: '已入住',
  checkedOut: '已退房',
  cancelled: '已取消',
  upgraded: '已升级',
  downgraded: '已降级',
};

export const CHANNEL_TYPE_LABELS: Record<ChannelType, string> = {
  ota: 'OTA平台',
  direct: '直连渠道',
  offline: '线下渠道',
};
