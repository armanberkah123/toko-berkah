import type { TransactionRecord } from '../types';

const TRANSACTIONS_KEY = 'kasirkilat_transactions_v1';
const STORE_NAME_KEY = 'kasirkilat_store_name_v1';
const THEME_KEY = 'kalkulator_kasir_theme_v1';

export type ThemeMode = 'light' | 'dark';

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadTransactions(): TransactionRecord[] {
  try {
    const raw = localStorage.getItem(TRANSACTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTransactions(records: TransactionRecord[]): void {
  try {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(records.slice(0, 200)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadStoreName(): string {
  try {
    return localStorage.getItem(STORE_NAME_KEY) || 'Toko Berkah';
  } catch {
    return 'Toko Berkah';
  }
}

export function saveStoreName(name: string): void {
  try {
    localStorage.setItem(STORE_NAME_KEY, name);
  } catch {
    // Ignore storage quota errors
  }
}

export function buildReceiptText(tx: TransactionRecord, storeName: string): string {
  const dateStr = new Date(tx.createdAt).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const itemLines =
    tx.items.length > 0
      ? tx.items.map((item, idx) => {
          const subtotal = item.price * item.qty;
          const qtyLabel =
            item.qty > 1 ? ` (${item.qty} x Rp ${item.price.toLocaleString('id-ID')})` : '';
          return `#${idx + 1}${qtyLabel} — Rp ${subtotal.toLocaleString('id-ID')}`;
        })
      : [`Rincian: ${tx.expression || `Rp ${tx.total.toLocaleString('id-ID')}`}`];

  const lines = [
    `*${storeName}*`,
    `No: ${tx.receiptNumber} | ${dateStr}`,
    '--------------------------------',
    ...itemLines,
    '--------------------------------',
    `Total     : Rp ${tx.total.toLocaleString('id-ID')}`,
    `Bayar     : Rp ${tx.paid.toLocaleString('id-ID')}`,
    `Kembalian : Rp ${tx.change.toLocaleString('id-ID')}`,
    'Terima kasih!',
  ];

  return lines.join('\n');
}
