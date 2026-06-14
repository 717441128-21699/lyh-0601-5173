import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Checkbox, Button, message, Spin } from 'antd';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Diamond, User, Lock, Hotel, Shield } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { authApi } from '@/services/auth';
import { ROLE_LABELS, type UserRole } from '@/types';

const { Option } = Select;

interface LoginFormValues {
  username: string;
  password: string;
  role: UserRole;
  remember: boolean;
}

interface LocationState {
  from?: {
    pathname: string;
  };
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [form] = Form.useForm<LoginFormValues>();
  const [loading, setLoading] = useState(false);
  const { isAuthenticated, login: saveAuth } = useAuthStore();

  const state = location.state as LocationState;
  const from = state?.from?.pathname || '/dashboard';

  useEffect(() => {
    const savedUsername = localStorage.getItem('hotel-remember-username');
    const savedRole = localStorage.getItem('hotel-remember-role');
    if (savedUsername) {
      form.setFieldsValue({
        username: savedUsername,
        role: (savedRole as UserRole) || 'reception',
        remember: true,
      });
    }
  }, [form]);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (values: LoginFormValues) => {
    setLoading(true);
    try {
      const result = await authApi.login({
        username: values.username,
        password: values.password,
        role: values.role,
      });

      saveAuth(result);

      if (values.remember) {
        localStorage.setItem('hotel-remember-username', values.username);
        localStorage.setItem('hotel-remember-role', values.role);
      } else {
        localStorage.removeItem('hotel-remember-username');
        localStorage.removeItem('hotel-remember-role');
      }

      message.success(`欢迎回来，${result.user.name}`);
      navigate(from, { replace: true });
    } catch (err) {
      message.error(err instanceof Error ? err.message : '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex items-center justify-center">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(13, 26, 43, 0.85) 0%, rgba(30, 58, 95, 0.75) 50%, rgba(15, 23, 42, 0.9) 100%), url('https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20hotel%20lobby%20interior%20at%20night%20with%20warm%20golden%20lighting%20elegant%20marble%20floors%20chandelier&image_size=landscape_16_9')`,
        }}
      />

      <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-gold-500/10 blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-primary-500/20 blur-3xl animate-pulse-slow" />

      <div className="relative z-10 w-full max-w-6xl mx-4">
        <div className="glass-card shadow-2xl overflow-hidden animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[600px]">
            <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-primary-900/60 via-primary-800/40 to-primary-950/60">
              <div className="animate-slide-up">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-glow">
                    <Diamond className="w-8 h-8 text-primary-900" />
                  </div>
                  <div>
                    <div className="text-gold-400 text-sm font-medium tracking-widest">YUEXIANG HOTEL</div>
                  </div>
                </div>

                <h1 className="font-serif text-5xl font-bold text-white mb-4 leading-tight">
                  悦享大酒店
                </h1>
                <p className="font-serif text-2xl text-gold-300 mb-2">收益管理平台</p>
                <p className="text-slate-400 text-base leading-relaxed max-w-md">
                  Revenue Management Platform — 智能定价 · 精准控房 · 收益最大化
                </p>
              </div>

              <div className="space-y-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                <div className="flex items-center gap-3 text-slate-300">
                  <div className="w-10 h-10 rounded-lg bg-gold-500/10 flex items-center justify-center">
                    <Hotel className="w-5 h-5 text-gold-400" />
                  </div>
                  <span>实时房态监控 · 动态库存管理</span>
                </div>
                <div className="flex items-center gap-3 text-slate-300">
                  <div className="w-10 h-10 rounded-lg bg-gold-500/10 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-gold-400" />
                  </div>
                  <span>智能价格策略 · 多角色权限体系</span>
                </div>
                <div className="flex items-center gap-3 text-slate-300">
                  <div className="w-10 h-10 rounded-lg bg-gold-500/10 flex items-center justify-center">
                    <User className="w-5 h-5 text-gold-400" />
                  </div>
                  <span>全渠道数据分析 · 可视化报表</span>
                </div>
              </div>

              <div className="text-slate-500 text-sm animate-slide-up" style={{ animationDelay: '0.4s' }}>
                © 2024 悦享大酒店 · All Rights Reserved
              </div>
            </div>

            <div className="flex flex-col justify-center p-8 lg:p-12">
              <div className="max-w-md mx-auto w-full">
                <div className="lg:hidden flex flex-col items-center mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-glow mb-4">
                    <Diamond className="w-9 h-9 text-primary-900" />
                  </div>
                  <h1 className="font-serif text-3xl font-bold text-white">悦享大酒店</h1>
                  <p className="text-gold-400">收益管理平台</p>
                </div>

                <h2 className="text-2xl font-bold text-white mb-2">欢迎登录</h2>
                <p className="text-slate-400 mb-8">请输入您的账号信息以继续</p>

                <Spin spinning={loading} tip="登录中...">
                  <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    initialValues={{ role: 'reception', remember: true }}
                    className="space-y-1"
                  >
                    <Form.Item
                      label={<span className="text-slate-300 font-medium">账号</span>}
                      name="username"
                      rules={[{ required: true, message: '请输入账号' }]}
                    >
                      <Input
                        size="large"
                        prefix={<User className="w-4 h-4 text-slate-500" />}
                        placeholder="请输入账号"
                        className="!bg-panel/50 !backdrop-blur-sm !border-slate-600/50 !rounded-xl !py-3 !text-white placeholder:text-slate-500 hover:!border-gold-500/50 focus-within:!border-gold-500"
                      />
                    </Form.Item>

                    <Form.Item
                      label={<span className="text-slate-300 font-medium">密码</span>}
                      name="password"
                      rules={[{ required: true, message: '请输入密码' }]}
                    >
                      <Input.Password
                        size="large"
                        prefix={<Lock className="w-4 h-4 text-slate-500" />}
                        placeholder="请输入密码"
                        className="!bg-panel/50 !backdrop-blur-sm !border-slate-600/50 !rounded-xl !py-3 !text-white placeholder:text-slate-500 hover:!border-gold-500/50 focus-within:!border-gold-500"
                      />
                    </Form.Item>

                    <Form.Item
                      label={<span className="text-slate-300 font-medium">登录角色</span>}
                      name="role"
                      rules={[{ required: true, message: '请选择登录角色' }]}
                    >
                      <Select
                        size="large"
                        placeholder="请选择登录角色"
                        className="!bg-panel/50 !backdrop-blur-sm !rounded-xl !h-11"
                      >
                        {(Object.keys(ROLE_LABELS) as UserRole[]).map((role) => (
                          <Option key={role} value={role}>
                            <span className="flex items-center gap-2">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{
                                  backgroundColor:
                                    role === 'general' ? '#ef4444' :
                                    role === 'revenue' ? '#10b981' :
                                    role === 'finance' ? '#f59e0b' : '#3b82f6',
                                }}
                              />
                              {ROLE_LABELS[role]}
                            </span>
                          </Option>
                        ))}
                      </Select>
                    </Form.Item>

                    <Form.Item name="remember" valuePropName="checked" className="mb-6">
                      <Checkbox className="!text-slate-400">
                        <span className="text-slate-400">记住登录信息</span>
                      </Checkbox>
                    </Form.Item>

                    <Button
                      type="primary"
                      htmlType="submit"
                      size="large"
                      disabled={loading}
                      className="w-full !h-12 !rounded-xl !text-base !font-semibold !bg-gradient-to-r !from-gold-500 !to-gold-600 !text-primary-900 !border-none hover:!from-gold-400 hover:!to-gold-500 hover:!shadow-glow !transition-all"
                    >
                      登 录
                    </Button>
                  </Form>
                </Spin>

                <div className="mt-8 p-4 rounded-xl bg-primary-800/30 border border-gold-500/20">
                  <p className="text-xs text-gold-400 font-medium mb-2">🔑 测试账号（密码均为 123456）</p>
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                    <div>前台：<span className="text-slate-300">reception</span></div>
                    <div>收益：<span className="text-slate-300">revenue</span></div>
                    <div>财务：<span className="text-slate-300">finance</span></div>
                    <div>总经理：<span className="text-slate-300">admin</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
