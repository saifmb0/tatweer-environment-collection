import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Leaf,
  Plus,
  Sparkles,
  Truck,
} from 'lucide-react';
import { CLEANLINESS_I18N, MOISTURE_I18N, type Lang } from '../i18n';
import type { BuyOrder, PileCleanliness, PileMoisture } from '../types';
import { formatNumber } from '../utils/arabicNumbers';

interface BuyerViewProps {
  lang: Lang;
  buyOrders: BuyOrder[];
  activeBuyOrderId: string;
  onSelectBuyOrderForDispatch: (orderId: string) => void;
  onCreateBuyOrder: (order: Omit<BuyOrder, 'id' | 'fulfilledKg'>) => void;
}

export function BuyerView({
  lang,
  buyOrders,
  activeBuyOrderId,
  onSelectBuyOrderForDispatch,
  onCreateBuyOrder,
}: BuyerViewProps) {
  const isAr = lang === 'ar';
  const [showForm, setShowForm] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [targetTonnes, setTargetTonnes] = useState('3');
  const [payoutPerTonne, setPayoutPerTonne] = useState('300');
  const [dryOnly, setDryOnly] = useState(true);
  const [cleanOnly, setCleanOnly] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tonnes = Math.max(0.2, Number(targetTonnes) || 1);
    const payout = Math.max(100, Number(payoutPerTonne) || 280);
    const name = buyerName.trim() || (isAr ? 'مشتري محلي في الظفرة' : 'Local Al Dhafra Buyer');

    const acceptedMoisture: PileMoisture[] = dryOnly ? ['dry'] : ['dry', 'green'];
    const acceptedCleanliness: PileCleanliness[] = cleanOnly ? ['clean'] : ['clean', 'mixed'];

    onCreateBuyOrder({
      buyerNameAr: name,
      buyerNameEn: name,
      facilityAr: name,
      facilityEn: name,
      targetKg: Math.round(tonnes * 1000),
      payoutPerTonneAed: Math.round(payout),
      acceptedMoisture,
      acceptedCleanliness,
      deadlineAr: 'السبت، 19 ديسمبر 2026',
      deadlineEn: 'Saturday, 19 Dec 2026',
      tier: payout >= 450 ? 'premium' : cleanOnly ? 'industrial' : 'municipal',
      notesAr: 'طلب شراء مضاف خلال العرض التجريبي لتوجيه الشاحنات مباشرة.',
      notesEn: 'Demo buy-order posted to pull pooled collector routes.',
    });

    setBuyerName('');
    setShowForm(false);
  };

  return (
    <div className="mx-auto w-full max-w-[920px] px-4 pt-5 pb-12 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F2EB] border border-[#C3DFCE] px-2.5 py-0.5 text-xs font-bold text-[#1F6B43]">
            <Building2 className="w-3.5 h-3.5" />
            <span>{isAr ? 'جانب الطلب · من يدفع تكلفة الجمع' : 'Demand-pull side · Who pays for hauling'}</span>
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-[#183526] mt-1.5">
            {isAr ? 'طلبات شراء سعف النخيل في الظفرة' : 'Al Dhafra Palm Frond Buy-Orders'}
          </h1>
          <p className="text-sm text-[#4B6154] mt-0.5 max-w-2xl">
            {isAr
              ? 'ينشر الشركاء والمشترون (مثل مصنع تدوير للسماد في ليوا ومصانع الألواح) طلبات شراء بالطن؛ فتتحرك الشاحنات لتلبيتها ويصبح الجمع مجانيًا على المزارع.'
              : 'Municipal partners (Tadweer Liwa Compost Plant) and private buyers post tonnage buy-orders. Collector trucks dispatch against these orders so pickup stays free for farmers.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="min-h-[44px] px-4 rounded-xl bg-[#1F6B43] hover:bg-[#185736] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 shrink-0 shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>{isAr ? 'نشر طلب شراء جديد' : 'Post a buy-order'}</span>
        </button>
      </div>

      {/* Create Buy-Order Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white border border-[#BBDAC7] shadow-xs p-4 sm:p-5 space-y-4"
        >
          <h2 className="text-base font-bold text-[#183526]">
            {isAr ? 'إنشاء طلب شراء تجريبي جديد' : 'Post a new demo buy-order'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-[#4B6154] block">
                {isAr ? 'اسم المشتري / المصنع' : 'Buyer / Facility name'}
              </span>
              <input
                type="text"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder={isAr ? 'مثال: مصنع السماد العضوي - الظفرة' : 'e.g., Al Dhafra Biochar Pilot'}
                className="w-full min-h-[42px] rounded-xl border border-[#D8CBB4] px-3 text-sm font-semibold text-[#183526] bg-[#FAF7F0]"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-[#4B6154] block">
                {isAr ? 'الكمية المطلوبة (طن)' : 'Target volume (tonnes)'}
              </span>
              <input
                type="number"
                min={0.2}
                max={50}
                step={0.1}
                value={targetTonnes}
                onChange={(e) => setTargetTonnes(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#D8CBB4] px-3 text-sm font-bold text-[#183526] bg-[#FAF7F0]"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-[#4B6154] block">
                {isAr ? 'العائد للجامع (درهم/طن)' : 'Hauler payout (AED/tonne)'}
              </span>
              <input
                type="number"
                min={100}
                max={1200}
                step={10}
                value={payoutPerTonne}
                onChange={(e) => setPayoutPerTonne(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#D8CBB4] px-3 text-sm font-bold text-[#183526] bg-[#FAF7F0]"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#183526]">
            <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={dryOnly}
                onChange={(e) => setDryOnly(e.target.checked)}
                className="w-4 h-4 accent-[#1F6B43]"
              />
              <span>{isAr ? 'جاف فقط (بدون سعف أخضر)' : 'Dry fronds only'}</span>
            </label>
            <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={cleanOnly}
                onChange={(e) => setCleanOnly(e.target.checked)}
                className="w-4 h-4 accent-[#1F6B43]"
              />
              <span>{isAr ? 'نظيف فقط (مفروز خالي من المخلفات)' : 'Clean sorted only'}</span>
            </label>
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[40px] px-4 rounded-xl border border-[#D8CBB4] text-xs font-bold text-[#4B6154]"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-4 rounded-xl bg-[#1F6B43] hover:bg-[#185736] text-white text-xs font-bold"
            >
              {isAr ? 'نشر وتفعيل الطلب' : 'Publish buy-order'}
            </button>
          </div>
        </form>
      )}

      {/* Active Buy-Orders List */}
      <div className="grid grid-cols-1 gap-3.5">
        {buyOrders.map((order) => {
          const pct = Math.min(100, Math.round((order.fulfilledKg / order.targetKg) * 100));
          const isSelected = order.id === activeBuyOrderId;
          const tierBadge =
            order.tier === 'municipal'
              ? {
                  label: isAr ? 'شريك بلدي أساسي (حجم كبير)' : 'Anchor municipal partner',
                  cls: 'bg-[#E6F2EB] text-[#1F6B43] border-[#BBDAC7]',
                }
              : order.tier === 'industrial'
                ? {
                    label: isAr ? 'مشتري صناعي (جاف ونظيف)' : 'Industrial buyer (dry & clean)',
                    cls: 'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]',
                  }
                : {
                    label: isAr ? 'عائد إضافي ممتاز (ألياف تغليف)' : 'Premium upside (fiber packaging)',
                    cls: 'bg-[#FEF6E7] text-[#9A5B13] border-[#F2D5A3]',
                  };

          return (
            <article
              key={order.id}
              className={`rounded-2xl bg-white border p-4 sm:p-5 space-y-3.5 shadow-xs transition-colors ${
                isSelected ? 'border-[#1F6B43] ring-1 ring-[#1F6B43]/25' : 'border-[#E4DAC8]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bidi-ltr text-xs font-bold px-2 py-0.5 rounded bg-[#FAF7F0] border border-[#DFD2BC] text-[#4B6154]">
                      {order.id}
                    </span>
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${tierBadge.cls}`}>
                      {order.tier === 'premium' ? <Sparkles className="w-3 h-3" /> : <Leaf className="w-3 h-3" />}
                      <span>{tierBadge.label}</span>
                    </span>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#183526] text-white px-2 py-0.5 text-[10.5px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{isAr ? 'مُفعّل للتوجيه' : 'Active for dispatch'}</span>
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-[#183526]">
                    {isAr ? order.buyerNameAr : order.buyerNameEn}
                  </h2>
                  <p className="text-xs text-[#4B6154] leading-relaxed">
                    {isAr ? order.notesAr : order.notesEn}
                  </p>
                </div>

                <div className="sm:text-end shrink-0 rounded-xl bg-[#FAF7F0] border border-[#E4DAC8] px-3.5 py-2">
                  <div className="text-[11px] text-[#5B7063]">
                    {isAr ? 'عائد النقل للجامع' : 'Hauler payout'}
                  </div>
                  <div className="text-lg font-bold text-[#1F6B43]">
                    {isAr ? (
                      <>
                        <span className="bidi-ltr">{formatNumber(order.payoutPerTonneAed)}</span> درهم/طن
                      </>
                    ) : (
                      <span className="bidi-ltr">AED {formatNumber(order.payoutPerTonneAed)} / t</span>
                    )}
                  </div>
                  <div className="text-[10.5px] text-[#5B7063]">
                    {isAr ? `الموعد: ${order.deadlineAr}` : `By ${order.deadlineEn}`}
                  </div>
                </div>
              </div>

              {/* Fulfillment Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#183526]">
                    {isAr ? 'نسبة التوريد' : 'Order fulfillment'}:{' '}
                    <span className="bidi-ltr font-bold">
                      {(order.fulfilledKg / 1000).toFixed(2)} / {(order.targetKg / 1000).toFixed(1)}{' '}
                      {isAr ? 'طن' : 't'}
                    </span>
                  </span>
                  <span className="bidi-ltr font-bold text-[#1F6B43]">{pct}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#EFE7D8] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1F6B43] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Grade Requirements + Dispatch CTA */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-[#EFE7D8]">
                <div className="flex items-center gap-1.5 flex-wrap text-xs">
                  <span className="text-[#5B7063] font-medium">
                    {isAr ? 'الدرجات المقبولة:' : 'Accepted grades:'}
                  </span>
                  {order.acceptedMoisture.map((m) => (
                    <span
                      key={m}
                      className="rounded-full bg-[#FAF7F0] border border-[#DFD2BC] px-2 py-0.5 text-[11px] font-semibold text-[#183526]"
                    >
                      {MOISTURE_I18N[lang][m]}
                    </span>
                  ))}
                  {order.acceptedCleanliness.map((c) => (
                    <span
                      key={c}
                      className="rounded-full bg-[#E6F2EB] border border-[#C3DFCE] px-2 py-0.5 text-[11px] font-semibold text-[#1F6B43]"
                    >
                      {CLEANLINESS_I18N[lang][c]}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectBuyOrderForDispatch(order.id)}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#183526] hover:bg-[#1F4531] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>{isAr ? 'توجيه مسار لهذا الطلب' : 'Dispatch route for this order'}</span>
                  <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
