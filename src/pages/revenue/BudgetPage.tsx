import { useState, useMemo } from 'react';
import {
  Segmented, Button, Table, Tag, Modal, Form, InputNumber, Space, Drawer, Card
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  BarChart3, Edit3, Save, Calendar, Target, TrendingUp, AlertCircle, CheckCircle
} from 'lucide-react';
import ReactECharts from 'echarts-for-react';

interface BudgetRow {
  key: string;
  month: string;
  budget: number;
  actual: number;
  diff: number;
  rate: number;
  yoy: number;
  status: 'excellent' | 'good' | 'warning' | 'danger';
}

const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

const BudgetPage: React.FC = () => {
  const [timeRange, setTimeRange] = useState<string>('month');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editForm] = Form.useForm();
  const [budgetData, setBudgetData] = useState<BudgetRow[]>(() => {
    const baseBudgets = [220, 200, 250, 260, 280, 290, 320, 330, 300, 280, 270, 310];
    const actuals = [258, 205, 275, 252, 298, 295, 345, 356, 312, 0, 0, 0];
    const yoyRates = [12.5, 8.3, 15.6, 6.2, 18.1, 9.5, 14.2, 16.8, 11.3, 0, 0, 0];
    return months.map((m, i) => {
      const budget = baseBudgets[i];
      const actual = actuals[i];
      const diff = actual - budget;
      const rate = actual > 0 ? (actual / budget) * 100 : 0;
      let status: BudgetRow['status'] = 'good';
      if (rate >= 105) status = 'excellent';
      else if (rate >= 95) status = 'good';
      else if (rate >= 80) status = 'warning';
      else if (actual > 0) status = 'danger';
      else status = 'good';
      return {
        key: `m_${i}`,
        month: m,
        budget: budget * 10000,
        actual: actual * 10000,
        diff: diff * 10000,
        rate,
        yoy: yoyRates[i],
        status
      };
    });
  });

  const chartOption = useMemo(() => {
    const monthsToShow = timeRange === 'month' ? months.slice(0, 6) : months;
    const dataToShow = timeRange === 'month' ? budgetData.slice(0, 6) : budgetData;
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: '#334155',
        borderWidth: 1,
        textStyle: { color: '#cbd5e1' },
        formatter: (params: { name: string; seriesName: string; value: number }[]) => {
          const budget = params.find(p => p.seriesName === '预算')?.value || 0;
          const actual = params.find(p => p.seriesName === '实际')?.value || 0;
          const rate = budget > 0 ? ((actual / budget) * 100).toFixed(1) : 0;
          return `${params[0].name}<br/>
            预算: ¥${(budget).toLocaleString()}<br/>
            实际: ¥${(actual).toLocaleString()}<br/>
            完成率: ${rate}%`;
        }
      },
      legend: {
        show: true,
        top: 0,
        right: 0,
        textStyle: { color: '#94a3b8' },
        itemWidth: 16
      },
      grid: { left: 60, right: 30, top: 60, bottom: 40 },
      xAxis: {
        type: 'category',
        data: monthsToShow,
        axisLabel: { color: '#cbd5e1' },
        axisLine: { lineStyle: { color: '#334155' } }
      },
      yAxis: {
        type: 'value',
        name: '收入 (万)',
        nameTextStyle: { color: '#94a3b8' },
        axisLabel: { color: '#94a3b8' },
        axisLine: { lineStyle: { color: '#334155' } },
        splitLine: { lineStyle: { color: '#1e293b' } }
      },
      series: [
        {
          name: '预算',
          type: 'bar',
          data: dataToShow.map(r => r.budget / 10000),
          barWidth: 22,
          itemStyle: {
            color: 'transparent',
            borderColor: '#5a7da8',
            borderWidth: 2,
            borderRadius: [4, 4, 0, 0]
          },
          label: {
            show: true,
            position: 'top',
            color: '#94a3b8',
            fontSize: 10,
            formatter: (p: { value: number }) => `${p.value}万`
          }
        },
        {
          name: '实际',
          type: 'bar',
          data: dataToShow.map(r => r.actual > 0 ? r.actual / 10000 : null),
          barWidth: 22,
          itemStyle: {
            borderRadius: [4, 4, 0, 0],
            color: (params: { dataIndex: number }) => {
              const d = dataToShow[params.dataIndex];
              if (d.rate >= 105) return {
                type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [{ offset: 0, color: '#f0c060' }, { offset: 1, color: '#d4a853' }]
              };
              if (d.rate >= 95) return {
                type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [{ offset: 0, color: '#10b981' }, { offset: 1, color: '#059669' }]
              };
              if (d.rate >= 80) return {
                type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [{ offset: 0, color: '#f59e0b' }, { offset: 1, color: '#d97706' }]
              };
              return {
                type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [{ offset: 0, color: '#ef4444' }, { offset: 1, color: '#dc2626' }]
              };
            }
          },
          label: {
            show: true,
            position: 'top',
            color: '#fff',
            fontSize: 11,
            fontWeight: 'bold',
            formatter: (params: { dataIndex: number; value: number }) => {
              const d = dataToShow[params.dataIndex];
              return params.value ? `${d.rate.toFixed(0)}%` : '-';
            }
          }
        }
      ]
    };
  }, [budgetData, timeRange]);

  const columns: ColumnsType<BudgetRow> = [
    {
      title: '月份',
      dataIndex: 'month',
      key: 'month',
      width: 100,
      fixed: 'left',
      render: m => <span className="text-white font-semibold">{m}</span>
    },
    {
      title: '预算收入',
      dataIndex: 'budget',
      key: 'budget',
      width: 150,
      align: 'right',
      render: (n: number) => <span className="text-slate-300">¥{(n / 10000).toFixed(2)}万</span>
    },
    {
      title: '实际收入',
      dataIndex: 'actual',
      key: 'actual',
      width: 150,
      align: 'right',
      render: (n: number) => n > 0
        ? <span className="text-gold-400 font-bold">¥{(n / 10000).toFixed(2)}万</span>
        : <span className="text-slate-600">待统计</span>
    },
    {
      title: '差额',
      dataIndex: 'diff',
      key: 'diff',
      width: 150,
      align: 'right',
      render: (n: number, r) => r.actual > 0 ? (
        <span className={cn('font-medium', n >= 0 ? 'text-emerald-400' : 'text-danger-400')}>
          {n >= 0 ? '+' : ''}¥{(Math.abs(n) / 10000).toFixed(2)}万
        </span>
      ) : <span className="text-slate-600">-</span>
    },
    {
      title: '完成率',
      dataIndex: 'rate',
      key: 'rate',
      width: 200,
      render: (v: number, r) => r.actual > 0 ? (
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2 bg-slate-700/50 rounded-full overflow-hidden min-w-[80px]">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.min(v, 120)}%`,
                background: v >= 105
                  ? 'linear-gradient(90deg,#d4a853,#f0c060)'
                  : v >= 95
                  ? 'linear-gradient(90deg,#10b981,#34d399)'
                  : v >= 80
                  ? 'linear-gradient(90deg,#f59e0b,#fbbf24)'
                  : 'linear-gradient(90deg,#ef4444,#f87171)'
              }}
            />
          </div>
          <span className={cn(
            'font-bold w-14 text-right',
            v >= 105 ? 'text-gold-400' : v >= 95 ? 'text-emerald-400' : v >= 80 ? 'text-warning-400' : 'text-danger-400'
          )}>
            {v.toFixed(1)}%
          </span>
        </div>
      ) : <span className="text-slate-600">-</span>
    },
    {
      title: '同比去年',
      dataIndex: 'yoy',
      key: 'yoy',
      width: 120,
      align: 'right',
      render: (n: number, r) => r.actual > 0 ? (
        <span className={cn(n >= 0 ? 'text-emerald-400' : 'text-danger-400')}>
          {n >= 0 ? '↑' : '↓'} {Math.abs(n).toFixed(1)}%
        </span>
      ) : <span className="text-slate-600">-</span>
    },
    {
      title: '状态',
      key: 'status',
      width: 110,
      fixed: 'right',
      render: (_, r) => {
        const map = {
          excellent: { color: 'gold', text: '优秀', icon: CheckCircle },
          good: { color: 'success', text: '达标', icon: CheckCircle },
          warning: { color: 'warning', text: '警示', icon: AlertCircle },
          danger: { color: 'error', text: '滞后', icon: AlertCircle }
        };
        const cfg = map[r.status];
        const Icon = cfg.icon;
        return r.actual > 0 ? (
          <Tag color={cfg.color as any} className="!m-0">
            <Icon className="w-3 h-3 inline mr-1" />
            {cfg.text}
          </Tag>
        ) : <Tag className="!m-0 !bg-slate-700/50">未开始</Tag>;
      }
    }
  ];

  const summary = useMemo(() => {
    const done = budgetData.filter(r => r.actual > 0);
    const totalBudget = done.reduce((a, b) => a + b.budget, 0);
    const totalActual = done.reduce((a, b) => a + b.actual, 0);
    const overallRate = totalBudget > 0 ? (totalActual / totalBudget) * 100 : 0;
    const avgYoy = done.length ? done.reduce((a, b) => a + b.yoy, 0) / done.length : 0;
    return { totalBudget, totalActual, overallRate, avgYoy, count: done.length };
  }, [budgetData]);

  return (
    <div className="min-h-screen bg-primary-950 p-6 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <BarChart3 className="w-7 h-7 text-gold-400" />
            预算对比分析
          </h1>
          <p className="text-slate-500 mt-1.5">实际营收与预算目标对比分析</p>
        </div>
        <div className="flex items-center gap-3">
          <Segmented
            value={timeRange}
            onChange={v => setTimeRange(v as string)}
            options={[
              { label: '按月', value: 'month' },
              { label: '按季', value: 'quarter' },
              { label: '按年', value: 'year' }
            ]}
          />
          <Button
            type="primary"
            icon={<Edit3 className="w-4 h-4" />}
            onClick={() => {
              editForm.setFieldsValue({
                budgets: budgetData.map(r => r.budget / 10000)
              });
              setEditModalVisible(true);
            }}
          >
            编辑预算
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="!bg-panel !border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-400">统计月份</span>
          </div>
          <div className="text-3xl font-bold text-white">{summary.count}</div>
          <div className="text-xs text-slate-500 mt-1">已统计月份数</div>
        </Card>
        <Card className="!bg-panel !border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-slate-400">累计预算</span>
          </div>
          <div className="text-3xl font-bold text-blue-400">¥{(summary.totalBudget / 10000).toFixed(0)}万</div>
          <div className="text-xs text-slate-500 mt-1">¥{summary.totalBudget.toLocaleString()}</div>
        </Card>
        <Card className="!bg-panel !border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-gold-400" />
            <span className="text-sm text-slate-400">累计实际</span>
          </div>
          <div className="text-3xl font-bold text-gold-400">¥{(summary.totalActual / 10000).toFixed(0)}万</div>
          <div className="text-xs text-emerald-400 mt-1">↑ {summary.avgYoy.toFixed(1)}% 同比</div>
        </Card>
        <Card className="!bg-panel !border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span className="text-sm text-slate-400">综合完成率</span>
          </div>
          <div className={cn(
            'text-3xl font-bold',
            summary.overallRate >= 105 ? 'text-gold-400' : summary.overallRate >= 95 ? 'text-emerald-400' : 'text-warning-400'
          )}>
            {summary.overallRate.toFixed(1)}%
          </div>
          <div className="mt-1 h-1.5 bg-slate-700/50 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-gold-400 to-gold-500"
              style={{ width: `${Math.min(summary.overallRate, 100)}%` }}
            />
          </div>
        </Card>
      </div>

      <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-gold-400" />
            预算 vs 实际完成情况
          </h3>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded border-2 border-blue-400" />
              预算（边框）
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded bg-gradient-to-b from-gold-400 to-gold-500" />
              实际（填充）
            </span>
            <span className="text-slate-400">柱顶标签 = 完成率</span>
          </div>
        </div>
        <div style={{ height: 400 }}>
          <ReactECharts option={chartOption} style={{ height: '100%' }} />
        </div>
      </div>

      <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-700/50 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-gold-400" />
            预算完成详情
          </h3>
        </div>
        <Table
          columns={columns}
          dataSource={budgetData}
          pagination={false}
          size="middle"
          scroll={{ x: 1000 }}
          className="budget-table"
          rowClassName="hover:!bg-slate-800/40"
        />
      </div>

      <Drawer
        title={<span className="text-white">编辑年度预算</span>}
        open={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        width={520}
        className="budget-drawer"
        footer={
          <div className="flex justify-end gap-3">
            <Button onClick={() => setEditModalVisible(false)}>取消</Button>
            <Button type="primary" icon={<Save className="w-4 h-4" />} onClick={() => {
              const values = editForm.getFieldsValue();
              message.success('预算已更新');
              setEditModalVisible(false);
            }}>
              保存
            </Button>
          </div>
        }
      >
        <Form form={editForm} layout="vertical" className="mt-4">
          <div className="grid grid-cols-2 gap-3">
            {months.map((m, i) => (
              <Form.Item
                key={m}
                label={<span className="text-slate-300 text-sm">{m} (万)</span>}
                name={['budgets', i]}
              >
                <InputNumber min={0} className="!w-full" step={10} precision={0} />
              </Form.Item>
            ))}
          </div>
        </Form>
      </Drawer>

      <style>{`
        .budget-table .ant-table { background: transparent !important; }
        .budget-table .ant-table-thead > tr > th {
          background: #1e293b !important;
          color: #94a3b8 !important;
          border-bottom: 1px solid #334155 !important;
          font-weight: 600;
        }
        .budget-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #1e293b !important;
          color: #cbd5e1;
        }
        .budget-table .ant-table-row:hover > td { background: transparent !important; }
        .budget-drawer .ant-drawer-header { background: #0f172a !important; border-bottom: 1px solid #334155; }
        .budget-drawer .ant-drawer-title { color: white !important; }
        .budget-drawer .ant-drawer-body { background: #0f172a !important; }
        .budget-drawer .ant-drawer-footer { background: #0f172a !important; border-top: 1px solid #334155; }
        .budget-drawer .ant-form-item-label > label { color: #cbd5e1 !important; }
        .budget-drawer input { background: #1e293b !important; border-color: #334155 !important; color: #cbd5e1 !important; }
        .ant-btn-primary { background: #d4a853 !important; }
        .ant-btn-primary:hover { background: #c4953b !important; }
      `}</style>
    </div>
  );
};

function cn(...inputs: (string | undefined | false | null)[]) {
  return inputs.filter(Boolean).join(' ');
}

export default BudgetPage;
