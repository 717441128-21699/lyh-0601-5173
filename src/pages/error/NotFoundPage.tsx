import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, AlertTriangle } from 'lucide-react';

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full flex items-center justify-center dashboard-bg px-4">
      <div className="text-center max-w-lg animate-fade-in">
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <div className="text-[160px] md:text-[200px] font-black font-serif bg-gradient-to-b from-gold-400 via-gold-500 to-gold-700 bg-clip-text text-transparent leading-none">
              404
            </div>
            <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-danger-500/10 flex items-center justify-center animate-pulse-slow">
              <AlertTriangle className="w-8 h-8 text-danger-500" />
            </div>
          </div>
        </div>

        <h1 className="text-2xl md:text-3xl font-bold text-white mb-3 font-serif">
          页面未找到
        </h1>
        <p className="text-slate-400 mb-8 leading-relaxed">
          抱歉，您访问的页面不存在或已被移除。<br />
          请检查链接是否正确，或返回首页继续浏览。
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl btn-ghost"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回上一页</span>
          </button>
          <Link
            to="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl btn-primary-gold"
          >
            <Home className="w-4 h-4" />
            <span>返回首页</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
