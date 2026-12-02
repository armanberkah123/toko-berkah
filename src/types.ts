export interface CartItem {
  id: string;
  price: number;
  qty: number;
}

export interface TransactionRecord {
  id: string;
  receiptNumber: string;
  createdAt: string;
  expression?: string;
  items: CartItem[];
  total: number;
  paid: number;
  change: number;
}

export type ActiveTab = 'kasir' | 'riwayat';
export type CalcOperator = '+' | '-' | '×';
export type CalcToken = number | CalcOperator;
