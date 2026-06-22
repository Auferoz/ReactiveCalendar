import type { CalendarEvent } from '../../lib/events';
import { WEEKDAY_LABELS, eventsForDay, formatTime, mondayIndex } from '../../lib/dates';
import { eventColor } from './colors';
import { Plus, CalDay } from './Icons';

interface Props {
  date: Date;
  events: CalendarEvent[];
  onCreate: (date: Date) => void;
  onSelectEvent: (event: CalendarEvent) => void;
}

export default function DayView({ date, events, onCreate, onSelectEvent }: Props) {
  const dayEvents = eventsForDay(events, date);
  const weekday = WEEKDAY_LABELS[mondayIndex(date)];

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-accent">{weekday}</p>
          <h2 className="font-display text-4xl font-bold tabular-nums">{date.getDate()}</h2>
        </div>
        <button
          onClick={() => onCreate(date)}
          className="btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold"
        >
          <Plus width={16} height={16} /> Nuevo evento
        </button>
      </div>

      {dayEvents.length === 0 ? (
        <div className="glass flex flex-col items-center gap-3 rounded-2xl py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-zinc-400">
            <CalDay width={22} height={22} />
          </span>
          <p className="text-sm text-zinc-400">No hay eventos este día.</p>
          <button
            onClick={() => onCreate(date)}
            className="text-sm font-medium text-accent hover:underline"
          >
            Añadir el primero
          </button>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {dayEvents.map((e, i) => {
            const c = eventColor(e.colorId);
            return (
              <li
                key={e.id}
                className="animate-fade-up"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <button
                  onClick={() => onSelectEvent(e)}
                  aria-label={`${e.title}${e.allDay ? ', todo el día' : `, ${formatTime(e.start)}`}. Editar evento`}
                  className="glass glass-hover flex w-full items-stretch gap-3 overflow-hidden rounded-2xl p-3 text-left"
                >
                  <span className="w-1 shrink-0 rounded-full" style={{ backgroundColor: c }} aria-hidden="true" />
                  <span className="w-24 shrink-0 pt-0.5 text-sm font-semibold tabular-nums" style={{ color: c }}>
                    {e.allDay ? 'Todo el día' : formatTime(e.start)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-zinc-100">{e.title}</span>
                    {e.description && (
                      <span className="mt-0.5 block truncate text-sm text-zinc-400">
                        {e.description}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
