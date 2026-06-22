import { useCallback, useEffect, useState } from 'react';
import type { CalendarEvent } from '../../lib/events';
import { MONTH_NAMES, dateKey } from '../../lib/dates';
import { useEvents } from './useEvents';
import YearGrid from './YearGrid';
import MonthView from './MonthView';
import DayView from './DayView';
import EventModal from './EventModal';
import QuickJump from './QuickJump';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Today,
  GridYear,
  CalMonth,
  CalDay,
  LogOut,
  Spark,
} from './Icons';

type View = 'year' | 'month' | 'day';

const VIEWS: { id: View; label: string; Icon: typeof GridYear }[] = [
  { id: 'year', label: 'Año', Icon: GridYear },
  { id: 'month', label: 'Mes', Icon: CalMonth },
  { id: 'day', label: 'Día', Icon: CalDay },
];

export default function CalendarApp() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [view, setView] = useState<View>('year');
  const [activeMonth, setActiveMonth] = useState(new Date().getMonth());
  const [activeDay, setActiveDay] = useState<Date>(new Date());
  const [jumpOpen, setJumpOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [modalDate, setModalDate] = useState<string>(dateKey(new Date()));

  const { events, loading, error, needsAuth, createEvent, updateEvent, deleteEvent } =
    useEvents(year);

  const openCreate = useCallback((date: Date) => {
    setEditing(null);
    setModalDate(dateKey(date));
    setModalOpen(true);
  }, []);

  const openEdit = useCallback((event: CalendarEvent) => {
    setEditing(event);
    setModalDate(event.allDay ? event.start : dateKey(new Date(event.start)));
    setModalOpen(true);
  }, []);

  const goMonth = useCallback((month: number) => {
    setActiveMonth(month);
    setView('month');
  }, []);

  const goDay = useCallback((date: Date) => {
    setActiveDay(date);
    setActiveMonth(date.getMonth());
    setYear(date.getFullYear());
    setView('day');
  }, []);

  const goToday = useCallback(() => {
    const now = new Date();
    setYear(now.getFullYear());
    setActiveMonth(now.getMonth());
    setActiveDay(now);
  }, []);

  /** Navegación contextual: avanza/retrocede según la vista activa. */
  const navigate = useCallback(
    (delta: number) => {
      if (view === 'year') {
        setYear((y) => y + delta);
      } else if (view === 'month') {
        const d = new Date(year, activeMonth + delta, 1);
        setYear(d.getFullYear());
        setActiveMonth(d.getMonth());
      } else {
        const d = new Date(activeDay);
        d.setDate(d.getDate() + delta);
        setActiveDay(d);
        setActiveMonth(d.getMonth());
        setYear(d.getFullYear());
      }
    },
    [view, year, activeMonth, activeDay],
  );

  // Atajos de teclado: ← → navegan, T = hoy.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (modalOpen || jumpOpen) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') navigate(-1);
      else if (e.key === 'ArrowRight') navigate(1);
      else if (e.key.toLowerCase() === 't') goToday();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navigate, goToday, modalOpen, jumpOpen]);

  if (needsAuth) {
    return (
      <main id="main" className="relative flex min-h-dvh flex-col items-center justify-center px-6 text-center">
        <div className="glass animate-fade-up max-w-md rounded-3xl p-10">
          <span className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent">
            <Spark width={26} height={26} />
          </span>
          <h1 className="font-display text-3xl font-bold tracking-tight">ReactiveCalendar</h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-zinc-400">
            Tu año entero en una sola vista. Conecta tu Google Calendar para ver y gestionar
            todos tus eventos.
          </p>
          <a
            href="/api/auth/login"
            className="btn-accent mt-7 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
          >
            <Spark width={16} height={16} />
            Conectar con Google
          </a>
        </div>
      </main>
    );
  }

  const title =
    view === 'year'
      ? String(year)
      : view === 'month'
        ? `${MONTH_NAMES[activeMonth]} ${year}`
        : `${activeDay.getDate()} ${MONTH_NAMES[activeDay.getMonth()]} ${year}`;

  const contentKey = `${view}-${year}-${activeMonth}-${dateKey(activeDay)}`;

  return (
    <div className="mx-auto min-h-dvh max-w-[1320px] px-3 pb-16 sm:px-6">
      {/* Top bar */}
      <header className="sticky top-0 z-30 -mx-3 mb-6 px-3 py-3 sm:-mx-6 sm:px-6">
        <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-3 py-2.5 sm:px-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <Spark width={18} height={18} />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">
              Reactive<span className="text-accent">Calendar</span>
            </span>
          </div>

          {/* Period navigator */}
          <div className="relative order-3 flex w-full items-center justify-center gap-1 sm:order-2 sm:w-auto">
            <button
              onClick={() => navigate(-1)}
              aria-label="Anterior"
              className="rounded-xl p-2 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            >
              <ChevronLeft />
            </button>

            <button
              onClick={() => setJumpOpen((o) => !o)}
              aria-haspopup="dialog"
              aria-expanded={jumpOpen}
              aria-label={`Saltar a otra fecha. Periodo actual: ${title}`}
              className="min-w-[150px] rounded-xl px-3 py-1.5 text-center font-display text-lg font-semibold tabular-nums transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            >
              {title}
            </button>

            <button
              onClick={() => navigate(1)}
              aria-label="Siguiente"
              className="rounded-xl p-2 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            >
              <ChevronRight />
            </button>

            <button
              onClick={goToday}
              className="ml-1 inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-accent/40 hover:text-white"
            >
              <Today width={14} height={14} /> Hoy
            </button>

            {jumpOpen && (
              <QuickJump
                year={year}
                activeMonth={activeMonth}
                onYear={setYear}
                onPickMonth={(m) => {
                  goMonth(m);
                  setJumpOpen(false);
                }}
                onClose={() => setJumpOpen(false)}
              />
            )}
          </div>

          {/* Actions */}
          <div className="order-2 flex items-center gap-2 sm:order-3">
            {/* Segmented view switcher */}
            <div role="group" aria-label="Cambiar vista" className="flex rounded-xl border border-white/10 p-0.5">
              {VIEWS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setView(id)}
                  aria-pressed={view === id}
                  title={label}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                    view === id
                      ? 'bg-accent text-[#041124]'
                      : 'text-zinc-400 hover:text-white',
                  ].join(' ')}
                >
                  <Icon width={15} height={15} />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </div>

            <button
              onClick={() =>
                openCreate(view === 'day' ? activeDay : new Date(year, activeMonth, 1))
              }
              aria-label="Crear evento"
              className="btn-accent inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <Plus width={15} height={15} />
              <span className="hidden sm:inline">Evento</span>
            </button>

            <form action="/api/auth/logout" method="post">
              <button
                aria-label="Cerrar sesión"
                className="rounded-xl p-2 text-zinc-500 transition-colors hover:bg-white/10 hover:text-white"
              >
                <LogOut width={16} height={16} />
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Status */}
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-center text-sm text-red-300"
        >
          {error}
        </p>
      )}

      {/* Content */}
      <main id="main" aria-label="Calendario" key={contentKey} className="animate-fade-up">
        {loading ? (
          <div
            role="status"
            aria-live="polite"
            className="flex min-h-[50vh] items-center justify-center text-sm text-zinc-400"
          >
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 animate-ping rounded-full bg-accent" />
              Cargando eventos…
            </span>
          </div>
        ) : view === 'year' ? (
          <YearGrid year={year} events={events} onSelectMonth={goMonth} onSelectDay={goDay} />
        ) : view === 'month' ? (
          <MonthView
            year={year}
            month={activeMonth}
            events={events}
            onSelectDay={goDay}
            onCreate={openCreate}
            onSelectEvent={openEdit}
          />
        ) : (
          <DayView
            date={activeDay}
            events={events}
            onCreate={openCreate}
            onSelectEvent={openEdit}
          />
        )}
      </main>

      {modalOpen && (
        <EventModal
          event={editing}
          defaultDate={modalDate}
          onClose={() => setModalOpen(false)}
          onSave={(input) => (editing ? updateEvent(editing.id, input) : createEvent(input))}
          onDelete={deleteEvent}
        />
      )}
    </div>
  );
}
