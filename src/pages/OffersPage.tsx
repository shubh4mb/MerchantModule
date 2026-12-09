import React, { useState, useEffect } from "react";
import {
  Tag,
  Plus,
  Edit3,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Truck,
  Flame,
  Gift,
  AlertCircle,
  CheckCircle,
  X,
} from "lucide-react";
import {
  getMyOffers,
  createOffer,
  updateOffer,
  toggleOffer,
  deleteOffer,
} from "../api/offers";
import type { Offer, OfferFormData } from "../api/offers";

const OFFER_TYPES = [
  { value: "VENDOR_DISCOUNT", label: "Store-wide Discount", icon: Tag, color: "#2563EB", description: "Flat or percentage discount on your store" },
  { value: "VENDOR_MIN_ORDER", label: "Spend & Save", icon: Truck, color: "#059669", description: "Discount or free delivery above an order value" },
  { value: "VENDOR_CLEARANCE", label: "Clearance Sale", icon: Flame, color: "#B45309", description: "Big discounts on last stock" },
];

const OffersPage: React.FC = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchOffers = async () => {
    try {
      setLoading(true);
      const data = await getMyOffers();
      setOffers(data);
    } catch {
      setError("Failed to load offers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleToggle = async (id: string) => {
    try {
      await toggleOffer(id);
      setOffers((prev) =>
        prev.map((o) => (o._id === id ? { ...o, isActive: !o.isActive } : o))
      );
    } catch {
      setError("Failed to toggle offer");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this offer?")) return;
    try {
      await deleteOffer(id);
      setOffers((prev) => prev.filter((o) => o._id !== id));
      setSuccess("Offer deleted");
    } catch {
      setError("Failed to delete offer");
    }
  };

  const handleEdit = (offer: Offer) => {
    setEditingOffer(offer);
    setShowForm(true);
  };

  const handleFormSubmit = async (data: OfferFormData) => {
    setSubmitting(true);
    setError(null);
    try {
      if (editingOffer) {
        await updateOffer(editingOffer._id, data);
        setSuccess("Offer updated successfully");
      } else {
        await createOffer(data);
        setSuccess("Offer created successfully");
      }
      setShowForm(false);
      setEditingOffer(null);
      await fetchOffers();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save offer");
    } finally {
      setSubmitting(false);
    }
  };

  // Auto-clear messages
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => { setError(null); setSuccess(null); }, 4000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const activeOffers = offers.filter((o) => o.isActive);
  const inactiveOffers = offers.filter((o) => !o.isActive);

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "var(--space-4) var(--space-4) 40px" }}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4" style={{ marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: "clamp(20px, 5vw, 24px)", fontWeight: 800, color: "var(--color-text)", margin: 0 }}>
            Offers & Promotions
          </h1>
          <p style={{ fontSize: 14, color: "var(--color-text-secondary)", margin: "4px 0 0" }}>
            Create and manage offers for your store
          </p>
        </div>
        <button
          className="w-full sm:w-auto justify-center"
          onClick={() => { setEditingOffer(null); setShowForm(true); }}
          style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "12px 20px", borderRadius: 12, minHeight: 44,
            background: "var(--color-accent)",
            color: "#fff", border: "none", cursor: "pointer",
            fontSize: 14, fontWeight: 700,
                      }}
        >
          <Plus size={16} /> Create Offer
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderRadius: 12, background: "#FEF2F2", border: "1px solid #FECACA", marginBottom: 16, color: "#B91C1C", fontSize: 14, fontWeight: 600 }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}
      {success && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderRadius: 12, background: "#F0FDF4", border: "1px solid #BBF7D0", marginBottom: 16, color: "#16A34A", fontSize: 14, fontWeight: 600 }}>
          <CheckCircle size={16} /> {success}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4" style={{ marginBottom: 24 }}>
        <StatCard label="Total Offers" value={offers.length} color="#2563EB" />
        <StatCard label="Active" value={activeOffers.length} color="#15803D" />
        <StatCard label="Total Usage" value={offers.reduce((s, o) => s + (o.currentUsage || 0), 0)} color="#B45309" />
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ textAlign: "center", padding: 40, color: "var(--color-text-secondary)" }}>Loading offers...</div>
      )}

      {/* Offers List */}
      {!loading && offers.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 20px", background: "var(--color-surface)", borderRadius: 16, border: "1px solid var(--color-border)" }}>
          <Gift size={48} color="var(--color-border)" style={{ marginBottom: 12 }} />
          <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--color-text-secondary)", margin: "0 0 4px" }}>No Offers Yet</h3>
          <p style={{ fontSize: 14, color: "var(--color-text-secondary)" }}>Create your first offer to attract more customers</p>
        </div>
      )}

      {!loading && activeOffers.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: "var(--color-text)", marginBottom: 12 }}>Active Offers</h2>
          {activeOffers.map((offer) => (
            <OfferCard key={offer._id} offer={offer} onToggle={handleToggle} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {!loading && inactiveOffers.length > 0 && (
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: "var(--color-text-secondary)", marginBottom: 12 }}>Inactive Offers</h2>
          {inactiveOffers.map((offer) => (
            <OfferCard key={offer._id} offer={offer} onToggle={handleToggle} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <OfferFormModal
          offer={editingOffer}
          submitting={submitting}
          onSubmit={handleFormSubmit}
          onClose={() => { setShowForm(false); setEditingOffer(null); }}
        />
      )}
    </div>
  );
};

// ── Stat Card ──
function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="p-3 sm:px-5 sm:py-4" style={{
      background: "var(--color-surface)", borderRadius: 14,
      border: "1px solid var(--color-border)",
    }}>
      <div className="text-2xl sm:text-3xl" style={{ fontWeight: 800, color, lineHeight: 1.1 }}>{value}</div>
      <div style={{ fontSize: 12, fontWeight: 600, color: "var(--color-text-secondary)", marginTop: 2 }}>{label}</div>
    </div>
  );
}

// ── Offer Card ──
function OfferCard({ offer, onToggle, onEdit, onDelete }: {
  offer: Offer;
  onToggle: (id: string) => void;
  onEdit: (offer: Offer) => void;
  onDelete: (id: string) => void;
}) {
  const typeConfig = OFFER_TYPES.find((t) => t.value === offer.type);
  const isExpired = new Date(offer.endDate) < new Date();
  const discountLabel = offer.discountType === "flat" ? `₹${offer.discountValue} OFF` : `${offer.discountValue}% OFF`;

  return (
    <div
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      style={{
        background: "var(--color-surface)", borderRadius: 16, padding: 16,
        border: `1px solid ${offer.isActive ? "var(--color-border)" : "var(--color-border)"}`,
        opacity: offer.isActive ? 1 : 0.7,
        marginBottom: 10,
        transition: "all 0.2s",
      }}
    >
      <div className="flex items-center gap-4 flex-1 min-w-0">
        {/* Discount Badge */}
        <div style={{
          minWidth: 64, height: 64, padding: "0 6px", borderRadius: 14,
          background: `${typeConfig?.color || "#2563EB"}10`,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <span style={{ fontSize: 14, fontWeight: 900, color: typeConfig?.color || "#2563EB", textAlign: "center", lineHeight: "16px" }}>
            {discountLabel}
          </span>
        </div>

        {/* Details */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: "var(--color-text)", marginBottom: 4, overflowWrap: "anywhere" }}>
            {offer.title}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{
              fontSize: 11, fontWeight: 700,
              padding: "2px 8px", borderRadius: 4,
              background: `${typeConfig?.color || "#2563EB"}15`,
              color: typeConfig?.color || "#2563EB",
            }}>
              {typeConfig?.label || offer.type}
            </span>
            {offer.couponCode && (
              <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 4, background: "var(--color-border)", color: "var(--color-text-secondary)", letterSpacing: 0.5, borderStyle: "dashed", border: "1px dashed var(--color-border-strong)" }}>
                {offer.couponCode}
              </span>
            )}
            {offer.applicableTo && offer.applicableTo !== 'both' && (
              <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 4, background: offer.applicableTo === 'try_and_buy' ? '#DCFCE7' : '#DBEAFE', color: offer.applicableTo === 'try_and_buy' ? '#166534' : '#1D4ED8' }}>
                {offer.applicableTo === 'try_and_buy' ? 'TRY & BUY' : 'COURIER'}
              </span>
            )}
            {isExpired && (
              <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 4, background: "#FEF2F2", color: "#DC2626" }}>
                EXPIRED
              </span>
            )}
            <span style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>
              {offer.currentUsage || 0} uses
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-1 self-end sm:self-center border-t border-[var(--color-border)] sm:border-t-0 pt-2 sm:pt-0 w-full sm:w-auto">
        <button onClick={() => onToggle(offer._id)} style={{ background: "none", border: "none", cursor: "pointer", padding: 10, minWidth: 44, minHeight: 44, display: "grid", placeItems: "center" }} title={offer.isActive ? "Deactivate" : "Activate"}>
          {offer.isActive ? <ToggleRight size={24} color="#15803D" /> : <ToggleLeft size={24} color="var(--color-text-secondary)" />}
        </button>
        <button onClick={() => onEdit(offer)} style={{ background: "none", border: "none", cursor: "pointer", padding: 10, minWidth: 44, minHeight: 44, display: "grid", placeItems: "center" }} title="Edit">
          <Edit3 size={16} color="var(--color-text-secondary)" />
        </button>
        <button onClick={() => onDelete(offer._id)} style={{ background: "none", border: "none", cursor: "pointer", padding: 10, minWidth: 44, minHeight: 44, display: "grid", placeItems: "center" }} title="Delete">
          <Trash2 size={16} color="#DC2626" />
        </button>
      </div>
    </div>
  );
}

function OfferFormModal({ offer, submitting, onSubmit, onClose }: {
  offer: Offer | null;
  submitting: boolean;
  onSubmit: (data: OfferFormData) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<OfferFormData>({
    title: offer?.title || "",
    description: offer?.description || "",
    badgeText: offer?.badgeText || "",
    type: offer?.type as any || "VENDOR_DISCOUNT",
    discountType: offer?.discountType || "percentage",
    discountValue: offer?.discountValue || 0,
    maxDiscount: offer?.maxDiscount || undefined,
    conditions: {
      minCartValue: offer?.conditions?.minCartValue || 0,
      minOrderValue: offer?.conditions?.minOrderValue || 0,
    },
    startDate: offer?.startDate ? new Date(offer.startDate).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16),
    endDate: offer?.endDate ? new Date(offer.endDate).toISOString().slice(0, 16) : "",
    couponCode: offer?.couponCode || "",
    requiresCoupon: offer?.requiresCoupon || false,
    isPublic: offer?.isPublic !== undefined ? offer.isPublic : true,
    maxUsageTotal: offer?.maxUsageTotal || undefined,
    maxUsagePerUser: offer?.maxUsagePerUser || 1,
    freeDelivery: offer?.freeDelivery || false,
    priority: offer?.priority || 0,
    benefitType: offer?.benefitType || 'CART',
    stackable: offer?.stackable !== undefined ? offer.stackable : true,
    isExclusive: offer?.isExclusive || false,
    applicableTo: (offer?.applicableTo as any) || 'both',
  });

  const updateField = (key: string, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateCondition = (key: string, value: any) => {
    setForm((prev) => ({
      ...prev,
      conditions: { ...prev.conditions, [key]: value },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.endDate || !form.discountValue) return;

    // Auto-calculate benefitType
    let autoBenefitType = 'CART';
    if (form.freeDelivery && form.discountValue === 0) {
      autoBenefitType = 'DELIVERY';
    }

    onSubmit({ ...form, benefitType: autoBenefitType as any });
  };

  return (
    <div className="sheet-overlay" role="dialog" aria-modal="true" onClick={onClose} onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div className="sheet-panel rounded-t-3xl sm:rounded-3xl shadow-2xl" style={{ background: "var(--color-bg)", maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
        <div className="px-4 py-3 sm:px-7 sm:py-5" style={{ background: "var(--color-surface)", borderBottom: "1px solid var(--color-border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--color-text)", margin: 0 }}>
              {offer ? "Edit Offer" : "Create New Offer"}
            </h2>
            <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "4px 0 0" }}>Set up promotions to attract more buyers.</p>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} style={{ background: "var(--color-surface-hover)", border: "none", borderRadius: 10, minWidth: 44, minHeight: 44, display: "grid", placeItems: "center", cursor: "pointer", flexShrink: 0 }}>
            <X size={18} color="var(--color-text-secondary)" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:px-7 sm:py-6 gap-4 sm:gap-6" style={{ display: "flex", flexDirection: "column", overflowY: "auto", flex: 1, minHeight: 0 }}>
          
          {/* Section 1: Offer Type */}
          <div className="p-4 sm:p-5" style={{ background: "var(--color-surface)", borderRadius: 16, border: "1px solid var(--color-border)" }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, color: "var(--color-text-secondary)", marginBottom: 16 }}>1. What kind of offer is this?</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
              {OFFER_TYPES.map((t) => (
                <button
                  key={t.value} type="button" className="flex items-center gap-3 sm:flex-col sm:justify-start sm:gap-0"
                  onClick={() => updateField("type", t.value)}
                  style={{
                    padding: "12px", minHeight: 44, borderRadius: 12, border: "2px solid",
                    borderColor: form.type === t.value ? t.color : "var(--color-border)",
                    background: form.type === t.value ? `${t.color}08` : "var(--color-surface)",
                    cursor: "pointer", textAlign: "left", transition: "all 0.2s"
                  }}
                >
                  <t.icon size={24} color={form.type === t.value ? t.color : "var(--color-text-secondary)"} className="shrink-0 sm:mx-auto sm:mb-2" />
                  <div className="sm:text-center"><div style={{ fontSize: 13, fontWeight: 800, color: form.type === t.value ? t.color : "var(--color-text-secondary)" }}>{t.label}</div>
                  <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: 4, lineHeight: 1.4 }}>{t.description}</div></div>
                </button>
              ))}
            </div>

            <div style={{ marginTop: 20 }}>
              <label style={labelStyle}>Where is this applicable?</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                {[
                  { value: 'both', label: 'All Orders', desc: 'Try & Buy and Courier' },
                  { value: 'try_and_buy', label: 'Try & Buy Only', desc: 'Local Delivery' },
                  { value: 'courier', label: 'Standard Delivery', desc: 'Courier only' },
                ].map((opt) => (
                  <button
                    key={opt.value} type="button"
                    onClick={() => updateField("applicableTo", opt.value)}
                    style={{
                      padding: "12px", borderRadius: 12, border: "1.5px solid",
                      borderColor: form.applicableTo === opt.value ? "#2563EB" : "var(--color-border)",
                      background: form.applicableTo === opt.value ? "#EFF6FF" : "var(--color-surface)",
                      cursor: "pointer", textAlign: "left"
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 700, color: form.applicableTo === opt.value ? "#1D4ED8" : "var(--color-text-secondary)" }}>{opt.label}</div>
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: 2 }}>{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 2: The Deal */}
          <div className="p-4 sm:p-5" style={{ background: "var(--color-surface)", borderRadius: 16, border: "1px solid var(--color-border)" }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, color: "var(--color-text-secondary)", marginBottom: 16 }}>2. The Deal Details</h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={labelStyle}>Offer Title (Shown to customers) *</label>
                <input
                  value={form.title} onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. Weekend Sale - 20% OFF" style={inputStyle} required
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label style={labelStyle}>Discount Type</label>
                  <select
                    value={form.discountType} onChange={(e) => updateField("discountType", e.target.value)}
                    style={inputStyle}
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Discount Value *</label>
                  <input
                    type="number" value={form.discountValue}
                    onChange={(e) => updateField("discountValue", Number(e.target.value))}
                    placeholder="e.g. 20" style={inputStyle} required min={0}
                  />
                </div>
              </div>

              {form.discountType === "percentage" && (
                <div>
                  <label style={labelStyle}>Maximum Discount Limit (₹) <span style={{color: "var(--color-text-secondary)", fontWeight: "normal"}}>(Optional cap)</span></label>
                  <input
                    type="number" value={form.maxDiscount || ""}
                    onChange={(e) => updateField("maxDiscount", e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="e.g. 500" style={inputStyle} min={0}
                  />
                </div>
              )}

              <div style={{ padding: "12px 14px", background: "#FFFBEB", borderRadius: 12, border: "1px solid #FDE68A" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#92400E" }}>This discount is deducted from your payout.</div>
                <div style={{ fontSize: 12, color: "#92400E", marginTop: 4, lineHeight: 1.4 }}>
                  The customer pays less and FlashFits settles you on the discounted price. The payout figures in Revenue already reflect this.
                </div>
              </div>

              <div style={{ padding: "14px 16px", background: "#EFF6FF", borderRadius: 12, border: "1px solid #BFDBFE" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#1E40AF" }}>📦 Product Discount Policy</div>
                <div style={{ fontSize: 12, color: "#1E3A8A", marginTop: 4, lineHeight: 1.4 }}>
                  Merchant offers apply exclusively to product-level discounts on your items for standard orders. Cart-level discounts and delivery charge waivers are managed by platform admin coupons.
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: The Rules & Timeline */}
          <div className="p-4 sm:p-5" style={{ background: "var(--color-surface)", borderRadius: 16, border: "1px solid var(--color-border)" }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, color: "var(--color-text-secondary)", marginBottom: 16 }}>3. Rules & Timeline</h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={labelStyle}>Minimum Order Value (₹) <span style={{color: "var(--color-text-secondary)", fontWeight: "normal"}}>(Customer must spend this much at your store)</span></label>
                <input
                  type="number" value={form.conditions?.minOrderValue || ""}
                  onChange={(e) => updateCondition("minOrderValue", Number(e.target.value))}
                  placeholder="e.g. 999" style={inputStyle} min={0}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label style={labelStyle}>Start Date *</label>
                  <input
                    type="datetime-local" value={form.startDate}
                    onChange={(e) => updateField("startDate", e.target.value)}
                    style={inputStyle} required
                  />
                </div>
                <div>
                  <label style={labelStyle}>End Date *</label>
                  <input
                    type="datetime-local" value={form.endDate}
                    onChange={(e) => updateField("endDate", e.target.value)}
                    style={inputStyle} required
                  />
                </div>
              </div>

              <div style={{ background: "var(--color-bg)", padding: 16, borderRadius: 12, border: "1px solid var(--color-border)", marginTop: 8 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", marginBottom: 12 }}>
                  <input
                    type="checkbox" checked={form.requiresCoupon || false}
                    onChange={(e) => updateField("requiresCoupon", e.target.checked)}
                  />
                  <span style={{ fontSize: 14, fontWeight: 700, color: "var(--color-text-secondary)" }}>Requires a secret Promo Code?</span>
                </label>
                
                {form.requiresCoupon && (
                  <div style={{ marginBottom: 12 }}>
                    <input
                      value={form.couponCode || ""} onChange={(e) => updateField("couponCode", e.target.value.toUpperCase())}
                      placeholder="e.g. SUMMER25" style={{ ...inputStyle, letterSpacing: 1, textTransform: "uppercase" }}
                      required={form.requiresCoupon}
                    />
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: 6 }}>Customers must type this exact code to get the discount.</div>
                  </div>
                )}

                <div style={{ paddingTop: 12, borderTop: "1px solid var(--color-border)" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                    <input
                      type="checkbox" checked={form.isPublic !== false}
                      onChange={(e) => updateField("isPublic", e.target.checked)}
                    />
                    <span style={{ fontSize: 14, fontWeight: 700, color: "var(--color-text-secondary)" }}>Show in Public Coupon List?</span>
                  </label>
                  <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: 4 }}>
                    If unchecked, this coupon will be HIDDEN from your store page & customer app coupon list. Customers must manually enter the promo code.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Advanced Limits */}
          <div className="p-4 sm:p-5" style={{ background: "var(--color-surface)", borderRadius: 16, border: "1px solid var(--color-border)" }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, color: "var(--color-text-secondary)", marginBottom: 16 }}>4. Advanced Limits</h3>
            
            <div className="grid grid-cols-2 gap-3 sm:gap-4" style={{ marginBottom: 16 }}>
              <div>
                <label style={labelStyle}>Total Usage Limit</label>
                <input
                  type="number" value={form.maxUsageTotal || ""}
                  onChange={(e) => updateField("maxUsageTotal", e.target.value ? Number(e.target.value) : undefined)}
                  placeholder="e.g. First 50 orders" style={inputStyle} min={1}
                />
              </div>
              <div>
                <label style={labelStyle}>Uses Per Customer</label>
                <input
                  type="number" value={form.maxUsagePerUser || 1}
                  onChange={(e) => updateField("maxUsagePerUser", Number(e.target.value))}
                  style={inputStyle} min={1}
                />
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <label style={{ display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer" }}>
                <input 
                  type="checkbox" checked={form.stackable} 
                  onChange={(e) => updateField('stackable', e.target.checked)} 
                  style={{ marginTop: 2 }}
                />
                <div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "var(--color-text-secondary)" }}>Stackable Offer</span>
                  <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "2px 0 0" }}>Allow customers to combine this discount with other platform offers (like First Time User discounts).</p>
                </div>
              </label>
              
              <label style={{ display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer" }}>
                <input 
                  type="checkbox" checked={form.isExclusive} 
                  onChange={(e) => { 
                    updateField('isExclusive', e.target.checked); 
                    if (e.target.checked) updateField('stackable', false); 
                  }} 
                  style={{ marginTop: 2 }}
                />
                <div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#DC2626" }}>Exclusive Offer</span>
                  <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "2px 0 0" }}>If applied, no other coupons or discounts can be used on this order.</p>
                </div>
              </label>
            </div>
          </div>

          {/* Submit */}
          <div style={{ position: "sticky", bottom: -16, background: "var(--color-bg)", padding: "12px 0 4px", marginTop: 4 }}>
            <button
              type="submit" disabled={submitting}
              style={{
                width: "100%", padding: "14px", minHeight: 48, borderRadius: 14, border: "none",
                background: submitting ? "var(--color-text-secondary)" : "var(--color-accent)",
                color: "#fff", fontSize: 16, fontWeight: 800, cursor: submitting ? "not-allowed" : "pointer",
                                transition: "all 0.2s"
              }}
            >
              {submitting ? "Saving Offer..." : offer ? "Update Offer" : "Launch Offer Now"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  fontSize: 12, fontWeight: 700, color: "var(--color-text-secondary)",
  display: "block", marginBottom: 4,
};

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "10px 12px", minHeight: 44, borderRadius: 10,
  border: "1.5px solid var(--color-border)", fontSize: 16, fontWeight: 500,
  color: "var(--color-text)", outline: "none", background: "var(--color-bg)",
  boxSizing: "border-box",
};

export default OffersPage;
