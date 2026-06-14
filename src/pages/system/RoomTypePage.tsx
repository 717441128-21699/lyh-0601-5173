import { useState } from 'react';
import {
  Button, Tag, Input, InputNumber, Checkbox, Modal, Form,
  Tooltip, Empty, Popconfirm, message, Upload, Switch, Select
} from 'antd';
import { Upload as UploadIcon } from 'antd';
import type { UploadFile, UploadProps } from 'antd';
import {
  BedDouble, Plus, Edit2, Trash2, Wifi, Coffee, Maximize2,
  Tv, Users, Bath, Ban as BathIcon, Car, Square, Utensils,
  Wind, Sunrise, Snowflake
} from 'lucide-react';
import type { RoomType } from '@/types';
import { ROOM_AMENITIES, AMENITY_LABELS } from '@/types';

const initialRoomTypes: RoomType[] = [
  {
    id: 'rt1',
    name: '标准大床房',
    basePrice: 399,
    totalRooms: 25,
    area: 28,
    bedType: '大床 1.8m',
    maxGuests: 2,
    floor: '3-8F',
    amenities: ['wifi', 'breakfast', 'window', 'tv', 'ac'],
    image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&auto=format&fit=crop',
    description: '舒适标准大床房，配备1.8米大床，适合商旅人士。',
    enabled: true
  },
  {
    id: 'rt2',
    name: '豪华双床房',
    basePrice: 429,
    totalRooms: 20,
    area: 32,
    bedType: '双床 1.2m×2',
    maxGuests: 2,
    floor: '5-10F',
    amenities: ['wifi', 'breakfast', 'window', 'tv', 'ac', 'minibar'],
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&auto=format&fit=crop',
    description: '豪华双床房，适合家庭或朋友出行。',
    enabled: true
  },
  {
    id: 'rt3',
    name: '行政套房',
    basePrice: 599,
    totalRooms: 12,
    area: 55,
    bedType: '大床 2.0m',
    maxGuests: 2,
    floor: '11-15F',
    amenities: ['wifi', 'breakfast', 'window', 'tv', 'ac', 'minibar', 'bathtub', 'lounge'],
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&auto=format&fit=crop',
    description: '行政套房，尊享行政酒廊服务，独立客厅。',
    enabled: true
  },
  {
    id: 'rt4',
    name: '商务大床房',
    basePrice: 499,
    totalRooms: 18,
    area: 38,
    bedType: '大床 1.8m',
    maxGuests: 2,
    floor: '9-12F',
    amenities: ['wifi', 'breakfast', 'window', 'tv', 'ac', 'desk', 'safe'],
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&auto=format&fit=crop',
    description: '商务大床房，超大办公桌，高速网络。',
    enabled: true
  },
  {
    id: 'rt5',
    name: '家庭亲子房',
    basePrice: 688,
    totalRooms: 8,
    area: 50,
    bedType: '大床+儿童床',
    maxGuests: 4,
    floor: '6-8F',
    amenities: ['wifi', 'breakfast', 'window', 'tv', 'ac', 'kids', 'bathtub'],
    image: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800&auto=format&fit=crop',
    description: '家庭亲子房，配备儿童设施与儿童用品。',
    enabled: true
  },
  {
    id: 'rt6',
    name: '豪华湖景房',
    basePrice: 899,
    totalRooms: 10,
    area: 48,
    bedType: '大床 2.0m',
    maxGuests: 2,
    floor: '15-18F',
    amenities: ['wifi', 'breakfast', 'window', 'tv', 'ac', 'minibar', 'bathtub', 'balcony'],
    image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&auto=format&fit=crop',
    description: '湖景豪华房，超大落地窗，阳台湖景。',
    enabled: true
  },
  {
    id: 'rt7',
    name: '总统套房',
    basePrice: 1999,
    totalRooms: 2,
    area: 180,
    bedType: '特大床 2.2m',
    maxGuests: 4,
    floor: '20F',
    amenities: ['wifi', 'breakfast', 'window', 'tv', 'ac', 'minibar', 'bathtub', 'lounge', 'butler', 'safe'],
    image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&auto=format&fit=crop',
    description: '总统套房，私人管家服务，独立会客厅。',
    enabled: false
  },
  {
    id: 'rt8',
    name: '无烟标准房',
    basePrice: 389,
    totalRooms: 15,
    area: 28,
    bedType: '大床/双床',
    maxGuests: 2,
    floor: '4F',
    amenities: ['wifi', 'breakfast', 'window', 'tv', 'ac', 'nosmoke'],
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop',
    description: '无烟楼层专用房，空气清新。',
    enabled: true
  }
];

const amenityIcons: Record<string, typeof Wifi> = {
  wifi: Wifi, breakfast: Coffee, window: Sunrise, tv: Tv,
  ac: Snowflake, minibar: Utensils, bathtub: Bath, lounge: Square,
  desk: Maximize2, safe: BathIcon, parking: Car, kids: Users,
  balcony: Square, nosmoke: Snowflake, butler: Users
};

const amenityColors: Record<string, string> = {
  wifi: '#3b82f6', breakfast: '#d4a853', window: '#f59e0b',
  tv: '#8b5cf6', ac: '#06b6d4', minibar: '#ec4899',
  bathtub: '#0ea5e9', lounge: '#10b981', desk: '#64748b',
  safe: '#94a3b8', parking: '#6366f1', kids: '#f97316',
  balcony: '#22c55e', nosmoke: '#84cc16', butler: '#a855f7'
};

const RoomTypePage: React.FC = () => {
  const [roomTypes, setRoomTypes] = useState<RoomType[]>(initialRoomTypes);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomType | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [roomForm] = Form.useForm();
  const [fileList, setFileList] = useState<UploadFile[]>([]);

  const handleAdd = () => {
    setEditingRoom(null);
    roomForm.resetFields();
    roomForm.setFieldsValue({
      amenities: ['wifi', 'window', 'tv', 'ac'],
      enabled: true,
      basePrice: 399,
      totalRooms: 10,
      area: 30,
      maxGuests: 2
    });
    setFileList([]);
    setModalVisible(true);
  };

  const handleEdit = (room: RoomType) => {
    setEditingRoom(room);
    roomForm.setFieldsValue({
      ...room
    });
    setFileList(room.image ? [{
      uid: '-1',
      name: 'image.jpg',
      status: 'done',
      url: room.image
    } as UploadFile] : []);
    setModalVisible(true);
  };

  const handleSave = async () => {
    try {
      const values = await roomForm.validateFields();
      const image = fileList.length > 0
        ? (fileList[0].url || (fileList[0].response?.url) || fileList[0].thumbUrl ||
           `https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&auto=format&fit=crop`)
        : 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&auto=format&fit=crop';

      if (editingRoom) {
        setRoomTypes(prev => prev.map(r =>
          r.id === editingRoom.id
            ? { ...r, ...values, image }
            : r
        ));
        message.success('房型信息已更新');
      } else {
        const newRoom: RoomType = {
          id: `rt${Date.now()}`,
          ...values,
          image
        };
        setRoomTypes(prev => [newRoom, ...prev]);
        message.success('房型已创建');
      }
      setModalVisible(false);
    } catch {
      /* form error */
    }
  };

  const handleDelete = (id: string) => {
    setRoomTypes(prev => prev.filter(r => r.id !== id));
    message.success('房型已删除');
  };

  const handleToggle = (id: string, checked: boolean) => {
    setRoomTypes(prev => prev.map(r =>
      r.id === id ? { ...r, enabled: checked } : r
    ));
    message.success(checked ? '房型已上架' : '房型已下架');
  };

  const uploadProps: UploadProps = {
    fileList,
    onChange: ({ fileList: newList }) => setFileList(newList),
    beforeUpload: (file) => {
      const isImage = file.type.startsWith('image/');
      if (!isImage) {
        message.error('只能上传图片文件');
      }
      return isImage || Upload.LIST_IGNORE;
    },
    accept: 'image/*',
    listType: 'picture-card',
    maxCount: 1,
    showUploadList: true,
    customRequest: ({ onSuccess, file }) => {
      setTimeout(() => {
        const reader = new FileReader();
        reader.onload = (e) => {
          onSuccess?.({ url: e.target?.result as string }, file as any);
        };
        reader.readAsDataURL(file as File);
      }, 500);
    }
  };

  const stats = {
    totalTypes: roomTypes.length,
    totalRooms: roomTypes.reduce((a, b) => a + b.totalRooms, 0),
    enabled: roomTypes.filter(r => r.enabled).length,
    avgPrice: (roomTypes.reduce((a, b) => a + b.basePrice, 0) / roomTypes.length).toFixed(0)
  };

  return (
    <div className="min-h-screen bg-primary-950 p-6 space-y-5 animate-fade-in">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <BedDouble className="w-7 h-7 text-gold-400" />
            房型管理
          </h1>
          <p className="text-slate-500 mt-1.5">配置酒店房型、价格、设施</p>
        </div>
        <Button
          type="primary"
          icon={<Plus className="w-4 h-4" />}
          onClick={handleAdd}
          size="large"
        >
          新增房型
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '房型种类', value: stats.totalTypes, color: 'text-gold-400', icon: BedDouble, border: 'border-gold-500/30', bg: 'bg-gold-500/10' },
          { label: '房间总数', value: stats.totalRooms, color: 'text-blue-400', icon: Maximize2, border: 'border-blue-500/30', bg: 'bg-blue-500/10' },
          { label: '已上架', value: stats.enabled, color: 'text-emerald-400', icon: Square, border: 'border-emerald-500/30', bg: 'bg-emerald-500/10' },
          { label: '平均房价', value: `¥${stats.avgPrice}`, color: 'text-white', icon: Coffee, border: 'border-slate-600/30', bg: 'bg-slate-500/10' }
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

      {roomTypes.length === 0 ? (
        <Empty
          description="暂无房型数据"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          className="py-20"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {roomTypes.map(room => (
            <div
              key={room.id}
              className={cn(
                'group rounded-xl border bg-panel overflow-hidden',
                'transition-all duration-300 hover:shadow-glow hover:-translate-y-1',
                room.enabled ? 'border-slate-700/50' : 'border-slate-800 opacity-60'
              )}
            >
              <div
                className="relative h-44 cursor-pointer overflow-hidden bg-slate-800"
                onClick={() => setPreviewImage(room.image)}
              >
                <img
                  src={room.image}
                  alt={room.name}
                  className="w-full h-full object-cover transition duration-500 group-hover:scale-110"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&auto=format&fit=crop';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
                  <Tag
                    className="!m-0 !text-xs !bg-gold-500/90 !text-white !border-none !px-2 !py-0.5"
                  >
                    {room.area}㎡
                  </Tag>
                  {!room.enabled && (
                    <Tag color="default" className="!m-0 !text-xs">
                      已下架
                    </Tag>
                  )}
                </div>

                <div className="absolute top-3 right-3">
                  <Switch
                    size="small"
                    checked={room.enabled}
                    onChange={(c) => handleToggle(room.id, c)}
                  />
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-3 flex items-end justify-between">
                  <div>
                    <h3 className="text-white font-semibold text-base mb-0.5">{room.name}</h3>
                    <div className="text-xs text-slate-300">
                      {room.bedType} · 可住{room.maxGuests}人 · {room.floor}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">起价</div>
                    <div className="text-gold-400 font-bold text-xl">
                      ¥{room.basePrice}
                      <span className="text-xs text-slate-400 font-normal">/晚</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <span>房量</span>
                    <span className="text-white font-semibold">{room.totalRooms}间</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Tooltip title="编辑">
                      <Button
                        type="text"
                        size="small"
                        icon={<Edit2 className="w-4 h-4" />}
                        onClick={() => handleEdit(room)}
                        className="!text-slate-400 hover:!text-white hover:!bg-slate-700/50"
                      />
                    </Tooltip>
                    <Popconfirm
                      title="确定删除该房型？"
                      description="删除后将无法恢复"
                      onConfirm={() => handleDelete(room.id)}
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

                <div className="flex flex-wrap gap-1.5">
                  {room.amenities.slice(0, 7).map(a => {
                    const Icon = amenityIcons[a] || Wifi;
                    return (
                      <Tooltip key={a} title={AMENITY_LABELS[a as any] || a}>
                        <div
                          className="w-7 h-7 rounded-md flex items-center justify-center"
                          style={{
                            background: `${amenityColors[a] || '#64748b'}20`,
                            color: amenityColors[a] || '#64748b',
                            border: `1px solid ${amenityColors[a] || '#64748b'}30`
                          }}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                      </Tooltip>
                    );
                  })}
                  {room.amenities.length > 7 && (
                    <div className="w-7 h-7 rounded-md bg-slate-700/50 border border-slate-600/50 flex items-center justify-center text-xs text-slate-400">
                      +{room.amenities.length - 7}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        title={
          <span className="text-white flex items-center gap-2">
            <BedDouble className="w-5 h-5 text-gold-400" />
            {editingRoom ? '编辑房型' : '新增房型'}
          </span>
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleSave}
        okText="保存"
        width={760}
        className="room-modal"
        maskClosable={false}
      >
        <Form form={roomForm} layout="vertical" className="mt-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Form.Item label={<span className="text-slate-300">房型图片</span>} required>
                <Upload {...uploadProps}>
                  {fileList.length >= 1 ? null : (
                    <div className="w-full h-48 flex flex-col items-center justify-center border-2 border-dashed border-slate-600 rounded-lg text-slate-500 hover:border-gold-500/50 hover:text-gold-400 transition">
                      <UploadIcon className="w-10 h-10 mb-2" />
                      <span className="text-sm">点击上传房型图片</span>
                    </div>
                  )}
                </Upload>
              </Form.Item>
            </div>
            <div className="space-y-4">
              <Form.Item
                label={<span className="text-slate-300">房型名称</span>}
                name="name"
                rules={[{ required: true, message: '请输入房型名称' }]}
                className="!mb-0"
              >
                <Input placeholder="例如：豪华行政套房" className="!bg-slate-800" />
              </Form.Item>
              <div className="grid grid-cols-2 gap-3">
                <Form.Item
                  label={<span className="text-slate-300">基础价格</span>}
                  name="basePrice"
                  rules={[{ required: true }]}
                  className="!mb-0"
                >
                  <InputNumber
                    prefix="¥"
                    min={0}
                    className="!w-full"
                  />
                </Form.Item>
                <Form.Item
                  label={<span className="text-slate-300">总房数</span>}
                  name="totalRooms"
                  rules={[{ required: true }]}
                  className="!mb-0"
                >
                  <InputNumber min={0} className="!w-full" />
                </Form.Item>
                <Form.Item
                  label={<span className="text-slate-300">面积 ㎡</span>}
                  name="area"
                  rules={[{ required: true }]}
                  className="!mb-0"
                >
                  <InputNumber min={0} className="!w-full" />
                </Form.Item>
                <Form.Item
                  label={<span className="text-slate-300">可住人数</span>}
                  name="maxGuests"
                  rules={[{ required: true }]}
                  className="!mb-0"
                >
                  <InputNumber min={1} className="!w-full" />
                </Form.Item>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Form.Item
              label={<span className="text-slate-300">床型</span>}
              name="bedType"
              rules={[{ required: true }]}
            >
              <Select
                allowClear
                showSearch
                placeholder="选择床型"
                options={[
                  { label: '大床 1.5m', value: '大床 1.5m' },
                  { label: '大床 1.8m', value: '大床 1.8m' },
                  { label: '大床 2.0m', value: '大床 2.0m' },
                  { label: '特大床 2.2m', value: '特大床 2.2m' },
                  { label: '双床 1.2m×2', value: '双床 1.2m×2' },
                  { label: '大床+儿童床', value: '大床+儿童床' },
                  { label: '大床/双床', value: '大床/双床' }
                ]}
              />
            </Form.Item>
            <Form.Item
              label={<span className="text-slate-300">楼层</span>}
              name="floor"
            >
              <Input placeholder="如：3-8F" className="!bg-slate-800" />
            </Form.Item>
            <Form.Item
              label={<span className="text-slate-300">上架状态</span>}
              name="enabled"
              valuePropName="checked"
            >
              <Switch checkedChildren="上架" unCheckedChildren="下架" />
            </Form.Item>
          </div>

          <Form.Item
            label={<span className="text-slate-300">房型设施</span>}
            name="amenities"
            rules={[{ required: true, message: '请选择至少一项设施' }]}
          >
            <Checkbox.Group className="!grid !grid-cols-2 md:!grid-cols-4 lg:!grid-cols-5 !gap-2 !w-full">
              {(ROOM_AMENITIES as readonly string[]).map(a => {
                const Icon = amenityIcons[a] || Wifi;
                const color = amenityColors[a] || '#64748b';
                return (
                  <Checkbox
                    key={a}
                    value={a}
                    className="room-amenity-checkbox"
                  >
                    <span className="inline-flex items-center gap-1.5 text-sm">
                      <Icon className="w-3.5 h-3.5" style={{ color }} />
                      {AMENITY_LABELS[a as keyof typeof AMENITY_LABELS] || a}
                    </span>
                  </Checkbox>
                );
              })}
            </Checkbox.Group>
          </Form.Item>

          <Form.Item
            label={<span className="text-slate-300">房型描述</span>}
            name="description"
          >
            <Input.TextArea
              rows={3}
              placeholder="简要描述房型特色和卖点..."
              className="!bg-slate-800"
              maxLength={200}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>

      {previewImage && (
        <Modal
          open={!!previewImage}
          footer={null}
          onCancel={() => setPreviewImage(null)}
          centered
          className="!p-0"
          styles={{ content: { background: 'transparent', boxShadow: 'none', padding: 0 } }}
          width={800}
        >
          <img
            src={previewImage}
            alt="预览"
            className="w-full rounded-lg"
          />
        </Modal>
      )}

      <style>{`
        .room-modal .ant-modal-content, .room-modal .ant-modal-header { background: #0f172a !important; }
        .room-modal .ant-modal-title { color: white !important; }
        .room-modal .ant-form-item-label > label { color: #cbd5e1 !important; }
        .room-modal input, .room-modal .ant-select-selector, .room-modal textarea {
          background: #1e293b !important;
          border-color: #334155 !important;
          color: #cbd5e1 !important;
        }
        .room-modal .ant-upload-list-picture-card-container,
        .room-modal .ant-upload-select-picture-card {
          width: 100% !important;
          height: 200px !important;
        }
        .room-modal .ant-checkbox-inner {
          background: #1e293b !important;
          border-color: #475569 !important;
        }
        .room-modal .ant-checkbox-checked .ant-checkbox-inner {
          background: #d4a853 !important;
          border-color: #d4a853 !important;
        }
        .room-amenity-checkbox .ant-checkbox + span { padding-left: 4px !important; }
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

export default RoomTypePage;
