import { Receipt, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { TransactionRecord } from '../types';
import { formatRupiah, formatSingkat } from '../utils/currency';

interface HistoryViewProps {
  transactions: TransactionRecord[];
  onViewReceipt: (tx: TransactionRecord) => void;
  onDeleteTransaction: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryView({
  transactions,
  onViewReceipt,
  onDeleteTransaction,
  onClearAll,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');

  const todaySummary = useMemo(() => {
    const todayKey = new Date().toDateString();
    const todayTx = transactions.filter((t) => new Date(t.createdAt).toDateString() === todayKey);
    const totalRevenue = todayTx.reduce((sum, t) => sum + t.total, 0);
    return {
      count: todayTx.length,
      totalRevenue,
    };
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter(
      (tx) =>
        tx.receiptNumber.toLowerCase().includes(q) ||
        String(tx.total).includes(q) ||
        (tx.expression && tx.expression.toLowerCase().includes(q)) ||
        formatRupiah(tx.total).toLowerCase().includes(q)
    );
  }, [transactions, query]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Penjualan Hari Ini
          </p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-tabular dark:text-white">
            {formatRupiah(todaySummary.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {todaySummary.count} transaksi tersimpan hari ini
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Total Riwayat Tersimpan
          </p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-tabular dark:text-white">
            {transactions.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tersimpan otomatis di perangkat ini
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nomor struk atau total nominal..."
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:bg-slate-800"
            />
          </div>
          {transactions.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 whitespace-nowrap dark:border-slate-700 dark:text-rose-400 dark:hover:bg-rose-950/60"
            >
              Hapus Semua
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {transactions.length === 0
                ? 'Belum ada transaksi tersimpan. Selesaikan transaksi di tab Kasir untuk melihat struk di sini.'
                : 'Tidak ada transaksi yang cocok dengan pencarian Anda.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((tx) => {
              const dateStr = new Date(tx.createdAt).toLocaleString('id-ID', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              });
              const breakdown =
                tx.expression ||
                tx.items
                  .map((i) =>
                    i.qty > 1 ? `${i.qty}×${formatSingkat(i.price)}` : formatSingkat(i.price)
                  )
                  .join(' + ');

              return (
                <div
                  key={tx.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-mono-tabular dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {tx.receiptNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{dateStr}</span>
                    </div>
                    <p className="mt-1 truncate text-sm font-medium text-slate-900 font-mono-tabular dark:text-slate-100">
                      {breakdown}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 font-mono-tabular dark:text-slate-400">
                      Bayar {formatRupiah(tx.paid)} · Kembalian {formatRupiah(tx.change)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="mr-2 text-base font-bold text-slate-900 font-mono-tabular dark:text-white">
                      {formatRupiah(tx.total)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onViewReceipt(tx)}
                      className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <Receipt className="h-4 w-4" />
                      <span>Struk</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTransaction(tx.id)}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                      aria-label={`Hapus transaksi ${tx.receiptNumber}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
