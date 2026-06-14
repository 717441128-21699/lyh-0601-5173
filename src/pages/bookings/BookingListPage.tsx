import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Table,
  Input,
  Tabs,
  DatePicker,
  Select,
  Button,
  Space,
  Tag,
  Tooltip,
  Drawer,
  Descriptions,
  message,
  Dropdown,
  Modal,
  Divider
} from 'antd';
import {
  CalendarDays,
  Search,
  PlusCircle,
  Eye,
  CheckCircle2,
  LogIn,
  LogOut,
  XCircle,
  AlertTriangle,
  User,
  Phone,
  ArrowRightLeft,
  Users,
  BellRing,
  Clock,
  MoreHorizontal
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Dayjs } from 'dayjs';

import * as bookingsApi from '@/services/bookings';
import * as systemApi from '@/services/system';
import type { Booking, BookingStatus, RoomType, Channel } from '@/types';
import { BOOKING_STATUS_LABELS } from '@/types';
import { dayjs, formatDateShort, formatRelativeTime, calculateNights } from '@/utils/date';
import { formatMoney } from '@/utils/money';
import { cn } from '@/lib/utils';
import KPICard from '@/components/common/KPICard';

const { RangePicker } = DatePicker;
const { Search: SearchInput } = Input;
const { Option } = Select;

const statusTabColors: Record<string, string> = {
  all: '#94a3b8',
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  checkedIn: '#10b981',
  checkedOut: '#64748b',
  cancelled: '#ef4444',
  upgraded: '#d4a853',
  downgraded: '#06b6d4',
  exception: '#a855f7'
};

const tagColors: Record<BookingStatus, string> = {
  pending: 'warning',
  confirmed: 'processing',
  checkedIn: 'success',
  checkedOut: 'default',
  cancelled: 'error',
  upgraded: 'gold',
  downgraded: 'cyan'
};

interface TabItem {
  key: string;
  label: React.ReactNode;
  count: number;
}

export default function BookingListPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [activeTab, setActiveTab] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null);
  const [roomTypeIds, setRoomTypeIds] = useState<string[]>([]);
  const [channelIds, setChannelIds] = useState<string[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [actionModal, setActionModal] = useState<{
    open: boolean;
    action: 'confirm' | 'checkIn' | 'checkOut' | 'cancel';
    booking: Booking | null;
  }>({ open: false, action: 'confirm', booking: null });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [rtResp, chResp] = await Promise.all([
        systemApi.getRoomTypes(),
        systemApi.getChannels()
      ]);
      setRoomTypes(rtResp);
      setChannels(chResp);

      let status: string | undefined;
      if (activeTab === 'exception') {
        status = undefined;
      } else if (activeTab !== 'all') {
        status = activeTab;
      }

      const resp = await bookingsApi.getBookings({
        page,
        pageSize,
        keyword: keyword || undefined,
        status: status as BookingStatus | undefined
      });

      let list = resp.list;

      if (activeTab === 'exception') {
        list = list.filter(b => b.isOverbooked);
      }
      if (roomTypeIds.length > 0) {
        list = list.filter(b => roomTypeIds.includes(b.roomTypeId));
      }
      if (channelIds.length > 0) {
        list = list.filter(b => channelIds.includes(b.channel));
      }
      if (dateRange) {
        const [start, end] = dateRange;
        list = list.filter(b =>
          dayjs(b.checkInDate).isSame(start, 'day') ||
          dayjs(b.checkInDate).isAfter(start) ||
          dayjs(b.checkOutDate).isSame(end, 'day') ||
          dayjs(b.checkOutDate).isBefore(end)
        );
      }

      setBookings(list);
      setTotal(list.length);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, activeTab, keyword, roomTypeIds, channelIds, dateRange]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const tabCounts = useMemo(() => {
    return {
      all: bookings.length > 0 ? total : 0,
      pending: bookings.filter(b => b.status === 'pending').length,
      confirmed: bookings.filter(b => b.status === 'confirmed').length,
      checkedIn: bookings.filter(b => b.status === 'checkedIn').length,
      checkedOut: bookings.filter(b => b.status === 'checkedOut').length,
      cancelled: bookings.filter(b => b.status === 'cancelled').length,
      upgraded: bookings.filter(b => b.status === 'upgraded').length,
      downgraded: bookings.filter(b => b.status === 'downgraded').length,
      exception: bookings.filter(b => b.isOverbooked).length
    };
  }, [bookings, total]);

  const stats = useMemo(() => {
    const today = dayjs().format('YYYY-MM-DD');
    const todayArrivals = bookings.filter(b => b.checkInDate === today && b.status !== 'cancelled').length;
    const todayDepartures = bookings.filter(b => b.checkOutDate === today && b.status !== 'cancelled').length;
    const inHouse = bookings.filter(b => b.status === 'checkedIn').length;
    const pendingOverbook = bookings.filter(b => b.isOverbooked && b.status === 'confirmed').length;
    return { todayArrivals, todayDepartures, inHouse, pendingOverbook };
  }, [bookings]);

  const openDetail = (booking: Booking) => {
    setSelectedBooking(booking);
    setDrawerOpen(true);
  };

  const handleAction = (action: 'confirm' | 'checkIn' | 'checkOut' | 'cancel', booking: Booking) => {
    setActionModal({ open: true, action, booking });
  };

  const confirmAction = async () => {
    if (!actionModal.booking) return;
    try {
      const actionTexts: Record<string, string> = {
        confirm: '确认',
        checkIn: '办理入住',
        checkOut: '办理退房',
        cancel: '取消'
      };
      let newStatus: BookingStatus = actionModal.booking.status;
      if (actionModal.action === 'confirm') newStatus = 'confirmed';
      if (actionModal.action === 'checkIn') newStatus = 'checkedIn';
      if (actionModal.action === 'checkOut') newStatus = 'checkedOut';
      if (actionModal.action === 'cancel') newStatus = 'cancelled';

      setBookings(prev => prev.map(b =>
        b.id === actionModal.booking!.id ? { ...b, status: newStatus } : b
      ));
      message.success(`${actionTexts[actionModal.action]}成功`);
      setActionModal({ open: false, action: 'confirm', booking: null });
    } catch (e) {
      console.error(e);
      message.error('操作失败');
    }
  };

  const columns = useMemo(() => [
    {
      title: '订单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 180,
      fixed: 'left' as const,
      render: (text: string, record: Booking) => (
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm text-primary-300 font-medium">{text}</span>
          {record.isOverbooked && (
            <Tooltip title="超售订单，需要处理">
              <AlertTriangle className="w-4 h-4 text-danger-400 animate-pulse-slow" />
            </Tooltip>
          )}
        </div>
      )
    },
    {
      title: '客户信息',
      key: 'customer',
      width: 200,
      render: (_: unknown, record: Booking) => (
        <div>
          <div className="flex items-center gap-2">
            <User className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-white font-medium">{record.customerName}</span>
          </div>
          <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
            <Phone className="w-3 h-3" />
            <span>{record.phone}</span>
          </div>
        </div>
      )
    },
    {
      title: '房型',
      dataIndex: 'roomTypeName',
      key: 'roomTypeName',
      width: 140,
      render: (text: string) => (
        <span className="text-slate-300">{text}</span>
      )
    },
    {
      title: '入住 - 退房',
      key: 'dates',
      width: 200,
      render: (_: unknown, record: Booking) => (
        <div className="text-sm">
          <div className="flex items-center gap-2">
            <span className="text-success-400 font-medium">{formatDateShort(record.checkInDate)}</span>
            <ArrowRightLeft className="w-3 h-3 text-slate-600" />
            <span className="text-danger-400 font-medium">{formatDateShort(record.checkOutDate)}</span>
          </div>
          <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
            <Clock className="w-3 h-3" />
            <span>{record.nights} 晚</span>
            <span className="mx-1">·</span>
            <span>{formatRelativeTime(record.createdAt)}</span>
          </div>
        </div>
      )
    },
    {
      title: '间夜数',
      dataIndex: 'nights',
      key: 'nights',
      width: 90,
      align: 'center' as const,
      render: (n: number) => (
        <span className="text-white font-medium">{n}</span>
      )
    },
    {
      title: '渠道',
      dataIndex: 'channelName',
      key: 'channelName',
      width: 110,
      render: (text: string) => (
        <Tag color="blue" className="!m-0 !text-xs !px-2.5 !py-0.5">
          {text}
        </Tag>
      )
    },
    {
      title: '单价 / 总价',
      key: 'price',
      width: 160,
      align: 'right' as const,
      render: (_: unknown, record: Booking) => (
        <div className="text-right">
          <div className="text-gold-400 font-bold">
            {formatMoney(record.totalPrice)}
          </div>
          <div className="text-xs text-slate-500">
            {formatMoney(record.unitPrice)} / 晚
          </div>
        </div>
      )
    },
    {
      title: '订单状态',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      fixed: 'right' as const,
      render: (status: BookingStatus) => {
        const color = tagColors[status] || 'default';
        return (
          <Tag
            color={color === 'gold' ? '#d4a853' : color === 'cyan' ? '#06b6d4' : color}
            className="!m-0 !text-xs !px-3 !py-1 !font-medium"
          >
            {BOOKING_STATUS_LABELS[status]}
          </Tag>
        );
      }
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      fixed: 'right' as const,
      render: (_: unknown, record: Booking) => {
        const actions: React.ReactNode[] = [];
        actions.push(
          <Tooltip key="view" title="查看详情">
            <Button
              type="text"
              size="small"
              icon={<Eye className="w-4 h-4" />}
              onClick={() => openDetail(record)}
              className="!text-slate-400 hover:!text-white"
            />
          </Tooltip>
        );
        if (record.status === 'pending') {
          actions.push(
            <Tooltip key="confirm" title="确认订单">
              <Button
                type="text"
                size="small"
                icon={<CheckCircle2 className="w-4 h-4" />}
                onClick={() => handleAction('confirm', record)}
                className="!text-success-400 hover:!text-success-300"
              />
            </Tooltip>
          );
        }
        if (record.status === 'confirmed') {
          actions.push(
            <Tooltip key="checkin" title="办理入住">
              <Button
                type="text"
                size="small"
                icon={<LogIn className="w-4 h-4" />}
                onClick={() => handleAction('checkIn', record)}
                className="!text-primary-400 hover:!text-primary-300"
              />
            </Tooltip>
          );
        }
        if (record.status === 'checkedIn') {
          actions.push(
            <Tooltip key="checkout" title="办理退房">
              <Button
                type="text"
                size="small"
                icon={<LogOut className="w-4 h-4" />}
                onClick={() => handleAction('checkOut', record)}
                className="!text-warning-400 hover:!text-warning-300"
              />
            </Tooltip>
          );
        }
        if (record.status !== 'checkedOut' && record.status !== 'cancelled') {
          actions.push(
            <Tooltip key="cancel" title="取消订单">
              <Button
                type="text"
                size="small"
                icon={<XCircle className="w-4 h-4" />}
                onClick={() => handleAction('cancel', record)}
                className="!text-danger-400 hover:!text-danger-300"
              />
            </Tooltip>
          );
        }
        return (
          <Space size={2}>
            {actions.slice(0, 3)}
            {actions.length > 3 && (
              <Dropdown
                menu={{
                  items: actions.slice(3).map(a => ({
                    key: Math.random().toString(),
                    label: a
                  }))
                }}
              >
                <Button type="text" size="small" className="!text-slate-400">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </Dropdown>
            )}
          </Space>
        );
      }
    }
  ], []);

  const tabItems: TabItem[] = useMemo(() => {
    const tabConfig = [
      { key: 'all', label: '全部' },
      { key: 'pending', label: '待确认' },
      { key: 'confirmed', label: '已确认' },
      { key: 'checkedIn', label: '已入住' },
      { key: 'checkedOut', label: '已退房' },
      { key: 'cancelled', label: '已取消' },
      { key: 'exception', label: '异常', icon: <AlertTriangle className="w-3.5 h-3.5" /> }
    ];
    return tabConfig.map(t => ({
      key: t.key,
      count: tabCounts[t.key as keyof typeof tabCounts] || 0,
      label: (
        <div className="flex items-center gap-1.5">
          {t.icon}
          <span style={{ color: statusTabColors[t.key] }}>{t.label}</span>
          <Tag
            color={statusTabColors[t.key]}
            className="!m-0 !text-[10px] !px-1.5 !py-0"
            style={{ backgroundColor: `${statusTabColors[t.key]}15`, border: `1px solid ${statusTabColors[t.key]}40` }}
          >
            {tabCounts[t.key as keyof typeof tabCounts] || 0}
          </Tag>
        </div>
      )
    }));
  }, [tabCounts]);

  const actionModalConfig = useMemo(() => {
    const configs = {
      confirm: {
        title: '确认订单',
        content: '确认此订单后，客房将被预留，客户可按时入住。',
        okText: '确认订单',
        okType: 'primary' as const,
        icon: <CheckCircle2 className="w-6 h-6 text-success-400" />
      },
      checkIn: {
        title: '办理入住',
        content: '确认客户已到店并办理入住手续，房态将更新为"已入住"。',
        okText: '确认入住',
        okType: 'primary' as const,
        icon: <LogIn className="w-6 h-6 text-primary-400" />
      },
      checkOut: {
        title: '办理退房',
        content: '确认客户已退房并完成结算，房态将更新为"已退房"，房间释放回可售库存。',
        okText: '确认退房',
        okType: 'primary' as const,
        icon: <LogOut className="w-6 h-6 text-warning-400" />
      },
      cancel: {
        title: '取消订单',
        content: '此操作将取消该订单，房间释放回库存。确认要取消吗？',
        okText: '确认取消',
        okType: 'primary' as const,
        icon: <XCircle className="w-6 h-6 text-danger-400" />
      }
    };
    return configs[actionModal.action];
  }, [actionModal.action]);

  return (
    <div className="min-h-screen bg-primary-950 p-6">
      <div className="max-w-[1920px] mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-3">
              <CalendarDays className="w-7 h-7 text-gold-400" />
              预订管理
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              查看、搜索和管理所有预订订单
            </p>
          </div>
          <Button
            type="primary"
            size="large"
            icon={<PlusCircle className="w-4 h-4" />}
            onClick={() => navigate('/bookings/new')}
            className="!bg-gold-500 hover:!bg-gold-400 !border-0 !font-medium"
          >
            新建预订
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up">
          <KPICard
            title="今日到店"
            value={stats.todayArrivals}
            icon={LogIn}
            suffix=" 人"
            loading={loading}
          />
          <KPICard
            title="今日离店"
            value={stats.todayDepartures}
            icon={LogOut}
            suffix=" 人"
            loading={loading}
          />
          <KPICard
            title="在住客人"
            value={stats.inHouse}
            icon={Users}
            suffix=" 人"
            loading={loading}
          />
          <KPICard
            title="待处理超订"
            value={stats.pendingOverbook}
            icon={BellRing}
            suffix=" 单"
            alert={stats.pendingOverbook > 0}
            loading={loading}
          />
        </div>

        <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-4 animate-fade-in">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[280px]">
              <SearchInput
                placeholder="搜索订单号 / 客户姓名 / 手机号"
                allowClear
                size="middle"
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
                onSearch={setKeyword}
                prefix={<Search className="w-4 h-4 text-slate-500" />}
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-400">入住日期：</span>
              <RangePicker
                value={dateRange}
                onChange={v => setDateRange(v as [Dayjs, Dayjs] | null)}
                size="middle"
                allowClear
              />
            </div>
            <div className="min-w-[180px]">
              <Select
                mode="multiple"
                placeholder="全部房型"
                value={roomTypeIds}
                onChange={setRoomTypeIds}
                allowClear
                className="!w-full"
                size="middle"
              >
                {roomTypes.map(rt => (
                  <Option key={rt.id} value={rt.id}>{rt.name}</Option>
                ))}
              </Select>
            </div>
            <div className="min-w-[160px]">
              <Select
                mode="multiple"
                placeholder="全部渠道"
                value={channelIds}
                onChange={setChannelIds}
                allowClear
                className="!w-full"
                size="middle"
              >
                {channels.map(ch => (
                  <Option key={ch.id} value={ch.id}>{ch.name}</Option>
                ))}
              </Select>
            </div>
          </div>
        </div>

        <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card overflow-hidden animate-slide-up">
          <div className="px-5 pt-3 border-b border-slate-700/50">
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              items={tabItems}
              size="middle"
              className="booking-tabs"
            />
          </div>
          <Table
            columns={columns}
            dataSource={bookings}
            rowKey="id"
            loading={loading}
            scroll={{ x: 1500, y: 'calc(100vh - 520px)' }}
            size="middle"
            pagination={{
              current: page,
              pageSize,
              total,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: t => `共 ${t} 条`,
              onChange: (p, ps) => { setPage(p); setPageSize(ps); },
              pageSizeOptions: ['10', '20', '50', '100']
            }}
            className="!bg-transparent booking-table"
            rowClassName={(record) => cn(
              'hover:!bg-slate-800/40',
              record.isOverbooked && record.status === 'confirmed' && '!border-l-4 !border-l-danger-500'
            )}
            onRow={record => ({
              onClick: () => openDetail(record),
              style: { cursor: 'pointer' }
            })}
          />
        </div>
      </div>

      <Drawer
        title={
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-gold-400" />
            <span>预订详情</span>
            <Tag color="blue" className="!m-0 ml-2">
              {selectedBooking?.orderNo}
            </Tag>
            {selectedBooking?.isOverbooked && (
              <Tag color="error" className="!m-0 animate-pulse-slow">
                超售
              </Tag>
            )}
          </div>
        }
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={640}
        className="booking-drawer"
        extra={
          selectedBooking && (
            <Space>
              {selectedBooking.status === 'pending' && (
                <Button
                  type="primary"
                  onClick={() => handleAction('confirm', selectedBooking)}
                  className="!bg-success-500 hover:!bg-success-400 !border-0"
                >
                  确认订单
                </Button>
              )}
              {selectedBooking.status === 'confirmed' && (
                <Button
                  type="primary"
                  onClick={() => handleAction('checkIn', selectedBooking)}
                  className="!bg-primary-500 hover:!bg-primary-400 !border-0"
                >
                  办理入住
                </Button>
              )}
              {selectedBooking.status === 'checkedIn' && (
                <Button
                  type="primary"
                  onClick={() => handleAction('checkOut', selectedBooking)}
                  className="!bg-warning-500 hover:!bg-warning-400 !border-0"
                >
                  办理退房
                </Button>
              )}
            </Space>
          )
        }
      >
        {selectedBooking && (
          <div className="space-y-5">
            <div className="bg-gradient-to-r from-gold-500/10 to-primary-500/10 rounded-xl p-5 border border-gold-500/20">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400 mb-1">订单总金额</div>
                  <div className="text-4xl font-bold text-gold-400">
                    {formatMoney(selectedBooking.totalPrice)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {formatMoney(selectedBooking.unitPrice)} × {selectedBooking.nights} 晚
                  </div>
                </div>
                <Tag
                  color={
                    tagColors[selectedBooking.status] === 'gold' ? '#d4a853' :
                    tagColors[selectedBooking.status] === 'cyan' ? '#06b6d4' :
                    tagColors[selectedBooking.status]
                  }
                  className="!text-sm !px-4 !py-1.5"
                >
                  {BOOKING_STATUS_LABELS[selectedBooking.status]}
                </Tag>
              </div>
            </div>

            <Descriptions
              title={
                <span className="text-white font-semibold flex items-center gap-2">
                  <User className="w-4 h-4 text-primary-400" />
                  客户信息
                </span>
              }
              column={2}
              labelStyle={{ color: '#94a3b8' }}
              contentStyle={{ color: '#f1f5f9' }}
              size="small"
            >
              <Descriptions.Item label="客户姓名">{selectedBooking.customerName}</Descriptions.Item>
              <Descriptions.Item label="联系电话">{selectedBooking.phone}</Descriptions.Item>
            </Descriptions>

            <Divider className="!border-slate-700/50" />

            <Descriptions
              title={
                <span className="text-white font-semibold flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-primary-400" />
                  入住信息
                </span>
              }
              column={2}
              labelStyle={{ color: '#94a3b8' }}
              contentStyle={{ color: '#f1f5f9' }}
              size="small"
            >
              <Descriptions.Item label="房型">{selectedBooking.roomTypeName}</Descriptions.Item>
              <Descriptions.Item label="预订渠道">{selectedBooking.channelName}</Descriptions.Item>
              <Descriptions.Item label="入住日期">
                <span className="text-success-400 font-medium">{selectedBooking.checkInDate}</span>
              </Descriptions.Item>
              <Descriptions.Item label="退房日期">
                <span className="text-danger-400 font-medium">{selectedBooking.checkOutDate}</span>
              </Descriptions.Item>
              <Descriptions.Item label="间夜数">{selectedBooking.nights} 晚</Descriptions.Item>
              <Descriptions.Item label="下单时间">
                {dayjs(selectedBooking.createdAt).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
            </Descriptions>

            {selectedBooking.isOverbooked && (
              <div className="bg-danger-500/10 border border-danger-500/30 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-danger-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="font-semibold text-danger-400 mb-1">超售告警</div>
                    <div className="text-sm text-slate-300">
                      该订单因超售无法正常入住，建议立即处理。您可以前往
                      <span
                        className="text-primary-400 mx-1 cursor-pointer hover:underline"
                        onClick={() => navigate('/bookings/overbooking')}
                      >
                        超订处理
                      </span>
                      页面查看系统推荐的升级/降级方案。
                    </div>
                    {selectedBooking.upgradeSuggestion && (
                      <div className="mt-3 bg-slate-800/50 rounded-lg p-3 text-sm">
                        <div className="text-slate-400 mb-1">系统推荐方案：</div>
                        <div className="text-white">
                          {selectedBooking.upgradeSuggestion.type === 'upgrade' ? (
                            <span className="text-success-400">免费升级</span>
                          ) : (
                            <span className="text-warning-400">降级退款</span>
                          )}
                          {' '}至 {selectedBooking.upgradeSuggestion.suggestedRoomTypeName}
                          {selectedBooking.upgradeSuggestion.priceDifference > 0 && (
                            <span>
                              ，{selectedBooking.upgradeSuggestion.type === 'upgrade' ? '补差价' : '退款'}
                              <span className="text-gold-400 font-medium ml-1">
                                {formatMoney(selectedBooking.upgradeSuggestion.priceDifference)}
                              </span>
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {selectedBooking.upgradeSuggestion.reason}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Drawer>

      <Modal
        title={
          <div className="flex items-center gap-3">
            {actionModalConfig.icon}
            <span className="text-lg font-semibold">{actionModalConfig.title}</span>
          </div>
        }
        open={actionModal.open}
        onOk={confirmAction}
        onCancel={() => setActionModal({ open: false, action: 'confirm', booking: null })}
        okText={actionModalConfig.okText}
        cancelText="取消"
        okButtonProps={{
          className: cn(
            actionModal.action === 'cancel' && '!bg-danger-500 hover:!bg-danger-400 !border-0'
          )
        }}
        centered
        className="action-modal"
      >
        <div className="py-4">
          <p className="text-slate-300 text-sm leading-relaxed">{actionModalConfig.content}</p>
          {actionModal.booking && (
            <div className="mt-4 bg-slate-800/50 rounded-lg p-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">订单号</span>
                <span className="text-primary-300 font-mono">{actionModal.booking.orderNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">客户</span>
                <span className="text-white">{actionModal.booking.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">房型 / 间夜</span>
                <span className="text-white">{actionModal.booking.roomTypeName} · {actionModal.booking.nights}晚</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">金额</span>
                <span className="text-gold-400 font-semibold">{formatMoney(actionModal.booking.totalPrice)}</span>
              </div>
            </div>
          )}
        </div>
      </Modal>

      <style>{`
        .booking-table .ant-table {
          background: transparent !important;
        }
        .booking-table .ant-table-thead > tr > th {
          background: #1e293b !important;
          color: #94a3b8 !important;
          border-bottom: 1px solid #334155 !important;
          font-weight: 600;
        }
        .booking-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #1e293b !important;
          color: #cbd5e1;
        }
        .booking-table .ant-table-row:hover > td {
          background: transparent !important;
        }
        .booking-table .ant-table-placeholder {
          background: transparent !important;
        }
        .booking-tabs .ant-tabs-tab {
          padding: 12px 16px !important;
        }
        .booking-tabs .ant-tabs-ink-bar {
          background: #d4a853 !important;
        }
        .booking-tabs .ant-tabs-tab-active .ant-tabs-tab-btn {
          color: #d4a853 !important;
        }
        .booking-drawer .ant-drawer-content {
          background: #0f172a !important;
        }
        .booking-drawer .ant-drawer-header {
          background: #1e293b !important;
          border-bottom: 1px solid #334155 !important;
        }
        .booking-drawer .ant-drawer-title {
          color: #f1f5f9 !important;
        }
        .action-modal .ant-modal-content {
          background: #0f172a !important;
          border: 1px solid #334155 !important;
        }
        .action-modal .ant-modal-header {
          background: transparent !important;
          border-bottom: 1px solid #334155 !important;
        }
        .action-modal .ant-modal-title {
          color: #f1f5f9 !important;
        }
      `}</style>
    </div>
  );
}
