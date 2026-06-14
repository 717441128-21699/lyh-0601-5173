import { useState } from 'react';
import {
  Button, Tag, Switch, Tooltip, Modal, Form, Input, InputNumber,
  Select, Avatar, Empty, Popconfirm, message, Drawer
} from 'antd';
import {
  Network, Plus, Edit2, Trash2, Globe, Building2, Users,
  Percent as PercentIcon, TrendingUp, Plane, CreditCard, MessageCircle
} from 'lucide-react';
import type { Channel, ChannelType } from '@/types';
import { CHANNEL_TYPE_LABELS } from '@/types';

const initialChannels: Channel[] = [
  { id: 'ch1', name: '携程', code: 'CTRIP', type: 'ota', commissionRate: 0.15, enabled: true },
  { id: 'ch2', name: '美团', code: 'MEITUAN', type: 'ota', commissionRate: 0.12, enabled: true },
  { id: 'ch3', name: '飞猪', code: 'FLIGGY', type: 'ota', commissionRate: 0.13, enabled: true },
  { id: 'ch4', name: 'Booking.com', code: 'BOOKING', type: 'ota', commissionRate: 0.18, enabled: true },
  { id: 'ch5', name: 'Agoda', code: 'AGODA', type: 'ota', commissionRate: 0.17, enabled: false },
  { id: 'ch6', name: 'Expedia', code: 'EXPEDIA', type: 'ota', commissionRate: 0.2, enabled: false },
  { id: 'ch7', name: '官网直销', code: 'OFFICIAL', type: 'direct', commissionRate: 0, enabled: true },
  { id: 'ch8', name: '微信小程序', code: 'WECHAT', type: 'direct', commissionRate: 0.006, enabled: true },
  { id: 'ch9', name: 'APP预订', code: 'APP', type: 'direct', commissionRate: 0, enabled: true },
  { id: 'ch10', name: '协议客户', code: 'CONTRACT', type: 'offline', commissionRate: 0.05, enabled: true },
  { id: 'ch11', name: '旅行社', code: 'AGENCY', type: 'offline', commissionRate: 0.1, enabled: true },
  { id: 'ch12', name: '前台散客', code: 'WALKIN', type: 'offline', commissionRate: 0, enabled: true }
];

const typeConfig: Record<ChannelType, {
  color: string; bg: string; tag: string; border: string; icon: typeof Globe;
}> = {
  ota: {
    color: '#3b82f6', bg: 'bg-blue-500/15', tag: 'blue',
    border: 'border-blue-500/30', icon: Globe
  },
  direct: {
    color: '#10b981', bg: 'bg-emerald-500/15', tag: 'success',
    border: 'border-emerald-500/30', icon: Building2
  },
  offline: {
    color: '#a855f7', bg: 'bg-purple-500/15', tag: 'purple',
    border: 'border-purple-500/30', icon: Users
  }
};

const channelIconMap: Record<string, typeof Globe> = {
  CTRIP: Globe, MEITUAN: MessageCircle, FLIGGY: Plane, BOOKING: Globe,
  AGODA: Globe, EXPEDIA: Globe, OFFICIAL: Building2, WECHAT: MessageCircle,
  APP: CreditCard, CONTRACT: Building2, AGENCY: Users, WALKIN: Users
};

const ChannelPage: React.FC = () => {
  const [channels, setChannels] = useState<Channel[]>(initialChannels);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [editingChannel, setEditingChannel] = useState<Channel | null>(null);
  const [channelForm] = Form.useForm();

  const handleAdd = () => {
    setEditingChannel(null);
    channelForm.resetFields();
    channelForm.setFieldsValue({
      type: 'ota',
      commissionRate: 0.15,
      enabled: true
    });
    setDrawerVisible(true);
  };

  const handleEdit = (channel: Channel) => {
    setEditingChannel(channel);
    channelForm.setFieldsValue({
      ...channel,
      commissionRate: channel.commissionRate * 100
    });
    setDrawerVisible(true);
  };

  const handleSave = async () => {
    try {
      const values = await channelForm.validateFields();
      const commission = values.commissionRate / 100;
      if (editingChannel) {
        setChannels(prev => prev.map(c =>
          c.id === editingChannel.id
            ? { ...c, ...values, commissionRate: commission }
            : c
        ));
        message.success('渠道信息已更新');
      } else {
        const newChannel: Channel = {
          id: `ch${Date.now()}`,
          name: values.name,
          code: values.code,
          type: values.type,
          commissionRate: commission,
          enabled: values.enabled
        };
        setChannels(prev => [newChannel, ...prev]);
        message.success('渠道已创建');
      }
      setDrawerVisible(false);
    } catch {
      /* form error */
    }
  };

  const handleDelete = (id: string) => {
    setChannels(prev => prev.filter(c => c.id !== id));
    message.success('渠道已删除');
  };

  const handleToggle = (id: string, checked: boolean) => {
    setChannels(prev => prev.map(c =>
      c.id === id ? { ...c, enabled: checked } : c
    ));
    message.success(checked ? '渠道已启用' : '渠道已停用');
  };

  const stats = {
    total: channels.length,
    enabled: channels.filter(c => c.enabled).length,
    ota: channels.filter(c => c.type === 'ota').length,
    direct: channels.filter(c => c.type === 'direct').length,
    offline: channels.filter(c => c.type === 'offline').length,
    avgCommission: channels.length
      ? (channels.reduce((a, b) => a + b.commissionRate, 0) / channels.length * 100).toFixed(1)
      : '0'
  };

  return (
    <div className="min-h-screen bg-primary-950 p-6 space-y-5 animate-fade-in">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Network className="w-7 h-7 text-gold-400" />
            渠道管理
          </h1>
          <p className="text-slate-500 mt-1.5">管理OTA、直连、线下等销售渠道</p>
        </div>
        <Button
          type="primary"
          icon={<Plus className="w-4 h-4" />}
          onClick={handleAdd}
          size="large"
        >
          新增渠道
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: '总渠道', value: stats.total, color: 'text-white', icon: Network, border: 'border-slate-600/30', bg: 'bg-slate-500/10' },
          { label: '已启用', value: stats.enabled, color: 'text-emerald-400', icon: TrendingUp, border: 'border-emerald-500/30', bg: 'bg-emerald-500/10' },
          { label: 'OTA平台', value: stats.ota, color: 'text-blue-400', icon: Globe, border: 'border-blue-500/30', bg: 'bg-blue-500/10' },
          { label: '直连渠道', value: stats.direct, color: 'text-emerald-400', icon: Building2, border: 'border-emerald-500/30', bg: 'bg-emerald-500/10' },
          { label: '线下渠道', value: stats.offline, color: 'text-purple-400', icon: Users, border: 'border-purple-500/30', bg: 'bg-purple-500/10' },
          { label: '平均佣金', value: `${stats.avgCommission}%`, color: 'text-gold-400', icon: PercentIcon, border: 'border-gold-500/30', bg: 'bg-gold-500/10' }
        ].map((item, i) => (
          <div
            key={i}
            className={cn(
              'rounded-xl p-4 border bg-panel transition hover:shadow-lg',
              item.border
            )}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={cn('p-1.5 rounded-lg', item.bg)}>
                <item.icon className={cn('w-4 h-4', item.color)} />
              </div>
              <span className="text-xs text-slate-500">{item.label}</span>
            </div>
            <div className={cn('text-2xl font-bold', item.color)}>{item.value}</div>
          </div>
        ))}
      </div>

      {channels.length === 0 ? (
        <Empty
          description="暂无渠道数据"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          className="py-20"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {channels.map(channel => {
            const cfg = typeConfig[channel.type];
            const IconComp = channelIconMap[channel.code] || cfg.icon;
            const revenue = Math.round(300000 + Math.random() * 800000);
            const orders = Math.round(80 + Math.random() * 200);
            return (
              <div
                key={channel.id}
                className={cn(
                  'group relative rounded-xl border transition-all duration-300',
                  'bg-panel hover:shadow-glow hover:-translate-y-1 overflow-hidden',
                  channel.enabled ? cfg.border : 'border-slate-700/50 opacity-60'
                )}
              >
                <div
                  className="h-1.5 w-full"
                  style={{
                    background: channel.enabled
                      ? `linear-gradient(90deg, ${cfg.color}, ${cfg.color}88)`
                      : '#475569'
                  }}
                />

                <div className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar
                        size={48}
                        className={cn('!flex items-center justify-center', cfg.bg)}
                        style={{
                          border: `2px solid ${cfg.color}50`,
                          backgroundColor: channel.enabled ? undefined : '#1e293b'
                        }}
                        icon={<IconComp className="w-5 h-5" style={{ color: channel.enabled ? cfg.color : '#64748b' }} />}
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-semibold text-white">{channel.name}</h3>
                        </div>
                        <div className="text-xs text-slate-500 font-mono mt-0.5">{channel.code}</div>
                      </div>
                    </div>
                    <Switch
                      size="small"
                      checked={channel.enabled}
                      onChange={(c) => handleToggle(channel.id, c)}
                    />
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                    <Tag
                      color={cfg.tag as any}
                      className="!m-0 !text-xs !px-2.5"
                    >
                      {CHANNEL_TYPE_LABELS[channel.type]}
                    </Tag>
                    <Tag className="!m-0 !bg-slate-700/50 !border-slate-600 !text-slate-300 !text-xs">
                      佣金 {channel.commissionRate === 0 ? '免佣' : `${(channel.commissionRate * 100).toFixed(1)}%`}
                    </Tag>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4 py-3 border-y border-slate-700/30">
                    <div>
                      <div className="text-xs text-slate-500 mb-1">月营收</div>
                      <div className="text-gold-400 font-bold">
                        ¥{(revenue / 10000).toFixed(1)}万
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 mb-1">订单量</div>
                      <div className="text-blue-400 font-bold">{orders} 单</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1">
                    <Tooltip title="编辑">
                      <Button
                        type="text"
                        size="small"
                        icon={<Edit2 className="w-4 h-4" />}
                        onClick={() => handleEdit(channel)}
                        className="!text-slate-400 hover:!text-white hover:!bg-slate-700/50"
                      />
                    </Tooltip>
                    <Popconfirm
                      title="确定删除该渠道？"
                      onConfirm={() => handleDelete(channel.id)}
                    >
                      <Button
                        type="text"
                        size="small"
                        danger
                        icon={<Trash2 className="w-4 h-4" />}
                        className="hover:!bg-danger-500/10"
                      />
                    </Popconfirm>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Drawer
        title={
          <span className="text-white flex items-center gap-2">
            <Network className="w-5 h-5 text-gold-400" />
            {editingChannel ? '编辑渠道' : '新增渠道'}
          </span>
        }
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        width={440}
        className="channel-drawer"
        footer={
          <div className="flex justify-end gap-3">
            <Button onClick={() => setDrawerVisible(false)}>取消</Button>
            <Button type="primary" onClick={handleSave}>保存</Button>
          </div>
        }
      >
        <Form form={channelForm} layout="vertical" className="mt-4">
          <Form.Item
            label={<span className="text-slate-300">渠道名称</span>}
            name="name"
            rules={[{ required: true, message: '请输入渠道名称' }]}
          >
            <Input placeholder="例如：同程旅行" className="!bg-slate-800" />
          </Form.Item>
          <Form.Item
            label={<span className="text-slate-300">渠道编码</span>}
            name="code"
            rules={[{ required: true, message: '请输入渠道编码' }]}
          >
            <Input placeholder="大写英文缩写，如：LY" className="!bg-slate-800" />
          </Form.Item>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              label={<span className="text-slate-300">渠道类型</span>}
              name="type"
              rules={[{ required: true }]}
            >
              <Select
                options={(Object.keys(CHANNEL_TYPE_LABELS) as ChannelType[]).map(t => ({
                  label: CHANNEL_TYPE_LABELS[t],
                  value: t
                }))}
              />
            </Form.Item>
            <Form.Item
              label={<span className="text-slate-300">佣金率 %</span>}
              name="commissionRate"
              rules={[{ required: true }]}
            >
              <InputNumber min={0} max={100} step={0.5} className="!w-full" />
            </Form.Item>
          </div>
          <Form.Item
            label={<span className="text-slate-300">启用状态</span>}
            name="enabled"
            valuePropName="checked"
          >
            <Switch checkedChildren="启用" unCheckedChildren="停用" />
          </Form.Item>
        </Form>
      </Drawer>

      <style>{`
        .channel-drawer .ant-drawer-header { background: #0f172a !important; border-bottom: 1px solid #334155; }
        .channel-drawer .ant-drawer-title { color: white !important; }
        .channel-drawer .ant-drawer-body { background: #0f172a !important; }
        .channel-drawer .ant-drawer-footer { background: #0f172a !important; border-top: 1px solid #334155; }
        .channel-drawer .ant-form-item-label > label { color: #cbd5e1 !important; }
        .channel-drawer input, .channel-drawer .ant-select-selector {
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

export default ChannelPage;
