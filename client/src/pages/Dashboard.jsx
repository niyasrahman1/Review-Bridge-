import { useEffect, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Plus,
  Trash2,
  ExternalLink,
  LogOut,
  QrCode,
  Download,
  BarChart3,
  Save,
  Star,
} from 'lucide-react';
import api from '../api';

export default function Dashboard({ user, onLogout }) {
  const [shops, setShops] = useState([]);
  const [selectedShop, setSelectedShop] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Cafe');
  const [newPlaceId, setNewPlaceId] = useState('');
  const [newReviewUrl, setNewReviewUrl] = useState('');

  const [keywordInput, setKeywordInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const fetchShops = async () => {
    try {
      const res = await api.get('/shops');
      setShops(res.data);
      if (res.data.length > 0 && !selectedShop) {
        setSelectedShop(res.data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShops();
  }, []);

  useEffect(() => {
    if (!selectedShop) {
      setAnalytics(null);
      return;
    }
    api
      .get(`/shops/${selectedShop._id}/analytics`)
      .then((res) => setAnalytics(res.data))
      .catch(() => setAnalytics(null));
  }, [selectedShop?._id]);

  const handleCreateShop = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/shops', {
        name: newName,
        category: newCategory,
        googlePlaceId: newPlaceId,
        googleReviewUrl: newReviewUrl,
      });
      setShops([res.data, ...shops]);
      setSelectedShop(res.data);
      setShowCreate(false);
      setNewName('');
      setNewPlaceId('');
      setNewReviewUrl('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create shop');
    }
  };

  const handleAddKeyword = () => {
    const trimmed = keywordInput.trim();
    if (!trimmed || !selectedShop) return;
    if (selectedShop.keywords.includes(trimmed)) {
      setKeywordInput('');
      return;
    }
    setSelectedShop({
      ...selectedShop,
      keywords: [...selectedShop.keywords, trimmed],
    });
    setKeywordInput('');
  };

  const handleRemoveKeyword = (kw) => {
    setSelectedShop({
      ...selectedShop,
      keywords: selectedShop.keywords.filter((k) => k !== kw),
    });
  };

  const handleSaveShop = async () => {
    if (!selectedShop) return;
    setSaving(true);
    setSavedNotice(false);
    try {
      const res = await api.put(`/shops/${selectedShop._id}`, {
        name: selectedShop.name,
        category: selectedShop.category,
        googlePlaceId: selectedShop.googlePlaceId,
        googleReviewUrl: selectedShop.googleReviewUrl,
        keywords: selectedShop.keywords,
      });
      setShops(shops.map((s) => (s._id === res.data._id ? res.data : s)));
      setSelectedShop(res.data);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteShop = async (id) => {
    if (!confirm('Delete this shop and all its review logs?')) return;
    try {
      await api.delete(`/shops/${id}`);
      const remaining = shops.filter((s) => s._id !== id);
      setShops(remaining);
      setSelectedShop(remaining[0] || null);
    } catch {
      alert('Failed to delete shop');
    }
  };

  const downloadQR = () => {
    const canvas = document.getElementById('shop-qr-canvas');
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedShop.slug}-review-qr.png`;
    a.click();
  };

  const bridgeUrl = selectedShop
    ? `${window.location.origin}/r/${selectedShop.slug}`
    : '';

  return (
    <div className="min-h-screen bg-[#F8F9F7]">
      {/* Top Bar */}
      <header className="bg-white border-b border-[#DCE3DF] sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#0F2A24] flex items-center justify-center text-[#E59A1A]">
              <Star className="w-4 h-4 fill-current" />
            </div>
            <div>
              <h1 className="font-semibold text-base text-[#0F2A24] leading-none">
                Review Bridge
              </h1>
              <p className="text-xs text-[#4A635D] mt-0.5">{user?.name}</p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#4A635D] hover:text-red-700 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Shops */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#0F2A24]">Your shops</h2>
            <button
              onClick={() => setShowCreate(!showCreate)}
              className="flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-xl bg-[#0F2A24] text-white hover:bg-[#1A3F36] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              New shop
            </button>
          </div>

          {showCreate && (
            <form
              onSubmit={handleCreateShop}
              className="bg-white rounded-2xl border border-[#DCE3DF] p-4 space-y-3"
            >
              <input
                type="text"
                required
                placeholder="Shop name (e.g. Cafe Aroma)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full rounded-xl border border-[#DCE3DF] bg-[#F8F9F7] px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#13795B]"
              />
              <input
                type="text"
                placeholder="Category (e.g. Cafe, Salon)"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full rounded-xl border border-[#DCE3DF] bg-[#F8F9F7] px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#13795B]"
              />
              <input
                type="text"
                placeholder="Google Place ID (optional)"
                value={newPlaceId}
                onChange={(e) => setNewPlaceId(e.target.value)}
                className="w-full rounded-xl border border-[#DCE3DF] bg-[#F8F9F7] px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#13795B]"
              />
              <input
                type="url"
                placeholder="Or direct Google Review URL"
                value={newReviewUrl}
                onChange={(e) => setNewReviewUrl(e.target.value)}
                className="w-full rounded-xl border border-[#DCE3DF] bg-[#F8F9F7] px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#13795B]"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#13795B] text-white text-sm font-semibold hover:bg-[#0F634A]"
              >
                Create shop
              </button>
            </form>
          )}

          {loading ? (
            <p className="text-sm text-[#4A635D]">Loading shops...</p>
          ) : shops.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#DCE3DF] p-6 text-center text-sm text-[#4A635D]">
              No shops yet. Click &ldquo;New shop&rdquo; to create your first QR bridge.
            </div>
          ) : (
            <div className="space-y-2.5">
              {shops.map((shop) => {
                const active = selectedShop?._id === shop._id;
                return (
                  <div
                    key={shop._id}
                    onClick={() => setSelectedShop(shop)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-colors flex items-center justify-between ${
                      active
                        ? 'bg-[#0F2A24] text-white border-[#0F2A24]'
                        : 'bg-white text-[#0F2A24] border-[#DCE3DF] hover:border-[#0F2A24]/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm truncate">{shop.name}</h3>
                      <p
                        className={`text-xs truncate mt-0.5 ${
                          active ? 'text-[#A3C4BC]' : 'text-[#4A635D]'
                        }`}
                      >
                        /r/{shop.slug}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteShop(shop._id);
                      }}
                      className={`p-1.5 rounded-lg transition-colors ${
                        active
                          ? 'text-[#A3C4BC] hover:text-white hover:bg-white/10'
                          : 'text-[#4A635D] hover:text-red-600 hover:bg-red-50'
                      }`}
                      title="Delete shop"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        {/* Right Column: Selected Shop Workspace */}
        {selectedShop && (
          <div className="lg:col-span-8 space-y-6">
            {/* QR Code Card */}
            <section className="bg-white rounded-3xl border border-[#DCE3DF] p-6 flex flex-col sm:flex-row items-center gap-6">
              <div className="p-3 bg-[#F8F9F7] border border-[#DCE3DF] rounded-2xl shrink-0">
                <QRCodeCanvas id="shop-qr-canvas" value={bridgeUrl} size={140} />
              </div>
              <div className="flex-1 space-y-2 text-center sm:text-left min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[#13795B] font-semibold text-xs">
                  <QrCode className="w-4 h-4" />
                  Customer QR Link
                </div>
                <h2 className="font-display text-2xl text-[#0F2A24] truncate">
                  {selectedShop.name}
                </h2>
                <p className="text-xs text-[#4A635D] break-all">{bridgeUrl}</p>
                <div className="flex flex-wrap justify-center sm:justify-start gap-2.5 pt-2">
                  <button
                    onClick={downloadQR}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2A24] text-white text-xs font-semibold hover:bg-[#1A3F36]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download QR
                  </button>
                  <a
                    href={`/r/${selectedShop.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DCE3DF] text-[#0F2A24] text-xs font-semibold hover:bg-[#F8F9F7]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Preview customer flow
                  </a>
                </div>
              </div>
            </section>

            {/* Settings & Keywords */}
            <section className="bg-white rounded-3xl border border-[#DCE3DF] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-[#0F2A24]">
                  Google link &amp; keywords
                </h3>
                <button
                  onClick={handleSaveShop}
                  disabled={saving}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#13795B] text-white text-xs font-semibold hover:bg-[#0F634A] disabled:bg-[#CBD5D0]"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Saving...' : savedNotice ? 'Saved' : 'Save changes'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#4A635D] mb-1.5">
                    Google Place ID
                  </label>
                  <input
                    type="text"
                    value={selectedShop.googlePlaceId}
                    onChange={(e) =>
                      setSelectedShop({ ...selectedShop, googlePlaceId: e.target.value })
                    }
                    placeholder="e.g. ChIJN1t_tDeuEmsRUsoyG83frY4"
                    className="w-full rounded-xl border border-[#DCE3DF] bg-[#F8F9F7] px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#13795B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A635D] mb-1.5">
                    Direct Google Review URL
                  </label>
                  <input
                    type="url"
                    value={selectedShop.googleReviewUrl}
                    onChange={(e) =>
                      setSelectedShop({ ...selectedShop, googleReviewUrl: e.target.value })
                    }
                    placeholder="https://g.page/r/.../review"
                    className="w-full rounded-xl border border-[#DCE3DF] bg-[#F8F9F7] px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#13795B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A635D] mb-2">
                  Customer keywords
                </label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === 'Enter' && (e.preventDefault(), handleAddKeyword())
                    }
                    placeholder="Add keyword (e.g. Fast Delivery)"
                    className="flex-1 rounded-xl border border-[#DCE3DF] bg-[#F8F9F7] px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#13795B]"
                  />
                  <button
                    type="button"
                    onClick={handleAddKeyword}
                    className="px-4 py-2.5 rounded-xl bg-[#0F2A24] text-white text-xs font-semibold hover:bg-[#1A3F36]"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedShop.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F8F9F7] border border-[#DCE3DF] text-[#0F2A24] text-xs font-medium"
                    >
                      {kw}
                      <button
                        type="button"
                        onClick={() => handleRemoveKeyword(kw)}
                        className="text-[#4A635D] hover:text-red-600 font-bold ml-0.5"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Analytics */}
            {analytics && (
              <section className="bg-white rounded-3xl border border-[#DCE3DF] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#0F2A24] font-semibold text-base">
                    <BarChart3 className="w-5 h-5 text-[#13795B]" />
                    Review activity
                  </div>
                  <span className="text-xs font-medium text-[#4A635D]">
                    {analytics.totalReviews} total generated
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2 sm:gap-3 text-center">
                  {[5, 4, 3, 2, 1].map((star) => (
                    <div
                      key={star}
                      className="p-3 rounded-2xl bg-[#F8F9F7] border border-[#DCE3DF]"
                    >
                      <div className="text-lg sm:text-xl font-bold text-[#0F2A24]">
                        {analytics.ratingCounts[star] || 0}
                      </div>
                      <div className="text-xs text-[#4A635D] mt-0.5">{star} ★</div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
