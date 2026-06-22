import type { CalendarEvent } from '../../lib/events';
import {
  MONTH_NAMES,
  WEEKDAY_LABELS,
  dateKey,
  eventsForDay,
  formatTime,
  isToday,
  monthMatrix,
} from '../../lib/dates';

interface Props {
  year: number;
  month: number;
  events: CalendarEvent[];
  onSelectDay: (date: Date) => void;
  onCreate: (date: Date) => void;
  onSelectEvent: (event: CalendarEvent) => void;
}

export default function MonthView({
  year,
  month,
  events,
  onSelectDay,
  onCreate,
  onSelectEvent,
}: Props) {
  const weeks = monthMatrix(year, month);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-medium text-slate-500">
        {WEEKDAY_LABELS.map((d) => (
          <div key={d} className="py-2">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {weeks.flat().map((day) => {
          const inMonth = day.getMonth() === month;
          const dayEvents = eventsForDay(events, day);
          return (
            <div
              key={dateKey(day)}
              className={[
                'group min-h-[96px] border-b border-r border-slate-100 p-1.5',
                inMonth ? 'bg-white' : 'bg-slate-50/60',
              ].join(' ')}
            >
              <div className="flex items-center justify-between">
                <button
                  onClick={() => onSelectDay(day)}
                  className={[
                    'flex h-6 w-6 items-center justify-center rounded-full text-xs',
                    isToday(day) ? 'bg-indigo-600 font-bold text-white' : 'text-slate-600 hover:bg-slate-100',
                    !inMonth ? 'text-slate-300' : '',
                  ].join(' ')}
                >
                  {day.getDate()}
                </button>
                <button
                  onClick={() => onCreate(day)}
                  className="hidden h-5 w-5 items-center justify-center rounded text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 group-hover:flex"
                  title="Nuevo evento"
                >
                  +
                </button>
              </div>
              <div className="mt-1 space-y-0.5">
                {dayEvents.slice(0, 3).map((e) => (
                  <button
                    key={e.id}
                    onClick={() => onSelectEvent(e)}
                    className="block w-full truncate rounded bg-indigo-100 px-1 py-0.5 text-left text-[11px] text-indigo-800 hover:bg-indigo-200"
                  >
                    {!e.allDay && <span className="mr-1 text-indigo-500">{formatTime(e.start)}</span>}
                    {e.title}
                  </button>
                ))}
                {dayEvents.length > 3 && (
                  <button
                    onClick={() => onSelectDay(day)}
                    className="px-1 text-[10px] text-slate-500 hover:underline"
                  >
                    +{dayEvents.length - 3} más
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="px-3 py-2 text-center text-xs text-slate-400">
        {MONTH_NAMES[month]} {year}
      </p>
    </div>
  );
}
