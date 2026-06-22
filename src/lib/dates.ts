import type { CalendarEvent } from './events';

export const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export const MONTH_SHORT = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic',
];

/** Etiquetas de días, semana iniciando en lunes. */
export const WEEKDAY_LABELS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

/** Clave local YYYY-MM-DD de una fecha. */
export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Índice 0=lunes ... 6=domingo del día de la semana. */
export function mondayIndex(d: Date): number {
  return (d.getDay() + 6) % 7;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/**
 * Matriz de 6 semanas × 7 días para un mes. Cada celda es una Date;
 * incluye días de relleno de meses adyacentes.
 */
export function monthMatrix(year: number, month: number): Date[][] {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - mondayIndex(first));
  const weeks: Date[][] = [];
  const cursor = new Date(start);
  for (let w = 0; w < 6; w++) {
    const week: Date[] = [];
    for (let d = 0; d < 7; d++) {
      week.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

export function isSameDay(a: Date, b: Date): boolean {
  return dateKey(a) === dateKey(b);
}

export function isToday(d: Date): boolean {
  return isSameDay(d, new Date());
}

/** Convierte el start de un evento a Date local. */
function eventStartDate(e: CalendarEvent): Date {
  return new Date(e.start);
}

/** Convierte el end de un evento a Date local (exclusivo para día completo). */
function eventEndDate(e: CalendarEvent): Date {
  return new Date(e.end);
}

/** ¿El evento ocurre (o se solapa) en el día dado? */
export function eventOnDay(e: CalendarEvent, day: Date): boolean {
  const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);

  const start = eventStartDate(e);
  let end = eventEndDate(e);
  // Para día completo Google usa end exclusivo; ya casa con dayEnd.
  if (e.allDay && e.start === e.end) {
    end = new Date(start);
    end.setDate(end.getDate() + 1);
  }
  return start < dayEnd && end > dayStart;
}

export function eventsForDay(events: CalendarEvent[], day: Date): CalendarEvent[] {
  return events
    .filter((e) => eventOnDay(e, day))
    .sort((a, b) => {
      if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
      return a.start.localeCompare(b.start);
    });
}

/** Hora legible HH:MM de un evento con hora. */
export function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
}

/** Rango [timeMin, timeMax] ISO que cubre todo un año. */
export function yearRange(year: number): { timeMin: string; timeMax: string } {
  return {
    timeMin: new Date(year, 0, 1).toISOString(),
    timeMax: new Date(year + 1, 0, 1).toISOString(),
  };
}

/** Combina una fecha YYYY-MM-DD y hora HH:MM en ISO local. */
export function toISO(dateStr: string, timeStr: string): string {
  return new Date(`${dateStr}T${timeStr}`).toISOString();
}

/** Suma días a una fecha YYYY-MM-DD y devuelve YYYY-MM-DD. */
export function addDaysStr(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return dateKey(d);
}
