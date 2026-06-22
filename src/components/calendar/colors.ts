/** Paleta para chips de evento, mapeada desde el colorId de Google Calendar. */
const PALETTE: Record<string, string> = {
  '1': '#a4bdfc', // Lavender
  '2': '#7ae7bf', // Sage
  '3': '#dbadff', // Grape
  '4': '#ff887c', // Flamingo
  '5': '#fbd75b', // Banana
  '6': '#ffb878', // Tangerine
  '7': '#46d6db', // Peacock
  '8': '#cbd5e1', // Graphite
  '9': '#5484ed', // Blueberry
  '10': '#51b749', // Basil
  '11': '#f0696b', // Tomato
};

/** Acento por defecto (azul del tema). */
export const DEFAULT_EVENT_COLOR = '#3482d3';

export function eventColor(colorId?: string): string {
  return (colorId && PALETTE[colorId]) || DEFAULT_EVENT_COLOR;
}
