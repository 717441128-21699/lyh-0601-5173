import { useMemo } from 'react';
import {
  Card, Tag, Table, Progress
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  DollarSign, Users, TrendingUp, BarChart3, PieChart,
  Hotel, Trophy, Activity
} from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';
import KPICard from '@/components/common/KPICard';
import { roomTypes } from '@/mock/db/roomTypes';
import { channels } from '@/mock/db/channels';

const RevenuePage: React.FC = () => {
  const trendOption = useMemo(() => {
    const dates: string[] = [];
    const actual: number[] = [];
    const budget: number[] = [];
    for (let i = 89; i >= 0; i--) {
      dates.push(dayjs().subtract(i, 'day').format('MM-DD'));
      const base = 80000 + Math.sin(i * 0.15) * 20000 + Math.cos(i * 0.08) * 15000;
      actual.push(Math.round(base + (Math.random() - 0.3) * 10000));
      budget.push(Math.round(90000 + Math.sin(i * 0.1) * 15000));
    }
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: '#334155',
        borderWidth: 1,
        textStyle: { color: '#cbd5e1' },
        formatter: (params: { axisValue: string; seriesName: string; value: number }[]) => {
          let html = `${params[0].axisValue}<br/>`;
          params.forEach(p => {
            html += `${p.seriesName}: ¥${p.value.toLocaleString()}<br/>`;
          });
          return html;
        }
      },
      legend: {
        show: true,
        top: 0,
        right: 0,
        textStyle: { color: '#94a3b8' }
      },
      grid: { left: 60, right: 20, top: 50, bottom: 30 },
      xAxis: {
        type: 'category',
        data: dates,
        axisLabel: { color: '#94a3b8', fontSize: 10, interval: 14 },
        axisLine: { lineStyle: { color: '#334155' } },
        splitLine: { show: true, lineStyle: { color: '#1e293b' } }
      },
      yAxis: {
        type: 'value',
        name: '收入',
        nameTextStyle: { color: '#94a3b8' },
        axisLabel: {
          color: '#94a3b8',
          formatter: (v: number) => v >= 10000 ? `${(v / 10000).toFixed(1)}万` : `${v}`
        },
        axisLine: { lineStyle: { color: '#334155' } },
        splitLine: { lineStyle: { color: '#1e293b' } }
      },
      series: [
        {
          name: '预算',
          type: 'line',
          data: budget,
          smooth: true,
          showSymbol: false,
          lineStyle: { color: '#5a7da8', width: 2, type: 'dashed' },
          itemStyle: { color: '#5a7da8' }
        },
        {
          name: '实际收入',
          type: 'line',
          data: actual,
          smooth: true,
          showSymbol: false,
          lineStyle: { color: '#d4a853', width: 3, shadowBlur: 10, shadowColor: 'rgba(212, 168, 83, 0.4)' },
          itemStyle: { color: '#d4a853' },
          areaStyle: {
            color: {
              type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(212, 168, 83, 0.45)' },
                { offset: 1, color: 'rgba(212, 168, 83, 0.02)' }
              ]
            }
          }
        }
      ]
    };
  }, []);

  const pieOption = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: '#334155',
      borderWidth: 1,
      textStyle: { color: '#cbd5e1' },
      formatter: '{b}: ¥{c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'right',
      top: 'center',
      textStyle: { color: '#94a3b8' },
      itemWidth: 12,
      itemHeight: 12
    },
    series: [{
      type: 'pie',
      radius: ['45%', '72%'],
      center: ['38%', '50%'],
      avoidLabelOverlap: true,
      itemStyle: {
        borderRadius: 8,
        borderColor: '#0f172a',
        borderWidth: 3
      },
      label: {
        show: false
      },
      emphasis: {
        label: {
          show: true,
          color: '#fff',
          fontSize: 14,
          fontWeight: 'bold',
          formatter: '{b}\n{d}%'
        }
      },
      data: [
        { value: 1865000, name: '房费收入', itemStyle: { color: '#d4a853' } },
        { value: 428000, name: '餐饮收入', itemStyle: { color: '#3b82f6' } },
        { value: 156000, name: '会议宴会', itemStyle: { color: '#10b981' } },
        { value: 89000, name: '休闲SPA', itemStyle: { color: '#a855f7' } },
        { value: 52000, name: '其他服务', itemStyle: { color: '#f59e0b' } }
      ]
    }]
  }), []);

  const channelBarOption = useMemo(() => {
    const data = [
      { name: '携程', value: 586000 },
      { name: '美团', value: 412000 },
      { name: '飞猪', value: 298000 },
      { name: 'Booking', value: 215000 },
      { name: '官网', value: 325000 },
      { name: '协议客户', value: 189000 }
    ];
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: '#334155',
        textStyle: { color: '#cbd5e1' },
        formatter: (params: { name: string; value: number }[]) => {
          const p = params[0];
          return `${p.name}<br/>收入: ¥${p.value.toLocaleString()}`;
        }
      },
      grid: { left: 80, right: 30, top: 20, bottom: 30 },
      xAxis: {
        type: 'value',
        axisLabel: {
          color: '#94a3b8',
          formatter: (v: number) => v >= 10000 ? `${(v / 10000).toFixed(0)}万` : `${v}`
        },
        axisLine: { lineStyle: { color: '#334155' } },
        splitLine: { lineStyle: { color: '#1e293b' } }
      },
      yAxis: {
        type: 'category',
        data: data.map(d => d.name).reverse(),
        axisLabel: { color: '#cbd5e1' },
        axisLine: { lineStyle: { color: '#334155' } }
      },
      series: [{
        type: 'bar',
        data: data.map(d => d.value).reverse(),
        barWidth: 18,
        itemStyle: {
          borderRadius: [0, 6, 6, 0],
          color: (params: { dataIndex: number }) => {
            const colors = ['#3b82f6', '#60a5fa', '#10b981', '#a855f7', '#d4a853', '#f59e0b'];
            return colors[params.dataIndex % colors.length];
          }
        },
        label: {
          show: true,
          position: 'right',
          color: '#cbd5e1',
          fontSize: 11,
          formatter: (p: { value: number }) => `¥${(p.value / 10000).toFixed(1)}万`
        }
      }]
    };
  }, []);

  const topRoomData = useMemo(() => (
    roomTypes.map(rt => {
      const revenue = rt.basePrice * rt.totalRooms * 25 * (0.6 + Math.random() * 0.3);
      const occupancy = 60 + Math.random() * 35;
      return {
        key: rt.id,
        rank: 0,
        name: rt.name,
        totalRooms: rt.totalRooms,
        occupancy,
        adr: Math.round(rt.basePrice * (0.9 + Math.random() * 0.3)),
        revenue: Math.round(revenue),
        percentage: 0
      };
    }).sort((a, b) => b.revenue - a.revenue).map((item, i) => ({
      ...item,
      rank: i + 1,
      percentage: Math.round(item.revenue / roomTypes.reduce((acc, r) => acc + r.basePrice * r.totalRooms * 25 * 0.8, 0) * 10000) / 100
    }))
  ), []);

  const rankColors = ['#f0c060', '#cbd5e1', '#c98636', '#94a3b8', '#94a3b8'];

  const topRoomColumns: ColumnsType<typeof topRoomData[number]> = [
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
      width: 70,
      align: 'center',
      render: (r: number) => (
        <div
          className="w-7 h-7 rounded-full mx-auto flex items-center justify-center text-xs font-bold"
          style={{
            backgroundColor: r <= 3 ? 'rgba(212, 168, 83, 0.2)' : 'rgba(148, 163, 184, 0.1)',
            color: rankColors[r - 1],
            border: r <= 3 ? '1px solid rgba(212, 168, 83, 0.4)' : '1px solid #334155'
          }}
        >
          {r <= 3 ? ['🥇', '🥈', '🥉'][r - 1] : r}
        </div>
      )
    },
    {
      title: '房型',
      dataIndex: 'name',
      key: 'name',
      width: 140,
      render: (text: string) => <span className="text-white font-medium">{text}</span>
    },
    {
      title: '总房数',
      dataIndex: 'totalRooms',
      key: 'totalRooms',
      width: 80,
      align: 'center',
      render: (n: number) => <span className="text-slate-300">{n}间</span>
    },
    {
      title: '入住率',
      dataIndex: 'occupancy',
      key: 'occupancy',
      width: 160,
      render: (v: number) => (
        <Progress
          percent={Math.round(v)}
          size="small"
          showInfo
          strokeColor={{ from: '#5a7da8', to: '#d4a853' }}
          trailColor="#1e293b"
          format={p => `${p}%`}
        />
      )
    },
    {
      title: 'ADR',
      dataIndex: 'adr',
      key: 'adr',
      width: 100,
      align: 'right',
      render: (n: number) => <span className="text-slate-300">¥{n}</span>
    },
    {
      title: '月收入',
      dataIndex: 'revenue',
      key: 'revenue',
      width: 140,
      align: 'right',
      render: (n: number) => (
        <span className="text-gold-400 font-bold">¥{(n / 10000).toFixed(2)}万</span>
      )
    },
    {
      title: '占比',
      dataIndex: 'percentage',
      key: 'percentage',
      width: 120,
      align: 'right',
      render: (n: number) => <Tag color="blue" className="!m-0">{n}%</Tag>
    }
  ];

  return (
    <div className="min-h-screen bg-primary-950 p-6 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Activity className="w-7 h-7 text-gold-400" />
            收益分析
          </h1>
          <p className="text-slate-500 mt-1.5">综合收益数据分析与可视化</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-panel rounded-xl border border-slate-700/50 text-sm">
          <span className="text-slate-400">统计周期：</span>
          <span className="text-white font-medium">近90天</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard
          title="当月收入"
          value={2590000}
          prefix="¥"
          trend={12.5}
          icon={DollarSign}
          decimals={0}
        />
        <KPICard
          title="当月入住率"
          value={78.6}
          suffix="%"
          trend={5.2}
          icon={Users}
          decimals={1}
        />
        <KPICard
          title="当月ADR"
          value={518}
          prefix="¥"
          trend={8.3}
          icon={TrendingUp}
          decimals={0}
        />
        <KPICard
          title="当月RevPAR"
          value={407}
          prefix="¥"
          trend={14.1}
          icon={BarChart3}
          decimals={0}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-panel rounded-xl border border-slate-700/50 shadow-card p-5 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-gold-400" />
              收入趋势（实际 vs 预算）
            </h3>
            <span className="text-xs text-slate-500">近90天</span>
          </div>
          <div style={{ height: 360 }}>
            <ReactECharts option={trendOption} style={{ height: '100%' }} />
          </div>
        </div>

        <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-5 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <PieChart className="w-5 h-5 text-gold-400" />
              收入构成
            </h3>
          </div>
          <div style={{ height: 360 }}>
            <ReactECharts option={pieOption} style={{ height: '100%' }} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-panel rounded-xl border border-slate-700/50 shadow-card overflow-hidden animate-slide-up">
          <div className="px-5 py-4 border-b border-slate-700/50 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-gold-400" />
              Top 房型收益排行
            </h3>
            <Tag color="default" className="!m-0">当月</Tag>
          </div>
          <Table
            columns={topRoomColumns}
            dataSource={topRoomData}
            pagination={false}
            size="middle"
            className="revenue-table"
            rowClassName="hover:!bg-slate-800/40"
          />
        </div>

        <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-5 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Hotel className="w-5 h-5 text-gold-400" />
              渠道收益贡献
            </h3>
          </div>
          <div style={{ height: 320 }}>
            <ReactECharts option={channelBarOption} style={{ height: '100%' }} />
          </div>
        </div>
      </div>

      <style>{`
        .revenue-table .ant-table { background: transparent !important; }
        .revenue-table .ant-table-thead > tr > th {
          background: #1e293b !important;
          color: #94a3b8 !important;
          border-bottom: 1px solid #334155 !important;
          font-weight: 600;
        }
        .revenue-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #1e293b !important;
          color: #cbd5e1;
        }
        .revenue-table .ant-table-row:hover > td { background: transparent !important; }
      `}</style>
    </div>
  );
};

export default RevenuePage;
