interface BookingListProps {
  className?: string;
}

export default function BookingList({ className }: BookingListProps) {
  return (
    <div className={className}>
      <div className="text-slate-500 text-center py-12">
        预订列表组件（开发中）
      </div>
    </div>
  );
}
