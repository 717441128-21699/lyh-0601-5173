import { useState, useMemo } from 'react';
import {
  Tabs, Card, Tag, Switch, Button, Space, Tooltip, Empty,
  Table, message, Drawer, Form, Input, Select, InputNumber, DatePicker
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  FileSliders, Percent, Plus, ArrowUpDown, GripVertical,
  Edit2, Clock, ListOrdered, Sparkles
} from 'lucide-react';
import dayjs from 'dayjs';

const { TabPane } = Tabs;
const { RangePicker } = DatePicker;

interface RuleTemplate {
  id: string;
  name: string;
  category: 'discount' | 'surcharge' | 'longstay' | 'weekend';
  scenario: string;
  value: number;
  valueType: 'percentage' | 'fixed';
  saveAmount: string;
  enabled: boolean;
  priority: number;
  days: string;
}

interface MatchLog {
  id: string;
  time: string;
  orderNo: string;
  ruleName: string;
  basePrice: number;
  finalPrice: number;
  roomType: string;
  channel: string;
}

const initialRules: RuleTemplate[] = [
  {
    id: 'r1', name: '连住3晚95折', category: 'longstay',
    scenario: '适用于连住≥3晚订单', value: 5, valueType: 'percentage',
    saveAmount: '最高省¥180', enabled: true, priority: 1, days: '≥3晚'
  },
  {
    id: 'r2', name: '连住7晚9折', category: 'longstay',
    scenario: '适用于连住≥7晚订单', value: 10, valueType: 'percentage',
    saveAmount: '最高省¥560', enabled: true, priority: 2, days: '≥7晚'
  },
  {
    id: 'r3', name: '连住14晚85折', category: 'longstay',
    scenario: '适用于连住≥14晚订单', value: 15, valueType: 'percentage',
    saveAmount: '最高省¥1,680', enabled: false, priority: 3, days: '≥14晚'
  },
  {
    id: 'r4', name: '提前30天预订92折', category: 'discount',
    scenario: '提前≥30天预订享折扣', value: 8, valueType: 'percentage',
    saveAmount: '最高省¥120', enabled: true, priority: 4, days: '≥30天'
  },
  {
    id: 'r5', name: '提前15天预订95折', category: 'discount',
    scenario: '提前≥15天预订享折扣', value: 5, valueType: 'percentage',
    saveAmount: '最高省¥80', enabled: true, priority: 5, days: '≥15天'
  },
  {
    id: 'r6', name: '提前7天预订98折', category: 'discount',
    scenario: '提前≥7天预订享折扣', value: 2, valueType: 'percentage',
    saveAmount: '最高省¥30', enabled: true, priority: 6, days: '≥7天'
  },
  {
    id: 'r7', name: '周末上浮15%', category: 'weekend',
    scenario: '周五/周六入住加价', value: 15, valueType: 'percentage',
    saveAmount: '每间晚多¥80', enabled: true, priority: 7, days: '周五六'
  },
  {
    id: 'r8', name: '节假日上浮25%', category: 'weekend',
    scenario: '法定节假日入住加价', value: 25, valueType: 'percentage',
    saveAmount: '每间晚多¥150', enabled: true, priority: 8, days: '节假日'
  },
  {
    id: 'r9', name: '旺季加价¥80', category: 'surcharge',
    scenario: '旺季(6-8月)固定加价', value: 80, valueType: 'fixed',
    saveAmount: '每间晚多¥80', enabled: true, priority: 9, days: '6-8月'
  },
  {
    id: 'r10', name: '入住率>85%加价10%', category: 'surcharge',
    scenario: '当日入住率超阈值加价', value: 10, valueType: 'percentage',
    saveAmount: '每间晚多¥60', enabled: false, priority: 10, days: '动态'
  },
  {
    id: 'r11', name: '最后3间房加价5%', category: 'surcharge',
    scenario: '剩余房间紧张时加价', value: 5, valueType: 'percentage',
    saveAmount: '每间晚多¥30', enabled: true, priority: 11, days: '动态'
  },
  {
    id: 'r12', name: '会员专属折扣8%', category: 'discount',
    scenario: '酒店会员预订专享', value: 8, valueType: 'percentage',
    saveAmount: '最高省¥100', enabled: true, priority: 12, days: '全时段'
  }
];

const initialMatchLogs: MatchLog[] = [
  { id: '1', time: '14:32:18', orderNo: 'BK20250615001', ruleName: '周末上浮15%', basePrice: 429, finalPrice: 493, roomType: '标准双床房', channel: '携程' },
  { id: '2', time: '14:28:05', orderNo: 'BK20250615002', ruleName: '连住3晚95折', basePrice: 399, finalPrice: 379, roomType: '标准大床房', channel: '美团' },
  { id: '3', time: '14:15:42', orderNo: 'BK20250615003', ruleName: '提前30天预订92折', basePrice: 899, finalPrice: 827, roomType: '行政套房', channel: 'Booking.com' },
  { id: '4', time: '13:58:11', orderNo: 'BK20250615004', ruleName: '周末上浮15%', basePrice: 599, finalPrice: 689, roomType: '豪华大床房', channel: '飞猪' },
  { id: '5', time: '13:42:33', orderNo: 'BK20250615005', ruleName: '会员专属折扣8%', basePrice: 599, finalPrice: 551, roomType: '豪华大床房', channel: '官网直销' },
  { id: '6', time: '13:20:19', orderNo: 'BK20250615006', ruleName: '连住7晚9折', basePrice: 429, finalPrice: 386, roomType: '标准双床房', channel: '协议客户' },
  { id: '7', time: '12:55:08', orderNo: 'BK20250615007', ruleName: '旺季加价¥80', basePrice: 399, finalPrice: 479, roomType: '标准大床房', channel: '携程' },
  { id: '8', time: '12:30:47', orderNo: 'BK20250615008', ruleName: '最后3间房加价5%', basePrice: 1999, finalPrice: 2099, roomType: '总统套房', channel: '携程' }
];

const categoryColors: Record<string, { bg: string; text: string; tag: string }> = {
  discount: { bg: 'bg-emerald-500/10 border-emerald-500/30', text: 'text-emerald-400', tag: 'success' },
  surcharge: { bg: 'bg-amber-500/10 border-amber-500/30', text: 'text-amber-400', tag: 'warning' },
  longstay: { bg: 'bg-blue-500/10 border-blue-500/30', text: 'text-blue-400', tag: 'blue' },
  weekend: { bg: 'bg-purple-500/10 border-purple-500/30', text: 'text-purple-400', tag: 'purple' }
};

const categoryIcons: Record<string, React.ReactNode> = {
  discount: <Percent className="w-5 h-5" />,
  surcharge: <ArrowUpDown className="w-5 h-5" />,
  longstay: <ListOrdered className="w-5 h-5" />,
  weekend: <Clock className="w-5 h-5" />
};

const PricingRulesPage: React.FC = () => {
  const [rules, setRules] = useState<RuleTemplate[]>(initialRules);
  const [activeTab, setActiveTab] = useState('all');
  const [matchLogs] = useState<MatchLog[]>(initialMatchLogs);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [editingRule, setEditingRule] = useState<RuleTemplate | null>(null);
  const [form] = Form.useForm();
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const filteredRules = useMemo(() => {
    if (activeTab === 'all') return rules;
    return rules.filter(r => r.category === activeTab);
  }, [rules, activeTab]);

  const stats = useMemo(() => ({
    total: rules.length,
    enabled: rules.filter(r => r.enabled).length,
    discount: rules.filter(r => r.category === 'discount' || r.category === 'longstay').length,
    surcharge: rules.filter(r => r.category === 'surcharge' || r.category === 'weekend').length
  }), [rules]);

  const handleToggleEnabled = (id: string, enabled: boolean) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled } : r));
    message.success(enabled ? '规则已启用' : '规则已停用');
  };

  const handleEdit = (rule: RuleTemplate) => {
    setEditingRule(rule);
    form.setFieldsValue(rule);
    setDrawerVisible(true);
  };

  const handleAdd = () => {
    setEditingRule(null);
    form.resetFields();
    form.setFieldsValue({
      category: activeTab === 'all' ? 'discount' : activeTab,
      valueType: 'percentage',
      enabled: true,
      priority: rules.length + 1
    });
    setDrawerVisible(true);
  };

  const handleSaveRule = async () => {
    try {
      const values = await form.validateFields();
      if (editingRule) {
        setRules(prev => prev.map(r => r.id === editingRule.id ? { ...r, ...values } : r));
        message.success('规则已更新');
      } else {
        const newRule: RuleTemplate = {
          id: `r${Date.now()}`,
          ...values,
          scenario: '自定义规则',
          saveAmount: values.valueType === 'percentage' ? `约¥${Math.round(values.value * 5)}` : `¥${values.value}`
        };
        setRules(prev => [...prev, newRule]);
        message.success('规则已创建');
      }
      setDrawerVisible(false);
    } catch {
      /* form error */
    }
  };

  const handleDragStart = (id: string) => {
    setDraggingId(id);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggingId || draggingId === targetId) return;
    setRules(prev => {
      const list = [...prev];
      const dragIdx = list.findIndex(r => r.id === draggingId);
      const targetIdx = list.findIndex(r => r.id === targetId);
      const [removed] = list.splice(dragIdx, 1);
      list.splice(targetIdx, 0, removed);
      return list.map((r, i) => ({ ...r, priority: i + 1 }));
    });
  };

  const handleDragEnd = () => setDraggingId(null);

  const logColumns: ColumnsType<MatchLog> = [
    {
      title: '时间',
      dataIndex: 'time',
      key: 'time',
      width: 80,
      render: t => <span className="text-slate-400 text-sm font-mono">{t}</span>
    },
    {
      title: '订单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 150,
      render: t => <span className="text-primary-300 text-sm font-mono">{t}</span>
    },
    {
      title: '匹配规则',
      dataIndex: 'ruleName',
      key: 'ruleName',
      width: 160,
      render: t => <Tag color="blue" className="!m-0 !text-xs">{t}</Tag>
    },
    {
      title: '房型',
      dataIndex: 'roomType',
      key: 'roomType',
      width: 120,
      render: t => <span className="text-slate-300 text-sm">{t}</span>
    },
    {
      title: '渠道',
      dataIndex: 'channel',
      key: 'channel',
      width: 100,
      render: t => <span className="text-slate-400 text-sm">{t}</span>
    },
    {
      title: '价格变化',
      key: 'price',
      width: 180,
      render: (_, r) => (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-500">¥{r.basePrice}</span>
          <span className="text-gold-500">→</span>
          <span className={cn('font-semibold', r.finalPrice > r.basePrice ? 'text-amber-400' : 'text-emerald-400')}>¥{r.finalPrice}</span>
          {r.finalPrice !== r.basePrice && (
            <Tag color={r.finalPrice > r.basePrice ? 'warning' : 'success'} className="!m-0 !text-xs">
              {r.finalPrice > r.basePrice ? '+' : ''}{r.finalPrice - r.basePrice}
            </Tag>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-primary-950 p-6 space-y-5 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <FileSliders className="w-7 h-7 text-gold-400" />
            折扣加价规则
          </h1>
          <p className="text-slate-500 mt-1.5">预设规则模板库，支持拖拽调整优先级</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-4 px-4 py-2 bg-panel rounded-xl border border-slate-700/50">
            <div className="text-center">
              <div className="text-xs text-slate-500">总规则</div>
              <div className="text-xl font-bold text-white">{stats.total}</div>
            </div>
            <div className="w-px h-10 bg-slate-700" />
            <div className="text-center">
              <div className="text-xs text-slate-500">已启用</div>
              <div className="text-xl font-bold text-gold-400">{stats.enabled}</div>
            </div>
            <div className="w-px h-10 bg-slate-700" />
            <div className="text-center">
              <div className="text-xs text-slate-500">折扣类</div>
              <div className="text-xl font-bold text-emerald-400">{stats.discount}</div>
            </div>
            <div className="w-px h-10 bg-slate-700" />
            <div className="text-center">
              <div className="text-xs text-slate-500">加价类</div>
              <div className="text-xl font-bold text-amber-400">{stats.surcharge}</div>
            </div>
          </div>
          <Button
            type="primary"
            icon={<Plus className="w-4 h-4" />}
            onClick={handleAdd}
            size="large"
          >
            新增规则
          </Button>
        </div>
      </div>

      <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-700/50 flex items-center gap-3">
          <GripVertical className="w-4 h-4 text-slate-500" />
          <span className="text-sm text-slate-400">提示：拖拽卡片可调整规则优先级（数字小优先匹配）</span>
        </div>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          className="rules-tabs px-5 pt-3"
          items={[
            { key: 'all', label: `全部规则 (${rules.length})` },
            { key: 'discount', label: `折扣规则 (${rules.filter(r => r.category === 'discount').length})` },
            { key: 'surcharge', label: `加价规则 (${rules.filter(r => r.category === 'surcharge').length})` },
            { key: 'longstay', label: `长住优惠 (${rules.filter(r => r.category === 'longstay').length})` },
            { key: 'weekend', label: `周末特价 (${rules.filter(r => r.category === 'weekend').length})` }
          ]}
        />

        <div className="p-5 pt-2">
          {filteredRules.length === 0 ? (
            <Empty
              description="暂无规则"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              className="py-16"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredRules.map((rule, index) => {
                const colors = categoryColors[rule.category];
                const isDiscount = rule.category === 'discount' || rule.category === 'longstay';
                return (
                  <div
                    key={rule.id}
                    draggable
                    onDragStart={() => handleDragStart(rule.id)}
                    onDragOver={(e) => handleDragOver(e, rule.id)}
                    onDragEnd={handleDragEnd}
                    className={cn(
                      'group relative rounded-xl border transition-all duration-200 cursor-move',
                      'hover:shadow-glow hover:-translate-y-1',
                      draggingId === rule.id ? 'opacity-50 scale-95' : '',
                      colors.bg
                    )}
                  >
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="w-6 h-6 rounded-full bg-slate-800/80 flex items-center justify-center text-xs text-slate-400 font-mono">
                        {rule.priority}
                      </span>
                      <Tag color={colors.tag as any} className="!m-0 !text-xs">
                        {isDiscount ? '折扣' : '加价'}
                      </Tag>
                    </div>
                    <div className="absolute top-3 right-3 flex items-center gap-2">
                      <Tooltip title="编辑">
                        <Button
                          type="text"
                          size="small"
                          icon={<Edit2 className="w-3.5 h-3.5" />}
                          onClick={() => handleEdit(rule)}
                          className="!p-0 text-slate-500 hover:!text-white"
                        />
                      </Tooltip>
                      <Switch
                        size="small"
                        checked={rule.enabled}
                        onChange={(v) => handleToggleEnabled(rule.id, v)}
                      />
                    </div>

                    <div className="pt-14 pb-5 px-5">
                      <div className={cn('flex items-center gap-2 mb-3', colors.text)}>
                        {categoryIcons[rule.category]}
                        <h3 className="text-base font-semibold text-white">{rule.name}</h3>
                      </div>
                      <p className="text-xs text-slate-400 mb-4 min-h-[32px]">{rule.scenario}</p>

                      <div className="flex items-end justify-between mb-4">
                        <div>
                          <div className="text-xs text-slate-500 mb-1">优惠幅度</div>
                          <div className={cn('text-2xl font-bold', colors.text)}>
                            {isDiscount ? '-' : '+'}
                            {rule.value}
                            <span className="text-sm ml-0.5">{rule.valueType === 'percentage' ? '%' : '元'}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-slate-500 mb-1">示例</div>
                          <div className="text-sm text-slate-300">{rule.saveAmount}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-700/30">
                        <Tag className="!m-0 !bg-slate-800/60 !border-slate-600 !text-slate-300 !text-xs">
                          {rule.days}
                        </Tag>
                        <span className="text-xs text-slate-500">优先级 #{rule.priority}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-700/50 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-gold-400" />
            规则匹配日志
            <Tag color="default" className="!m-0 ml-2">最近24小时</Tag>
          </h3>
          <Button type="link" className="!p-0">查看全部日志</Button>
        </div>
        <Table
          columns={logColumns}
          dataSource={matchLogs}
          rowKey="id"
          size="middle"
          pagination={false}
          scroll={{ x: 800, y: 300 }}
          className="logs-table"
          rowClassName="hover:!bg-slate-800/40"
        />
      </div>

      <Drawer
        title={editingRule ? '编辑规则' : '新增规则'}
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        width={480}
        className="rules-drawer"
        footer={
          <div className="flex justify-end gap-3">
            <Button onClick={() => setDrawerVisible(false)}>取消</Button>
            <Button type="primary" onClick={handleSaveRule}>保存</Button>
          </div>
        }
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            label={<span className="text-slate-300">规则名称</span>}
            name="name"
            rules={[{ required: true, message: '请输入规则名称' }]}
          >
            <Input placeholder="例如：旺季特别加价" className="!bg-slate-800" />
          </Form.Item>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              label={<span className="text-slate-300">规则分类</span>}
              name="category"
              rules={[{ required: true }]}
            >
              <Select options={[
                { label: '折扣规则', value: 'discount' },
                { label: '加价规则', value: 'surcharge' },
                { label: '长住优惠', value: 'longstay' },
                { label: '周末/节假日', value: 'weekend' }
              ]} />
            </Form.Item>
            <Form.Item
              label={<span className="text-slate-300">优先级</span>}
              name="priority"
              rules={[{ required: true }]}
            >
              <InputNumber min={1} className="!w-full" />
            </Form.Item>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              label={<span className="text-slate-300">计算方式</span>}
              name="valueType"
              rules={[{ required: true }]}
            >
              <Select options={[
                { label: '百分比', value: 'percentage' },
                { label: '固定金额', value: 'fixed' }
              ]} />
            </Form.Item>
            <Form.Item
              label={<span className="text-slate-300">数值</span>}
              name="value"
              rules={[{ required: true }]}
            >
              <InputNumber min={0} className="!w-full" />
            </Form.Item>
          </div>
          <Form.Item
            label={<span className="text-slate-300">适用条件描述</span>}
            name="scenario"
          >
            <Input placeholder="例如：提前15天预订" className="!bg-slate-800" />
          </Form.Item>
          <Form.Item
            label={<span className="text-slate-300">适用日期范围</span>}
            name="dateRange"
          >
            <RangePicker className="!w-full" />
          </Form.Item>
          <Form.Item
            label={<span className="text-slate-300">启用状态</span>}
            name="enabled"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Drawer>

      <style>{`
        .rules-tabs .ant-tabs-nav { margin-bottom: 0 !important; }
        .rules-tabs .ant-tabs-tab { color: #94a3b8 !important; }
        .rules-tabs .ant-tabs-tab-active { color: #d4a853 !important; }
        .rules-tabs .ant-tabs-ink-bar { background: #d4a853 !important; }
        .logs-table .ant-table { background: transparent !important; }
        .logs-table .ant-table-thead > tr > th {
          background: #1e293b !important;
          color: #94a3b8 !important;
          border-bottom: 1px solid #334155 !important;
          font-weight: 600;
        }
        .logs-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #1e293b !important;
          color: #cbd5e1;
        }
        .logs-table .ant-table-row:hover > td { background: transparent !important; }
        .rules-drawer .ant-drawer-header { background: #0f172a !important; border-bottom: 1px solid #334155; }
        .rules-drawer .ant-drawer-title { color: white !important; }
        .rules-drawer .ant-drawer-body { background: #0f172a !important; }
        .rules-drawer .ant-drawer-footer { background: #0f172a !important; border-top: 1px solid #334155; }
        .rules-drawer .ant-form-item-label > label { color: #cbd5e1 !important; }
        .rules-drawer input, .rules-drawer .ant-select-selector, .rules-drawer .ant-picker {
          background: #1e293b !important;
          border-color: #334155 !important;
          color: #cbd5e1 !important;
        }
        .ant-switch-checked { background: #d4a853 !important; }
        .ant-btn-primary { background: #d4a853 !important; }
        .ant-btn-primary:hover { background: #c4953b !important; }
      `}</style>
    </div>
  );
};

function cn(...inputs: (string | undefined | false | null)[]) {
  return inputs.filter(Boolean).join(' ');
}

export default PricingRulesPage;
