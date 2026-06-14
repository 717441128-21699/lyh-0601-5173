interface OverbookAlertProps {
  className?: string;
}

export default function OverbookAlert({ className }: OverbookAlertProps) {
  return (
    <div className={className}>
      <div className="text-slate-500 text-center py-12">
        超售告警组件（开发中）
      </div>
    </div>
  );
}
