interface CompetitorPriceMonitorProps {
  className?: string;
}

export default function CompetitorPriceMonitor({ className }: CompetitorPriceMonitorProps) {
  return (
    <div className={className}>
      <div className="text-slate-500 text-center py-12">
        竞品价格监控组件（开发中）
      </div>
    </div>
  );
}
