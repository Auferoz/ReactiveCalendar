import type { CalendarEvent } from '../../lib/events';
import { MONTH_NAMES, eventsForDay, formatTime } from '../../lib/dates';

interface Props {
  date: Date;
  events: CalendarEvent[];
  onCreate: (date: Date) => void;
  onSelectEvent: (event: CalendarEvent) => void;
}

export default function DayView({ date, events, onCreate, onSelectEvent }: Props) {
  const dayEvents = eventsForDay(events, date);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          {date.getDate()} de {MONTH_NAMES[date.getMonth()]} de {date.getFullYear()}
        </h2>
        <button
          onClick={() => onCreate(date)}
          className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + Nuevo evento
        </button>
      </div>

      {dayEvents.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white py-12 text-center text-slate-400">
          No hay eventos este día.
        </p>
      ) : (
        <ul className="space-y-2">
          {dayEvents.map((e) => (
            <li key={e.id}>
              <button
                onClick={() => onSelectEvent(e)}
                className="flex w-full items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm hover:border-indigo-300 hover:shadow"
              >
                <span className="mt-0.5 w-20 shrink-0 text-sm font-medium text-indigo-600">
                  {e.allDay ? 'Todo el día' : formatTime(e.start)}
                </span>
                <span className="min-w-0">
                  <span className="block font-medium text-slate-800">{e.title}</span>
                  {e.description && (
                    <span className="mt-0.5 block truncate text-sm text-slate-500">
                      {e.description}
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
