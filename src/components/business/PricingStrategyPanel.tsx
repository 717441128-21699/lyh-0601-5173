interface PricingStrategyPanelProps {
  className?: string;
}

export default function PricingStrategyPanel({ className }: PricingStrategyPanelProps) {
  return (
    <div className={className}>
      <div className="text-slate-500 text-center py-12">
        定价策略面板组件（开发中）
      </div>
    </div>
  );
}
