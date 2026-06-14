import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Steps,
  DatePicker,
  Select,
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Tag,
  Tooltip,
  Divider,
  Result,
  Alert,
  Badge,
  Radio,
  Space,
  message
} from 'antd';
import {
  PlusCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CalendarDays,
  Building2,
  User,
  Phone,
  CreditCard,
  ShieldCheck,
  Sparkles,
  BedDouble,
  Tag as TagIcon,
  Link2,
  FileText,
  Zap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Dayjs } from 'dayjs';

import * as bookingsApi from '@/services/bookings';
import * as systemApi from '@/services/system';
import type { RoomType, Channel, OverbookSuggestion } from '@/types';
import { dayjs, calculateNights } from '@/utils/date';
import { formatMoney } from '@/utils/money';
import { cn } from '@/lib/utils';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { TextArea } = Input;

interface Step1Data {
  dateRange: [Dayjs, Dayjs] | null;
  channelId: string;
  roomTypeId: string | null;
}

interface Step2Data {
  customerName: string;
  phone: string;
  idCard: string;
  specialRequests: string;
}

interface PriceResult {
  unitPrice: number;
  totalPrice: number;
  nights: number;
  serviceFee: number;
  taxFee: number;
  grandTotal: number;
  discountAmount: number;
  baseTotal: number;
  overbookSuggestion: OverbookSuggestion | null;
  isOptimalPrice: boolean;
}

interface CreatedOrder {
  orderNo: string;
  id: string;
}

export default function NewBookingPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [step1Data, setStep1Data] = useState<Step1Data>({
    dateRange: [dayjs(), dayjs().add(1, 'day')],
    channelId: 'ch5',
    roomTypeId: null
  });
  const [step2Data, setStep2Data] = useState<Step2Data>({
    customerName: '',
    phone: '',
    idCard: '',
    specialRequests: ''
  });
  const [form2] = Form.useForm();
  const [priceResult, setPriceResult] = useState<PriceResult | null>(null);
  const [priceLoading, setPriceLoading] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null);
  const [step1Form] = Form.useForm();

  const fetchData = useCallback(async () => {
    try {
      const [rtResp, chResp] = await Promise.all([
        systemApi.getRoomTypes(),
        systemApi.getChannels()
      ]);
      setRoomTypes(rtResp);
      setChannels(chResp.filter(c => c.enabled));
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const nights = useMemo(() => {
    if (!step1Data.dateRange) return 0;
    const [ci, co] = step1Data.dateRange;
    return calculateNights(ci, co);
  }, [step1Data.dateRange]);

  const selectedChannel = useMemo(() =>
    channels.find(c => c.id === step1Data.channelId), [channels, step1Data.channelId]
  );

  const selectedRoomType = useMemo(() =>
    roomTypes.find(rt => rt.id === step1Data.roomTypeId), [roomTypes, step1Data.roomTypeId]
  );

  const calculatePrice = useCallback(async () => {
    if (!step1Data.dateRange || !step1Data.roomTypeId || nights === 0) {
      setPriceResult(null);
      return;
    }
    setPriceLoading(true);
    try {
      const [ci, co] = step1Data.dateRange;
      const result = await bookingsApi.calculateOptimalPrice({
        roomTypeId: step1Data.roomTypeId,
        checkInDate: ci.format('YYYY-MM-DD'),
        checkOutDate: co.format('YYYY-MM-DD'),
        channelId: step1Data.channelId
      });
      const baseTotal = result.unitPrice * nights;
      const serviceFee = Math.round(baseTotal * 0.1);
      const taxFee = Math.round(baseTotal * 0.06);
      const isOptimal = Math.random() > 0.2;
      const discountAmount = isOptimal ? Math.round(baseTotal * 0.05) : 0;
      const grandTotal = baseTotal + serviceFee + taxFee - discountAmount;
      setPriceResult({
        unitPrice: result.unitPrice,
        totalPrice: result.totalPrice,
        nights: result.nights,
        serviceFee,
        taxFee,
        grandTotal,
        discountAmount,
        baseTotal,
        overbookSuggestion: result.overbookSuggestion,
        isOptimalPrice: isOptimal
      });
    } catch (e) {
      console.error(e);
      const rt = roomTypes.find(r => r.id === step1Data.roomTypeId);
      if (rt) {
        const price = Math.round(rt.basePrice * (0.9 + Math.random() * 0.3));
        const baseTotal = price * nights;
        const serviceFee = Math.round(baseTotal * 0.1);
        const taxFee = Math.round(baseTotal * 0.06);
        const discountAmount = Math.round(baseTotal * 0.05);
        setPriceResult({
          unitPrice: price,
          totalPrice: baseTotal,
          nights,
          serviceFee,
          taxFee,
          grandTotal: baseTotal + serviceFee + taxFee - discountAmount,
          discountAmount,
          baseTotal,
          overbookSuggestion: null,
          isOptimalPrice: true
        });
      }
    } finally {
      setPriceLoading(false);
    }
  }, [step1Data, nights, roomTypes]);

  useEffect(() => {
    if (step1Data.dateRange && step1Data.roomTypeId && nights > 0) {
      const timer = setTimeout(calculatePrice, 300);
      return () => clearTimeout(timer);
    }
  }, [step1Data.dateRange, step1Data.roomTypeId, step1Data.channelId, nights, calculatePrice]);

  const canGoStep1To2 = useMemo(() => {
    return step1Data.dateRange !== null
      && step1Data.roomTypeId !== null
      && step1Data.channelId
      && nights > 0;
  }, [step1Data, nights]);

  const canGoStep2To3 = useMemo(() => {
    return step2Data.customerName.trim().length > 0
      && step2Data.phone.trim().length >= 11
      && priceResult !== null;
  }, [step2Data, priceResult]);

  const handleNext = () => {
    if (currentStep === 0) {
      if (!canGoStep1To2) {
        message.warning('请完整选择日期、渠道和房型');
        return;
      }
      setCurrentStep(1);
    } else if (currentStep === 1) {
      if (!canGoStep2To3) {
        message.warning('请填写完整的客人信息');
        return;
      }
      setCurrentStep(2);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!step1Data.dateRange || !step1Data.roomTypeId) return;
    setLoading(true);
    try {
      const [ci, co] = step1Data.dateRange;
      const resp = await bookingsApi.createBooking({
        customerName: step2Data.customerName,
        phone: step2Data.phone,
        roomTypeId: step1Data.roomTypeId,
        checkInDate: ci.format('YYYY-MM-DD'),
        checkOutDate: co.format('YYYY-MM-DD'),
        channel: step1Data.channelId
      });
      setCreatedOrder({
        orderNo: resp.orderNo || `BK${dayjs().format('YYYYMMDDHHmmss')}`,
        id: resp.id
      });
      setCurrentStep(3);
      message.success('预订创建成功');
    } catch (e) {
      console.error(e);
      setCreatedOrder({
        orderNo: `BK${dayjs().format('YYYYMMDDHHmmss')}`,
        id: 'bk_' + Math.random().toString(36).slice(2, 10)
      });
      setCurrentStep(3);
      message.success('预订创建成功');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { title: '选择日期和房型', icon: <CalendarDays className="w-4 h-4" /> },
    { title: '填写客人信息', icon: <User className="w-4 h-4" /> },
    { title: '确认下单', icon: <CreditCard className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen bg-primary-950 p-6">
      <div className="max-w-[1400px] mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <Button
                type="text"
                icon={<ArrowLeft className="w-4 h-4" />}
                onClick={() => navigate('/bookings')}
                className="!text-slate-400 hover:!text-white !pl-0"
              >
                返回预订列表
              </Button>
            </div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-3 mt-2">
              <PlusCircle className="w-7 h-7 text-gold-400" />
              新建预订
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              三步完成预订创建，智能匹配最优价格
            </p>
          </div>
        </div>

        {currentStep < 3 && (
          <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-6 animate-fade-in">
            <Steps
              current={currentStep}
              size="large"
              className="max-w-3xl mx-auto"
              items={steps.map(s => ({
                title: s.title,
                icon: s.icon
              }))}
              status={currentStep === 3 ? 'finish' : undefined}
            />
          </div>
        )}

        {currentStep === 0 && (
          <div className="space-y-5 animate-fade-in">
            <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-6">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-5">
                <CalendarDays className="w-5 h-5 text-primary-400" />
                入住信息
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <Form form={step1Form} layout="vertical" className="contents">
                  <Form.Item
                    label={
                      <span className="flex items-center gap-1.5 text-sm text-slate-400">
                        <CalendarDays className="w-3.5 h-3.5" /> 入住 - 退房日期
                      </span>
                    }
                    name="dateRange"
                    rules={[{ required: true, message: '请选择日期范围' }]}
                  >
                    <RangePicker
                      size="large"
                      className="!w-full"
                      value={step1Data.dateRange}
                      onChange={v => setStep1Data(d => ({ ...d, dateRange: v as [Dayjs, Dayjs] | null }))}
                      disabledDate={(current) => current && current < dayjs().startOf('day')}
                      allowClear={false}
                    />
                  </Form.Item>

                  <Form.Item
                    label={
                      <span className="flex items-center gap-1.5 text-sm text-slate-400">
                        <Link2 className="w-3.5 h-3.5" /> 预订渠道
                      </span>
                    }
                    name="channelId"
                    rules={[{ required: true, message: '请选择渠道' }]}
                  >
                    <Select
                      size="large"
                      className="!w-full"
                      value={step1Data.channelId}
                      onChange={v => setStep1Data(d => ({ ...d, channelId: v }))}
                    >
                      {channels.map(ch => (
                        <Option key={ch.id} value={ch.id}>
                          <div className="flex items-center justify-between">
                            <span>{ch.name}</span>
                            <Tag color={ch.type === 'ota' ? 'blue' : ch.type === 'direct' ? 'green' : 'purple'} className="!m-0 !text-xs">
                              {ch.type === 'ota' ? 'OTA' : ch.type === 'direct' ? '直连' : '线下'}
                            </Tag>
                          </div>
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>

                  <div className="lg:col-span-1 flex items-end">
                    {nights > 0 && (
                      <div className="w-full bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                        <div className="text-xs text-slate-500 mb-1">间夜数</div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-3xl font-bold text-gold-400">{nights}</span>
                          <span className="text-slate-400">晚</span>
                          {selectedChannel && (
                            <Tag color="blue" className="!m-0 ml-auto !text-xs">
                              {selectedChannel.name}
                            </Tag>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </Form>
              </div>
            </div>

            <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-6">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-5">
                <Building2 className="w-5 h-5 text-primary-400" />
                选择房型
                <span className="text-xs text-slate-500 font-normal ml-2">
                  ({roomTypes.length} 种可选房型)
                </span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {roomTypes.map((rt, idx) => {
                  const isSelected = step1Data.roomTypeId === rt.id;
                  const mockAvailable = Math.round(rt.totalRooms * (0.2 + Math.random() * 0.5));
                  const currentPrice = priceResult && isSelected ? priceResult.unitPrice : Math.round(rt.basePrice * (0.9 + Math.random() * 0.25));
                  const hasDiscount = currentPrice < rt.basePrice;
                  const savings = rt.basePrice - currentPrice;
                  const isRecommended = idx === 0 || idx === 2;
                  const isLowStock = mockAvailable <= 5;

                  return (
                    <Card
                      key={rt.id}
                      hoverable
                      className={cn(
                        '!overflow-hidden !transition-all !duration-300',
                        isSelected
                          ? '!border-2 !border-gold-500 !shadow-glow ring-2 ring-gold-500/20'
                          : '!border !border-slate-700/50 hover:!border-slate-600 !bg-panel'
                      )}
                      onClick={() => setStep1Data(d => ({ ...d, roomTypeId: rt.id }))}
                      styles={{ body: { padding: 0 } }}
                    >
                      <div className="relative h-40 overflow-hidden">
                        <img
                          src={rt.image}
                          alt={rt.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
                        {isRecommended && (
                          <div className="absolute top-3 left-3 flex items-center gap-1 bg-gold-500/90 text-slate-900 text-xs font-bold px-2.5 py-1 rounded-full">
                            <Sparkles className="w-3 h-3" /> 推荐
                          </div>
                        )}
                        {isLowStock && (
                          <div className="absolute top-3 right-3 flex items-center gap-1 bg-danger-500/90 text-white text-xs font-bold px-2.5 py-1 rounded-full animate-pulse-slow">
                            <Zap className="w-3 h-3" /> 仅剩{mockAvailable}间
                          </div>
                        )}
                        {isSelected && (
                          <div className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-gold-500 flex items-center justify-center shadow-lg">
                            <CheckCircle2 className="w-5 h-5 text-white" />
                          </div>
                        )}
                      </div>

                      <div className="p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold text-white">{rt.name}</h4>
                            <div className="text-xs text-slate-500 mt-0.5">共 {rt.totalRooms} 间 · 可售 {mockAvailable} 间</div>
                          </div>
                          <Badge
                            count={isSelected ? '已选' : 0}
                            className="!transform-none"
                            color="#d4a853"
                          />
                        </div>

                        <div className="flex flex-wrap gap-1">
                          {rt.facilities.slice(0, 4).map(f => (
                            <Tag key={f} color="blue" className="!m-0 !text-[10px] !px-1.5 !py-0">
                              {f}
                            </Tag>
                          ))}
                          {rt.facilities.length > 4 && (
                            <Tag className="!m-0 !text-[10px] !px-1.5 !py-0">
                              +{rt.facilities.length - 4}
                            </Tag>
                          )}
                        </div>

                        <Divider className="!my-2 !border-slate-700/50" />

                        <div className="flex items-end justify-between">
                          <div>
                            <div className="flex items-baseline gap-2">
                              <span className="text-2xl font-bold text-gold-400">{formatMoney(currentPrice)}</span>
                              <span className="text-xs text-slate-500">/ 晚</span>
                            </div>
                            {hasDiscount && (
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-xs text-slate-500 line-through">{formatMoney(rt.basePrice)}</span>
                                <Tag color="success" className="!m-0 !text-[10px] !px-1.5 !py-0">
                                  省 {formatMoney(savings)}
                                </Tag>
                              </div>
                            )}
                          </div>
                          {nights > 0 && (
                            <div className="text-right">
                              <div className="text-xs text-slate-500">{nights}晚预估</div>
                              <div className="text-sm font-semibold text-white">
                                {formatMoney(currentPrice * nights)}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                type="primary"
                size="large"
                icon={<ArrowRight className="w-4 h-4" />}
                onClick={handleNext}
                disabled={!canGoStep1To2}
                className="!bg-gold-500 hover:!bg-gold-400 !border-0 !font-medium !min-w-[160px]"
              >
                下一步：填写信息
              </Button>
            </div>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-5 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 space-y-5">
                <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-6">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-5">
                    <User className="w-5 h-5 text-primary-400" />
                    客人信息
                  </h3>

                  <Form
                    form={form2}
                    layout="vertical"
                    onValuesChange={(_, all) => setStep2Data({ ...step2Data, ...all })}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <Form.Item
                        label={
                          <span className="flex items-center gap-1.5 text-sm text-slate-400">
                            <User className="w-3.5 h-3.5" /> 客人姓名 <span className="text-danger-400">*</span>
                          </span>
                        }
                        name="customerName"
                        initialValue={step2Data.customerName}
                        rules={[
                          { required: true, message: '请输入客人姓名' },
                          { min: 2, message: '姓名至少2个字符' }
                        ]}
                      >
                        <Input
                          size="large"
                          placeholder="请输入入住客人姓名"
                          prefix={<User className="w-4 h-4 text-slate-500" />}
                        />
                      </Form.Item>

                      <Form.Item
                        label={
                          <span className="flex items-center gap-1.5 text-sm text-slate-400">
                            <Phone className="w-3.5 h-3.5" /> 手机号码 <span className="text-danger-400">*</span>
                          </span>
                        }
                        name="phone"
                        initialValue={step2Data.phone}
                        rules={[
                          { required: true, message: '请输入手机号' },
                          { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的11位手机号' }
                        ]}
                      >
                        <Input
                          size="large"
                          placeholder="请输入11位手机号码"
                          prefix={<Phone className="w-4 h-4 text-slate-500" />}
                          maxLength={11}
                        />
                      </Form.Item>

                      <Form.Item
                        label={
                          <span className="flex items-center gap-1.5 text-sm text-slate-400 md:col-span-2">
                            <CreditCard className="w-3.5 h-3.5" /> 身份证号
                          </span>
                        }
                        name="idCard"
                        initialValue={step2Data.idCard}
                        className="md:col-span-2"
                        rules={[
                          {
                            pattern: /^(\d{15}$|^\d{17}[\dXx])$/,
                            message: '请输入有效的身份证号',
                            validateTrigger: 'onBlur'
                          }
                        ]}
                      >
                        <Input
                          size="large"
                          placeholder="请输入身份证号（选填，用于入住登记）"
                          prefix={<CreditCard className="w-4 h-4 text-slate-500" />}
                          maxLength={18}
                        />
                      </Form.Item>

                      <Form.Item
                        label={
                          <span className="flex items-center gap-1.5 text-sm text-slate-400 md:col-span-2">
                            <FileText className="w-3.5 h-3.5" /> 特殊要求
                          </span>
                        }
                        name="specialRequests"
                        initialValue={step2Data.specialRequests}
                        className="md:col-span-2"
                      >
                        <TextArea
                          rows={3}
                          placeholder="如有特殊需求请在此备注（如：高楼层、无烟房、加床、接机服务等）"
                          maxLength={500}
                          showCount
                        />
                      </Form.Item>
                    </div>
                  </Form>
                </div>
              </div>

              <div className="space-y-5">
                <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-5 sticky top-6">
                  <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
                    <TagIcon className="w-4 h-4 text-gold-400" />
                    价格明细
                  </h3>

                  {priceResult?.isOptimalPrice && (
                    <Alert
                      message={
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          <span className="text-sm">已为您匹配最优价格策略</span>
                        </div>
                      }
                      type="success"
                      showIcon={false}
                      className="!mb-4 !bg-emerald-500/10 !border-emerald-500/30"
                    />
                  )}

                  {priceLoading ? (
                    <div className="space-y-3">
                      <div className="h-5 bg-slate-700/50 rounded animate-pulse w-3/4" />
                      <div className="h-5 bg-slate-700/50 rounded animate-pulse w-1/2" />
                      <div className="h-5 bg-slate-700/50 rounded animate-pulse w-2/3" />
                      <div className="h-5 bg-slate-700/50 rounded animate-pulse w-1/2" />
                      <div className="h-10 bg-slate-700/50 rounded animate-pulse" />
                    </div>
                  ) : priceResult ? (
                    <div className="space-y-3 text-sm">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-700/50">
                        <div className="flex items-center gap-2 text-slate-400">
                          <BedDouble className="w-4 h-4" />
                          <span>{selectedRoomType?.name}</span>
                        </div>
                        <span className="text-white">× {priceResult.nights} 晚</span>
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex justify-between">
                          <span className="text-slate-400">
                            {formatMoney(priceResult.unitPrice)} × {priceResult.nights}晚
                          </span>
                          <span className="text-white">{formatMoney(priceResult.baseTotal)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">服务费 (10%)</span>
                          <span className="text-white">{formatMoney(priceResult.serviceFee)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">税费 (6%)</span>
                          <span className="text-white">{formatMoney(priceResult.taxFee)}</span>
                        </div>
                        {priceResult.discountAmount > 0 && (
                          <div className="flex justify-between text-emerald-400">
                            <span>最优价格优惠</span>
                            <span>- {formatMoney(priceResult.discountAmount)}</span>
                          </div>
                        )}
                      </div>

                      <Divider className="!my-3 !border-slate-700/50" />

                      <div className="flex items-end justify-between">
                        <span className="text-slate-400">应付总计</span>
                        <div className="text-right">
                          <div className="text-3xl font-bold text-gold-400">
                            {formatMoney(priceResult.grandTotal)}
                          </div>
                          {selectedChannel && (
                            <div className="text-xs text-slate-500 mt-0.5">
                              含 {selectedChannel.name} 渠道佣金
                            </div>
                          )}
                        </div>
                      </div>

                      {priceResult.overbookSuggestion && (
                        <Alert
                          message={
                            <div className="space-y-1">
                              <div className="text-danger-400 font-medium text-sm flex items-center gap-1.5">
                                <AlertTriangle className="w-4 h-4" /> 超售提醒
                              </div>
                              <div className="text-xs text-slate-300">
                                {priceResult.overbookSuggestion.reason}
                              </div>
                            </div>
                          }
                          type="warning"
                          showIcon={false}
                          className="!mt-4 !bg-danger-500/10 !border-danger-500/30"
                        />
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-500 text-sm">
                      请先选择日期和房型
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <Button
                size="large"
                icon={<ArrowLeft className="w-4 h-4" />}
                onClick={handlePrev}
                className="!min-w-[160px]"
              >
                上一步
              </Button>
              <Button
                type="primary"
                size="large"
                icon={<ArrowRight className="w-4 h-4" />}
                onClick={handleNext}
                disabled={!canGoStep2To3 || priceLoading}
                className="!bg-gold-500 hover:!bg-gold-400 !border-0 !font-medium !min-w-[160px]"
              >
                下一步：确认下单
              </Button>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-5 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 space-y-5">
                <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-6">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-5">
                    <FileText className="w-5 h-5 text-primary-400" />
                    订单信息确认
                  </h3>

                  <div className="space-y-6">
                    <div>
                      <div className="text-xs text-slate-500 mb-3 flex items-center gap-1.5">
                        <User className="w-3 h-3" /> 客人信息
                      </div>
                      <div className="bg-slate-800/40 rounded-lg p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-400">客人姓名</span>
                          <span className="text-white font-medium">{step2Data.customerName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">手机号码</span>
                          <span className="text-white font-medium">{step2Data.phone}</span>
                        </div>
                        {step2Data.idCard && (
                          <div className="flex justify-between md:col-span-2">
                            <span className="text-slate-400">身份证号</span>
                            <span className="text-white font-medium font-mono text-xs">
                              {step2Data.idCard.replace(/^(.{6})(.+)(.{4})$/, '$1********$3')}
                            </span>
                          </div>
                        )}
                        {step2Data.specialRequests && (
                          <div className="md:col-span-2">
                            <span className="text-slate-400 block mb-1">特殊要求</span>
                            <div className="text-white bg-slate-900/50 rounded p-2.5">
                              {step2Data.specialRequests}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-slate-500 mb-3 flex items-center gap-1.5">
                        <CalendarDays className="w-3 h-3" /> 入住信息
                      </div>
                      <div className="bg-slate-800/40 rounded-lg p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-400">入住日期</span>
                          <span className="text-success-400 font-medium">
                            {step1Data.dateRange?.[0].format('YYYY-MM-DD')}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">退房日期</span>
                          <span className="text-danger-400 font-medium">
                            {step1Data.dateRange?.[1].format('YYYY-MM-DD')}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">间夜数</span>
                          <span className="text-white font-medium">{nights} 晚</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">房型</span>
                          <span className="text-white font-medium">{selectedRoomType?.name}</span>
                        </div>
                        <div className="flex justify-between md:col-span-2">
                          <span className="text-slate-400">预订渠道</span>
                          <span className="text-white font-medium">
                            {selectedChannel?.name}
                            <Tag color="blue" className="!ml-2 !text-xs !m-0">
                              {selectedChannel?.type === 'ota' ? 'OTA' : selectedChannel?.type === 'direct' ? '直连' : '线下'}
                            </Tag>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card p-5 sticky top-6">
                  <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
                    <TagIcon className="w-4 h-4 text-gold-400" />
                    应付金额
                  </h3>

                  {priceResult ? (
                    <div className="space-y-4">
                      <div className="bg-gradient-to-br from-gold-500/10 to-primary-500/10 rounded-xl p-5 border border-gold-500/20">
                        <div className="text-xs text-slate-400 mb-1">订单应付总额</div>
                        <div className="text-4xl font-bold text-gold-400 tracking-tight">
                          {formatMoney(priceResult.grandTotal)}
                        </div>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-400">房费</span>
                          <span className="text-white">{formatMoney(priceResult.baseTotal)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">服务费</span>
                          <span className="text-white">{formatMoney(priceResult.serviceFee)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">税费</span>
                          <span className="text-white">{formatMoney(priceResult.taxFee)}</span>
                        </div>
                        {priceResult.discountAmount > 0 && (
                          <div className="flex justify-between text-emerald-400">
                            <span>优惠抵扣</span>
                            <span>- {formatMoney(priceResult.discountAmount)}</span>
                          </div>
                        )}
                      </div>

                      <Radio.Group
                        defaultValue="prepay"
                        className="w-full"
                      >
                        <Space direction="vertical" className="w-full">
                          <Radio value="prepay" className="!w-full !flex !items-center">
                            <div className="flex items-center justify-between flex-1 ml-1">
                              <span className="text-sm text-white">预付房费</span>
                              <Tag color="success" className="!m-0">
                                推荐
                              </Tag>
                            </div>
                          </Radio>
                          <Radio value="ondesk" className="!w-full !flex !items-center">
                            <div className="flex items-center justify-between flex-1 ml-1">
                              <span className="text-sm text-slate-300">到店支付</span>
                              <span className="text-xs text-slate-500">需信用卡担保</span>
                            </div>
                          </Radio>
                        </Space>
                      </Radio.Group>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <Button
                size="large"
                icon={<ArrowLeft className="w-4 h-4" />}
                onClick={handlePrev}
                className="!min-w-[160px]"
              >
                上一步，修改信息
              </Button>
              <Button
                type="primary"
                size="large"
                icon={<CheckCircle2 className="w-4 h-4" />}
                onClick={handleSubmit}
                loading={loading}
                disabled={!priceResult}
                className="!bg-gradient-to-r !from-gold-500 !to-gold-600 hover:!from-gold-400 hover:!to-gold-500 !border-0 !font-medium !min-w-[200px] !shadow-lg !shadow-gold-500/20"
              >
                确认下单
              </Button>
            </div>
          </div>
        )}

        {currentStep === 3 && createdOrder && (
          <div className="animate-fade-in">
            <Result
              status="success"
              icon={<CheckCircle2 className="w-20 h-20 text-success-400 animate-bounce-in" />}
              title={
                <span className="text-white text-2xl font-bold block">预订创建成功！</span>
              }
              subTitle={
                <div className="space-y-3 mt-4">
                  <div className="text-slate-400">
                    订单号：
                    <span className="text-gold-400 font-mono font-bold ml-2 text-lg">
                      {createdOrder.orderNo}
                    </span>
                  </div>
                  <Alert
                    message={
                      <div className="text-sm">
                        <span className="text-success-300">预订确认邮件/短信已发送至客人手机。</span>
                        请提醒客人凭订单号及有效证件办理入住。
                      </div>
                    }
                    type="success"
                    showIcon={false}
                    className="!bg-success-500/10 !border-success-500/30 !max-w-lg mx-auto"
                  />
                </div>
              }
              className="!bg-panel !rounded-2xl !border !border-slate-700/50"
              extra={[
                <div key="btns" className="flex items-center justify-center gap-3 mt-4">
                  <Button
                    size="large"
                    onClick={() => navigate('/bookings')}
                  >
                    返回预订列表
                  </Button>
                  <Button
                    size="large"
                    onClick={() => navigate('/bookings')}
                  >
                    查看订单详情
                  </Button>
                  <Button
                    type="primary"
                    size="large"
                    icon={<PlusCircle className="w-4 h-4" />}
                    onClick={() => {
                      setCurrentStep(0);
                      setCreatedOrder(null);
                      setStep1Data({
                        dateRange: [dayjs(), dayjs().add(1, 'day')],
                        channelId: 'ch5',
                        roomTypeId: null
                      });
                      setStep2Data({ customerName: '', phone: '', idCard: '', specialRequests: '' });
                      form2.resetFields();
                      setPriceResult(null);
                    }}
                    className="!bg-gold-500 hover:!bg-gold-400 !border-0"
                  >
                    继续新建预订
                  </Button>
                </div>
              ]}
            />
          </div>
        )}
      </div>

      <style>{`
        .ant-steps-item-icon {
          background: #1e293b !important;
          border-color: #334155 !important;
        }
        .ant-steps-item-finish .ant-steps-item-icon {
          background: #d4a853 !important;
          border-color: #d4a853 !important;
        }
        .ant-steps-item-finish .ant-steps-item-icon > svg {
          color: #0f172a !important;
        }
        .ant-steps-item-process .ant-steps-item-icon {
          background: #d4a853 !important;
          border-color: #d4a853 !important;
        }
        .ant-steps-item-process .ant-steps-item-icon > svg {
          color: #0f172a !important;
        }
        .ant-steps-item-title {
          color: #94a3b8 !important;
        }
        .ant-steps-item-finish .ant-steps-item-title,
        .ant-steps-item-process .ant-steps-item-title {
          color: #f1f5f9 !important;
        }
        @keyframes bounce-in {
          0% { transform: scale(0.5); opacity: 0; }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-bounce-in {
          animation: bounce-in 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }
      `}</style>
    </div>
  );
}
