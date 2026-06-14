import numeral from 'numeral';

export function formatMoney(amount: number, currency: 'CNY' | 'USD' = 'CNY'): string {
  const symbol = currency === 'CNY' ? '¥' : '$';
  if (isNaN(amount) || !isFinite(amount)) {
    return `${symbol}0.00`;
  }
  return `${symbol}${numeral(amount).format('0,0.00')}`;
}

export function formatMoneyCompact(amount: number, currency: 'CNY' | 'USD' = 'CNY'): string {
  const symbol = currency === 'CNY' ? '¥' : '$';
  if (isNaN(amount) || !isFinite(amount)) {
    return `${symbol}0`;
  }
  return `${symbol}${numeral(amount).format('0,0')}`;
}

export function formatMoneyK(amount: number, currency: 'CNY' | 'USD' = 'CNY'): string {
  const symbol = currency === 'CNY' ? '¥' : '$';
  if (isNaN(amount) || !isFinite(amount)) {
    return `${symbol}0K`;
  }
  if (Math.abs(amount) >= 10000) {
    return `${symbol}${numeral(amount / 10000).format('0.00')}万`;
  }
  return `${symbol}${numeral(amount).format('0,0')}`;
}

export function formatPercent(value: number, decimals = 1): string {
  if (isNaN(value) || !isFinite(value)) {
    return '0%';
  }
  return `${value.toFixed(decimals)}%`;
}

export function formatCurrencyRate(rate: number): string {
  if (isNaN(rate) || !isFinite(rate)) {
    return '0%';
  }
  return `${(rate * 100).toFixed(1)}%`;
}

export function parseMoney(value: string): number {
  const cleaned = value.replace(/[^\d.-]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

export function formatTrend(value: number, suffix = '%'): string {
  if (isNaN(value) || !isFinite(value)) {
    return '0';
  }
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}${suffix}`;
}

export function getTrendColor(value: number, positiveIsGood = true): 'success' | 'danger' | 'default' {
  if (value === 0) return 'default';
  if (positiveIsGood) {
    return value > 0 ? 'success' : 'danger';
  }
  return value > 0 ? 'danger' : 'success';
}
