import { useEffect, useRef, useState } from 'react';
import type { CalendarEvent, EventInput } from '../../lib/events';
import { addDaysStr, dateKey, toISO } from '../../lib/dates';
import { Close, Trash } from './Icons';

interface Props {
  event: CalendarEvent | null;
  defaultDate: string;
  onClose: () => void;
  onSave: (input: EventInput) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

function timePart(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const fieldClass =
  'w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-accent/50 focus:bg-white/8 focus:outline-none';

export default function EventModal({ event, defaultDate, onClose, onSave, onDelete }: Props) {
  const [title, setTitle] = useState('');
  const [allDay, setAllDay] = useState(false);
  const [startDate, setStartDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('09:00');
  const [endDate, setEndDate] = useState(defaultDate);
  const [endTime, setEndTime] = useState('10:00');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!event) {
      setTitle('');
      setAllDay(false);
      setStartDate(defaultDate);
      setEndDate(defaultDate);
      setStartTime('09:00');
      setEndTime('10:00');
      setDescription('');
      return;
    }
    setTitle(event.title === '(sin título)' ? '' : event.title);
    setDescription(event.description);
    setAllDay(event.allDay);
    if (event.allDay) {
      setStartDate(event.start);
      setEndDate(addDaysStr(event.end, -1));
    } else {
      setStartDate(dateKey(new Date(event.start)));
      setEndDate(dateKey(new Date(event.end)));
      setStartTime(timePart(event.start));
      setEndTime(timePart(event.end));
    }
  }, [event, defaultDate]);

  // Cierre con Escape, atrapado de foco (Tab) y retorno de foco al cerrar.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  function buildInput(): EventInput {
    if (allDay) {
      return {
        title: title.trim() || '(sin título)',
        description,
        allDay: true,
        start: startDate,
        end: addDaysStr(endDate, 1),
      };
    }
    return {
      title: title.trim() || '(sin título)',
      description,
      allDay: false,
      start: toISO(startDate, startTime),
      end: toISO(endDate, endTime),
    };
  }

  async function handleSave() {
    setBusy(true);
    setError(null);
    try {
      await onSave(buildInput());
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al guardar');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!event || !onDelete) return;
    if (!confirm('¿Eliminar este evento?')) return;
    setBusy(true);
    setError(null);
    try {
      await onDelete(event.id);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al eliminar');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-modal-title"
        className="glass animate-pop w-full max-w-md rounded-t-3xl p-6 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="event-modal-title" className="font-display text-xl font-semibold">
            {event ? 'Editar evento' : 'Nuevo evento'}
          </h2>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Close />
          </button>
        </div>

        <div className="space-y-3.5">
          <input
            autoFocus
            type="text"
            aria-label="Título del evento"
            placeholder="Título del evento"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`${fieldClass} text-base`}
          />

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={allDay}
              onChange={(e) => setAllDay(e.target.checked)}
              className="h-4 w-4 accent-[#3482d3]"
            />
            Todo el día
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1 text-xs font-medium text-zinc-500">
              Inicio
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={fieldClass}
              />
            </label>
            {!allDay && (
              <label className="space-y-1 text-xs font-medium text-zinc-500">
                Hora
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className={fieldClass}
                />
              </label>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1 text-xs font-medium text-zinc-500">
              Fin
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={fieldClass}
              />
            </label>
            {!allDay && (
              <label className="space-y-1 text-xs font-medium text-zinc-500">
                Hora
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className={fieldClass}
                />
              </label>
            )}
          </div>

          <textarea
            aria-label="Descripción del evento"
            placeholder="Descripción (opcional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className={`${fieldClass} resize-none`}
          />

          {error && (
            <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          {event && onDelete ? (
            <button
              onClick={handleDelete}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10 disabled:opacity-50"
            >
              <Trash width={16} height={16} /> Eliminar
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              disabled={busy}
              className="rounded-xl px-4 py-2 text-sm font-medium text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={busy}
              className="btn-accent rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-60"
            >
              {busy ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
