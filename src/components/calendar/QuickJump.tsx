import { useEffect, useRef } from 'react';
import { MONTH_SHORT } from '../../lib/dates';
import { ChevronLeft, ChevronRight } from './Icons';

interface Props {
  year: number;
  activeMonth: number;
  onYear: (year: number) => void;
  onPickMonth: (month: number) => void;
  onClose: () => void;
}

/** Popover para saltar rápidamente de año y mes. */
export default function QuickJump({ year, activeMonth, onYear, onPickMonth, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const thisYear = new Date().getFullYear();

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Saltar a otra fecha"
      className="glass animate-pop absolute left-1/2 top-[calc(100%+10px)] z-40 w-72 -translate-x-1/2 rounded-2xl p-4 shadow-2xl"
    >
      <div className="mb-3 flex items-center justify-between">
        <button
          onClick={() => onYear(year - 1)}
          aria-label="Año anterior"
          className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
        >
          <ChevronLeft />
        </button>
        <span className="font-display text-lg font-semibold tabular-nums">{year}</span>
        <button
          onClick={() => onYear(year + 1)}
          aria-label="Año siguiente"
          className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
        >
          <ChevronRight />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {MONTH_SHORT.map((m, i) => {
          const active = i === activeMonth;
          return (
            <button
              key={m}
              onClick={() => onPickMonth(i)}
              aria-current={active ? 'true' : undefined}
              aria-label={`Ir a ${m} de ${year}`}
              className={[
                'rounded-lg py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-accent text-[#041124]'
                  : 'text-zinc-300 hover:bg-white/10 hover:text-white',
              ].join(' ')}
            >
              {m}
            </button>
          );
        })}
      </div>

      <button
        onClick={() => onYear(thisYear)}
        className="mt-3 w-full rounded-lg py-1.5 text-xs text-zinc-500 hover:text-accent"
      >
        Ir a {thisYear}
      </button>
    </div>
  );
}
