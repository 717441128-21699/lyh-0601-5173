import { useState } from 'react';
import { DatePicker, Select, Button, Space, Tooltip } from 'antd';
import { Calendar, Hotel, Users, Download, RefreshCw, FilterX } from 'lucide-react';
import type { Dayjs } from 'dayjs';
import type { RoomType, Channel } from '@/types';
import { cn } from '@/lib/utils';

const { RangePicker } = DatePicker;

export interface FilterValues {
  dateRange: [Dayjs, Dayjs] | null;
  roomTypeIds: string[];
  channelIds: string[];
}

interface FilterToolbarProps {
  roomTypes?: RoomType[];
  channels?: Channel[];
  values?: Partial<FilterValues>;
  onChange?: (values: FilterValues) => void;
  onRefresh?: () => void;
  onExport?: () => void;
  refreshing?: boolean;
  className?: string;
}

export default function FilterToolbar({
  roomTypes = [],
  channels = [],
  values,
  onChange,
  onRefresh,
  onExport,
  refreshing = false,
  className
}: FilterToolbarProps) {
  const [localValues, setLocalValues] = useState<FilterValues>({
    dateRange: values?.dateRange ?? null,
    roomTypeIds: values?.roomTypeIds ?? [],
    channelIds: values?.channelIds ?? []
  });

  const handleChange = (patch: Partial<FilterValues>) => {
    const newValues = { ...localValues, ...patch };
    setLocalValues(newValues);
    onChange?.(newValues);
  };

  const handleReset = () => {
    const resetValues: FilterValues = {
      dateRange: null,
      roomTypeIds: [],
      channelIds: []
    };
    setLocalValues(resetValues);
    onChange?.(resetValues);
  };

  const hasActiveFilters = localValues.dateRange !== null ||
    localValues.roomTypeIds.length > 0 ||
    localValues.channelIds.length > 0;

  return (
    <div
      className={cn(
        'bg-panel rounded-xl p-4 border border-slate-700/50 shadow-card',
        className
      )}
    >
      <Space wrap size="large" className="w-full">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary-400" />
          <span className="text-sm text-slate-400 whitespace-nowrap">日期范围</span>
          <RangePicker
            size="middle"
            value={localValues.dateRange}
            onChange={(dates) => handleChange({ dateRange: dates as [Dayjs, Dayjs] | null })}
            className="!bg-slate-800/80"
            popupClassName="!bg-slate-900 !border-slate-700"
            style={{ width: 280 }}
          />
        </div>

        <div className="flex items-center gap-2">
          <Hotel className="w-4 h-4 text-primary-400" />
          <span className="text-sm text-slate-400 whitespace-nowrap">房型</span>
          <Select
            mode="multiple"
            size="middle"
            allowClear
            placeholder="全部房型"
            value={localValues.roomTypeIds}
            onChange={(val) => handleChange({ roomTypeIds: val })}
            options={roomTypes.map(rt => ({ label: rt.name, value: rt.id }))}
            className="min-w-[200px]"
            popupClassName="!bg-slate-900 !border-slate-700"
            maxTagCount={3}
            style={{ minWidth: 200 }}
          />
        </div>

        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-primary-400" />
          <span className="text-sm text-slate-400 whitespace-nowrap">渠道</span>
          <Select
            mode="multiple"
            size="middle"
            allowClear
            placeholder="全部渠道"
            value={localValues.channelIds}
            onChange={(val) => handleChange({ channelIds: val })}
            options={channels.map(ch => ({ label: ch.name, value: ch.id }))}
            popupClassName="!bg-slate-900 !border-slate-700"
            maxTagCount={3}
            style={{ minWidth: 200 }}
          />
        </div>

        <div className="flex-1" />

        <Space size="middle">
          {hasActiveFilters && (
            <Tooltip title="清除筛选">
              <Button
                size="middle"
                icon={<FilterX className="w-4 h-4" />}
                onClick={handleReset}
                className="!bg-slate-800/60 !border-slate-600 !text-slate-300 hover:!bg-slate-700"
              >
                重置
              </Button>
            </Tooltip>
          )}

          <Tooltip title="刷新数据">
            <Button
              size="middle"
              icon={<RefreshCw className={cn('w-4 h-4', refreshing && 'animate-spin')} />}
              onClick={onRefresh}
              loading={refreshing}
              className="!bg-slate-800/60 !border-slate-600 !text-slate-300 hover:!bg-slate-700"
            >
              刷新
            </Button>
          </Tooltip>

          <Button
            size="middle"
            type="primary"
            icon={<Download className="w-4 h-4" />}
            onClick={onExport}
            className="!bg-gradient-to-r !from-gold-500 !to-gold-600 !border-0 hover:!from-gold-600 hover:!to-gold-700 shadow-glow"
          >
            导出报表
          </Button>
        </Space>
      </Space>
    </div>
  );
}
