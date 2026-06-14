import { useState, useMemo } from 'react';
import {
  Input, Button, Table, Tag, Modal, Form, Switch, Select, Avatar,
  Tooltip, Popconfirm, message, Space
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Users, Plus, Search, Edit2, Trash2, UserCog, Shield,
  Crown, TrendingUp, PiggyBank, ConciergeBell
} from 'lucide-react';
import dayjs from 'dayjs';
import type { User, UserRole } from '@/types';
import { ROLE_LABELS } from '@/types';

const initialUsers: User[] = [
  { id: '1', username: 'admin', name: '系统管理员', role: 'general', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin', status: 'active', createdAt: '2024-01-01T00:00:00.000Z' },
  { id: '2', username: 'revenue', name: '张收益', role: 'revenue', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=revenue', status: 'active', createdAt: '2024-01-02T00:00:00.000Z' },
  { id: '3', username: 'finance', name: '李财务', role: 'finance', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=finance', status: 'active', createdAt: '2024-01-03T00:00:00.000Z' },
  { id: '4', username: 'reception', name: '王前台', role: 'reception', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=reception', status: 'active', createdAt: '2024-01-04T00:00:00.000Z' },
  { id: '5', username: 'revenue2', name: '陈策略', role: 'revenue', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=chen', status: 'active', createdAt: '2024-02-15T00:00:00.000Z' },
  { id: '6', username: 'reception2', name: '刘迎宾', role: 'reception', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=liu', status: 'disabled', createdAt: '2024-03-01T00:00:00.000Z' },
  { id: '7', username: 'finance2', name: '赵会计', role: 'finance', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhao', status: 'active', createdAt: '2024-03-20T00:00:00.000Z' },
  { id: '8', username: 'manager2', name: '孙副总', role: 'general', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sun', status: 'active', createdAt: '2024-04-10T00:00:00.000Z' }
];

const roleConfig: Record<UserRole, { color: string; bg: string; icon: typeof Crown }> = {
  general: { color: '#d4a853', bg: 'bg-gold-500/20', icon: Crown },
  revenue: { color: '#3b82f6', bg: 'bg-blue-500/20', icon: TrendingUp },
  finance: { color: '#10b981', bg: 'bg-emerald-500/20', icon: PiggyBank },
  reception: { color: '#94a3b8', bg: 'bg-slate-500/20', icon: ConciergeBell }
};

const UserManagementPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userForm] = Form.useForm();

  const filteredUsers = useMemo(() => {
    const text = searchText.toLowerCase();
    return users.filter(u =>
      u.name.toLowerCase().includes(text) ||
      u.username.toLowerCase().includes(text)
    );
  }, [users, searchText]);

  const stats = useMemo(() => ({
    total: users.length,
    active: users.filter(u => u.status === 'active').length,
    general: users.filter(u => u.role === 'general').length,
    revenue: users.filter(u => u.role === 'revenue').length,
    finance: users.filter(u => u.role === 'finance').length,
    reception: users.filter(u => u.role === 'reception').length
  }), [users]);

  const handleAdd = () => {
    setEditingUser(null);
    userForm.resetFields();
    userForm.setFieldsValue({
      role: 'reception',
      status: 'active'
    });
    setModalVisible(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    userForm.setFieldsValue({
      ...user,
      status: user.status
    });
    setModalVisible(true);
  };

  const handleSave = async () => {
    try {
      const values = await userForm.validateFields();
      if (editingUser) {
        setUsers(prev => prev.map(u =>
          u.id === editingUser.id
            ? { ...u, ...values, status: values.status }
            : u
        ));
        message.success('用户信息已更新');
      } else {
        const newUser: User = {
          id: `u${Date.now()}`,
          username: values.username,
          name: values.name,
          role: values.role,
          status: values.status,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${values.username}`,
          createdAt: new Date().toISOString()
        };
        setUsers(prev => [newUser, ...prev]);
        message.success('用户创建成功');
      }
      setModalVisible(false);
    } catch {
      /* form error */
    }
  };

  const handleDelete = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    message.success('用户已删除');
  };

  const handleToggleStatus = (id: string, checked: boolean) => {
    setUsers(prev => prev.map(u =>
      u.id === id ? { ...u, status: checked ? 'active' : 'disabled' } : u
    ));
    message.success(checked ? '用户已启用' : '用户已禁用');
  };

  const columns: ColumnsType<User> = [
    {
      title: '用户',
      key: 'user',
      width: 220,
      render: (_, record) => {
        const cfg = roleConfig[record.role];
        const Icon = cfg.icon;
        return (
          <div className="flex items-center gap-3">
            <Avatar
              size={42}
              src={record.avatar}
              style={{
                border: `2px solid ${record.status === 'active' ? cfg.color : '#64748b'}`,
                background: cfg.bg
              }}
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-white font-semibold">{record.name}</span>
                <div className={cn('p-0.5 rounded', cfg.bg)}>
                  <Icon className="w-3 h-3" style={{ color: cfg.color }} />
                </div>
              </div>
              <div className="text-xs text-slate-500">@{record.username}</div>
            </div>
          </div>
        );
      }
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 120,
      render: (r: UserRole) => {
        const cfg = roleConfig[r];
        return (
          <Tag
            className="!m-0 !text-xs !px-3 !py-1"
            style={{
              backgroundColor: cfg.bg,
              borderColor: cfg.color,
              color: cfg.color,
              border: `1px solid ${cfg.color}40`
            }}
          >
            {ROLE_LABELS[r]}
          </Tag>
        );
      }
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 140,
      render: (s: User['status'], record) => (
        <div className="flex items-center gap-3">
          <Switch
            size="small"
            checked={s === 'active'}
            onChange={(c) => handleToggleStatus(record.id, c)}
          />
          <Tag
            className="!m-0 !text-xs"
            color={s === 'active' ? 'success' : 'default'}
          >
            {s === 'active' ? '正常' : '已禁用'}
          </Tag>
        </div>
      )
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (t: string) => (
        <span className="text-slate-400 text-sm">
          {dayjs(t).format('YYYY-MM-DD HH:mm')}
        </span>
      )
    },
    {
      title: '操作',
      key: 'actions',
      width: 160,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="编辑">
            <Button
              type="link"
              size="small"
              icon={<Edit2 className="w-3.5 h-3.5" />}
              onClick={() => handleEdit(record)}
              className="!p-0"
            />
          </Tooltip>
          <Popconfirm
            title="确定删除该用户？"
            description="删除后无法恢复"
            onConfirm={() => handleDelete(record.id)}
          >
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

  return (
    <div className="min-h-screen bg-primary-950 p-6 space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <Users className="w-7 h-7 text-gold-400" />
          用户管理
        </h1>
        <p className="text-slate-500 mt-1.5">管理系统用户账号与角色权限</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: '总用户', value: stats.total, color: 'text-white', bg: 'bg-slate-500/10', icon: Users, border: 'border-slate-600/30' },
          { label: '已启用', value: stats.active, color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: Shield, border: 'border-emerald-500/30' },
          { label: '总经理', value: stats.general, color: 'text-gold-400', bg: 'bg-gold-500/10', icon: Crown, border: 'border-gold-500/30' },
          { label: '收益经理', value: stats.revenue, color: 'text-blue-400', bg: 'bg-blue-500/10', icon: TrendingUp, border: 'border-blue-500/30' },
          { label: '财务', value: stats.finance, color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: PiggyBank, border: 'border-emerald-500/30' },
          { label: '前台', value: stats.reception, color: 'text-slate-400', bg: 'bg-slate-500/10', icon: ConciergeBell, border: 'border-slate-600/30' }
        ].map((item, i) => (
          <div
            key={i}
            className={cn(
              'rounded-xl p-4 border transition hover:shadow-lg',
              'bg-panel',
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

      <div className="bg-panel rounded-xl border border-slate-700/50 shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-700/50 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <Input
              prefix={<Search className="w-4 h-4 text-slate-500" />}
              placeholder="搜索姓名、账号..."
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              allowClear
            />
          </div>
          <Space>
            <Button
              type="primary"
              icon={<Plus className="w-4 h-4" />}
              onClick={handleAdd}
              size="large"
            >
              新增用户
            </Button>
          </Space>
        </div>
        <Table
          columns={columns}
          dataSource={filteredUsers}
          rowKey="id"
          pagination={{ pageSize: 8, showSizeChanger: false }}
          size="middle"
          className="users-table"
          rowClassName="hover:!bg-slate-800/40"
        />
      </div>

      <Modal
        title={
          <span className="text-white flex items-center gap-2">
            <UserCog className="w-5 h-5 text-gold-400" />
            {editingUser ? '编辑用户' : '新增用户'}
          </span>
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleSave}
        okText="保存"
        width={480}
        className="user-modal"
      >
        <Form form={userForm} layout="vertical" className="mt-4">
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              label={<span className="text-slate-300">账号</span>}
              name="username"
              rules={[{ required: true, message: '请输入账号' }]}
            >
              <Input placeholder="登录账号" className="!bg-slate-800" disabled={!!editingUser} />
            </Form.Item>
            <Form.Item
              label={<span className="text-slate-300">姓名</span>}
              name="name"
              rules={[{ required: true, message: '请输入姓名' }]}
            >
              <Input placeholder="用户姓名" className="!bg-slate-800" />
            </Form.Item>
          </div>
          {!editingUser && (
            <Form.Item
              label={<span className="text-slate-300">初始密码</span>}
              name="password"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password placeholder="请输入初始密码" className="!bg-slate-800" />
            </Form.Item>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              label={<span className="text-slate-300">角色</span>}
              name="role"
              rules={[{ required: true }]}
            >
              <Select
                options={(Object.keys(ROLE_LABELS) as UserRole[]).map(r => ({
                  label: ROLE_LABELS[r],
                  value: r
                }))}
              />
            </Form.Item>
            <Form.Item
              label={<span className="text-slate-300">状态</span>}
              name="status"
              valuePropName="checked"
              getValueFromEvent={(checked) => checked ? 'active' : 'disabled'}
              getValueProps={(v) => ({ checked: v === 'active' })}
            >
              <Switch
                checkedChildren="启用"
                unCheckedChildren="禁用"
              />
            </Form.Item>
          </div>
        </Form>
      </Modal>

      <style>{`
        .users-table .ant-table { background: transparent !important; }
        .users-table .ant-table-thead > tr > th {
          background: #1e293b !important;
          color: #94a3b8 !important;
          border-bottom: 1px solid #334155 !important;
          font-weight: 600;
        }
        .users-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #1e293b !important;
          color: #cbd5e1;
        }
        .users-table .ant-table-row:hover > td { background: transparent !important; }
        .users-table .ant-pagination { padding: 16px !important; }
        .users-table .ant-pagination-item, .users-table .ant-pagination-prev, .users-table .ant-pagination-next {
          background: #1e293b !important;
          border-color: #334155 !important;
        }
        .users-table .ant-pagination-item a { color: #94a3b8 !important; }
        .users-table .ant-pagination-item-active { border-color: #d4a853 !important; }
        .users-table .ant-pagination-item-active a { color: #d4a853 !important; }
        .user-modal .ant-modal-content, .user-modal .ant-modal-header { background: #0f172a !important; }
        .user-modal .ant-modal-title { color: white !important; }
        .user-modal .ant-form-item-label > label { color: #cbd5e1 !important; }
        .user-modal input, .user-modal .ant-select-selector {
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

export default UserManagementPage;
