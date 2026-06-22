import type { CalendarEvent } from '../../lib/events';
import {
  MONTH_NAMES,
  dateKey,
  eventsForDay,
  isToday,
  monthMatrix,
} from '../../lib/dates';

interface Props {
  year: number;
  events: CalendarEvent[];
  onSelectMonth: (month: number) => void;
  onSelectDay: (date: Date) => void;
}

function MiniMonth({ year, month, events, onSelectMonth, onSelectDay }: {
  year: number;
  month: number;
  events: CalendarEvent[];
  onSelectMonth: (m: number) => void;
  onSelectDay: (d: Date) => void;
}) {
  const weeks = monthMatrix(year, month);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      <button
        onClick={() => onSelectMonth(month)}
        className="mb-2 w-full text-left text-sm font-semibold text-indigo-700 hover:underline"
      >
        {MONTH_NAMES[month]}
      </button>
      <div className="grid grid-cols-7 gap-0.5 text-center text-[10px]">
        {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => (
          <span key={i} className="text-slate-400">{d}</span>
        ))}
        {weeks.flat().map((day) => {
          const inMonth = day.getMonth() === month;
          const hasEvents = inMonth && eventsForDay(events, day).length > 0;
          return (
            <button
              key={dateKey(day)}
              onClick={() => inMonth && onSelectDay(day)}
              disabled={!inMonth}
              className={[
                'relative aspect-square rounded text-[10px]',
                inMonth ? 'text-slate-700 hover:bg-indigo-50' : 'text-transparent',
                isToday(day) && inMonth ? 'bg-indigo-600 font-bold text-white hover:bg-indigo-600' : '',
              ].join(' ')}
            >
              {day.getDate()}
              {hasEvents && !isToday(day) && (
                <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-indigo-500" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function YearGrid({ year, events, onSelectMonth, onSelectDay }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {MONTH_NAMES.map((_, month) => (
        <MiniMonth
          key={month}
          year={year}
          month={month}
          events={events}
          onSelectMonth={onSelectMonth}
          onSelectDay={onSelectDay}
        />
      ))}
    </div>
  );
}
