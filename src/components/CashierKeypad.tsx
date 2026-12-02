import { Delete } from 'lucide-react';
import type { CalcOperator } from '../types';
import { formatAngka, formatRupiah } from '../utils/currency';

interface CashierKeypadProps {
  expressionDisplay: string;
  currentDigits: string;
  liveTotal: number;
  justEvaluated: boolean;
  onPressDigit: (digit: string) => void;
  onPressOperator: (op: CalcOperator) => void;
  onEquals: () => void;
  onBackspace: () => void;
  onClear: () => void;
}

export function CashierKeypad({
  expressionDisplay,
  currentDigits,
  liveTotal,
  justEvaluated,
  onPressDigit,
  onPressOperator,
  onEquals,
  onBackspace,
  onClear,
}: CashierKeypadProps) {
  const mainScreenValue = currentDigits
    ? formatAngka(Number(currentDigits))
    : formatAngka(liveTotal);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-2.5 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
      {/* Calculator Screen */}
      <div className="mb-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 sm:mb-4 sm:px-4 sm:py-3.5 dark:border-slate-800 dark:bg-slate-950/75">
        <div className="min-h-[16px] overflow-x-auto text-right text-[11px] font-medium text-slate-500 font-mono-tabular whitespace-nowrap sm:min-h-[20px] sm:text-xs dark:text-slate-400">
          {expressionDisplay || '0'}
        </div>
        <div className="mt-0.5 flex items-baseline justify-between gap-3 sm:mt-1">
          <span className="text-[11px] font-semibold text-slate-500 sm:text-xs dark:text-slate-400">
            {justEvaluated ? 'Total' : 'Kalkulator'}
          </span>
          <span className="truncate text-2xl font-bold leading-tight tracking-tight text-slate-900 font-mono-tabular sm:text-4xl dark:text-white">
            {mainScreenValue}
          </span>
        </div>
        <div className="mt-1.5 hidden items-center justify-between border-t border-slate-200/80 pt-1.5 text-xs text-slate-500 sm:flex dark:border-slate-800 dark:text-slate-400">
          <span>Hasil sementara</span>
          <span className="font-semibold text-slate-800 font-mono-tabular dark:text-slate-200">
            {formatRupiah(liveTotal)}
          </span>
        </div>
      </div>

      {/* 4x5 Calculator Keypad Grid */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
        <button
          type="button"
          onClick={onClear}
          className="flex h-9 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-sm font-bold text-rose-700 transition-colors hover:bg-rose-100 active:scale-[0.97] sm:h-auto sm:min-h-[54px] sm:rounded-xl sm:text-base dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
        >
          C
        </button>
        <button
          type="button"
          onClick={onBackspace}
          className="flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200 active:scale-[0.97] sm:h-auto sm:min-h-[54px] sm:rounded-xl dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          aria-label="Hapus satu digit"
        >
          <Delete className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
        <button
          type="button"
          onClick={() => onPressOperator('×')}
          className="flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-base font-semibold text-slate-800 transition-colors hover:bg-slate-200 active:scale-[0.97] sm:h-auto sm:min-h-[54px] sm:rounded-xl sm:text-xl dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          aria-label="Kali"
        >
          ×
        </button>
        <button
          type="button"
          onClick={() => onPressOperator('-')}
          className="flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-base font-semibold text-slate-800 transition-colors hover:bg-slate-200 active:scale-[0.97] sm:h-auto sm:min-h-[54px] sm:rounded-xl sm:text-xl dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          aria-label="Kurang"
        >
          −
        </button>

        {['7', '8', '9'].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => onPressDigit(digit)}
            className="flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-base font-semibold text-slate-900 font-mono-tabular transition-colors hover:bg-slate-100 active:scale-[0.97] sm:h-auto sm:min-h-[54px] sm:rounded-xl sm:text-xl dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPressOperator('+')}
          className="row-span-2 flex h-full min-h-[78px] items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-xl font-bold text-emerald-700 transition-colors hover:bg-emerald-100 active:scale-[0.97] sm:min-h-[118px] sm:rounded-xl sm:text-2xl dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
          aria-label="Tambah"
        >
          +
        </button>

        {['4', '5', '6'].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => onPressDigit(digit)}
            className="flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-base font-semibold text-slate-900 font-mono-tabular transition-colors hover:bg-slate-100 active:scale-[0.97] sm:h-auto sm:min-h-[54px] sm:rounded-xl sm:text-xl dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            {digit}
          </button>
        ))}

        {['1', '2', '3'].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => onPressDigit(digit)}
            className="flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-base font-semibold text-slate-900 font-mono-tabular transition-colors hover:bg-slate-100 active:scale-[0.97] sm:h-auto sm:min-h-[54px] sm:rounded-xl sm:text-xl dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          onClick={onEquals}
          className="row-span-2 flex h-full min-h-[78px] items-center justify-center rounded-lg bg-emerald-600 text-xl font-bold text-white transition-colors hover:bg-emerald-700 active:scale-[0.97] sm:min-h-[118px] sm:rounded-xl sm:text-2xl dark:hover:bg-emerald-500"
          aria-label="Sama dengan"
        >
          =
        </button>

        <button
          type="button"
          onClick={() => onPressDigit('0')}
          className="flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-base font-semibold text-slate-900 font-mono-tabular transition-colors hover:bg-slate-100 active:scale-[0.97] sm:h-auto sm:min-h-[54px] sm:rounded-xl sm:text-xl dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          0
        </button>
        <button
          type="button"
          onClick={() => onPressDigit('00')}
          className="flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 font-mono-tabular transition-colors hover:bg-slate-100 active:scale-[0.97] sm:h-auto sm:min-h-[54px] sm:rounded-xl sm:text-lg dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          00
        </button>
        <button
          type="button"
          onClick={() => onPressDigit('000')}
          className="flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-xs font-bold text-slate-800 font-mono-tabular transition-colors hover:bg-slate-200 active:scale-[0.97] sm:h-auto sm:min-h-[54px] sm:rounded-xl sm:text-base dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          title="Tambah tiga nol (ribuan)"
        >
          000
        </button>
      </div>
    </div>
  );
}
