import { useState, useMemo } from 'react';
import {
  Table, Tag, Switch, Button, Input, Select, DatePicker, InputNumber,
  Modal, Form, Card, Space, Tooltip, Popconfirm, message
} from 'antd';
import {
  Tag as TagIcon, Plus, Search, Edit2, Trash2, Eye, Save,
  X, Calendar as CalendarIcon, GripVertical
} from 'lucide-react';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import ReactECharts from 'echarts-for-react';
import type { PricingStrategy } from '@/types';
import { roomTypes } from '@/mock/db/roomTypes';
import { channels } from '@/mock/db/channels';

const { RangePicker } = DatePicker;
const { Option } = Select;

const mockStrategies: PricingStrategy[] = [
  {
    id: 'ps1',
    name: '淡季折扣',
    roomTypeIds: ['rt1', 'rt2'],
    channels: ['ch1', 'ch2', 'ch3'],
    minNights: 1,
    maxNights: 30,
    ruleType: 'discount',
    valueType: 'percentage',
    value: 15,
    startDate: '2025-01-01',
    endDate: '2025-03-31',
    priority: 50,
    enabled: true,
    conditions: [{ field: 'occupancyRate', operator: '<', value: 60 }]
  },
  {
    id: 'ps2',
    name: '长住优惠',
    roomTypeIds: ['rt1', 'rt2', 'rt3', 'rt4'],
    channels: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'],
    minNights: 7,
    maxNights: 30,
    ruleType: 'discount',
    valueType: 'percentage',
    value: 10,
    startDate: '2025-01-01',
    endDate: '2025-12-31',
    priority: 70,
    enabled: true,
    conditions: []
  },
  {
    id: 'ps3',
    name: '周末加价',
    roomTypeIds: ['rt1', 'rt2', 'rt3'],
    channels: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6'],
    minNights: 1,
    maxNights: 30,
    ruleType: 'surcharge',
    valueType: 'percentage',
    value: 20,
    startDate: '2025-01-01',
    endDate: '2025-12-31',
    priority: 60,
    enabled: true,
    conditions: [{ field: 'dayOfWeek', operator: 'between', value: [5, 6] }]
  },
  {
    id: 'ps4',
    name: '提前30天预订',
    roomTypeIds: ['rt3', 'rt4', 'rt5'],
    channels: ['ch1', 'ch4', 'ch5'],
    minNights: 2,
    maxNights: 30,
    ruleType: 'discount',
    valueType: 'percentage',
    value: 8,
    startDate: '2025-01-01',
    endDate: '2025-12-31',
    priority: 65,
    enabled: false,
    conditions: [{ field: 'leadTime', operator: '>=', value: 30 }]
  },
  {
    id: 'ps5',
    name: '节假日加价',
    roomTypeIds: ['rt1', 'rt2', 'rt3', 'rt4', 'rt5'],
    channels: ['ch1', 'ch2', 'ch3', 'ch4', 'ch5'],
    minNights: 2,
    maxNights: 30,
    ruleType: 'surcharge',
    valueType: 'fixed',
    value: 100,
    startDate: '2025-10-01',
    endDate: '2025-10-07',
    priority: 90,
    enabled: true,
    conditions: []
  }
];

function cn(...inputs: (string | undefined | false | null)[]) {
  return inputs.filter(Boolean).join(' ');
}

const PricingPage: React.FC = () => {
  const [strategies, setStrategies] = useState<PricingStrategy[]>(mockStrategies);
  const [searchText, setSearchText] = useState('');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingStrategy, setEditingStrategy] = useState<PricingStrategy | null>(null);
  const [form] = Form.useForm();
  const [previewVisible, setPreviewVisible] = useState(false);
  const [loading] = useState(false);

  const filteredStrategies = useMemo(() => {
    return strategies.filter(s =>
      s.name.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [strategies, searchText]);

  const getRoomTypeNames = (ids: string[]) =>
    ids.map(id => roomTypes.find(r => r.id === id)?.name).filter(Boolean).join('、');
  const getChannelNames = (ids: string[]) =>
    ids.map(id => channels.find(c => c.id === id)?.name).filter(Boolean).join('、');

  const handleToggleEnabled = (id: string, enabled: boolean) => {
    setStrategies(prev => prev.map(s => s.id === id ? { ...s, enabled } : s));
    message.success(enabled ? '策略已启用' : '策略已停用');
  };

  const handleAdd = () => {
    setEditingStrategy(null);
    form.resetFields();
    form.setFieldsValue({
      ruleType: 'discount',
      valueType: 'percentage',
      minNights: 1,
      maxNights: 30,
      priority: 50,
      conditions: []
    });
    setIsEditing(true);
  };

  const handleEdit = (strategy: PricingStrategy) => {
    setEditingStrategy(strategy);
    form.setFieldsValue({
      ...strategy,
      dateRange: [dayjs(strategy.startDate), dayjs(strategy.endDate)]
    });
    setIsEditing(true);
  };

  const handleDelete = (id: string) => {
    setStrategies(prev => prev.filter(s => s.id !== id));
    message.success('删除成功');
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const dateRange = values.dateRange;
      const newStrategy: PricingStrategy = {
        id: editingStrategy?.id || `ps${Date.now()}`,
        name: values.name,
        roomTypeIds: values.roomTypeIds,
        channels: values.channels,
        minNights: values.minNights,
        maxNights: values.maxNights,
        ruleType: values.ruleType,
        valueType: values.valueType,
        value: values.value,
        startDate: dateRange[0].format('YYYY-MM-DD'),
        endDate: dateRange[1].format('YYYY-MM-DD'),
        priority: values.priority,
        enabled: editingStrategy?.enabled ?? true,
        conditions: values.conditions || []
      };
      if (editingStrategy) {
        setStrategies(prev => prev.map(s => s.id === editingStrategy.id ? newStrategy : s));
        message.success('更新成功');
      } else {
        setStrategies(prev => [newStrategy, ...prev]);
        message.success('创建成功');
      }
      setIsEditing(false);
      setEditingStrategy(null);
    } catch {
      /* form validation error */
    }
  };

  const columns: ColumnsType<PricingStrategy> = [
    {
      title: '策略名称',
      dataIndex: 'name',
      key: 'name',
      width: 160,
      render: (text, record) => (
        <div className="flex items-center gap-2">
          <div className={cn(
            'p-1.5 rounded',
            record.ruleType === 'discount' ? 'bg-emerald-500/20' : 'bg-amber-500/20'
          )}>
            <TagIcon className={cn(
              'w-3.5 h-3.5',
              record.ruleType === 'discount' ? 'text-emerald-400' : 'text-amber-400'
            )} />
          </div>
          <span className="text-white font-medium">{text}</span>
        </div>
      )
    },
    {
      title: '适用房型',
      dataIndex: 'roomTypeIds',
      key: 'roomTypeIds',
      width: 180,
      ellipsis: true,
      render: (ids: string[]) => (
        <Tooltip title={getRoomTypeNames(ids)}>
          <span className="text-slate-300 text-sm">{getRoomTypeNames(ids)}</span>
        </Tooltip>
      )
    },
    {
      title: '适用渠道',
      dataIndex: 'channels',
      key: 'channels',
      width: 180,
      ellipsis: true,
      render: (ids: string[]) => (
        <Tooltip title={getChannelNames(ids)}>
          <span className="text-slate-300 text-sm">{getChannelNames(ids)}</span>
        </Tooltip>
      )
    },
    {
      title: '间夜数范围',
      key: 'nights',
      width: 110,
      render: (_v, record) => (
        <span className="text-slate-300 text-sm">{record.minNights} - {record.maxNights}晚</span>
      )
    },
    {
      title: '规则类型',
      key: 'rule',
      width: 100,
      render: (_v, record) => {
        const isDiscount = record.ruleType === 'discount';
        const valueStr = record.valueType === 'percentage' ? `${record.value}%` : `¥${record.value}`;
        return (
          <Tag color={isDiscount ? 'success' : 'warning'} className="!m-0">
            {isDiscount ? '折扣' : '加价'} {valueStr}
          </Tag>
        );
      }
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      render: (p: number) => (
        <span className={cn(
          'font-semibold',
          p >= 80 ? 'text-gold-400' : p >= 50 ? 'text-blue-400' : 'text-slate-300'
        )}>{p}</span>
      )
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      key: 'enabled',
      width: 80,
      render: (enabled: boolean, record) => (
        <Switch
          checked={enabled}
          onChange={(v) => handleToggleEnabled(record.id, v)}
          size="small"
        />
      )
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      fixed: 'right',
      render: (_v, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<Edit2 className="w-3.5 h-3.5" />}
            onClick={() => handleEdit(record)}
            className="!p-0"
          />
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record.id)}>
            <Button
              type="link"
              size="small"
              danger
              icon={<Trash2 className="w-3.5 h-3.5" />}
              className="!p-0"
            />
          </Popconfirm>
        </Space>
      )
    }
  ];

  const calendarHeatmapOption = useMemo(() => {
    const dates = Array.from({ length: 14 }, (_v, i) =>
      dayjs().add(i, 'day').format('MM-DD')
    );
    const data: (string | number)[][] = [];
    const roomTypeList = roomTypes.slice(0, 5);
    roomTypeList.forEach((rt, ri) => {
      dates.forEach((_d, di) => {
        const basePrice = rt.basePrice;
        const variation = Math.sin((di + ri) * 0.7) * 0.3 + 1;
        const price = Math.round(basePrice * variation);
        data.push([di, ri, price]);
      });
    });
    return {
      backgroundColor: 'transparent',
      tooltip: {
        position: 'top',
        formatter: (params: any) => {
          const d = params.data as (string | number)[];
          return `${roomTypeList[d[1] as number].name}<br/>${dates[d[0] as number]}<br/>价格: ¥${d[2]}`;
        }
      },
      grid: { left: 90, right: 20, top: 30, bottom: 40 },
      xAxis: {
        type: 'category',
        data: dates,
        axisLabel: { color: '#94a3b8', fontSize: 10 },
        axisLine: { lineStyle: { color: '#334155' } },
        splitArea: { show: true, areaStyle: { color: ['rgba(30,41,59,0.3)'] } }
      },
      yAxis: {
        type: 'category',
        data: roomTypeList.map(r => r.name),
        axisLabel: { color: '#cbd5e1', fontSize: 11 },
        axisLine: { lineStyle: { color: '#334155' } },
        splitArea: { show: true, areaStyle: { color: ['rgba(30,41,59,0.3)'] } }
      },
      visualMap: {
        min: 300,
        max: 2200,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: 0,
        inRange: {
          color: ['#1e3a5f', '#2f5280', '#5a7da8', '#d4a853', '#f0c060']
        },
        textStyle: { color: '#94a3b8' }
      },
      series: [{
        name: '价格',
        type: 'heatmap',
        data,
        label: {
          show: true,
          color: '#fff',
          fontSize: 10,
          formatter: (params: any) => `¥${(params.data as (string | number)[])[2]}`
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(212, 168, 83, 0.5)'
          }
        }
      }]
    };
  }, []);

  return (
    <div className="min-h-screen bg-primary-950 p-6 space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <TagIcon className="w-7 h-7 text-gold-400" />
          价格策略中心
        </h1>
        <p className="text-slate-500 mt-1.5">配置和管理自动定价策略，支持多维度动态调价</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-700/50 flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1">
                <Input
                  prefix={<Search className="w-4 h-4 text-slate-500" />}
                  placeholder="搜索策略名称..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="!w-64"
                  allowClear
                />
                {selectedRowKeys.length > 0 && (
                  <Tag color="blue" className="!m-0">
                    已选 {selectedRowKeys.length} 项
                  </Tag>
                )}
              </div>
              <Space>
                <Button icon={<Plus className="w-4 h-4" />} onClick={handleAdd} type="primary">
                  新增策略
                </Button>
              </Space>
            </div>
            <Table
              columns={columns}
              dataSource={filteredStrategies}
              rowKey="id"
              loading={loading}
              size="middle"
              scroll={{ x: 1100, y: 480 }}
              pagination={false}
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys
              }}
              className="pricing-table"
              rowClassName="hover:!bg-slate-800/40"
            />
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-5 sticky top-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <GripVertical className="w-5 h-5 text-gold-400" />
                {editingStrategy ? '编辑策略' : isEditing ? '新增策略' : '策略配置'}
              </h3>
              {isEditing && (
                <Button
                  type="text"
                  icon={<X className="w-4 h-4" />}
                  onClick={() => { setIsEditing(false); setEditingStrategy(null); form.resetFields(); }}
                />
              )}
            </div>

            {!isEditing ? (
              <div className="h-[560px] flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-slate-700/50 rounded-xl">
                <TagIcon className="w-16 h-16 opacity-20 mb-4" />
                <p className="text-lg mb-1">请选择或新增策略</p>
                <p className="text-sm">左侧点击编辑或点击上方新增</p>
              </div>
            ) : (
              <Form
                form={form}
                layout="vertical"
                className="pricing-form"
                initialValues={{
                  ruleType: 'discount',
                  valueType: 'percentage',
                  minNights: 1,
                  maxNights: 30,
                  priority: 50,
                  conditions: []
                }}
              >
                <Form.Item
                  label={<span className="text-slate-300">策略名称</span>}
                  name="name"
                  rules={[{ required: true, message: '请输入策略名称' }]}
                >
                  <Input placeholder="例如：周末特惠" className="!bg-slate-800" />
                </Form.Item>

                <div className="grid grid-cols-2 gap-3">
                  <Form.Item
                    label={<span className="text-slate-300">适用房型</span>}
                    name="roomTypeIds"
                    rules={[{ required: true, message: '请选择房型' }]}
                  >
                    <Select
                      mode="multiple"
                      placeholder="选择房型"
                      maxTagCount={2}
                      options={roomTypes.map(r => ({ label: r.name, value: r.id }))}
                    />
                  </Form.Item>
                  <Form.Item
                    label={<span className="text-slate-300">适用渠道</span>}
                    name="channels"
                    rules={[{ required: true, message: '请选择渠道' }]}
                  >
                    <Select
                      mode="multiple"
                      placeholder="选择渠道"
                      maxTagCount={2}
                      options={channels.map(c => ({ label: c.name, value: c.id }))}
                    />
                  </Form.Item>
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <Form.Item
                    label={<span className="text-slate-300">最小间夜</span>}
                    name="minNights"
                    rules={[{ required: true }]}
                    className="!mb-0 !flex-1"
                  >
                    <InputNumber min={1} max={30} className="!w-full" />
                  </Form.Item>
                  <span className="text-slate-400 mt-5">晚 至</span>
                  <Form.Item
                    label={<span className="text-slate-300">最大间夜</span>}
                    name="maxNights"
                    rules={[{ required: true }]}
                    className="!mb-0 !flex-1"
                  >
                    <InputNumber min={1} max={30} className="!w-full" />
                  </Form.Item>
                  <span className="text-slate-400 mt-5">晚</span>
                </div>

                <Form.Item
                  label={<span className="text-slate-300">生效日期</span>}
                  name="dateRange"
                  rules={[{ required: true, message: '请选择日期范围' }]}
                >
                  <RangePicker className="!w-full" />
                </Form.Item>

                <div className="grid grid-cols-3 gap-3 mb-4">
                  <Form.Item
                    label={<span className="text-slate-300">规则类型</span>}
                    name="ruleType"
                    className="!mb-0"
                  >
                    <Select>
                      <Option value="discount">折扣</Option>
                      <Option value="surcharge">加价</Option>
                    </Select>
                  </Form.Item>
                  <Form.Item
                    label={<span className="text-slate-300">计算方式</span>}
                    name="valueType"
                    className="!mb-0"
                  >
                    <Select>
                      <Option value="percentage">百分比</Option>
                      <Option value="fixed">固定金额</Option>
                    </Select>
                  </Form.Item>
                  <Form.Item
                    label={<span className="text-slate-300">数值</span>}
                    name="value"
                    rules={[{ required: true, message: '请输入数值' }]}
                    className="!mb-0"
                  >
                    <InputNumber min={0} className="!w-full" />
                  </Form.Item>
                </div>

                <Form.Item
                  label={<span className="text-slate-300">优先级 (1-100，数字大优先)</span>}
                  name="priority"
                  rules={[{ required: true }]}
                >
                  <InputNumber min={1} max={100} className="!w-full" />
                </Form.Item>

                <Form.List name="conditions">
                  {(fields, { add, remove }) => (
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-slate-300 text-sm font-medium">条件规则组 (AND)</span>
                        <Button type="link" size="small" icon={<Plus className="w-3.5 h-3.5" />} onClick={() => add()}>
                          添加条件
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {fields.map((field) => (
                          <div key={field.key} className="flex items-center gap-2 p-2 bg-slate-800/50 rounded-lg">
                            <span className="text-xs text-slate-500 w-8">IF</span>
                            <Form.Item
                              {...field}
                              name={[field.name, 'field']}
                              className="!mb-0 !flex-1"
                            >
                              <Select
                                size="small"
                                options={[
                                  { label: '入住率', value: 'occupancyRate' },
                                  { label: '提前天数', value: 'leadTime' },
                                  { label: '星期几', value: 'dayOfWeek' }
                                ]}
                              />
                            </Form.Item>
                            <Form.Item
                              {...field}
                              name={[field.name, 'operator']}
                              className="!mb-0 w-20"
                            >
                              <Select
                                size="small"
                                options={[
                                  { label: '>', value: '>' },
                                  { label: '<', value: '<' },
                                  { label: '>=', value: '>=' },
                                  { label: '<=', value: '<=' },
                                  { label: '==', value: '==' },
                                  { label: 'between', value: 'between' }
                                ]}
                              />
                            </Form.Item>
                            <Form.Item
                              {...field}
                              name={[field.name, 'value']}
                              className="!mb-0 !flex-1"
                            >
                              <InputNumber size="small" className="!w-full" />
                            </Form.Item>
                            <Button
                              type="text"
                              danger
                              size="small"
                              icon={<X className="w-3.5 h-3.5" />}
                              onClick={() => remove(field.name)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </Form.List>

                <Space className="w-full" direction="vertical" size="middle">
                  <Button
                    block
                    icon={<Eye className="w-4 h-4" />}
                    onClick={() => setPreviewVisible(true)}
                    className="!bg-slate-800 !border-slate-600 !text-slate-300"
                  >
                    预览效果
                  </Button>
                  <div className="flex gap-3">
                    <Button
                      block
                      icon={<Save className="w-4 h-4" />}
                      type="primary"
                      onClick={handleSave}
                    >
                      保存策略
                    </Button>
                    <Button
                      block
                      onClick={() => { setIsEditing(false); setEditingStrategy(null); form.resetFields(); }}
                    >
                      取消
                    </Button>
                  </div>
                </Space>
              </Form>
            )}
          </div>
        </div>
      </div>

      <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <CalendarIcon className="w-5 h-5 text-gold-400" />
          <h3 className="text-lg font-semibold text-white">未来14天价格预览</h3>
          <span className="text-xs text-slate-500 ml-auto">5种房型 × 14天</span>
        </div>
        <div style={{ height: 320 }}>
          <ReactECharts option={calendarHeatmapOption} style={{ height: '100%' }} />
        </div>
      </div>

      <Modal
        title={<span className="text-white">价格效果预览</span>}
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={null}
        width={640}
        className="preview-modal"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: '场景1', scenario: '标准大床房 · 携程 · 连住2晚 · 入住率50%', base: 399, final: 339, tag: '匹配「淡季折扣」-15%' },
              { label: '场景2', scenario: '豪华大床房 · 官网 · 连住7晚 · 入住率80%', base: 599, final: 539, tag: '匹配「长住优惠」-10%' },
              { label: '场景3', scenario: '标准双床房 · 美团 · 周六入住', base: 429, final: 515, tag: '匹配「周末加价」+20%' },
              { label: '场景4', scenario: '行政套房 · 提前30天 · 连住3晚', base: 899, final: 827, tag: '匹配「提前预订」-8%' }
            ].map((item, i) => (
              <Card key={i} className="!bg-slate-800/50 !border-slate-700">
                <div className="text-xs text-slate-400 mb-1">{item.label}</div>
                <div className="text-sm text-slate-300 mb-3">{item.scenario}</div>
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="text-slate-500 text-sm">¥{item.base}</span>
                  <span className="text-gold-500">→</span>
                  <span className="text-xl font-bold text-gold-400">¥{item.final}</span>
                  <span className="text-xs text-slate-400">/晚</span>
                </div>
                <Tag color="blue" className="!m-0 !text-xs">{item.tag}</Tag>
              </Card>
            ))}
          </div>
        </div>
        <div className="mt-4 p-3 bg-slate-800/50 rounded-lg text-sm text-slate-400">
          * 实际价格以系统实时计算为准，多规则按优先级叠加计算。
        </div>
      </Modal>

      <style>{`
        .pricing-table .ant-table { background: transparent !important; }
        .pricing-table .ant-table-thead > tr > th {
          background: #1e293b !important;
          color: #94a3b8 !important;
          border-bottom: 1px solid #334155 !important;
          font-weight: 600;
        }
        .pricing-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #1e293b !important;
          color: #cbd5e1;
        }
        .pricing-table .ant-table-row:hover > td { background: transparent !important; }
        .pricing-form .ant-form-item-label > label { color: #cbd5e1; }
        .pricing-form input, .pricing-form .ant-select-selector, .pricing-form .ant-picker {
          background: #1e293b !important;
          border-color: #334155 !important;
          color: #cbd5e1 !important;
        }
        .pricing-form input::placeholder { color: #64748b; }
        .pricing-form .ant-select-arrow { color: #94a3b8; }
        .ant-modal-content, .ant-modal-header { background: #0f172a !important; }
        .ant-modal-title { color: white !important; }
        .ant-modal-close { color: #94a3b8 !important; }
        .ant-modal-close:hover { color: white !important; }
        .ant-switch-checked { background: #d4a853 !important; }
        .ant-btn-primary { background: #d4a853 !important; }
        .ant-btn-primary:hover { background: #c4953b !important; }
      `}</style>
    </div>
  );
};

export default PricingPage;
