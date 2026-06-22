/** Evento tal como lo devuelve/acepta la Google Calendar API (subset que usamos). */
export interface GoogleEvent {
  id?: string;
  summary?: string;
  description?: string;
  colorId?: string;
  start?: { date?: string; dateTime?: string };
  end?: { date?: string; dateTime?: string };
}

/** Forma simplificada de evento que usa el frontend. */
export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  /** ISO string. Para eventos de día completo es una fecha YYYY-MM-DD. */
  start: string;
  /** ISO string. Para eventos de día completo es una fecha YYYY-MM-DD (exclusiva en Google). */
  end: string;
  allDay: boolean;
  colorId?: string;
}

/** Datos que envía el formulario para crear/editar. */
export interface EventInput {
  title: string;
  description?: string;
  start: string;
  end: string;
  allDay: boolean;
  colorId?: string;
}

/** Convierte un evento de la Google Calendar API al shape del frontend. */
export function normalizeEvent(e: GoogleEvent): CalendarEvent {
  const allDay = Boolean(e.start?.date);
  return {
    id: e.id ?? '',
    title: e.summary ?? '(sin título)',
    description: e.description ?? '',
    start: e.start?.dateTime ?? e.start?.date ?? '',
    end: e.end?.dateTime ?? e.end?.date ?? '',
    allDay,
    colorId: e.colorId ?? undefined,
  };
}

/** Construye el cuerpo de evento para la Google Calendar API a partir del input. */
export function toGoogleEvent(input: EventInput): GoogleEvent {
  const body: GoogleEvent = {
    summary: input.title,
    description: input.description || undefined,
    colorId: input.colorId || undefined,
  };

  if (input.allDay) {
    // Google trata `end.date` como exclusivo; el front envía la fecha exclusiva ya calculada.
    body.start = { date: input.start };
    body.end = { date: input.end };
  } else {
    body.start = { dateTime: input.start };
    body.end = { dateTime: input.end };
  }

  return body;
}
