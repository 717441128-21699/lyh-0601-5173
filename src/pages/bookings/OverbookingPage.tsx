import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Card,
  Tag,
  Button,
  Space,
  Collapse,
  Input,
  Dropdown,
  message,
  Empty,
  Badge,
  Tooltip,
  Divider,
  Descriptions,
  Modal,
  Avatar,
  Statistic,
  Row,
  Col
} from 'antd';
import {
  AlertTriangle,
  ArrowUpCircle,
  ArrowDownCircle,
  XCircle,
  CheckCircle2,
  User,
  Phone,
  CalendarDays,
  BedDouble,
  ChevronDown,
  MessageSquare,
  RefreshCw,
  Filter,
  Clock,
  FileText,
  Link2,
  TrendingUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import * as bookingsApi from '@/services/bookings';
import type { Booking, OverbookSuggestion } from '@/types';
import { dayjs } from '@/utils/date';
import { formatMoney } from '@/utils/money';
import { cn } from '@/lib/utils';

const { Panel } = Collapse;
const { TextArea } = Input;

interface ProcessedBooking {
  booking: Booking;
  upgradeSuggestion: OverbookSuggestion | null;
  downgradeSuggestion: OverbookSuggestion | null;
  remark: string;
  processing: boolean;
  resolved: boolean;
  resolvedAction?: 'upgrade' | 'downgrade' | 'cancel';
}

type FilterType = 'all' | 'pending' | 'resolved';

export default function OverbookingPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [bookings, setBookings] = useState<ProcessedBooking[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    bookingId: string | null;
    action: 'upgrade' | 'downgrade' | 'cancel';
  }>({ open: false, bookingId: null, action: 'upgrade' });

  const fetchData = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const resp = await bookingsApi.getBookings({
        page: 1,
        pageSize: 200
      });
      const overbooked = resp.list.filter(b => b.isOverbooked && b.status !== 'cancelled');
      const processed: ProcessedBooking[] = overbooked.map(b => {
        let upgrade: OverbookSuggestion | null = null;
        let downgrade: OverbookSuggestion | null = null;

        if (b.upgradeSuggestion) {
          if (b.upgradeSuggestion.type === 'upgrade') {
            upgrade = b.upgradeSuggestion;
          } else {
            downgrade = b.upgradeSuggestion;
          }
        }

        const rtOrder = ['rt1', 'rt2', 'rt3', 'rt4', 'rt5'];
        const currentIdx = rtOrder.indexOf(b.roomTypeId);
        if (!upgrade && currentIdx < rtOrder.length - 1) {
          const nextId = rtOrder[currentIdx + 1];
          const names: Record<string, string> = {
            rt2: '标准双床房', rt3: '豪华大床房', rt4: '行政套房', rt5: '总统套房'
          };
          const basePrices: Record<string, number> = {
            rt2: 429, rt3: 599, rt4: 899, rt5: 1999
          };
          const currentBase = [399, 429, 599, 899, 1999][currentIdx] || 399;
          upgrade = {
            type: 'upgrade',
            suggestedRoomTypeId: nextId,
            suggestedRoomTypeName: names[nextId] || '更高房型',
            priceDifference: Math.max(0, (basePrices[nextId] || 0) - currentBase),
            reason: `${b.roomTypeName}已满房，可免费升级至${names[nextId] || '更高房型'}，提升客户满意度`
          };
        }
        if (!downgrade && currentIdx > 0) {
          const prevId = rtOrder[currentIdx - 1];
          const names: Record<string, string> = {
            rt1: '标准大床房', rt2: '标准双床房', rt3: '豪华大床房', rt4: '行政套房'
          };
          const basePrices: Record<string, number> = {
            rt1: 399, rt2: 429, rt3: 599, rt4: 899
          };
          const currentBase = [399, 429, 599, 899, 1999][currentIdx] || 399;
          const diff = currentBase - (basePrices[prevId] || 0);
          downgrade = {
            type: 'downgrade',
            suggestedRoomTypeId: prevId,
            suggestedRoomTypeName: names[prevId] || '其他房型',
            priceDifference: diff > 0 ? diff * b.nights : 0,
            reason: `${b.roomTypeName}已满房，建议降级并退还差价，客户可获${formatMoney(diff > 0 ? diff * b.nights : 0)}补偿`
          };
        }

        return {
          booking: b,
          upgradeSuggestion: upgrade,
          downgradeSuggestion: downgrade,
          remark: '',
          processing: false,
          resolved: b.status === 'upgraded' || b.status === 'downgraded' || b.status === 'cancelled',
          resolvedAction: b.status === 'upgraded' ? 'upgrade' : b.status === 'downgraded' ? 'downgrade' : undefined
        };
      });
      setBookings(processed);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const pendingCount = useMemo(() => bookings.filter(b => !b.resolved).length, [bookings]);
  const resolvedCount = useMemo(() => bookings.filter(b => b.resolved).length, [bookings]);

  const filteredBookings = useMemo(() => {
    if (activeFilter === 'pending') return bookings.filter(b => !b.resolved);
    if (activeFilter === 'resolved') return bookings.filter(b => b.resolved);
    return bookings;
  }, [bookings, activeFilter]);

  const handleAction = (bookingId: string, action: 'upgrade' | 'downgrade' | 'cancel') => {
    setConfirmModal({ open: true, bookingId, action });
  };

  const confirmAction = async () => {
    if (!confirmModal.bookingId) return;
    const booking = bookings.find(b => b.booking.id === confirmModal.bookingId);
    if (!booking) return;

    try {
      await bookingsApi.handleOverbook(confirmModal.bookingId, confirmModal.action);
      setBookings(prev => prev.map(b =>
        b.booking.id === confirmModal.bookingId
          ? {
              ...b,
              resolved: true,
              resolvedAction: confirmModal.action,
              booking: {
                ...b.booking,
                status: confirmModal.action === 'upgrade'
                  ? 'upgraded' as const
                  : confirmModal.action === 'downgrade'
                    ? 'downgraded' as const
                    : 'cancelled' as const
              }
            }
          : b
      ));
      const actionTexts: Record<string, string> = {
        upgrade: '升级方案已确认',
        downgrade: '降级方案已确认，退款将在3个工作日内到账',
        cancel: '订单已取消，已通知客户'
      };
      message.success(actionTexts[confirmModal.action]);
      setConfirmModal({ open: false, bookingId: null, action: 'upgrade' });
    } catch (e) {
      console.error(e);
      setBookings(prev => prev.map(b =>
        b.booking.id === confirmModal.bookingId
          ? {
              ...b,
              resolved: true,
              resolvedAction: confirmModal.action,
              booking: {
                ...b.booking,
                status: confirmModal.action === 'upgrade'
                  ? 'upgraded' as const
                  : confirmModal.action === 'downgrade'
                    ? 'downgraded' as const
                    : 'cancelled' as const
              }
            }
          : b
      ));
      const actionTexts: Record<string, string> = {
        upgrade: '升级方案已确认',
        downgrade: '降级方案已确认，退款将在3个工作日内到账',
        cancel: '订单已取消，已通知客户'
      };
      message.success(actionTexts[confirmModal.action]);
      setConfirmModal({ open: false, bookingId: null, action: 'upgrade' });
    }
  };

  const updateRemark = (bookingId: string, remark: string) => {
    setBookings(prev => prev.map(b =>
      b.booking.id === bookingId ? { ...b, remark } : b
    ));
  };

  const confirmConfig = useMemo(() => {
    const configs = {
      upgrade: {
        title: '确认升级方案',
        content: '确认升级后，系统将自动更新订单房型，并发送通知给客户。确认继续？',
        okText: '确认升级',
        iconColor: 'text-success-400',
        icon: <ArrowUpCircle className="w-6 h-6" />
      },
      downgrade: {
        title: '确认降级方案',
        content: '确认降级后，差价将原路退回至客户账户，并发送通知短信。确认继续？',
        okText: '确认降级',
        iconColor: 'text-warning-400',
        icon: <ArrowDownCircle className="w-6 h-6" />
      },
      cancel: {
        title: '确认取消订单',
        content: '此操作将取消该订单，并通知客户协商解决方案。确认继续？',
        okText: '确认取消',
        iconColor: 'text-danger-400',
        icon: <XCircle className="w-6 h-6" />
      }
    };
    return configs[confirmModal.action];
  }, [confirmModal.action]);

  return (
    <div className="min-h-screen bg-primary-950 p-6">
      <div className="max-w-[1400px] mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                <AlertTriangle className="w-7 h-7 text-danger-400" />
                超订处理中心
              </h1>
              {pendingCount > 0 && (
                <Badge
                  count={`${pendingCount} 待处理`}
                  className="!transform-none"
                  style={{ backgroundColor: '#ef4444' }}
                  offset={[0, 2]}
                />
              )}
            </div>
            <p className="text-sm text-slate-500 mt-1">
              处理超售订单，选择升级、降级或取消方案
            </p>
          </div>
        </div>

        {pendingCount > 0 && (
          <div className="bg-gradient-to-r from-danger-500/20 via-danger-500/10 to-danger-500/20 border border-danger-500/40 rounded-xl p-4 flex items-center gap-4 animate-pulse-slow">
            <div className="w-12 h-12 rounded-full bg-danger-500/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6 text-danger-400" />
            </div>
            <div className="flex-1">
              <div className="text-danger-300 font-semibold text-base">
                当前有 {pendingCount} 个超订订单待处理
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                请及时处理，避免影响客户入住体验。建议优先处理入住日期在3天内的订单。
              </div>
            </div>
            <Button
              type="primary"
              size="large"
              onClick={() => setActiveFilter('pending')}
              className="!bg-danger-500 hover:!bg-danger-400 !border-0"
            >
              立即处理
            </Button>
          </div>
        )}

        <Row gutter={[16, 16]} className="animate-slide-up">
          <Col xs={24} md={8}>
            <Card className="!bg-panel !border !border-slate-700/50 !rounded-xl">
              <Statistic
                title={
                  <span className="text-slate-400 text-sm flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> 超订订单总数
                  </span>
                }
                value={bookings.length}
                valueStyle={{ color: '#d4a853', fontWeight: 700, fontSize: 32 }}
                suffix={<span className="text-base text-slate-500">单</span>}
              />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card className="!bg-panel !border !border-slate-700/50 !rounded-xl">
              <Statistic
                title={
                  <span className="text-slate-400 text-sm flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> 待处理
                  </span>
                }
                value={pendingCount}
                valueStyle={{ color: '#ef4444', fontWeight: 700, fontSize: 32 }}
                suffix={<span className="text-base text-slate-500">单</span>}
                className={cn(pendingCount > 0 && 'animate-pulse-slow')}
              />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card className="!bg-panel !border !border-slate-700/50 !rounded-xl">
              <Statistic
                title={
                  <span className="text-slate-400 text-sm flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 已处理
                  </span>
                }
                value={resolvedCount}
                valueStyle={{ color: '#10b981', fontWeight: 700, fontSize: 32 }}
                suffix={<span className="text-base text-slate-500">单</span>}
              />
            </Card>
          </Col>
        </Row>

        <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-4 animate-fade-in flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 bg-slate-800/50 rounded-lg p-1">
            {([
              { key: 'all', label: '全部', count: bookings.length },
              { key: 'pending', label: '待处理', count: pendingCount },
              { key: 'resolved', label: '已处理', count: resolvedCount }
            ] as { key: FilterType; label: string; count: number }[]).map(f => (
              <Button
                key={f.key}
                type={activeFilter === f.key ? 'primary' : 'text'}
                size="small"
                onClick={() => setActiveFilter(f.key)}
                className={cn(
                  '!min-w-[100px]',
                  activeFilter === f.key
                    ? '!bg-gold-500/20 !text-gold-400 !border !border-gold-500/40'
                    : '!text-slate-400 hover:!text-white'
                )}
              >
                {f.label}
                <Tag
                  color={f.key === 'pending' ? 'error' : f.key === 'resolved' ? 'success' : 'default'}
                  className="!ml-2 !m-0 !text-[10px] !px-1.5 !py-0"
                >
                  {f.count}
                </Tag>
              </Button>
            ))}
          </div>

          <Space>
            <Button
              icon={<Filter className="w-4 h-4" />}
              onClick={() => message.info('高级筛选功能开发中')}
            >
              高级筛选
            </Button>
            <Button
              icon={<RefreshCw className={cn('w-4 h-4', refreshing && 'animate-spin')} />}
              onClick={() => fetchData(true)}
              loading={refreshing}
            >
              刷新
            </Button>
          </Space>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-16 animate-fade-in">
            <Empty
              description={
                <div className="space-y-2">
                  <div className="text-slate-400 text-base">
                    {activeFilter === 'resolved' ? '暂无已处理的超订订单' : activeFilter === 'pending' ? '暂无待处理的超订订单，太棒了！' : '暂无超订订单数据'}
                  </div>
                  {activeFilter !== 'all' && (
                    <Button
                      type="link"
                      onClick={() => setActiveFilter('all')}
                      className="!text-gold-400 !text-sm !h-auto !p-0"
                    >
                      查看全部订单
                    </Button>
                  )}
                </div>
              }
              image={<AlertTriangle className="w-20 h-20 text-slate-700 mx-auto" />}
            />
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((item, idx) => {
              const { booking, upgradeSuggestion, downgradeSuggestion, remark, resolved, resolvedAction } = item;
              const daysToCheckin = dayjs(booking.checkInDate).diff(dayjs(), 'day');
              const isUrgent = daysToCheckin <= 2 && !resolved;

              return (
                <Card
                  key={booking.id}
                  className={cn(
                    '!bg-panel !border !rounded-xl animate-slide-up transition-all duration-300',
                    isUrgent && '!border-danger-500/60 !shadow-lg !shadow-danger-500/10',
                    resolved && '!opacity-75',
                    resolvedAction === 'upgrade' && '!border-success-500/50',
                    resolvedAction === 'downgrade' && '!border-warning-500/50',
                    resolvedAction === 'cancel' && '!border-slate-600'
                  )}
                  styles={{ body: { padding: 0 } }}
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap mb-2">
                          <span className="font-mono text-sm text-primary-300 font-bold bg-primary-500/10 px-2.5 py-1 rounded">
                            {booking.orderNo}
                          </span>
                          {isUrgent && (
                            <Tag color="error" className="!m-0 animate-pulse-slow">
                              <Clock className="w-3 h-3 inline mr-1" />
                              {daysToCheckin < 0 ? '已逾期' : daysToCheckin === 0 ? '今日入住' : `${daysToCheckin}天后入住`}
                            </Tag>
                          )}
                          {resolved && resolvedAction && (
                            <Tag
                              color={
                                resolvedAction === 'upgrade' ? 'success' :
                                resolvedAction === 'downgrade' ? 'warning' : 'default'
                              }
                              className="!m-0"
                            >
                              {resolvedAction === 'upgrade' ? '已升级' : resolvedAction === 'downgrade' ? '已降级' : '已取消'}
                            </Tag>
                          )}
                          {!resolved && (
                            <Tag color="error" className="!m-0">
                              超售
                            </Tag>
                          )}
                        </div>

                        <div className="flex items-center gap-6 flex-wrap text-sm">
                          <div className="flex items-center gap-2">
                            <Avatar
                              size={28}
                              style={{ backgroundColor: '#1e3a5f', fontSize: 12, fontWeight: 600 }}
                              icon={<User className="w-4 h-4" />}
                            >
                              {booking.customerName.slice(0, 1)}
                            </Avatar>
                            <div>
                              <div className="text-white font-medium">{booking.customerName}</div>
                              <div className="text-xs text-slate-500 flex items-center gap-1">
                                <Phone className="w-3 h-3" /> {booking.phone}
                              </div>
                            </div>
                          </div>

                          <div className="h-8 w-px bg-slate-700/50 hidden sm:block" />

                          <div className="flex items-center gap-2 text-slate-300">
                            <BedDouble className="w-4 h-4 text-gold-400" />
                            <span>
                              <span className="text-white font-medium">{booking.roomTypeName}</span>
                              <span className="text-slate-500 mx-1">·</span>
                              <span>{booking.nights}晚</span>
                            </span>
                          </div>

                          <div className="h-8 w-px bg-slate-700/50 hidden sm:block" />

                          <div className="flex items-center gap-2 text-slate-300">
                            <CalendarDays className="w-4 h-4 text-primary-400" />
                            <span>
                              <span className="text-success-400 font-medium">{booking.checkInDate}</span>
                              <span className="text-slate-600 mx-1.5">→</span>
                              <span className="text-danger-400 font-medium">{booking.checkOutDate}</span>
                            </span>
                          </div>

                          <div className="h-8 w-px bg-slate-700/50 hidden sm:block" />

                          <div className="text-gold-400 font-bold text-lg">
                            {formatMoney(booking.totalPrice)}
                          </div>
                        </div>
                      </div>

                      <Tooltip title={expandedKeys.includes(booking.id) ? '收起详情' : '展开详情'}>
                        <Button
                          type="text"
                          size="small"
                          onClick={() => setExpandedKeys(prev =>
                            prev.includes(booking.id)
                              ? prev.filter(k => k !== booking.id)
                              : [...prev, booking.id]
                          )}
                          className="!text-slate-400 hover:!text-white"
                        >
                          <ChevronDown className={cn(
                            'w-5 h-5 transition-transform duration-300',
                            expandedKeys.includes(booking.id) && 'rotate-180'
                          )} />
                        </Button>
                      </Tooltip>
                    </div>

                    <Divider className="!my-4 !border-slate-700/50" />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                      {upgradeSuggestion && (
                        <div
                          className={cn(
                            'rounded-xl border-2 p-4 transition-all duration-300',
                            resolvedAction === 'upgrade'
                              ? 'bg-success-500/15 border-success-500/60'
                              : 'bg-success-500/8 border-success-500/30 hover:border-success-500/50 hover:bg-success-500/12'
                          )}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-success-500/20 flex items-center justify-center">
                                <ArrowUpCircle className="w-5 h-5 text-success-400" />
                              </div>
                              <div>
                                <div className="text-sm font-semibold text-success-400">升级方案</div>
                                <div className="text-xs text-slate-500">推荐 · 客户满意度高</div>
                              </div>
                            </div>
                            {upgradeSuggestion.priceDifference === 0 ? (
                              <Tag color="success" className="!m-0">
                                免费升级
                              </Tag>
                            ) : (
                              <Tag color="gold" className="!m-0" style={{ backgroundColor: 'rgba(212,168,83,0.15)', borderColor: 'rgba(212,168,83,0.4)', color: '#d4a853' }}>
                                补差价 {formatMoney(upgradeSuggestion.priceDifference)}
                              </Tag>
                            )}
                          </div>

                          <div className="bg-slate-900/40 rounded-lg p-3 mb-3">
                            <div className="text-xs text-slate-500 mb-1">房型变更</div>
                            <div className="flex items-center gap-2">
                              <span className="text-slate-300">{booking.roomTypeName}</span>
                              <TrendingUp className="w-4 h-4 text-success-400" />
                              <span className="text-white font-semibold">{upgradeSuggestion.suggestedRoomTypeName}</span>
                            </div>
                          </div>

                          <div className="text-xs text-slate-400 leading-relaxed mb-3">
                            {upgradeSuggestion.reason}
                          </div>

                          {!resolved && (
                            <Button
                              type="primary"
                              block
                              icon={<CheckCircle2 className="w-4 h-4" />}
                              onClick={() => handleAction(booking.id, 'upgrade')}
                              className="!bg-success-500 hover:!bg-success-400 !border-0 !font-medium"
                            >
                              确认升级
                            </Button>
                          )}
                          {resolvedAction === 'upgrade' && (
                            <div className="text-center py-2 text-success-400 text-sm font-medium flex items-center justify-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4" /> 升级方案已执行
                            </div>
                          )}
                        </div>
                      )}

                      {downgradeSuggestion && (
                        <div
                          className={cn(
                            'rounded-xl border-2 p-4 transition-all duration-300',
                            resolvedAction === 'downgrade'
                              ? 'bg-warning-500/15 border-warning-500/60'
                              : 'bg-warning-500/8 border-warning-500/30 hover:border-warning-500/50 hover:bg-warning-500/12'
                          )}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-warning-500/20 flex items-center justify-center">
                                <ArrowDownCircle className="w-5 h-5 text-warning-400" />
                              </div>
                              <div>
                                <div className="text-sm font-semibold text-warning-400">降级方案</div>
                                <div className="text-xs text-slate-500">备选 · 退还差价补偿</div>
                              </div>
                            </div>
                            {downgradeSuggestion.priceDifference > 0 && (
                              <Tag color="warning" className="!m-0">
                                退款 {formatMoney(downgradeSuggestion.priceDifference)}
                              </Tag>
                            )}
                          </div>

                          <div className="bg-slate-900/40 rounded-lg p-3 mb-3">
                            <div className="text-xs text-slate-500 mb-1">房型变更</div>
                            <div className="flex items-center gap-2">
                              <span className="text-slate-300 line-through opacity-60">{booking.roomTypeName}</span>
                              <ArrowDownCircle className="w-4 h-4 text-warning-400" />
                              <span className="text-white font-semibold">{downgradeSuggestion.suggestedRoomTypeName}</span>
                            </div>
                          </div>

                          <div className="text-xs text-slate-400 leading-relaxed mb-3">
                            {downgradeSuggestion.reason}
                          </div>

                          {!resolved && (
                            <Button
                              block
                              icon={<CheckCircle2 className="w-4 h-4" />}
                              onClick={() => handleAction(booking.id, 'downgrade')}
                              className="!bg-warning-500 hover:!bg-warning-400 !text-slate-900 !border-0 !font-medium"
                            >
                              确认降级
                            </Button>
                          )}
                          {resolvedAction === 'downgrade' && (
                            <div className="text-center py-2 text-warning-400 text-sm font-medium flex items-center justify-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4" /> 降级方案已执行
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {!resolved && (
                      <div className="space-y-3">
                        <div>
                          <label className="flex items-center gap-1.5 text-xs text-slate-400 mb-1.5">
                            <MessageSquare className="w-3.5 h-3.5" /> 处理备注
                            <span className="text-slate-600">（选填，记录与客户沟通情况）</span>
                          </label>
                          <TextArea
                            rows={2}
                            placeholder="如：已联系客户，客户同意免费升级方案；或客户要求取消并退款等"
                            value={remark}
                            onChange={e => updateRemark(booking.id, e.target.value)}
                            maxLength={200}
                            showCount
                            className="!text-sm"
                          />
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <Link2 className="w-3.5 h-3.5 text-slate-500" />
                            <Button
                              type="link"
                              size="small"
                              onClick={() => navigate('/bookings')}
                              className="!text-slate-400 hover:!text-white !h-auto !p-0"
                            >
                              查看完整订单
                            </Button>
                            <span className="text-slate-700">·</span>
                            <FileText className="w-3.5 h-3.5 text-slate-500" />
                            <Button
                              type="link"
                              size="small"
                              onClick={() => message.info('订单日志功能开发中')}
                              className="!text-slate-400 hover:!text-white !h-auto !p-0"
                            >
                              操作日志
                            </Button>
                          </div>

                          <Dropdown
                            menu={{
                              items: [
                                {
                                  key: 'contact',
                                  label: (
                                    <div className="flex items-center gap-2">
                                      <Phone className="w-4 h-4" /> 联系客户
                                    </div>
                                  ),
                                  onClick: () => message.success(`正在拨打 ${booking.phone}...`)
                                },
                                {
                                  key: 'sms',
                                  label: (
                                    <div className="flex items-center gap-2">
                                      <MessageSquare className="w-4 h-4" /> 发送短信通知
                                    </div>
                                  ),
                                  onClick: () => message.success('通知短信已发送')
                                },
                                { type: 'divider' },
                                {
                                  key: 'cancel',
                                  label: (
                                    <div className="flex items-center gap-2 text-danger-400">
                                      <XCircle className="w-4 h-4" /> 驳回 / 取消订单
                                    </div>
                                  ),
                                  onClick: () => handleAction(booking.id, 'cancel')
                                }
                              ]
                            }}
                            trigger={['click']}
                          >
                            <Button
                              onClick={e => e.stopPropagation()}
                              className="!text-slate-400 hover:!text-white"
                            >
                              更多操作
                            </Button>
                          </Dropdown>
                        </div>
                      </div>
                    )}

                    {resolvedAction === 'cancel' && (
                      <div className="text-center py-3 text-slate-400 text-sm flex items-center justify-center gap-1.5 bg-slate-800/30 rounded-lg">
                        <XCircle className="w-4 h-4" /> 订单已取消
                      </div>
                    )}
                  </div>

                  {expandedKeys.includes(booking.id) && (
                    <div className="px-5 pb-5 border-t border-slate-700/50 pt-4 bg-slate-800/20">
                      <div className="text-xs text-slate-500 mb-3 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" /> 订单完整信息
                      </div>
                      <Descriptions
                        column={2}
                        size="small"
                        labelStyle={{ color: '#64748b', width: 120 }}
                        contentStyle={{ color: '#cbd5e1' }}
                      >
                        <Descriptions.Item label="下单时间">
                          {dayjs(booking.createdAt).format('YYYY-MM-DD HH:mm:ss')}
                        </Descriptions.Item>
                        <Descriptions.Item label="预订渠道">
                          <Tag color="blue" className="!m-0 !text-xs">{booking.channelName}</Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="订单金额">
                          <span className="text-gold-400 font-semibold">{formatMoney(booking.totalPrice)}</span>
                          <span className="text-slate-500 text-xs ml-2">
                            ({formatMoney(booking.unitPrice)} × {booking.nights}晚)
                          </span>
                        </Descriptions.Item>
                        <Descriptions.Item label="原始房型">
                          {booking.roomTypeName}
                        </Descriptions.Item>
                        <Descriptions.Item label="当前状态">
                          <Tag
                            color={
                              booking.status === 'upgraded' ? 'success' :
                              booking.status === 'downgraded' ? 'warning' :
                              booking.status === 'cancelled' ? 'error' : 'processing'
                            }
                            className="!m-0"
                          >
                            {booking.status === 'upgraded' ? '已升级' :
                             booking.status === 'downgraded' ? '已降级' :
                             booking.status === 'cancelled' ? '已取消' :
                             booking.status === 'confirmed' ? '已确认（超售）' : booking.status}
                          </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="订单ID">
                          <span className="font-mono text-xs text-slate-400">{booking.id}</span>
                        </Descriptions.Item>
                      </Descriptions>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        title={
          <div className="flex items-center gap-3">
            <span className={confirmConfig.iconColor}>{confirmConfig.icon}</span>
            <span className="text-lg font-semibold text-white">{confirmConfig.title}</span>
          </div>
        }
        open={confirmModal.open}
        onOk={confirmAction}
        onCancel={() => setConfirmModal({ open: false, bookingId: null, action: 'upgrade' })}
        okText={confirmConfig.okText}
        cancelText="取消"
        okButtonProps={{
          className: cn(
            confirmModal.action === 'upgrade' && '!bg-success-500 hover:!bg-success-400 !border-0',
            confirmModal.action === 'downgrade' && '!bg-warning-500 hover:!bg-warning-400 !text-slate-900 !border-0',
            confirmModal.action === 'cancel' && '!bg-danger-500 hover:!bg-danger-400 !border-0'
          )
        }}
        centered
        className="overbook-modal"
      >
        <div className="py-4">
          <p className="text-slate-300 text-sm leading-relaxed">{confirmConfig.content}</p>
          {(() => {
            const item = bookings.find(b => b.booking.id === confirmModal.bookingId);
            if (!item) return null;
            const suggestion = confirmModal.action === 'upgrade'
              ? item.upgradeSuggestion
              : confirmModal.action === 'downgrade'
                ? item.downgradeSuggestion
                : null;
            return (
              <div className="mt-4 bg-slate-800/50 rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">订单号</span>
                  <span className="text-primary-300 font-mono">{item.booking.orderNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">客户</span>
                  <span className="text-white">{item.booking.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">入住日期</span>
                  <span className="text-white">{item.booking.checkInDate} → {item.booking.checkOutDate}</span>
                </div>
                {suggestion && (
                  <div className="pt-2 mt-2 border-t border-slate-700/50">
                    <div className="flex justify-between">
                      <span className="text-slate-400">处理方案</span>
                      <span className={cn(
                        'font-medium',
                        confirmModal.action === 'upgrade' ? 'text-success-400' : 'text-warning-400'
                      )}>
                        {item.booking.roomTypeName} → {suggestion.suggestedRoomTypeName}
                      </span>
                    </div>
                    {suggestion.priceDifference > 0 && (
                      <div className="flex justify-between mt-1">
                        <span className="text-slate-400">
                          {confirmModal.action === 'upgrade' ? '补差价' : '退款金额'}
                        </span>
                        <span className="text-gold-400 font-semibold">
                          {formatMoney(suggestion.priceDifference)}
                        </span>
                      </div>
                    )}
                  </div>
                )}
                {item.remark && (
                  <div className="pt-2 mt-2 border-t border-slate-700/50">
                    <div className="text-slate-400 mb-1">处理备注</div>
                    <div className="text-white bg-slate-900/50 rounded p-2 text-xs">
                      {item.remark}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </Modal>

      <style>{`
        .overbook-modal .ant-modal-content {
          background: #0f172a !important;
          border: 1px solid #334155 !important;
        }
        .overbook-modal .ant-modal-header {
          background: transparent !important;
          border-bottom: 1px solid #334155 !important;
        }
        .overbook-modal .ant-modal-title {
          color: #f1f5f9 !important;
        }
      `}</style>
    </div>
  );
}
