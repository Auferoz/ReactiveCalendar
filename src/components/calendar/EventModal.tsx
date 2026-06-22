import { useEffect, useState } from 'react';
import type { CalendarEvent, EventInput } from '../../lib/events';
import { addDaysStr, dateKey, toISO } from '../../lib/dates';

interface Props {
  /** Evento a editar, o null para crear uno nuevo. */
  event: CalendarEvent | null;
  /** Fecha por defecto (YYYY-MM-DD) al crear. */
  defaultDate: string;
  onClose: () => void;
  onSave: (input: EventInput) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

function timePart(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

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
      // Google end es exclusivo → mostrar fecha final inclusiva.
      setEndDate(addDaysStr(event.end, -1));
    } else {
      setStartDate(dateKey(new Date(event.start)));
      setEndDate(dateKey(new Date(event.end)));
      setStartTime(timePart(event.start));
      setEndTime(timePart(event.end));
    }
  }, [event, defaultDate]);

  function buildInput(): EventInput {
    if (allDay) {
      return {
        title: title.trim() || '(sin título)',
        description,
        allDay: true,
        start: startDate,
        end: addDaysStr(endDate, 1), // exclusivo para Google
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-4 text-lg font-semibold">
          {event ? 'Editar evento' : 'Nuevo evento'}
        </h2>

        <div className="space-y-3">
          <input
            autoFocus
            type="text"
            placeholder="Título"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none"
          />

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={allDay}
              onChange={(e) => setAllDay(e.target.checked)}
            />
            Todo el día
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs text-slate-500">
              Inicio
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5"
              />
            </label>
            {!allDay && (
              <label className="text-xs text-slate-500">
                Hora inicio
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5"
                />
              </label>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs text-slate-500">
              Fin
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5"
              />
            </label>
            {!allDay && (
              <label className="text-xs text-slate-500">
                Hora fin
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5"
                />
              </label>
            )}
          </div>

          <textarea
            placeholder="Descripción (opcional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <div>
            {event && onDelete && (
              <button
                onClick={handleDelete}
                disabled={busy}
                className="rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                Eliminar
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              disabled={busy}
              className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={busy}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {busy ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
