import dayjs, { Dayjs } from 'dayjs';
import 'dayjs/locale/zh-cn';
import isBetween from 'dayjs/plugin/isBetween';
import weekday from 'dayjs/plugin/weekday';
import isoWeek from 'dayjs/plugin/isoWeek';

dayjs.extend(isBetween);
dayjs.extend(weekday);
dayjs.extend(isoWeek);
dayjs.locale('zh-cn');

export { dayjs };
export type { Dayjs };

export type DateInput = string | number | Date | Dayjs;

export function formatDate(date: DateInput, format = 'YYYY-MM-DD'): string {
  return dayjs(date).format(format);
}

export function formatDateTime(date: DateInput, format = 'YYYY-MM-DD HH:mm:ss'): string {
  return dayjs(date).format(format);
}

export function formatDateShort(date: DateInput): string {
  return dayjs(date).format('MM-DD');
}

export function formatTime(date: DateInput): string {
  return dayjs(date).format('HH:mm');
}

export function formatRelative(date: DateInput): string {
  const d = dayjs(date);
  const now = dayjs();
  const diff = now.diff(d, 'day');

  if (diff === 0) return '今天';
  if (diff === 1) return '昨天';
  if (diff === -1) return '明天';
  if (diff > 1 && diff < 7) return `${diff}天前`;
  if (diff < -1 && diff > -7) return `${Math.abs(diff)}天后`;

  return formatDate(date);
}

export function formatRelativeTime(date: DateInput): string {
  const d = dayjs(date);
  const now = dayjs();
  const diffMinutes = now.diff(d, 'minute');

  if (diffMinutes < 1) return '刚刚';
  if (diffMinutes < 60) return `${diffMinutes}分钟前`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}小时前`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}天前`;

  return formatDateTime(date);
}

export function isToday(date: DateInput): boolean {
  return dayjs(date).isSame(dayjs(), 'day');
}

export function isYesterday(date: DateInput): boolean {
  return dayjs(date).isSame(dayjs().subtract(1, 'day'), 'day');
}

export function isTomorrow(date: DateInput): boolean {
  return dayjs(date).isSame(dayjs().add(1, 'day'), 'day');
}

export function isWeekend(date: DateInput): boolean {
  const day = dayjs(date).day();
  return day === 0 || day === 6;
}

export function isInRange(date: DateInput, start: DateInput, end: DateInput): boolean {
  return dayjs(date).isBetween(start, end, 'day', '[]');
}

export function getDateRange(days: number, endDate: DateInput = dayjs()): { startDate: string; endDate: string } {
  const end = dayjs(endDate);
  const start = end.subtract(days - 1, 'day');
  return {
    startDate: start.format('YYYY-MM-DD'),
    endDate: end.format('YYYY-MM-DD'),
  };
}

export function getMonthRange(year?: number, month?: number): { startDate: string; endDate: string } {
  const base = year && month ? dayjs(`${year}-${String(month).padStart(2, '0')}-01`) : dayjs();
  const start = base.startOf('month');
  const end = base.endOf('month');
  return {
    startDate: start.format('YYYY-MM-DD'),
    endDate: end.format('YYYY-MM-DD'),
  };
}

export function generateDateArray(start: DateInput, end: DateInput): string[] {
  const result: string[] = [];
  let current = dayjs(start);
  const last = dayjs(end);

  while (current.isBefore(last) || current.isSame(last, 'day')) {
    result.push(current.format('YYYY-MM-DD'));
    current = current.add(1, 'day');
  }

  return result;
}

export function calculateNights(checkIn: DateInput, checkOut: DateInput): number {
  const nights = dayjs(checkOut).diff(dayjs(checkIn), 'day');
  return Math.max(0, nights);
}

export function getDayOfWeek(date: DateInput): number {
  return dayjs(date).day();
}

export function getDayOfWeekLabel(date: DateInput): string {
  const labels = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return labels[getDayOfWeek(date)];
}

export function getLeadTime(checkIn: DateInput): number {
  return dayjs(checkIn).diff(dayjs(), 'day');
}
