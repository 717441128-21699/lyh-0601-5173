import { useEffect, useRef, useState } from 'react';
import { LucideIcon } from 'lucide-react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: number;
  unit?: string;
  prefix?: string;
  suffix?: string;
  trend?: number;
  trendLabel?: string;
  icon: LucideIcon;
  alert?: boolean;
  decimals?: number;
  loading?: boolean;
}

function useCountUp(target: number, duration: number = 1500, decimals: number = 0) {
  const [value, setValue] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const startTime = performance.now();
    startTimeRef.current = startTime;
    const startValue = 0;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentValue = startValue + (target - startValue) * easeOutQuart;
      setValue(Number(currentValue.toFixed(decimals)));

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [target, duration, decimals]);

  return value;
}

export default function KPICard({
  title,
  value,
  unit,
  prefix = '',
  suffix = '',
  trend,
  trendLabel = '同比',
  icon: Icon,
  alert = false,
  decimals = 0,
  loading = false
}: KPICardProps) {
  const animatedValue = useCountUp(value, 1500, decimals);
  const isPositive = trend !== undefined && trend >= 0;

  const formatValue = (val: number) => {
    if (val >= 100000000) {
      return (val / 100000000).toFixed(2) + '亿';
    }
    if (val >= 10000) {
      return (val / 10000).toFixed(2) + '万';
    }
    return val.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  };

  return (
    <div
      className={cn(
        'relative bg-panel rounded-xl overflow-hidden transition-all duration-300 hover:shadow-glow',
        alert && 'animate-pulse-slow'
      )}
      style={{
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)'
      }}
    >
      <div className="h-1 bg-gradient-to-r from-gold-400 via-gold-500 to-gold-600" />

      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={cn(
              'p-2.5 rounded-lg',
              alert ? 'bg-danger-500/20' : 'bg-primary-500/20'
            )}>
              <Icon
                className={cn(
                  'w-5 h-5',
                  alert ? 'text-danger-400' : 'text-primary-400'
                )}
              />
            </div>
            <span className="text-sm text-slate-400 font-medium">{title}</span>
          </div>

          {alert && (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-danger-500/15 border border-danger-500/30">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-danger-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-danger-500"></span>
              </span>
              <span className="text-xs text-danger-400 font-medium">告警</span>
            </div>
          )}
        </div>

        <div className="mb-3">
          {loading ? (
            <div className="h-10 w-32 bg-slate-700/50 rounded animate-pulse" />
          ) : (
            <div className="flex items-baseline gap-1">
              {prefix && <span className="text-xl text-slate-400 font-medium">{prefix}</span>}
              <span className={cn(
                'text-4xl font-bold tracking-tight',
                alert ? 'text-danger-400' : 'text-white'
              )}>
                {formatValue(animatedValue)}
              </span>
              {suffix && <span className="text-xl text-slate-400 font-medium">{suffix}</span>}
              {unit && <span className="text-base text-slate-500 ml-1">{unit}</span>}
            </div>
          )}
        </div>

        {trend !== undefined && (
          <div className="flex items-center gap-4 pt-2 border-t border-slate-700/50">
            <div className={cn(
              'flex items-center gap-1 text-sm font-medium',
              isPositive ? 'text-success-400' : 'text-danger-400'
            )}>
              {isPositive ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span>{Math.abs(trend).toFixed(1)}%</span>
            </div>
            <span className="text-xs text-slate-500">{trendLabel}</span>
          </div>
        )}
      </div>
    </div>
  );
}
