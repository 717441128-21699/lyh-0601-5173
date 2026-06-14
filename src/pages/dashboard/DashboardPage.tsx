import { useMemo } from 'react';
import { Table, Tag, Tooltip } from 'antd';
import {
  Hotel,
  DollarSign,
  TrendingUp,
  Users,
  Clock,
  AlertTriangle
} from 'lucide-react';
import dayjs from 'dayjs';

import useDashboard from '@/hooks/useDashboard';
import type { FilterValues } from '@/components/common/FilterToolbar';
import FilterToolbar from '@/components/common/FilterToolbar';
import KPICard from '@/components/common/KPICard';
import OccupancyBarChart from '@/components/charts/OccupancyBarChart';
import TrendLineChart from '@/components/charts/TrendLineChart';
import ChannelPieChart from '@/components/charts/ChannelPieChart';
import BudgetGaugeChart from '@/components/charts/BudgetGaugeChart';
import { BOOKING_STATUS_LABELS, type Booking } from '@/types';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  pending: 'warning',
  confirmed: 'processing',
  checkedIn: 'success',
  checkedOut: 'default',
  cancelled: 'error',
  upgraded: 'gold',
  downgraded: 'cyan'
};

export default function DashboardPage() {
  const {
    data,
    loading,
    refreshing,
    filters,
    setFilters,
    refresh,
    exportReport,
    lastUpdated
  } = useDashboard(true, 10000);

  const handleFilterChange = (values: FilterValues) => {
    setFilters({
      dateRange: values.dateRange,
      roomTypeIds: values.roomTypeIds,
      channelIds: values.channelIds
    });
  };

  const bookingColumns = useMemo(() => [
    {
      title: '订单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 160,
      fixed: 'left' as const,
      render: (text: string, record: Booking) => (
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm text-primary-300">{text}</span>
          {record.isOverbooked && (
            <Tooltip title="超售订单">
              <AlertTriangle className="w-4 h-4 text-warning-400" />
            </Tooltip>
          )}
        </div>
      )
    },
    {
      title: '客户姓名',
      dataIndex: 'customerName',
      key: 'customerName',
      width: 100
    },
    {
      title: '房型',
      dataIndex: 'roomTypeName',
      key: 'roomTypeName',
      width: 130,
      render: (text: string) => (
        <span className="text-slate-300">{text}</span>
      )
    },
    {
      title: '入住/离店',
      key: 'dates',
      width: 200,
      render: (_: unknown, record: Booking) => (
        <div className="text-sm">
          <div className="text-success-400">
            {dayjs(record.checkInDate).format('MM-DD')}
            <span className="text-slate-500 mx-1">→</span>
            <span className="text-danger-400">
              {dayjs(record.checkOutDate).format('MM-DD')}
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {record.nights} 晚
          </div>
        </div>
      )
    },
    {
      title: '渠道',
      dataIndex: 'channelName',
      key: 'channelName',
      width: 110,
      render: (text: string) => (
        <span className="text-slate-400 text-sm">{text}</span>
      )
    },
    {
      title: '金额',
      key: 'price',
      width: 140,
      align: 'right' as const,
      render: (_: unknown, record: Booking) => (
        <div className="text-right">
          <div className="text-gold-400 font-semibold">
            ¥{record.totalPrice.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500">
            ¥{record.unitPrice}/晚
          </div>
        </div>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      fixed: 'right' as const,
      render: (status: string) => {
        const color = statusColors[status] || 'default';
        return (
          <Tag
            color={color === 'gold' ? '#d4a853' : color}
            className="!m-0 !text-xs !px-3 !py-1"
          >
            {BOOKING_STATUS_LABELS[status as keyof typeof BOOKING_STATUS_LABELS]}
          </Tag>
        );
      }
    }
  ], []);

  const isOccupancyAlert = data?.kpi.todayOccupancy !== undefined && data.kpi.todayOccupancy < 50;
  const isBudgetAlert = data?.kpi.monthCompletionRate !== undefined && data.kpi.monthCompletionRate < 40;

  return (
    <div className="min-h-screen bg-primary-950 p-6">
      <div className="max-w-[1920px] mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-3">
              <Hotel className="w-7 h-7 text-gold-400" />
              经营数据大屏
            </h1>
            <div className="flex items-center gap-4 mt-1.5">
              <span className="text-sm text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                数据更新：{dayjs(lastUpdated).format('HH:mm:ss')}
              </span>
              <span className="text-sm text-slate-600">每10秒自动刷新</span>
            </div>
          </div>
        </div>

        <FilterToolbar
          roomTypes={data?.roomTypes ?? []}
          channels={data?.channels ?? []}
          values={{
            dateRange: filters.dateRange,
            roomTypeIds: filters.roomTypeIds,
            channelIds: filters.channelIds
          }}
          onChange={handleFilterChange}
          onRefresh={refresh}
          onExport={exportReport}
          refreshing={refreshing}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 animate-slide-up">
          <KPICard
            title="当日入住率"
            value={data?.kpi.todayOccupancy ?? 0}
            suffix="%"
            trend={data?.kpi.todayOccupancyTrend}
            icon={Users}
            alert={isOccupancyAlert}
            decimals={1}
            loading={loading}
          />
          <KPICard
            title="当日平均房价 ADR"
            value={data?.kpi.todayADR ?? 0}
            prefix="¥"
            trend={data?.kpi.todayADRTrend}
            icon={DollarSign}
            loading={loading}
          />
          <KPICard
            title="当日 RevPAR"
            value={data?.kpi.todayRevPAR ?? 0}
            prefix="¥"
            trend={data?.kpi.todayRevPARTrend}
            icon={TrendingUp}
            loading={loading}
          />
          <KPICard
            title="当日营业收入"
            value={data?.kpi.todayRevenue ?? 0}
            prefix="¥"
            trend={data?.kpi.todayRevenueTrend}
            icon={DollarSign}
            loading={loading}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-panel rounded-xl p-5 border border-slate-700/50 shadow-card animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary-400" />
                近30天经营趋势
              </h3>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  入住率%
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-gold-500" />
                  ADR ¥
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  RevPAR ¥
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-0.5 bg-amber-500" style={{ borderStyle: 'dashed' }} />
                  预算线
                </span>
              </div>
            </div>
            <div className="h-[360px]">
              <TrendLineChart
                data={data?.trend ?? []}
                loading={loading}
              />
            </div>
          </div>

          <div className="space-y-5">
            <div className="bg-panel rounded-xl p-5 border border-slate-700/50 shadow-card animate-fade-in">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <DollarSign className={cn(
                    'w-5 h-5',
                    isBudgetAlert ? 'text-danger-400' : 'text-gold-400'
                  )} />
                  月度预算完成
                </h3>
                {isBudgetAlert && (
                  <Tag color="error" className="!m-0 animate-pulse-slow">
                    进度滞后
                  </Tag>
                )}
              </div>
              <div className="h-[200px]">
                <BudgetGaugeChart
                  completionRate={data?.kpi.monthCompletionRate ?? 0}
                  monthRevenue={data?.kpi.monthRevenue}
                  monthBudget={data?.kpi.monthBudget}
                  loading={loading}
                />
              </div>
            </div>

            <div className="bg-panel rounded-xl p-5 border border-slate-700/50 shadow-card animate-fade-in">
              <h3 className="text-sm text-slate-400 mb-3">本月累计收入</h3>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-gold-400">
                  ¥{((data?.kpi.monthRevenue ?? 0) / 10000).toFixed(2)}
                </span>
                <span className="text-lg text-slate-500">万</span>
              </div>
              <div className="mt-3 h-2 bg-slate-700/50 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: `${Math.min(data?.kpi.monthCompletionRate ?? 0, 100)}%`,
                    background: 'linear-gradient(90deg, #d4a853, #f0c060)'
                  }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-slate-500">
                <span>目标 ¥{((data?.kpi.monthBudget ?? 0) / 10000).toFixed(0)}万</span>
                <span>还差 ¥{(((data?.kpi.monthBudget ?? 0) - (data?.kpi.monthRevenue ?? 0)) / 10000).toFixed(2)}万</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-panel rounded-xl p-5 border border-slate-700/50 shadow-card animate-slide-up">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
              <Hotel className="w-5 h-5 text-teal-400" />
              各房型入住率
            </h3>
            <div className="h-[340px]">
              <OccupancyBarChart
                data={data?.roomTypeOccupancy ?? []}
                loading={loading}
                onRoomTypeClick={(id) => console.log('Room type clicked:', id)}
              />
            </div>
          </div>

          <div className="bg-panel rounded-xl p-5 border border-slate-700/50 shadow-card animate-slide-up">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-blue-400" />
              渠道贡献分析
            </h3>
            <div className="h-[340px]">
              <ChannelPieChart
                data={data?.channelContribution ?? []}
                loading={loading}
                onChannelClick={(id) => console.log('Channel clicked:', id)}
              />
            </div>
          </div>
        </div>

        <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card overflow-hidden animate-slide-up">
          <div className="px-5 py-4 border-b border-slate-700/50 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary-400" />
              最新预订
              <Tag color="blue" className="!m-0 ml-2">
                共 {data?.recentBookings?.length ?? 0} 条
              </Tag>
            </h3>
          </div>
          <Table
            columns={bookingColumns}
            dataSource={data?.recentBookings ?? []}
            rowKey="id"
            loading={loading}
            size="middle"
            scroll={{ x: 1000, y: 380 }}
            pagination={false}
            className="!bg-transparent dashboard-table"
            rowClassName="hover:!bg-slate-800/40"
          />
        </div>
      </div>

      <style>{`
        .dashboard-table .ant-table {
          background: transparent !important;
        }
        .dashboard-table .ant-table-thead > tr > th {
          background: #1e293b !important;
          color: #94a3b8 !important;
          border-bottom: 1px solid #334155 !important;
          font-weight: 600;
        }
        .dashboard-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #1e293b !important;
          color: #cbd5e1;
        }
        .dashboard-table .ant-table-row:hover > td {
          background: transparent !important;
        }
        .dashboard-table .ant-table-placeholder {
          background: transparent !important;
        }
      `}</style>
    </div>
  );
}
