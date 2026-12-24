import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Star,
  QrCode,
  Sparkles,
  Copy,
  ArrowRight,
  LogIn,
  X,
  Camera,
} from 'lucide-react';

export default function LandingPage({ user }) {
  const navigate = useNavigate();
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanError, setScanError] = useState('');
  const [manualSlug, setManualSlug] = useState('');
  const scannerRef = useRef(null);

  useEffect(() => {
    if (!scannerOpen) return;

    let isMounted = true;
    const html5QrCode = new Html5Qrcode('qr-reader');
    scannerRef.current = html5QrCode;

    html5QrCode
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          if (!isMounted) return;
          handleScannedValue(decodedText);
        },
        () => {}
      )
      .catch(() => {
        if (isMounted) {
          setScanError(
            'Camera access was blocked or unavailable. You can enter the shop code below.'
          );
        }
      });

    return () => {
      isMounted = false;
      if (scannerRef.current) {
        scannerRef.current
          .stop()
          .then(() => scannerRef.current?.clear())
          .catch(() => {});
      }
    };
  }, [scannerOpen]);

  const handleScannedValue = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return;

    try {
      const url = new URL(trimmed);
      const match = url.pathname.match(/\/r\/([^/]+)/);
      if (match && match[1]) {
        setScannerOpen(false);
        navigate(`/r/${match[1]}`);
        return;
      }
    } catch {
      // Not a full URL, treat as slug
    }

    const cleanSlug = trimmed.replace(/^\/?r\//, '').replace(/\/+$/, '');
    if (cleanSlug) {
      setScannerOpen(false);
      navigate(`/r/${cleanSlug}`);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    handleScannedValue(manualSlug);
  };

  return (
    <div className="min-h-screen bg-[#F8F9F7] text-[#0F2A24] flex flex-col">
      {/* Navbar */}
      <header className="bg-white border-b border-[#DCE3DF] sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0F2A24] flex items-center justify-center text-[#E59A1A]">
              <Star className="w-5 h-5 fill-current" />
            </div>
            <span className="font-semibold text-base sm:text-lg tracking-tight">
              Review Bridge
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setScanError('');
                setScannerOpen(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DCE3DF] text-xs font-semibold text-[#0F2A24] hover:bg-[#F8F9F7] transition-colors"
            >
              <QrCode className="w-4 h-4 text-[#13795B]" />
              Scan QR
            </button>
            <Link
              to={user ? '/dashboard' : '/login'}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2A24] text-white text-xs font-semibold hover:bg-[#1A3F36] transition-colors"
            >
              <LogIn className="w-4 h-4" />
              {user ? 'Dashboard' : 'Shop Owner Login'}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
          <div className="bg-[#0F2A24] text-white rounded-3xl p-8 sm:p-14 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-block px-3.5 py-1 rounded-full text-xs font-medium bg-white/10 text-[#A3C4BC]">
                Smart QR to Google Review
              </span>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight">
                Turn every customer visit into a thoughtful Google review.
              </h1>
              <p className="text-sm sm:text-base text-[#D0DFDA] leading-relaxed max-w-xl">
                Customers scan your shop&apos;s QR code, pick a star rating, tap a few keywords, and copy an AI-written review straight to your Google Review page.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setScanError('');
                    setScannerOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#13795B] hover:bg-[#0F634A] text-white font-semibold text-sm transition-colors"
                >
                  <QrCode className="w-5 h-5" />
                  Scan QR Code
                </button>
                <Link
                  to={user ? '/dashboard' : '/login'}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-[#0F2A24] hover:bg-[#F8F9F7] font-semibold text-sm transition-colors"
                >
                  {user ? 'Go to Dashboard' : 'Shop Owner Login'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Compact Preview Card */}
            <div className="lg:col-span-5 bg-white text-[#0F2A24] rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#13795B]">
                  Live Customer Flow
                </span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className="w-4 h-4 fill-[#E59A1A] text-[#E59A1A]"
                    />
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['Friendly Staff', 'Fast Service', 'Clean Space'].map((kw) => (
                  <span
                    key={kw}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-[#0F2A24] text-white"
                  >
                    {kw}
                  </span>
                ))}
              </div>
              <p className="text-xs text-[#4A635D] bg-[#F8F9F7] border border-[#DCE3DF] rounded-2xl p-3.5 leading-relaxed">
                &ldquo;Had a wonderful experience! What stood out the most was the friendly staff, fast service, and clean space. Definitely coming back soon!&rdquo;
              </p>
              <div className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#13795B] text-white text-xs font-semibold">
                <Copy className="w-3.5 h-3.5" />
                Copy &amp; Open Google Review
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
          <div className="mb-8">
            <h2 className="font-display text-3xl sm:text-4xl text-[#0F2A24]">
              How Review Bridge works
            </h2>
            <p className="text-sm text-[#4A635D] mt-1">
              Built for speed—takes less than 15 seconds for a customer.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-3xl border border-[#DCE3DF] p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-[#F8F9F7] border border-[#DCE3DF] flex items-center justify-center text-[#13795B]">
                <QrCode className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-base text-[#0F2A24]">
                1. Scan &amp; rate
              </h3>
              <p className="text-sm text-[#4A635D] leading-relaxed">
                Customers scan your shop&apos;s QR code and tap their 1–5 star rating.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-[#DCE3DF] p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-[#F8F9F7] border border-[#DCE3DF] flex items-center justify-center text-[#13795B]">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-base text-[#0F2A24]">
                2. Pick keywords
              </h3>
              <p className="text-sm text-[#4A635D] leading-relaxed">
                They tap your shop&apos;s custom keywords, and a natural review paragraph is drafted automatically.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-[#DCE3DF] p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-[#F8F9F7] border border-[#DCE3DF] flex items-center justify-center text-[#13795B]">
                <Copy className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-base text-[#0F2A24]">
                3. Copy &amp; post
              </h3>
              <p className="text-sm text-[#4A635D] leading-relaxed">
                One tap copies the review to their clipboard and opens your Google Review panel.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#DCE3DF] py-5 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#4A635D]">
          <span>© {new Date().getFullYear()} Review Bridge</span>
          <span>Smart QR Review Assistant for Local Businesses</span>
        </div>
      </footer>

      {/* QR Scanner Modal */}
      {scannerOpen && (
        <div className="fixed inset-0 z-50 bg-[#0F2A24]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#DCE3DF] max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#0F2A24] font-semibold">
                <Camera className="w-5 h-5 text-[#13795B]" />
                Scan Shop QR Code
              </div>
              <button
                type="button"
                onClick={() => setScannerOpen(false)}
                className="p-1.5 rounded-xl text-[#4A635D] hover:bg-[#F8F9F7]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              id="qr-reader"
              className="w-full overflow-hidden rounded-2xl border border-[#DCE3DF] bg-[#F8F9F7] min-h-[240px]"
            />

            {scanError && (
              <p className="text-xs text-[#9A6700] bg-amber-50 border border-amber-200 rounded-xl p-3">
                {scanError}
              </p>
            )}

            <form onSubmit={handleManualSubmit} className="space-y-2 pt-1">
              <label className="block text-xs font-medium text-[#4A635D]">
                Or enter shop code / link manually
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualSlug}
                  onChange={(e) => setManualSlug(e.target.value)}
                  placeholder="e.g. cafe-aroma"
                  className="flex-1 rounded-xl border border-[#DCE3DF] bg-[#F8F9F7] px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#13795B]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#13795B] text-white text-xs font-semibold hover:bg-[#0F634A]"
                >
                  Open
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
