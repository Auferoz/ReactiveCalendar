import { useCallback, useEffect, useState } from 'react';
import type { CalendarEvent, EventInput } from '../../lib/events';
import { yearRange } from '../../lib/dates';

interface EventsState {
  events: CalendarEvent[];
  loading: boolean;
  error: string | null;
  needsAuth: boolean;
}

export function useEvents(year: number) {
  const [state, setState] = useState<EventsState>({
    events: [],
    loading: true,
    error: null,
    needsAuth: false,
  });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    const { timeMin, timeMax } = yearRange(year);
    try {
      const res = await fetch(
        `/api/events?timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}`,
      );
      if (res.status === 401) {
        setState({ events: [], loading: false, error: null, needsAuth: true });
        return;
      }
      if (!res.ok) throw new Error(`Error ${res.status}`);
      const data = (await res.json()) as { events: CalendarEvent[] };
      setState({ events: data.events, loading: false, error: null, needsAuth: false });
    } catch (e) {
      setState({
        events: [],
        loading: false,
        error: e instanceof Error ? e.message : 'Error desconocido',
        needsAuth: false,
      });
    }
  }, [year]);

  useEffect(() => {
    void load();
  }, [load]);

  const createEvent = useCallback(async (input: EventInput) => {
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error('No se pudo crear el evento');
    await load();
  }, [load]);

  const updateEvent = useCallback(async (id: string, input: EventInput) => {
    const res = await fetch(`/api/events/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error('No se pudo actualizar el evento');
    await load();
  }, [load]);

  const deleteEvent = useCallback(async (id: string) => {
    const res = await fetch(`/api/events/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('No se pudo eliminar el evento');
    await load();
  }, [load]);

  return { ...state, reload: load, createEvent, updateEvent, deleteEvent };
}
