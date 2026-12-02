import { Check, Copy, Printer, X } from 'lucide-react';
import { useState } from 'react';
import type { TransactionRecord } from '../types';
import { formatRupiah } from '../utils/currency';
import { buildReceiptText } from '../utils/storage';

interface ReceiptModalProps {
  transaction: TransactionRecord | null;
  storeName: string;
  onUpdateStoreName: (name: string) => void;
  onClose: () => void;
}

export function ReceiptModal({
  transaction,
  storeName,
  onUpdateStoreName,
  onClose,
}: ReceiptModalProps) {
  const [copied, setCopied] = useState(false);
  const [editingStore, setEditingStore] = useState(false);
  const [draftStoreName, setDraftStoreName] = useState(storeName);

  if (!transaction) return null;

  const formattedDate = new Date(transaction.createdAt).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleCopyWhatsApp = async () => {
    const text = buildReceiptText(transaction, storeName);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSaveStore = () => {
    const trimmed = draftStoreName.trim();
    if (trimmed) {
      onUpdateStoreName(trimmed);
    }
    setEditingStore(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Struk Transaksi"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Struk Transaksi
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Tutup struk"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div id="printable-receipt" className="px-6 py-5">
          <div className="border-b border-dashed border-slate-300 pb-4 text-center dark:border-slate-700">
            {editingStore ? (
              <div className="flex items-center justify-center gap-2">
                <input
                  type="text"
                  value={draftStoreName}
                  onChange={(e) => setDraftStoreName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveStore();
                    if (e.key === 'Escape') setEditingStore(false);
                  }}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-center text-sm font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleSaveStore}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  Simpan
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDraftStoreName(storeName);
                  setEditingStore(true);
                }}
                className="text-lg font-bold tracking-tight text-slate-900 hover:text-emerald-700 dark:text-white dark:hover:text-emerald-400"
                title="Klik untuk ubah nama toko"
              >
                {storeName}
              </button>
            )}
            <p className="mt-1 text-xs text-slate-500 font-mono-tabular dark:text-slate-400">
              {transaction.receiptNumber} · {formattedDate}
            </p>
          </div>

          {transaction.expression && (
            <div className="border-b border-dashed border-slate-300 py-3.5 text-center dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400">Hitungan</p>
              <p className="mt-1 text-sm font-medium text-slate-800 font-mono-tabular dark:text-slate-200">
                {transaction.expression}
              </p>
            </div>
          )}

          <div className="space-y-2 pt-4 text-sm">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span>Total Belanja</span>
              <span className="font-semibold text-slate-900 font-mono-tabular dark:text-white">
                {formatRupiah(transaction.total)}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span>Uang Dibayar</span>
              <span className="font-semibold text-slate-900 font-mono-tabular dark:text-white">
                {formatRupiah(transaction.paid)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-base font-bold text-emerald-700 dark:border-slate-800 dark:text-emerald-400">
              <span>Kembalian</span>
              <span className="font-mono-tabular">{formatRupiah(transaction.change)}</span>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
            Terima kasih telah berbelanja!
          </p>
        </div>

        <div className="flex items-center gap-3 border-t border-slate-200 px-5 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Salin Struk</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 active:scale-[0.98] dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Printer className="h-4 w-4" />
            <span>Cetak</span>
          </button>
        </div>
      </div>
    </div>
  );
}
