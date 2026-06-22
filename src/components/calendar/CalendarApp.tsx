import { useState } from 'react';
import type { CalendarEvent } from '../../lib/events';
import { MONTH_NAMES, dateKey } from '../../lib/dates';
import { useEvents } from './useEvents';
import YearGrid from './YearGrid';
import MonthView from './MonthView';
import DayView from './DayView';
import EventModal from './EventModal';

type View = 'year' | 'month' | 'day';

export default function CalendarApp() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [view, setView] = useState<View>('year');
  const [activeMonth, setActiveMonth] = useState(new Date().getMonth());
  const [activeDay, setActiveDay] = useState<Date>(new Date());

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [modalDate, setModalDate] = useState<string>(dateKey(new Date()));

  const { events, loading, error, needsAuth, createEvent, updateEvent, deleteEvent } =
    useEvents(year);

  function openCreate(date: Date) {
    setEditing(null);
    setModalDate(dateKey(date));
    setModalOpen(true);
  }

  function openEdit(event: CalendarEvent) {
    setEditing(event);
    setModalDate(event.allDay ? event.start : dateKey(new Date(event.start)));
    setModalOpen(true);
  }

  function goMonth(month: number) {
    setActiveMonth(month);
    setView('month');
  }

  function goDay(date: Date) {
    setActiveDay(date);
    setActiveMonth(date.getMonth());
    setView('day');
  }

  if (needsAuth) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <h2 className="text-2xl font-semibold">Conecta tu Google Calendar</h2>
        <p className="max-w-sm text-slate-500">
          Para ver y gestionar tus eventos necesitas autorizar el acceso a tu calendario.
        </p>
        <a
          href="/api/auth/login"
          className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700"
        >
          Conectar con Google
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setYear((y) => y - 1)}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 hover:bg-slate-100"
          >
            ‹
          </button>
          <h1 className="min-w-[140px] text-center text-2xl font-bold">
            {view === 'year' && year}
            {view === 'month' && `${MONTH_NAMES[activeMonth]} ${year}`}
            {view === 'day' &&
              `${activeDay.getDate()} ${MONTH_NAMES[activeDay.getMonth()]} ${year}`}
          </h1>
          <button
            onClick={() => setYear((y) => y + 1)}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 hover:bg-slate-100"
          >
            ›
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex overflow-hidden rounded-lg border border-slate-300">
            {(['year', 'month', 'day'] as View[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={[
                  'px-3 py-1.5 text-sm',
                  view === v ? 'bg-indigo-600 text-white' : 'bg-white hover:bg-slate-100',
                ].join(' ')}
              >
                {v === 'year' ? 'Año' : v === 'month' ? 'Mes' : 'Día'}
              </button>
            ))}
          </div>
          <button
            onClick={() => openCreate(view === 'day' ? activeDay : new Date(year, activeMonth, 1))}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            + Evento
          </button>
          <form action="/api/auth/logout" method="post">
            <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100">
              Salir
            </button>
          </form>
        </div>
      </header>

      {loading && <p className="py-10 text-center text-slate-400">Cargando eventos…</p>}
      {error && <p className="py-4 text-center text-red-600">{error}</p>}

      {!loading && view === 'year' && (
        <YearGrid year={year} events={events} onSelectMonth={goMonth} onSelectDay={goDay} />
      )}
      {!loading && view === 'month' && (
        <MonthView
          year={year}
          month={activeMonth}
          events={events}
          onSelectDay={goDay}
          onCreate={openCreate}
          onSelectEvent={openEdit}
        />
      )}
      {!loading && view === 'day' && (
        <DayView
          date={activeDay}
          events={events}
          onCreate={openCreate}
          onSelectEvent={openEdit}
        />
      )}

      {modalOpen && (
        <EventModal
          event={editing}
          defaultDate={modalDate}
          onClose={() => setModalOpen(false)}
          onSave={(input) =>
            editing ? updateEvent(editing.id, input) : createEvent(input)
          }
          onDelete={deleteEvent}
        />
      )}
    </div>
  );
}
