import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Home, Lock } from 'lucide-react';
import { ROLE_LABELS, type UserRole } from '@/types';

interface ForbiddenPageProps {
  requiredRoles?: UserRole[];
  userRole?: UserRole;
}

const ForbiddenPage: React.FC<ForbiddenPageProps> = ({ requiredRoles, userRole }) => {
  return (
    <div className="min-h-screen w-full flex items-center justify-center dashboard-bg px-4">
      <div className="text-center max-w-lg animate-fade-in">
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-danger-500/20 to-danger-600/10 border border-danger-500/20 flex items-center justify-center">
              <Shield className="w-14 h-14 text-danger-400" />
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-xl bg-panel border border-border flex items-center justify-center">
              <Lock className="w-5 h-5 text-gold-400" />
            </div>
          </div>
        </div>

        <div className="text-[80px] font-black font-serif bg-gradient-to-b from-danger-400 via-danger-500 to-danger-700 bg-clip-text text-transparent leading-none mb-4">
          403
        </div>

        <h1 className="text-2xl md:text-3xl font-bold text-white mb-3 font-serif">
          访问被拒绝
        </h1>
        <p className="text-slate-400 mb-6 leading-relaxed">
          抱歉，您当前没有权限访问此页面。<br />
          请联系管理员获取相应权限。
        </p>

        {(requiredRoles || userRole) && (
          <div className="mb-8 p-5 rounded-xl bg-panel/50 border border-border text-left space-y-3">
            {userRole && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">您的角色</span>
                <span className="text-slate-300 font-medium">
                  {ROLE_LABELS[userRole]}
                </span>
              </div>
            )}
            {requiredRoles && requiredRoles.length > 0 && (
              <div className="flex items-start justify-between text-sm gap-4">
                <span className="text-slate-500 shrink-0">所需角色</span>
                <div className="flex flex-wrap gap-2 justify-end">
                  {requiredRoles.map((role) => (
                    <span
                      key={role}
                      className="px-2.5 py-1 rounded-md bg-gold-500/10 text-gold-400 text-xs font-medium"
                    >
                      {ROLE_LABELS[role]}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <Link
          to="/dashboard"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl btn-primary-gold"
        >
          <Home className="w-4 h-4" />
          <span>返回首页</span>
        </Link>
      </div>
    </div>
  );
};

export default ForbiddenPage;
