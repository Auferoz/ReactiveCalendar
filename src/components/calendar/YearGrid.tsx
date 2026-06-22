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

function MiniMonth({
  year,
  month,
  events,
  index,
  onSelectMonth,
  onSelectDay,
}: {
  year: number;
  month: number;
  events: CalendarEvent[];
  index: number;
  onSelectMonth: (m: number) => void;
  onSelectDay: (d: Date) => void;
}) {
  const weeks = monthMatrix(year, month);
  const count = weeks
    .flat()
    .filter((d) => d.getMonth() === month)
    .reduce((acc, d) => acc + (eventsForDay(events, d).length > 0 ? 1 : 0), 0);

  return (
    <div
      className="glass glass-hover animate-fade-up group rounded-2xl p-4"
      style={{ animationDelay: `${index * 35}ms` }}
    >
      <div className="mb-3 flex items-baseline justify-between">
        <button
          onClick={() => onSelectMonth(month)}
          aria-label={`Ver ${MONTH_NAMES[month]} de ${year}`}
          className="font-display text-base font-semibold tracking-tight transition-colors group-hover:text-accent"
        >
          {MONTH_NAMES[month]}
        </button>
        {count > 0 && (
          <span
            aria-label={`${count} días con eventos`}
            className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-medium text-accent tabular-nums"
          >
            {count}
          </span>
        )}
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center text-[10px]">
        {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => (
          <span key={i} aria-hidden="true" className="font-medium text-zinc-500">{d}</span>
        ))}
        {weeks.flat().map((day) => {
          const inMonth = day.getMonth() === month;
          const hasEvents = inMonth && eventsForDay(events, day).length > 0;
          const today = isToday(day) && inMonth;
          return (
            <button
              key={dateKey(day)}
              onClick={() => inMonth && onSelectDay(day)}
              disabled={!inMonth}
              aria-hidden={!inMonth}
              aria-current={today ? 'date' : undefined}
              aria-label={
                inMonth
                  ? `${day.getDate()} de ${MONTH_NAMES[month]}${hasEvents ? ', con eventos' : ''}${today ? ' (hoy)' : ''}`
                  : undefined
              }
              className={[
                'relative mx-auto flex h-6 w-6 items-center justify-center rounded-md tabular-nums transition-colors',
                !inMonth ? 'text-transparent' : 'text-zinc-300 hover:bg-white/10 hover:text-white',
                today ? 'bg-accent font-semibold text-[#041124] hover:bg-accent' : '',
              ].join(' ')}
            >
              {day.getDate()}
              {hasEvents && !today && (
                <span className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent" aria-hidden="true" />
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
          index={month}
          events={events}
          onSelectMonth={onSelectMonth}
          onSelectDay={onSelectDay}
        />
      ))}
    </div>
  );
}
