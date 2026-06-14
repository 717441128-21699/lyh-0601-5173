interface RoomCalendarProps {
  className?: string;
}

export default function RoomCalendar({ className }: RoomCalendarProps) {
  return (
    <div className={className}>
      <div className="text-slate-500 text-center py-12">
        房态日历组件（开发中）
      </div>
    </div>
  );
}
