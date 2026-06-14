import { useState, useMemo } from 'react';
import {
  Select, DatePicker, Button, Card, Table, Modal, Form, Input, InputNumber,
  message, Tag, Space, Tooltip, Radio
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Eye, Plus, UploadCloud, TrendingUp, Building2, AlertCircle
} from 'lucide-react';
import dayjs from 'dayjs';
import ReactECharts from 'echarts-for-react';
import { roomTypes } from '@/mock/db/roomTypes';
import type { CompetitorPrice } from '@/types';

const { RangePicker } = DatePicker;
const { Option } = Select;

const competitorHotels = [
  { id: 'hotel_a', name: '竞对A · 锦绣国际酒店', color: '#3b82f6' },
  { id: 'hotel_b', name: '竞对B · 城市名人酒店', color: '#60a5fa' },
  { id: 'hotel_c', name: '竞对C · 君悦大酒店', color: '#93c5fd' }
];

interface PriceDiffRow {
  key: string;
  date: string;
  roomType: string;
  myPrice: number;
  priceA: number;
  priceB: number;
  priceC: number;
  avgDiff: number;
  suggestion: string;
  suggestionType: 'up' | 'down' | 'keep';
}

const generatePriceData = () => {
  const dates: string[] = [];
  const myData: number[] = [];
  const compA: number[] = [];
  const compB: number[] = [];
  const compC: number[] = [];
  const basePrice = 450;
  for (let i = 0; i < 14; i++) {
    dates.push(dayjs().add(i, 'day').format('MM-DD'));
    const weekendFactor = [5, 6].includes(dayjs().add(i, 'day').day()) ? 1.15 : 1;
    const wave = Math.sin(i * 0.6) * 30 + 40;
    myData.push(Math.round(basePrice * weekendFactor + wave));
    compA.push(Math.round(basePrice * weekendFactor * 1.05 + Math.sin(i * 0.5) * 25 + 20));
    compB.push(Math.round(basePrice * weekendFactor * 0.98 + Math.cos(i * 0.4) * 28 + 30));
    compC.push(Math.round(basePrice * weekendFactor * 1.02 + Math.sin(i * 0.7) * 32 + 15));
  }
  return { dates, myData, compA, compB, compC };
};

const generateDiffTable = (): PriceDiffRow[] => {
  const rows: PriceDiffRow[] = [];
  const { dates } = generatePriceData();
  const roomTypeList = roomTypes.slice(0, 3);
  for (let di = 0; di < 7; di++) {
    roomTypeList.forEach((rt, ri) => {
      const basePrice = rt.basePrice;
      const weekendFactor = [5, 6].includes(dayjs().add(di, 'day').day()) ? 1.15 : 1;
      const myPrice = Math.round(basePrice * weekendFactor + Math.sin(di * 0.6 + ri) * 20);
      const pA = Math.round(basePrice * weekendFactor * 1.05 + ri * 15 + 20);
      const pB = Math.round(basePrice * weekendFactor * 0.98 + (di - ri) * 12 + 30);
      const pC = Math.round(basePrice * weekendFactor * 1.02 + di * 10 + 15);
      const avgComp = (pA + pB + pC) / 3;
      const avgDiff = Math.round(myPrice - avgComp);
      let suggestion = '保持不变';
      let suggestionType: PriceDiffRow['suggestionType'] = 'keep';
      if (avgDiff > 50) {
        suggestion = `建议下调 ¥${avgDiff - 30}`;
        suggestionType = 'down';
      } else if (avgDiff < -50) {
        suggestion = `建议上调 ¥${Math.abs(avgDiff) - 20}`;
        suggestionType = 'up';
      }
      rows.push({
        key: `${di}-${ri}`,
        date: dates[di],
        roomType: rt.name,
        myPrice,
        priceA: pA,
        priceB: pB,
        priceC: pC,
        avgDiff,
        suggestion,
        suggestionType
      });
    });
  }
  return rows;
};

const CompetitorPage: React.FC = () => {
  const [selectedCompetitors, setSelectedCompetitors] = useState<string[]>(['hotel_a', 'hotel_b', 'hotel_c']);
  const [selectedRoomType, setSelectedRoomType] = useState<string[]>(roomTypes[0].id);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([dayjs(), dayjs().add(13, 'day')]);
  const [entryModalVisible, setEntryModalVisible] = useState(false);
  const [entryForm] = Form.useForm();
  const diffData = useMemo(() => generateDiffTable(), []);
  const chartData = useMemo(() => generatePriceData(), []);

  const chartOption = useMemo(() => {
    const { dates, myData, compA, compB, compC } = chartData;
    const selectedCompData: { name: string; color: string; data: number[] }[] = [];
    if (selectedCompetitors.includes('hotel_a')) selectedCompData.push({ name: competitorHotels[0].name, color: competitorHotels[0].color, data: compA });
    if (selectedCompetitors.includes('hotel_b')) selectedCompData.push({ name: competitorHotels[1].name, color: competitorHotels[1].color, data: compB });
    if (selectedCompetitors.includes('hotel_c')) selectedCompData.push({ name: competitorHotels[2].name, color: competitorHotels[2].color, data: compC });
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: '#334155',
        borderWidth: 1,
        textStyle: { color: '#cbd5e1' }
      },
      legend: {
        show: true,
        top: 0,
        right: 0,
        textStyle: { color: '#94a3b8' },
        itemWidth: 18,
        icon: 'roundRect'
      },
      grid: { left: 50, right: 20, top: 50, bottom: 30 },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: dates,
        axisLabel: { color: '#94a3b8', fontSize: 10 },
        axisLine: { lineStyle: { color: '#334155' } },
        splitLine: { show: true, lineStyle: { color: '#1e293b' } }
      },
      yAxis: {
        type: 'value',
        name: '价格 (¥)',
        nameTextStyle: { color: '#94a3b8' },
        axisLabel: { color: '#94a3b8', formatter: '¥{value}' },
        axisLine: { lineStyle: { color: '#334155' } },
        splitLine: { lineStyle: { color: '#1e293b' } }
      },
      series: [
        {
          name: '本酒店',
          type: 'line',
          data: myData,
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: { color: '#d4a853', width: 4, shadowBlur: 8, shadowColor: 'rgba(212, 168, 83, 0.4)' },
          itemStyle: { color: '#d4a853', borderColor: '#fff', borderWidth: 2 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(212, 168, 83, 0.35)' },
                { offset: 1, color: 'rgba(212, 168, 83, 0.02)' }
              ]
            }
          }
        },
        ...selectedCompData.map(cd => ({
          name: cd.name,
          type: 'line',
          data: cd.data,
          smooth: true,
          symbol: 'circle',
          symbolSize: 5,
          lineStyle: { color: cd.color, width: 2 },
          itemStyle: { color: cd.color, borderColor: '#fff', borderWidth: 1 }
        }))
      ]
    };
  }, [chartData, selectedCompetitors]);

  const diffColumns: ColumnsType<PriceDiffRow> = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      width: 100,
      fixed: 'left',
      render: d => <span className="text-white font-medium">{d}</span>
    },
    {
      title: '房型',
      dataIndex: 'roomType',
      key: 'roomType',
      width: 130
    },
    {
      title: '本店价',
      dataIndex: 'myPrice',
      key: 'myPrice',
      width: 110,
      render: (p: number) => <span className="text-gold-400 font-bold text-lg">¥{p}</span>
    },
    {
      title: `${competitorHotels[0].name.split(' ')[0]}`,
      dataIndex: 'priceA',
      key: 'priceA',
      width: 110,
      render: (p: number, r: any) => {
        const diff = r.myPrice - p;
        return (
          <div className="flex items-center gap-1">
            <span>¥{p}</span>
            {diff !== 0 && (
              <Tag color={diff > 0 ? 'warning' : 'success'} className="!m-0 !text-xs">
                {diff > 0 ? '+' : ''}{diff}
              </Tag>
            )}
          </div>
        );
      }
    },
    {
      title: `${competitorHotels[1].name.split(' ')[0]}`,
      dataIndex: 'priceB',
      key: 'priceB',
      width: 110,
      render: (p: number, r: any) => {
        const diff = r.myPrice - p;
        return (
          <div className="flex items-center gap-1">
            <span>¥{p}</span>
            {diff !== 0 && (
              <Tag color={diff > 0 ? 'warning' : 'success'} className="!m-0 !text-xs">
                {diff > 0 ? '+' : ''}{diff}
              </Tag>
            )}
          </div>
        );
      }
    },
    {
      title: `${competitorHotels[2].name.split(' ')[0]}`,
      dataIndex: 'priceC',
      key: 'priceC',
      width: 110,
      render: (p: number, r: any) => {
        const diff = r.myPrice - p;
        return (
          <div className="flex items-center gap-1">
            <span>¥{p}</span>
            {diff !== 0 && (
              <Tag color={diff > 0 ? 'warning' : 'success'} className="!m-0 !text-xs">
                {diff > 0 ? '+' : ''}{diff}
              </Tag>
            )}
          </div>
        );
      }
    },
    {
      title: '平均差价',
      dataIndex: 'avgDiff',
      key: 'avgDiff',
      width: 110,
      render: (d: number) => (
        <span className={cn(
          'font-semibold',
          d > 0 ? 'text-amber-400' : d < 0 ? 'text-emerald-400' : 'text-slate-300'
        )}>
          {d > 0 ? '+' : ''}¥{d}
        </span>
      )
    },
    {
      title: '建议调价',
      dataIndex: 'suggestion',
      key: 'suggestion',
      width: 140,
      fixed: 'right',
      render: (_s: string, r: any) => {
        const colorMap = {
          up: 'warning',
          down: 'success',
          keep: 'default'
        } as const;
        return (
          <Tag color={colorMap[r.suggestionType]} className="!m-0">
            {r.suggestionType === 'up' && <TrendingUp className="w-3 h-3 inline mr-1" />}
            {r.suggestionType === 'down' && <AlertCircle className="w-3 h-3 inline mr-1" />}
            {r.suggestion}
          </Tag>
        );
      }
    }
  ];

  const handleEntrySubmit = async () => {
    try {
      await entryForm.validateFields();
      message.success('竞对价格录入成功');
      setEntryModalVisible(false);
      entryForm.resetFields();
    } catch {
      /* form error */
    }
  };

  return (
    <div className="min-h-screen bg-primary-950 p-6 space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <Eye className="w-7 h-7 text-gold-400" />
          竞对价格监控
        </h1>
        <p className="text-slate-500 mt-1.5">监控竞品酒店价格，辅助定价决策</p>
      </div>

      <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-5">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400">竞对酒店：</span>
            <Select
              mode="multiple"
              value={selectedCompetitors}
              onChange={setSelectedCompetitors}
              maxTagCount={3}
              style={{ width: 420 }}
              options={competitorHotels.map(h => ({ label: h.name, value: h.id }))}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400">日期范围：</span>
            <RangePicker
              value={dateRange}
              onChange={v => v && setDateRange(v as [dayjs.Dayjs, dayjs.Dayjs])}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400">房型：</span>
            <Select
              value={selectedRoomType}
              onChange={setSelectedRoomType}
              style={{ width: 160 }}
              options={roomTypes.map(r => ({ label: r.name, value: r.id }))}
            />
          </div>
          <div className="ml-auto">
            <Button
              type="primary"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setEntryModalVisible(true)}
              size="large"
            >
              录入竞对价格
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {[
          { label: '本店均价', value: '¥468', comp: '-', color: 'text-gold-400', border: 'border-gold-500/30', bg: 'bg-gold-500/10', icon: Building2 },
          { label: '竞对均价', value: '¥462', comp: '低1.3%', color: 'text-blue-400', border: 'border-blue-500/30', bg: 'bg-blue-500/10', icon: Building2 },
          { label: '价格竞争力', value: '98.7%', comp: '持平', color: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-500/10', icon: TrendingUp },
          { label: '建议调价次数', value: '12 次', comp: '本周', color: 'text-amber-400', border: 'border-amber-500/30', bg: 'bg-amber-500/10', icon: UploadCloud }
        ].map((item, i) => (
          <Card key={i} className={cn('!border', item.border, '!bg-panel')}>
            <div className={cn('flex items-center gap-3 mb-3')}>
              <div className={cn('p-2 rounded-lg', item.bg)}>
                <item.icon className={cn('w-5 h-5', item.color)} />
              </div>
              <span className="text-sm text-slate-400">{item.label}</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className={cn('text-2xl font-bold', item.color)}>{item.value}</span>
              <span className="text-xs text-slate-500">{item.comp}</span>
            </div>
          </Card>
        ))}
      </div>

      <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-gold-400" />
            价格对比趋势
          </h3>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-gold-500" style={{ height: 3, borderRadius: 2 }} />
              本店（金色加粗）
            </span>
            {competitorHotels.map(h => (
              <span key={h.id} className="flex items-center gap-1.5">
                <span className="w-3 h-0.5" style={{ height: 2, background: h.color, borderRadius: 2 }} />
                {h.name.split(' ')[0]}
              </span>
            ))}
          </div>
        </div>
        <div style={{ height: 380 }}>
          <ReactECharts option={chartOption} style={{ height: '100%' }} />
        </div>
      </div>

      <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-700/50 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-gold-400" />
            价格差异明细
          </h3>
          <Tag color="blue" className="!m-0">近7天 × 3房型</Tag>
        </div>
        <Table
          columns={diffColumns}
          dataSource={diffData}
          size="middle"
          pagination={false}
          scroll={{ x: 1000, y: 400 }}
          className="diff-table"
          rowClassName="hover:!bg-slate-800/40"
        />
      </div>

      <Modal
        title={<span className="text-white">录入竞对价格</span>}
        open={entryModalVisible}
        onCancel={() => setEntryModalVisible(false)}
        onOk={handleEntrySubmit}
        okText="保存"
        width={520}
        className="entry-modal"
      >
        <Form form={entryForm} layout="vertical" className="mt-4">
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              label={<span className="text-slate-300">竞对酒店</span>}
              name="hotelId"
              rules={[{ required: true, message: '请选择酒店' }]}
            >
              <Select placeholder="选择酒店">
                {competitorHotels.map(h => (
                  <Option key={h.id} value={h.id}>{h.name}</Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              label={<span className="text-slate-300">房型</span>}
              name="roomTypeId"
              rules={[{ required: true, message: '请选择房型' }]}
            >
              <Select placeholder="选择房型">
                {roomTypes.map(r => (
                  <Option key={r.id} value={r.id}>{r.name}</Option>
                ))}
              </Select>
            </Form.Item>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              label={<span className="text-slate-300">日期</span>}
              name="date"
              rules={[{ required: true, message: '请选择日期' }]}
            >
              <DatePicker className="!w-full" />
            </Form.Item>
            <Form.Item
              label={<span className="text-slate-300">价格 (¥)</span>}
              name="price"
              rules={[{ required: true, message: '请输入价格' }]}
            >
              <InputNumber min={0} className="!w-full" placeholder="请输入价格" />
            </Form.Item>
          </div>
          <Form.Item
            label={<span className="text-slate-300">数据来源</span>}
            name="source"
            rules={[{ required: true }]}
            initialValue="manual"
          >
            <Radio.Group>
              <Radio value="manual">手动录入</Radio>
              <Radio value="crawler">爬虫采集</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            label={<span className="text-slate-300">备注</span>}
            name="remark"
          >
            <Input.TextArea rows={2} placeholder="可选备注信息" className="!bg-slate-800" />
          </Form.Item>
        </Form>
      </Modal>

      <style>{`
        .diff-table .ant-table { background: transparent !important; }
        .diff-table .ant-table-thead > tr > th {
          background: #1e293b !important;
          color: #94a3b8 !important;
          border-bottom: 1px solid #334155 !important;
          font-weight: 600;
        }
        .diff-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #1e293b !important;
          color: #cbd5e1;
        }
        .diff-table .ant-table-row:hover > td { background: transparent !important; }
        .entry-modal .ant-modal-content, .entry-modal .ant-modal-header { background: #0f172a !important; }
        .entry-modal .ant-modal-title { color: white !important; }
        .entry-modal .ant-form-item-label > label { color: #cbd5e1 !important; }
        .entry-modal input, .entry-modal .ant-select-selector, .entry-modal .ant-picker {
          background: #1e293b !important;
          border-color: #334155 !important;
          color: #cbd5e1 !important;
        }
        .ant-btn-primary { background: #d4a853 !important; }
        .ant-btn-primary:hover { background: #c4953b !important; }
      `}</style>
    </div>
  );
};

function cn(...inputs: (string | undefined | false | null)[]) {
  return inputs.filter(Boolean).join(' ');
}

export default CompetitorPage;
