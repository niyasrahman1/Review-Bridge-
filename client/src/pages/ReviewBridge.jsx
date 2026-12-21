import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Star, Sparkles, Copy, ExternalLink, Check, RefreshCw } from 'lucide-react';
import api from '../api';

export default function ReviewBridge() {
  const { slug } = useParams();
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedKeywords, setSelectedKeywords] = useState([]);

  const [generating, setGenerating] = useState(false);
  const [generatedText, setGeneratedText] = useState('');
  const [redirectUrl, setRedirectUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function fetchShop() {
      try {
        const res = await api.get(`/shops/public/${slug}`);
        setShop(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'We could not find this shop.');
      } finally {
        setLoading(false);
      }
    }
    fetchShop();
  }, [slug]);

  const toggleKeyword = (kw) => {
    setSelectedKeywords((prev) =>
      prev.includes(kw) ? prev.filter((item) => item !== kw) : [...prev, kw]
    );
  };

  const handleGenerate = async () => {
    if (!rating) return;
    setGenerating(true);
    setError('');
    try {
      const res = await api.post('/reviews/generate', {
        slug,
        rating,
        selectedKeywords,
      });
      setGeneratedText(res.data.generatedText);
      setRedirectUrl(res.data.redirectUrl || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate review. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyAndRedirect = async () => {
    try {
      await navigator.clipboard.writeText(generatedText);
      setCopied(true);
      if (redirectUrl) {
        setTimeout(() => {
          window.location.href = redirectUrl;
        }, 650);
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = generatedText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      if (redirectUrl) {
        setTimeout(() => {
          window.location.href = redirectUrl;
        }, 650);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9F7] flex items-center justify-center p-6">
        <div className="text-sm font-medium text-[#4A635D] animate-pulse">
          Loading review page...
        </div>
      </div>
    );
  }

  if (error && !shop) {
    return (
      <div className="min-h-screen bg-[#F8F9F7] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl border border-[#DCE3DF] p-8 max-w-md w-full text-center">
          <h1 className="font-display text-3xl text-[#0F2A24] mb-2">Shop unavailable</h1>
          <p className="text-sm text-[#4A635D]">{error}</p>
        </div>
      </div>
    );
  }

  const activeRating = hoverRating || rating;

  const ratingLabel =
    rating === 5
      ? 'Loved it — 5 stars'
      : rating === 4
      ? 'Great experience — 4 stars'
      : rating === 3
      ? 'It was okay — 3 stars'
      : rating === 2
      ? 'Could be better — 2 stars'
      : rating === 1
      ? 'Not satisfied — 1 star'
      : 'Tap a star to rate';

  return (
    <div className="min-h-screen bg-[#F8F9F7] py-6 px-4 sm:py-12 flex justify-center">
      <div className="w-full max-w-lg space-y-5">
        {/* Shop Identity */}
        <header className="bg-[#0F2A24] text-white rounded-3xl p-6 sm:p-8">
          <p className="text-xs font-medium text-[#A3C4BC] mb-1.5">
            {shop.category || 'Local Business'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight leading-tight">
            {shop.name}
          </h1>
          <p className="text-sm text-[#D0DFDA] mt-2 leading-relaxed">
            Share your experience in seconds. Pick a rating, tap a few highlights, and we will draft your review.
          </p>
        </header>

        {/* Star Rating */}
        <section className="bg-white rounded-3xl border border-[#DCE3DF] p-6 sm:p-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#0F2A24]">Your rating</h2>
            <span className="text-xs font-medium text-[#4A635D]">{ratingLabel}</span>
          </div>

          <div className="flex justify-between sm:justify-center sm:gap-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-2 rounded-2xl transition-transform active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#13795B]"
                aria-label={`Rate ${star} stars`}
              >
                <Star
                  className={`w-10 h-10 sm:w-11 sm:h-11 transition-colors ${
                    star <= activeRating
                      ? 'fill-[#E59A1A] text-[#E59A1A]'
                      : 'text-[#DCE3DF]'
                  }`}
                />
              </button>
            ))}
          </div>
        </section>

        {/* Keywords */}
        <section className="bg-white rounded-3xl border border-[#DCE3DF] p-6 sm:p-7">
          <h2 className="text-base font-semibold text-[#0F2A24] mb-1">
            What stood out?
          </h2>
          <p className="text-xs text-[#4A635D] mb-4">
            Select one or more keywords to include in your review.
          </p>
          <div className="flex flex-wrap gap-2">
            {shop.keywords.map((kw) => {
              const selected = selectedKeywords.includes(kw);
              return (
                <button
                  key={kw}
                  type="button"
                  onClick={() => toggleKeyword(kw)}
                  className={`px-4 py-2.5 rounded-full text-sm font-medium border transition-colors ${
                    selected
                      ? 'bg-[#0F2A24] text-white border-[#0F2A24]'
                      : 'bg-[#F8F9F7] text-[#0F2A24] border-[#DCE3DF] hover:border-[#0F2A24]/40'
                  }`}
                >
                  {kw}
                </button>
              );
            })}
          </div>
        </section>

        {/* Generate Action */}
        {!generatedText && (
          <button
            type="button"
            disabled={!rating || generating}
            onClick={handleGenerate}
            className="w-full py-4 px-6 rounded-2xl font-semibold text-white bg-[#13795B] hover:bg-[#0F634A] disabled:bg-[#CBD5D0] disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors text-base"
          >
            <Sparkles className="w-5 h-5" />
            {generating ? 'Writing your review...' : 'Write my review'}
          </button>
        )}

        {/* Generated Review + Copy & Redirect */}
        {generatedText && (
          <section className="bg-white rounded-3xl border-2 border-[#13795B] p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F2A24]">
                Ready to post
              </h2>
              <button
                type="button"
                onClick={handleGenerate}
                disabled={generating}
                className="text-xs font-semibold text-[#13795B] hover:underline flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
                Rewrite
              </button>
            </div>

            <textarea
              rows={4}
              value={generatedText}
              onChange={(e) => setGeneratedText(e.target.value)}
              className="w-full rounded-2xl border border-[#DCE3DF] bg-[#F8F9F7] p-4 text-[#0F2A24] text-sm leading-relaxed focus:ring-2 focus:ring-[#13795B] focus:border-[#13795B] outline-none"
            />

            <button
              type="button"
              onClick={handleCopyAndRedirect}
              className="w-full py-4 px-6 rounded-2xl font-semibold text-white bg-[#13795B] hover:bg-[#0F634A] flex items-center justify-center gap-2 transition-colors text-base"
            >
              {copied ? (
                <>
                  <Check className="w-5 h-5" />
                  Copied! Opening Google Review...
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5" />
                  Copy &amp; Open Google Review
                  <ExternalLink className="w-4 h-4" />
                </>
              )}
            </button>

            {!redirectUrl && (
              <p className="text-xs text-[#9A6700] text-center">
                This shop has not added a Google Review link yet—clicking will copy the text only.
              </p>
            )}
          </section>
        )}

        {error && (
          <p className="text-center text-sm text-red-700 font-medium">{error}</p>
        )}
      </div>
    </div>
  );
}
