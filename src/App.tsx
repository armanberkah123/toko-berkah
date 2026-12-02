import {
  AlertCircle,
  Check,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Moon,
  Pencil,
  Receipt,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CashierKeypad } from './components/CashierKeypad';
import { HistoryView } from './components/HistoryView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ReceiptModal } from './components/ReceiptModal';
import type {
  ActiveTab,
  CalcOperator,
  CalcToken,
  TransactionRecord,
} from './types';
import {
  evaluateTokens,
  formatTokensExpression,
  isOperator,
} from './utils/calculator';
import {
  formatAngka,
  formatRupiah,
  parseRupiahInput,
} from './utils/currency';
import {
  loadStoreName,
  loadTheme,
  loadTransactions,
  saveStoreName,
  saveTheme,
  saveTransactions,
  type ThemeMode,
} from './utils/storage';

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function generateReceiptNumber(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `STR-${hh}${mm}${ss}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('kasir');
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [paidRawInput, setPaidRawInput] = useState('');

  // Calculator state
  const [tokens, setTokens] = useState<CalcToken[]>([]);
  const [currentDigits, setCurrentDigits] = useState('');
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [lastExpression, setLastExpression] = useState('');

  // Persisted data
  const [transactions, setTransactions] = useState<TransactionRecord[]>(() =>
    loadTransactions()
  );
  const [storeName, setStoreName] = useState<string>(() => loadStoreName());
  const [editingStoreName, setEditingStoreName] = useState(false);
  const [draftStoreName, setDraftStoreName] = useState('');
  const [activeReceipt, setActiveReceipt] = useState<TransactionRecord | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canFullscreen =
    typeof document !== 'undefined' && Boolean(document.fullscreenEnabled);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen rejections (e.g. unsupported iOS Safari)
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#020617' : '#F4F6F8');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveStoreName(storeName);
  }, [storeName]);

  const liveTotal = useMemo(() => {
    const evalList: CalcToken[] = currentDigits
      ? [...tokens, Number(currentDigits)]
      : tokens;
    return evaluateTokens(evalList);
  }, [tokens, currentDigits]);

  const expressionDisplay = useMemo(() => {
    if (justEvaluated && lastExpression) return lastExpression;
    return formatTokensExpression(tokens, currentDigits);
  }, [justEvaluated, lastExpression, tokens, currentDigits]);

  const paidAmount = useMemo(() => parseRupiahInput(paidRawInput), [paidRawInput]);
  const changeAmount = paidAmount - liveTotal;

  const handlePressDigit = useCallback(
    (digit: string) => {
      if (justEvaluated) {
        setJustEvaluated(false);
        setLastExpression('');
        setTokens([]);
        if (digit === '000' || digit === '00' || digit === '0') {
          setCurrentDigits('0');
        } else {
          setCurrentDigits(digit);
        }
        return;
      }

      setCurrentDigits((prev) => {
        if (!prev || prev === '0') {
          if (digit === '000' || digit === '00' || digit === '0') return '0';
          return digit;
        }
        const next = prev + digit;
        return next.length > 11 ? prev : next;
      });
    },
    [justEvaluated]
  );

  const handlePressOperator = useCallback(
    (op: CalcOperator) => {
      if (justEvaluated) {
        const resultVal = Number(currentDigits || '0');
        setJustEvaluated(false);
        setLastExpression('');
        if (resultVal <= 0 && op !== '+') return;
        setTokens([resultVal, op]);
        setCurrentDigits('');
        return;
      }

      if (currentDigits) {
        setTokens((prev) => [...prev, Number(currentDigits), op]);
        setCurrentDigits('');
        return;
      }

      if (tokens.length > 0) {
        setTokens((prev) => {
          const last = prev[prev.length - 1];
          if (isOperator(last)) {
            return [...prev.slice(0, -1), op];
          }
          return [...prev, op];
        });
      }
    },
    [justEvaluated, currentDigits, tokens.length]
  );

  const handleEquals = useCallback(() => {
    const fullTokens: CalcToken[] = currentDigits
      ? [...tokens, Number(currentDigits)]
      : tokens;
    if (fullTokens.length === 0) return;

    const cleanTokens = isOperator(fullTokens[fullTokens.length - 1])
      ? fullTokens.slice(0, -1)
      : fullTokens;
    if (cleanTokens.length === 0) return;

    const result = evaluateTokens(cleanTokens);
    const exprText = formatTokensExpression(tokens, currentDigits);

    setLastExpression(`${exprText} =`);
    setTokens([]);
    setCurrentDigits(String(result));
    setJustEvaluated(true);
  }, [tokens, currentDigits]);

  const handleBackspace = useCallback(() => {
    if (justEvaluated) {
      setJustEvaluated(false);
      setLastExpression('');
      setCurrentDigits((prev) => prev.slice(0, -1));
      return;
    }

    if (currentDigits) {
      setCurrentDigits((prev) => prev.slice(0, -1));
      return;
    }

    if (tokens.length > 0) {
      const copy = [...tokens];
      const popped = copy.pop();
      if (popped !== undefined && isOperator(popped) && copy.length > 0) {
        const prevNum = copy.pop();
        setTokens(copy);
        setCurrentDigits(typeof prevNum === 'number' ? String(prevNum) : '');
      } else {
        setTokens(copy);
      }
    }
  }, [justEvaluated, currentDigits, tokens]);

  const handleClearCalculator = useCallback(() => {
    setTokens([]);
    setCurrentDigits('');
    setJustEvaluated(false);
    setLastExpression('');
  }, []);

  const handleNewTransaction = () => {
    handleClearCalculator();
    setPaidRawInput('');
    setActiveTab('kasir');
  };

  // Support physical keyboard when not typing in an input field
  useEffect(() => {
    if (activeTab !== 'kasir' || activeReceipt) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handlePressDigit(e.key);
      } else if (e.key === 'k' || e.key === 'K' || e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handlePressDigit('000');
      } else if (e.key === '+') {
        e.preventDefault();
        handlePressOperator('+');
      } else if (e.key === '-') {
        e.preventDefault();
        handlePressOperator('-');
      } else if (e.key === '*' || e.key === 'x' || e.key === 'X') {
        e.preventDefault();
        handlePressOperator('×');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        handleClearCalculator();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTab,
    activeReceipt,
    handlePressDigit,
    handlePressOperator,
    handleEquals,
    handleBackspace,
    handleClearCalculator,
  ]);

  const handlePaidInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/[^0-9]/g, '').slice(0, 11);
    if (!digits) {
      setPaidRawInput('');
      return;
    }
    const numericVal = parseInt(digits, 10);
    setPaidRawInput(numericVal > 0 ? formatAngka(numericVal) : '0');
  };

  const handleCompleteTransaction = () => {
    if (liveTotal <= 0 || paidAmount < liveTotal) return;

    const rawExpr = justEvaluated && lastExpression
      ? lastExpression.replace(/\s*=$/, '')
      : formatTokensExpression(tokens, currentDigits);

    const record: TransactionRecord = {
      id: createId('tx'),
      receiptNumber: generateReceiptNumber(),
      createdAt: new Date().toISOString(),
      expression: rawExpr || formatAngka(liveTotal),
      items: [],
      total: liveTotal,
      paid: paidAmount,
      change: paidAmount - liveTotal,
    };

    setTransactions((prev) => [record, ...prev]);
    setActiveReceipt(record);
    handleClearCalculator();
    setPaidRawInput('');
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClearTransactions = () => {
    setTransactions([]);
  };

  const handleSaveStoreName = () => {
    const trimmed = draftStoreName.trim();
    if (trimmed) {
      setStoreName(trimmed);
    }
    setEditingStoreName(false);
  };

  return (
    <div className="flex min-h-dvh flex-col pt-safe pb-safe bg-[#F4F6F8] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 shrink-0 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-11 max-w-6xl items-center justify-between gap-2 px-3 sm:h-14 sm:gap-6 sm:px-6">
          {/* Editable Store Name */}
          <div className="min-w-0 shrink-0">
            {editingStoreName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveStoreName();
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={draftStoreName}
                  onChange={(e) => setDraftStoreName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setEditingStoreName(false);
                  }}
                  placeholder="Nama toko..."
                  maxLength={32}
                  className="h-8 w-32 rounded-lg border border-emerald-500 bg-white px-2.5 text-xs font-semibold text-slate-900 focus:outline-none sm:min-h-[38px] sm:w-44 sm:text-sm dark:bg-slate-800 dark:text-white"
                  autoFocus
                />
                <button
                  type="submit"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white transition-colors hover:bg-emerald-500 sm:min-h-[38px] sm:min-w-[38px]"
                  aria-label="Simpan nama toko"
                >
                  <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDraftStoreName(storeName);
                  setEditingStoreName(true);
                }}
                className="flex h-8 max-w-[145px] items-center gap-1 rounded-lg px-1.5 text-left text-sm font-bold tracking-tight text-slate-900 transition-colors hover:bg-slate-100 sm:min-h-[40px] sm:max-w-[220px] sm:gap-1.5 sm:text-lg dark:text-white dark:hover:bg-slate-800"
                title="Klik untuk ganti nama toko"
              >
                <span className="truncate">{storeName}</span>
                <Pencil className="h-3 w-3 shrink-0 text-slate-400 sm:h-3.5 sm:w-3.5 dark:text-slate-500" />
              </button>
            )}
          </div>

          {/* Desktop Nav: Kasir | Riwayat | Kalkulator Kasir */}
          <nav className="hidden sm:flex items-center gap-6" aria-label="Navigasi utama">
            <button
              type="button"
              onClick={() => setActiveTab('kasir')}
              className={`min-h-[44px] border-b-2 px-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'kasir'
                  ? 'border-emerald-600 text-slate-900 dark:border-emerald-500 dark:text-white'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Kasir
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('riwayat')}
              className={`min-h-[44px] border-b-2 px-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'riwayat'
                  ? 'border-emerald-600 text-slate-900 dark:border-emerald-500 dark:text-white'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Riwayat
            </button>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={() => setActiveTab('kasir')}
              className="min-h-[44px] px-1 text-sm font-bold tracking-tight text-slate-700 transition-colors hover:text-emerald-600 whitespace-nowrap shrink-0 dark:text-slate-200 dark:hover:text-emerald-400"
            >
              Kalkulator Kasir
            </button>
          </nav>

          {/* Actions: Install (desktop) + Fullscreen + Theme + Reset */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden sm:block">
              <PWAInstallButton />
            </div>

            {canFullscreen && (
              <button
                type="button"
                onClick={handleToggleFullscreen}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 sm:min-h-[40px] sm:min-w-[40px] sm:rounded-xl sm:px-2.5 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
                title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
              >
                {isFullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 sm:min-h-[40px] sm:min-w-[40px] sm:rounded-xl sm:px-2.5 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-amber-400 sm:h-4 sm:w-4" />
              ) : (
                <Moon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={handleNewTransaction}
              className="flex h-8 items-center gap-1 rounded-lg bg-slate-900 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 sm:min-h-[40px] sm:gap-1.5 sm:rounded-xl sm:px-3.5 sm:py-2 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
              <RotateCcw className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">Transaksi Baru</span>
              <span className="sm:hidden">Reset</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Row */}
        <nav
          className="flex h-9 items-center justify-between gap-2 border-t border-slate-100 px-3 sm:hidden dark:border-slate-800"
          aria-label="Navigasi seluler"
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('kasir')}
              className={`h-9 border-b-2 px-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'kasir'
                  ? 'border-emerald-600 text-slate-900 dark:border-emerald-500 dark:text-white'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Kasir
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('riwayat')}
              className={`h-9 border-b-2 px-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'riwayat'
                  ? 'border-emerald-600 text-slate-900 dark:border-emerald-500 dark:text-white'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Riwayat
            </button>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={() => setActiveTab('kasir')}
              className="h-9 px-1 text-xs font-bold tracking-tight text-slate-700 transition-colors hover:text-emerald-600 whitespace-nowrap shrink-0 dark:text-slate-200 dark:hover:text-emerald-400"
            >
              Kalkulator Kasir
            </button>
          </div>
          <PWAInstallButton />
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-2.5 py-2 sm:px-6 sm:py-6">
        {activeTab === 'kasir' && (
          <div className="flex flex-1 flex-col gap-2.5 sm:gap-6 lg:grid lg:grid-cols-12 lg:items-stretch">
            {/* Left / Top: Arithmetic Calculator (stretches vertically to fill screen) */}
            <div className="flex flex-1 flex-col lg:col-span-6">
              <CashierKeypad
                expressionDisplay={expressionDisplay}
                currentDigits={currentDigits}
                liveTotal={liveTotal}
                justEvaluated={justEvaluated}
                onPressDigit={handlePressDigit}
                onPressOperator={handlePressOperator}
                onEquals={handleEquals}
                onBackspace={handleBackspace}
                onClear={handleClearCalculator}
              />
            </div>

            {/* Right / Bottom: Total, Uang Dibayar & Kembalian */}
            <div className="shrink-0 lg:col-span-6">
              <section className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3 text-slate-900 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                <div className="flex items-baseline justify-between border-b border-slate-200 pb-1.5 sm:pb-4 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-600 sm:text-sm dark:text-slate-300">
                    Total Belanja
                  </span>
                  <span className="text-xl font-bold tracking-tight text-slate-900 font-mono-tabular sm:text-4xl dark:text-white">
                    {formatRupiah(liveTotal)}
                  </span>
                </div>

                {/* Cash Paid Input */}
                <div className="mt-2 flex items-center justify-between gap-2 sm:mt-5 sm:block">
                  <div className="flex items-center justify-between shrink-0">
                    <label
                      htmlFor="paid-input"
                      className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Uang Dibayar
                    </label>
                    {paidRawInput && (
                      <button
                        type="button"
                        onClick={() => setPaidRawInput('')}
                        className="hidden text-xs font-medium text-slate-500 hover:text-slate-900 sm:inline dark:text-slate-400 dark:hover:text-white"
                      >
                        Hapus
                      </button>
                    )}
                  </div>

                  <div className="relative flex-1 max-w-[220px] sm:mt-2 sm:max-w-none">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 font-mono-tabular sm:left-4 sm:text-base">
                      Rp
                    </span>
                    <input
                      id="paid-input"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={paidRawInput}
                      onChange={handlePaidInputChange}
                      placeholder="0"
                      className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-right text-base font-bold text-slate-900 placeholder:text-slate-400 font-mono-tabular focus:border-emerald-600 focus:bg-white focus:outline-none sm:min-h-[54px] sm:rounded-xl sm:pl-12 sm:pr-4 sm:text-2xl dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:bg-slate-800"
                    />
                  </div>
                  {paidAmount > 0 && (
                    <p className="mt-1.5 hidden text-right text-xs text-slate-500 font-mono-tabular sm:block dark:text-slate-400">
                      Terbaca: {formatRupiah(paidAmount)}
                    </p>
                  )}
                </div>

                {/* Live Change / Kembalian Readout */}
                <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 sm:mt-5 sm:rounded-xl sm:p-4 dark:border-slate-800 dark:bg-slate-950/75">
                  {liveTotal === 0 ? (
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400">
                        Kembalian
                      </span>
                      <span className="text-lg font-bold text-slate-400 font-mono-tabular sm:text-2xl dark:text-slate-500">
                        Rp 0
                      </span>
                    </div>
                  ) : paidAmount === 0 ? (
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold text-slate-700 sm:text-sm dark:text-slate-300">
                          Kembalian
                        </span>
                        <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
                          Ketik uang dibayar untuk hitung otomatis
                        </p>
                      </div>
                      <span className="text-lg font-bold text-slate-500 font-mono-tabular sm:text-2xl dark:text-slate-400">
                        Rp 0
                      </span>
                    </div>
                  ) : changeAmount < 0 ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-amber-700 sm:gap-2 dark:text-amber-400">
                        <AlertCircle className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                        <div>
                          <span className="block text-xs font-bold sm:text-sm">Uang Kurang</span>
                          <span className="hidden text-xs text-amber-700/80 sm:block dark:text-amber-300/80">
                            Masih kurang bayar
                          </span>
                        </div>
                      </div>
                      <span className="text-lg font-bold text-amber-700 font-mono-tabular sm:text-3xl dark:text-amber-400">
                        {formatRupiah(Math.abs(changeAmount))}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-emerald-700 sm:gap-2 dark:text-emerald-400">
                        <CheckCircle2 className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                        <div>
                          <span className="block text-xs font-bold sm:text-sm">
                            {changeAmount === 0 ? 'Uang Pas' : 'Kembalian'}
                          </span>
                          <span className="hidden text-xs text-emerald-700/80 sm:block dark:text-emerald-300/80">
                            {changeAmount === 0 ? 'Pembayaran lunas' : 'Siap diberikan ke pembeli'}
                          </span>
                        </div>
                      </div>
                      <span className="text-xl font-bold tracking-tight text-emerald-700 font-mono-tabular sm:text-4xl dark:text-emerald-400">
                        {formatRupiah(changeAmount)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Primary Save & Receipt Action */}
                <button
                  type="button"
                  onClick={handleCompleteTransaction}
                  disabled={liveTotal <= 0 || paidAmount < liveTotal}
                  className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-bold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 active:scale-[0.99] sm:mt-5 sm:min-h-[48px] sm:rounded-xl sm:py-3 sm:text-sm dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
                >
                  <Receipt className="h-4 w-4" />
                  <span>Selesai & Simpan Struk</span>
                </button>
              </section>
            </div>
          </div>
        )}

        {activeTab === 'riwayat' && (
          <HistoryView
            transactions={transactions}
            onViewReceipt={(tx) => setActiveReceipt(tx)}
            onDeleteTransaction={handleDeleteTransaction}
            onClearAll={handleClearTransactions}
          />
        )}
      </main>

      <ReceiptModal
        transaction={activeReceipt}
        storeName={storeName}
        onUpdateStoreName={setStoreName}
        onClose={() => setActiveReceipt(null)}
      />
      <OfflineIndicator />
    </div>
  );
}
