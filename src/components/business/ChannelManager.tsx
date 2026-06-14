interface ChannelManagerProps {
  className?: string;
}

export default function ChannelManager({ className }: ChannelManagerProps) {
  return (
    <div className={className}>
      <div className="text-slate-500 text-center py-12">
        渠道管理组件（开发中）
      </div>
    </div>
  );
}
