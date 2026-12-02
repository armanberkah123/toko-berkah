import { Download, Share, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Sembunyikan tombol jika sudah berjalan dalam mode aplikasi (standalone/fullscreen)
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0 dark:hover:bg-emerald-500"
        title="Pasang ke layar utama HP"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Pasang App</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Panduan Pasang Aplikasi"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Pasang ke Layar Utama HP
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                aria-label="Tutup panduan"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">1.</span>
                  <span>
                    Buka di Safari, lalu tekan tombol{' '}
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-900 dark:text-white">
                      Bagikan <Share className="inline h-3.5 w-3.5" />
                    </span>{' '}
                    di bagian bawah layar.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">2.</span>
                  <span>
                    Pilih <strong className="text-slate-900 dark:text-white">Tambahkan ke Layar Utama</strong> (Add to Home Screen).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">3.</span>
                  <span>Buka ikon aplikasi dari layar utama untuk tampilan penuh tanpa bar browser.</span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">1.</span>
                  <span>
                    Buka halaman ini langsung di Chrome (bukan browser dalam aplikasi lain).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">2.</span>
                  <span>
                    Ketuk ikon titik tiga (<strong className="text-slate-900 dark:text-white">⋮</strong>) di pojok kanan atas Chrome.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">3.</span>
                  <span>
                    Pilih <strong className="text-slate-900 dark:text-white">Tambahkan ke layar utama</strong> /{' '}
                    <strong className="text-slate-900 dark:text-white">Instal aplikasi</strong> agar terbuka layar penuh seperti APK asli.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
