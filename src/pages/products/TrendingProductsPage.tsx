import { useEffect, useMemo, useState } from "react";
import { Flame, Loader2, Search, ShieldAlert, Sparkles } from "lucide-react";
import { getMerchantTrendingProducts, toggleMerchantTrendingProduct, type TrendingProductItem } from "../../api/products";

export default function TrendingProductsPage() {
  const [feedback, setFeedback] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const showToast = (text: string, type: "success" | "error") => {
    setFeedback({ text, type });
    setTimeout(() => setFeedback(null), 3500);
  };
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [quota, setQuota] = useState<number>(15);
  const [usedSlots, setUsedSlots] = useState<number>(0);
  const [products, setProducts] = useState<TrendingProductItem[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"ALL" | "TRENDING">("ALL");

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await getMerchantTrendingProducts();
      setQuota(Number(res.quota ?? 15));
      setUsedSlots(Number(res.usedSlots ?? 0));
      setProducts(Array.isArray(res.products) ? res.products : []);
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to load Trending products", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggle = async (item: TrendingProductItem) => {
    const nextState = !item.isMerchantTrending;
    try {
      setUpdatingId(item.styleGroupId);
      const res = await toggleMerchantTrendingProduct(item.styleGroupId, nextState);
      setQuota(Number(res.quota ?? quota));
      setUsedSlots(Number(res.usedSlots ?? usedSlots));
      setProducts((prev) =>
        prev.map((p) =>
          p.styleGroupId === item.styleGroupId
            ? {
                ...p,
                isMerchantTrending: Boolean(res.isMerchantTrending),
                merchantTrendingAt: res.merchantTrendingAt || null,
              }
            : p
        )
      );
      showToast(res.message || (nextState ? "Added to Trending Now" : "Removed from Trending Now"), "success");
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Could not update Trending status", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (filter === "TRENDING" && !p.isMerchantTrending && !p.isAdminTrending) return false;
      if (!q) return true;
      return (
        p.name?.toLowerCase().includes(q) ||
        p.styleGroupId?.toLowerCase().includes(q) ||
        p.productCode?.toLowerCase().includes(q)
      );
    });
  }, [products, query, filter]);

  const atLimit = usedSlots >= quota;

  return (
    <div className="p-3 sm:p-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-text)] flex items-center gap-2 m-0">
            <Flame className="text-amber-500" size={22} />
            Trending Now
          </h1>
          <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] mt-1 mb-0">
            Pick products to highlight in the Trending Now feed for nearby shoppers.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto px-3.5 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <span className="text-xs font-medium text-[var(--color-text-secondary)]">Slots Used:</span>
          <span
            className={`text-sm font-bold ${
              atLimit ? "text-amber-600" : "text-emerald-600"
            }`}
          >
            {usedSlots} / {quota}
          </span>
        </div>
      </div>

      {/* Filters */}
      {feedback && (
        <div
          className={`mb-4 px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
            feedback.type === "error"
              ? "bg-rose-50 text-rose-700 border-rose-200"
              : "bg-emerald-50 text-emerald-700 border-emerald-200"
          }`}
        >
          {feedback.text}
        </div>
      )}
      <div className="flex flex-col sm:flex-row gap-2.5 mb-4">
        <div className="flex items-center flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 h-10 gap-2">
          <Search size={15} className="text-[var(--color-text-tertiary)] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product name or SKU..."
            className="w-full min-w-0 p-0 bg-transparent border-none outline-none text-sm text-[var(--color-text)]"
          />
        </div>

        <div className="flex gap-1.5">
          {(["ALL", "TRENDING"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 h-10 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                filter === tab
                  ? "bg-neutral-900 text-white border-neutral-900"
                  : "bg-[var(--color-surface)] text-[var(--color-text)] border-[var(--color-border)]"
              }`}
            >
              {tab === "ALL" ? `All Products (${products.length})` : `In Trending (${products.filter((p) => p.isMerchantTrending || p.isAdminTrending).length})`}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-[var(--color-text-secondary)]" size={32} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center text-sm text-[var(--color-text-secondary)]">
          No matching products found.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((item) => {
            const isBusy = updatingId === item.styleGroupId;
            const isBlocked = Boolean(item.isTrendingBlocked);
            const isFeatured = Boolean(item.isMerchantTrending) && !isBlocked;
            const disabled = isBusy || isBlocked || (!isFeatured && atLimit);

            return (
              <div
                key={item.styleGroupId}
                className="flex items-center gap-3 p-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xs"
              >
                <img
                  src={item.image || "/pwa-192x192.png"}
                  alt={item.name}
                  className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
                />

                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-[var(--color-text)] truncate">
                    {item.name}
                  </div>
                  <div className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                    ₹{item.price} · Stock: {item.stock}
                  </div>

                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {item.isAdminTrending && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700">
                        <Sparkles size={10} /> Admin Featured
                      </span>
                    )}
                    {isBlocked && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700">
                        <ShieldAlert size={10} /> Removed by Admin
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => handleToggle(item)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    isFeatured
                      ? "bg-amber-500 text-white border-amber-500 hover:bg-amber-600"
                      : "bg-transparent text-[var(--color-text)] border-[var(--color-border)] hover:bg-slate-100"
                  }`}
                >
                  {isBusy ? "..." : isFeatured ? "Trending ✓" : "+ Feature"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
