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
import { eventColor } from './colors';
import { Plus } from './Icons';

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
    <div className="glass overflow-hidden rounded-2xl">
      <div className="grid grid-cols-7 border-b border-white/8 text-center text-xs font-semibold uppercase tracking-wide text-zinc-400">
        {WEEKDAY_LABELS.map((d) => (
          <div key={d} className="py-3">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {weeks.flat().map((day) => {
          const inMonth = day.getMonth() === month;
          const dayEvents = eventsForDay(events, day);
          const today = isToday(day);
          return (
            <div
              key={dateKey(day)}
              className={[
                'group relative min-h-[104px] border-b border-r border-white/5 p-1.5 transition-colors',
                inMonth ? 'hover:bg-white/[0.03]' : 'bg-black/20',
              ].join(' ')}
            >
              <div className="flex items-center justify-between">
                <button
                  onClick={() => onSelectDay(day)}
                  aria-current={today ? 'date' : undefined}
                  aria-label={`${day.getDate()} de ${MONTH_NAMES[day.getMonth()]}${
                    dayEvents.length ? `, ${dayEvents.length} evento${dayEvents.length > 1 ? 's' : ''}` : ''
                  }${today ? ' (hoy)' : ''}`}
                  className={[
                    'flex h-7 w-7 items-center justify-center rounded-lg text-xs tabular-nums transition-colors',
                    today
                      ? 'today-ring bg-accent font-bold text-[#041124]'
                      : inMonth
                        ? 'text-zinc-300 hover:bg-white/10 hover:text-white'
                        : 'text-zinc-700',
                  ].join(' ')}
                >
                  {day.getDate()}
                </button>
                {inMonth && (
                  <button
                    onClick={() => onCreate(day)}
                    aria-label="Nuevo evento"
                    className="rounded-md p-1 text-zinc-600 opacity-0 transition-opacity hover:bg-accent/15 hover:text-accent group-hover:opacity-100"
                  >
                    <Plus width={14} height={14} />
                  </button>
                )}
              </div>

              <div className="mt-1 space-y-1">
                {dayEvents.slice(0, 3).map((e) => {
                  const c = eventColor(e.colorId);
                  return (
                    <button
                      key={e.id}
                      onClick={() => onSelectEvent(e)}
                      aria-label={`${e.title}${e.allDay ? ', todo el día' : `, ${formatTime(e.start)}`}. Editar`}
                      style={{
                        backgroundColor: `color-mix(in oklab, ${c} 18%, transparent)`,
                        color: c,
                      }}
                      className="flex w-full items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-left text-[11px] font-medium transition-transform hover:scale-[1.02]"
                    >
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: c }}
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {!e.allDay && (
                          <span className="mr-1 opacity-70 tabular-nums">{formatTime(e.start)}</span>
                        )}
                        {e.title}
                      </span>
                    </button>
                  );
                })}
                {dayEvents.length > 3 && (
                  <button
                    onClick={() => onSelectDay(day)}
                    className="px-1.5 text-[10px] font-medium text-zinc-500 hover:text-accent"
                  >
                    +{dayEvents.length - 3} más
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
