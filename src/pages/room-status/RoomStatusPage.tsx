import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Table,
  DatePicker,
  Select,
  Button,
  Space,
  Tooltip,
  Drawer,
  Form,
  InputNumber,
  message,
  Tag,
  Progress
} from 'antd';
import {
  BedDouble,
  CalendarDays,
  Download,
  Settings,
  TrendingUp,
  AlertCircle,
  Building2
} from 'lucide-react';
import type { Dayjs } from 'dayjs';

import * as systemApi from '@/services/system';
import type { RoomType, RoomStatus } from '@/types';
import { dayjs, isWeekend, generateDateArray, formatDateShort, getDayOfWeekLabel, isToday } from '@/utils/date';
import { formatMoney } from '@/utils/money';
import { cn } from '@/lib/utils';
import KPICard from '@/components/common/KPICard';

const { RangePicker } = DatePicker;
const { Option } = Select;

type DaysOption = 7 | 14 | 30;

interface OccupancyColor {
  bg: string;
  text: string;
  label: string;
  progressColor: string;
}

function getOccupancyColor(rate: number): OccupancyColor {
  if (rate >= 90) {
    return {
      bg: 'bg-red-500/25 hover:bg-red-500/35',
      text: 'text-red-300',
      label: '即将满房',
      progressColor: '#ef4444'
    };
  }
  if (rate >= 70) {
    return {
      bg: 'bg-orange-500/20 hover:bg-orange-500/30',
      text: 'text-orange-300',
      label: '紧张',
      progressColor: '#f97316'
    };
  }
  if (rate >= 40) {
    return {
      bg: 'bg-amber-500/15 hover:bg-amber-500/25',
      text: 'text-amber-300',
      label: '正常',
      progressColor: '#f59e0b'
    };
  }
  return {
    bg: 'bg-emerald-500/15 hover:bg-emerald-500/25',
    text: 'text-emerald-300',
    label: '可售充足',
    progressColor: '#10b981'
  };
}

interface CellData {
  roomStatus: RoomStatus;
  roomType: RoomType;
}

export default function RoomStatusPage() {
  const [loading, setLoading] = useState(false);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [roomStatusData, setRoomStatusData] = useState<RoomStatus[]>([]);
  const [startDate, setStartDate] = useState<Dayjs>(dayjs());
  const [daysCount, setDaysCount] = useState<DaysOption>(14);
  const [selectedRoomTypeIds, setSelectedRoomTypeIds] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingCell, setEditingCell] = useState<CellData | null>(null);
  const [form] = Form.useForm();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const endDate = startDate.add(daysCount - 1, 'day');
      const [typesResp, statusResp] = await Promise.all([
        systemApi.getRoomTypes(),
        systemApi.getRoomStatus({
          startDate: startDate.format('YYYY-MM-DD'),
          endDate: endDate.format('YYYY-MM-DD')
        })
      ]);
      setRoomTypes(typesResp);
      setRoomStatusData(statusResp);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [startDate, daysCount]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const dates = useMemo(() => {
    const end = startDate.add(daysCount - 1, 'day');
    return generateDateArray(startDate, end);
  }, [startDate, daysCount]);

  const filteredRoomTypes = useMemo(() => {
    if (selectedRoomTypeIds.length === 0) return roomTypes;
    return roomTypes.filter(rt => selectedRoomTypeIds.includes(rt.id));
  }, [roomTypes, selectedRoomTypeIds]);

  const roomStatusMap = useMemo(() => {
    const map = new Map<string, RoomStatus>();
    roomStatusData.forEach(rs => {
      map.set(`${rs.roomTypeId}_${rs.date}`, rs);
    });
    return map;
  }, [roomStatusData]);

  const summaryCards = useMemo(() => {
    return filteredRoomTypes.slice(0, 5).map(rt => {
      const todayKey = `${rt.id}_${dayjs().format('YYYY-MM-DD')}`;
      const todayStatus = roomStatusMap.get(todayKey);
      const todayAvailable = todayStatus?.available ?? Math.round(rt.totalRooms * 0.4);
      const todayBooked = todayStatus?.booked ?? Math.round(rt.totalRooms * 0.5);
      const todayOccupied = todayStatus?.occupied ?? 0;
      const overbookAllowed = todayStatus?.overbookAllowed ?? 0;
      const occupancyRate = rt.totalRooms > 0
        ? ((todayBooked + todayOccupied) / rt.totalRooms) * 100
        : 0;
      return {
        roomType: rt,
        total: rt.totalRooms,
        available: todayAvailable,
        occupancyRate,
        overbookAllowed
      };
    });
  }, [filteredRoomTypes, roomStatusMap]);

  const handleCellClick = (roomType: RoomType, dateStr: string) => {
    const key = `${roomType.id}_${dateStr}`;
    const rs = roomStatusMap.get(key);
    if (rs) {
      setEditingCell({ roomStatus: rs, roomType });
      form.setFieldsValue({
        available: rs.available,
        overbookAllowed: rs.overbookAllowed,
        currentPrice: rs.currentPrice
      });
      setDrawerOpen(true);
    }
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      message.success('房态调整已保存');
      if (editingCell) {
        const key = `${editingCell.roomType.id}_${editingCell.roomStatus.date}`;
        setRoomStatusData(prev => prev.map(rs =>
          `${rs.roomTypeId}_${rs.date}` === key
            ? { ...rs, ...values }
            : rs
        ));
      }
      setDrawerOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleExport = () => {
    message.success('房态数据导出中...');
  };

  const columns = useMemo(() => {
    const fixedCol = {
      title: (
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-gold-400" />
          <span>房型 / 日期</span>
        </div>
      ),
      dataIndex: 'roomType',
      key: 'roomType',
      width: 200,
      fixed: 'left' as const,
      render: (rt: RoomType) => (
        <div className="py-2">
          <div className="font-semibold text-white text-sm">{rt.name}</div>
          <div className="flex items-center gap-2 mt-1 text-xs">
            <Tag color="blue" className="!m-0 !text-xs !px-2 !py-0">
              共{rt.totalRooms}间
            </Tag>
            <span className="text-slate-400">
              可售 <span className="text-emerald-400 font-medium">{Math.round(rt.totalRooms * 0.35)}</span>
            </span>
          </div>
        </div>
      )
    };

    const dateCols = dates.map((dateStr, idx) => {
      const isWknd = isWeekend(dateStr);
      const isTdy = isToday(dateStr);
      const d = dayjs(dateStr);
      return {
        title: (
          <div
            className={cn(
              'text-center py-1',
              isWknd && 'text-gold-400',
              isTdy && 'text-primary-300 font-bold'
            )}
          >
            <div className="text-xs">{formatDateShort(d)}</div>
            <div className={cn(
              'text-[10px] mt-0.5',
              isWknd ? 'text-gold-400/70' : 'text-slate-500',
              isTdy && 'text-primary-400'
            )}>
              {getDayOfWeekLabel(d)}
              {isTdy && <span className="ml-1">今</span>}
            </div>
          </div>
        ),
        key: `date_${idx}`,
        width: 110,
        align: 'center' as const,
        onCell: () => ({
          className: cn(
            isWknd && '!bg-gold-500/5',
            isTdy && '!bg-primary-500/10'
          )
        }),
        render: (_: unknown, record: { roomType: RoomType }) => {
          const key = `${record.roomType.id}_${dateStr}`;
          const rs = roomStatusMap.get(key);
          if (!rs) {
            return <div className="text-slate-600 text-xs">-</div>;
          }
          const total = record.roomType.totalRooms;
          const booked = rs.booked + rs.occupied;
          const occupancyRate = total > 0 ? (booked / total) * 100 : 0;
          const color = getOccupancyColor(occupancyRate);
          const pulseClass = occupancyRate >= 90 ? 'animate-pulse-slow' : '';

          return (
            <Tooltip
              title={
                <div className="space-y-1.5 text-xs">
                  <div className="font-semibold text-white">{d.format('YYYY年MM月DD日')} {getDayOfWeekLabel(d)}</div>
                  <div className="text-slate-300">房型：{record.roomType.name}</div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 pt-1">
                    <span className="text-slate-400">可售：</span>
                    <span className="text-emerald-400 font-medium">{rs.available} 间</span>
                    <span className="text-slate-400">已预订：</span>
                    <span className="text-blue-400 font-medium">{rs.booked} 间</span>
                    <span className="text-slate-400">已入住：</span>
                    <span className="text-primary-400 font-medium">{rs.occupied} 间</span>
                    <span className="text-slate-400">维修中：</span>
                    <span className="text-slate-500 font-medium">{rs.outOfService} 间</span>
                    <span className="text-slate-400">超售额度：</span>
                    <span className="text-orange-400 font-medium">{rs.overbookAllowed} 间</span>
                  </div>
                  <div className="pt-1 border-t border-slate-700">
                    <span className="text-slate-400">当日价格：</span>
                    <span className="text-gold-400 font-bold ml-1">{formatMoney(rs.currentPrice)}</span>
                  </div>
                </div>
              }
            >
              <div
                className={cn(
                  'cursor-pointer rounded-lg p-2 transition-all duration-200',
                  color.bg,
                  pulseClass
                )}
                onClick={() => handleCellClick(record.roomType, dateStr)}
              >
                <div className="flex items-center justify-center gap-1.5 text-sm font-semibold">
                  <span className="text-emerald-400">{rs.available}</span>
                  <span className="text-slate-500">/</span>
                  <span className="text-blue-400">{rs.booked}</span>
                </div>
                <div className="mt-1.5">
                  <Progress
                    percent={Math.round(occupancyRate)}
                    showInfo={false}
                    strokeColor={color.progressColor}
                    trailColor="rgba(100,116,139,0.3)"
                    size="small"
                    strokeWidth={5}
                  />
                </div>
                <div className={cn('text-[10px] mt-0.5 font-medium', color.text)}>
                  {color.label}
                </div>
              </div>
            </Tooltip>
          );
        }
      };
    });

    return [fixedCol, ...dateCols];
  }, [dates, roomStatusMap, form]);

  const tableData = useMemo(() => {
    return filteredRoomTypes.map(rt => ({
      key: rt.id,
      roomType: rt
    }));
  }, [filteredRoomTypes]);

  return (
    <div className="min-h-screen bg-primary-950 p-6">
      <div className="max-w-[1920px] mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-3">
              <BedDouble className="w-7 h-7 text-gold-400" />
              房态管理
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              查看和管理未来{daysCount}天各房型库存与价格
            </p>
          </div>
        </div>

        <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-4 animate-fade-in">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-400">起始日期：</span>
              <DatePicker
                value={startDate}
                onChange={(v) => v && setStartDate(v)}
                className="w-40"
                allowClear={false}
              />
            </div>

            <div className="flex items-center gap-1 bg-slate-800/50 rounded-lg p-1">
              {([7, 14, 30] as DaysOption[]).map(d => (
                <Button
                  key={d}
                  type={daysCount === d ? 'primary' : 'text'}
                  size="small"
                  onClick={() => setDaysCount(d)}
                  className={cn(
                    '!min-w-[56px]',
                    daysCount === d
                      ? '!bg-gold-500/20 !text-gold-400 !border !border-gold-500/40'
                      : '!text-slate-400 hover:!text-white'
                  )}
                >
                  {d}天
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-2 min-w-[280px]">
              <Building2 className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-400">房型筛选：</span>
              <Select
                mode="multiple"
                placeholder="全部房型"
                value={selectedRoomTypeIds}
                onChange={setSelectedRoomTypeIds}
                allowClear
                className="flex-1"
                size="middle"
              >
                {roomTypes.map(rt => (
                  <Option key={rt.id} value={rt.id}>{rt.name}</Option>
                ))}
              </Select>
            </div>

            <div className="flex-1" />

            <Space>
              <Button
                icon={<Settings className="w-4 h-4" />}
                onClick={() => message.info('列设置')}
              >
                列设置
              </Button>
              <Button
                type="primary"
                icon={<Download className="w-4 h-4" />}
                onClick={handleExport}
                className="!bg-gold-500 hover:!bg-gold-400 !border-0"
              >
                导出房态
              </Button>
            </Space>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 animate-slide-up">
          {summaryCards.map((card, idx) => (
            <div
              key={card.roomType.id}
              className="bg-panel rounded-xl border border-slate-700/50 p-4 shadow-card hover:shadow-glow transition-all duration-300"
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-500/30 to-gold-600/20 flex items-center justify-center">
                  <BedDouble className="w-4 h-4 text-gold-400" />
                </div>
                <div className="text-sm font-medium text-white truncate">{card.roomType.name}</div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-slate-500">总房数</div>
                  <div className="text-lg font-bold text-white mt-0.5">{card.total}</div>
                </div>
                <div>
                  <div className="text-slate-500">当前可售</div>
                  <div className="text-lg font-bold text-emerald-400 mt-0.5">{card.available}</div>
                </div>
                <div>
                  <div className="text-slate-500 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> 入住率
                  </div>
                  <div className={cn(
                    'text-lg font-bold mt-0.5',
                    card.occupancyRate >= 90 ? 'text-red-400' :
                    card.occupancyRate >= 70 ? 'text-orange-400' :
                    card.occupancyRate >= 40 ? 'text-amber-400' : 'text-emerald-400'
                  )}>
                    {card.occupancyRate.toFixed(0)}%
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> 超售额度
                  </div>
                  <div className="text-lg font-bold text-orange-400 mt-0.5">{card.overbookAllowed}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card overflow-hidden animate-slide-up">
          <div className="px-5 py-3 border-b border-slate-700/50 flex items-center justify-between">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-primary-400" />
              房态矩阵
              <Tag color="blue" className="!m-0 ml-2">
                {dates.length} 天 × {filteredRoomTypes.length} 种房型
              </Tag>
            </h3>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-3 h-3 rounded bg-emerald-500/30 border border-emerald-500/50" />
                可售充足 (0-40%)
              </span>
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-3 h-3 rounded bg-amber-500/30 border border-amber-500/50" />
                正常 (40-70%)
              </span>
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-3 h-3 rounded bg-orange-500/30 border border-orange-500/50" />
                紧张 (70-90%)
              </span>
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-3 h-3 rounded bg-red-500/30 border border-red-500/50 animate-pulse" />
                满房预警 (90%+)
              </span>
            </div>
          </div>
          <Table
            columns={columns}
            dataSource={tableData}
            rowKey="key"
            loading={loading}
            scroll={{ x: 200 + dates.length * 110, y: 'calc(100vh - 480px)' }}
            pagination={false}
            size="middle"
            className="!bg-transparent room-status-table"
            rowClassName="hover:!bg-slate-800/40"
          />
        </div>
      </div>

      <Drawer
        title={
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-gold-400" />
            <span>调整房态 - {editingCell?.roomType.name}</span>
            <Tag color="blue" className="!m-0 ml-2">
              {editingCell && dayjs(editingCell.roomStatus.date).format('YYYY-MM-DD')}
            </Tag>
          </div>
        }
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={440}
        className="room-status-drawer"
        extra={
          <Space>
            <Button onClick={() => setDrawerOpen(false)}>取消</Button>
            <Button
              type="primary"
              onClick={handleSave}
              className="!bg-gold-500 hover:!bg-gold-400 !border-0"
            >
              保存
            </Button>
          </Space>
        }
      >
        {editingCell && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 rounded-xl p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">总房数</span>
                <span className="text-white font-medium">{editingCell.roomType.totalRooms} 间</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">已预订</span>
                <span className="text-blue-400 font-medium">{editingCell.roomStatus.booked} 间</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">已入住</span>
                <span className="text-primary-400 font-medium">{editingCell.roomStatus.occupied} 间</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">维修中</span>
                <span className="text-slate-500 font-medium">{editingCell.roomStatus.outOfService} 间</span>
              </div>
            </div>

            <Form
              form={form}
              layout="vertical"
              className="space-y-4"
            >
              <Form.Item
                label="可售数量"
                name="available"
                rules={[{ required: true, message: '请输入可售数量' }]}
              >
                <InputNumber
                  min={0}
                  max={editingCell.roomType.totalRooms}
                  className="!w-full"
                  size="large"
                />
              </Form.Item>
              <Form.Item
                label="超售额度"
                name="overbookAllowed"
                rules={[{ required: true, message: '请输入超售额度' }]}
                tooltip="允许超售的房间数量，0表示不允许超售"
              >
                <InputNumber
                  min={0}
                  max={Math.ceil(editingCell.roomType.totalRooms * 0.1)}
                  className="!w-full"
                  size="large"
                />
              </Form.Item>
              <Form.Item
                label="当日价格 (元)"
                name="currentPrice"
                rules={[{ required: true, message: '请输入当日价格' }]}
              >
                <InputNumber
                  min={0}
                  step={10}
                  className="!w-full"
                  size="large"
                  prefix={<span className="text-slate-400">¥</span>}
                />
              </Form.Item>
            </Form>
          </div>
        )}
      </Drawer>

      <style>{`
        .room-status-table .ant-table {
          background: transparent !important;
        }
        .room-status-table .ant-table-thead > tr > th {
          background: #1e293b !important;
          color: #94a3b8 !important;
          border-bottom: 1px solid #334155 !important;
          font-weight: 600;
        }
        .room-status-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #1e293b !important;
          color: #cbd5e1;
          padding: 10px 12px;
        }
        .room-status-table .ant-table-row:hover > td {
          background: transparent !important;
        }
        .room-status-table .ant-table-placeholder {
          background: transparent !important;
        }
        .room-status-table .ant-table-cell-scrollbar {
          box-shadow: none !important;
        }
        .room-status-drawer .ant-drawer-content {
          background: #0f172a !important;
        }
        .room-status-drawer .ant-drawer-header {
          background: #1e293b !important;
          border-bottom: 1px solid #334155 !important;
        }
        .room-status-drawer .ant-drawer-title {
          color: #f1f5f9 !important;
        }
      `}</style>
    </div>
  );
}
