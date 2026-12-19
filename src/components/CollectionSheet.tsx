import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, MapPin, PackageCheck, X } from 'lucide-react';
import {
  DEFAULT_DESTINATION,
  DESTINATION_OPTIONS,
  PERFUME_SUBSIDY_DESTINATION,
} from '../data/fixtures';
import {
  CLEANLINESS_I18N,
  MOISTURE_I18N,
  ZONE_LABELS_I18N,
  formatRequestQuantityI18n,
  getDestinationLabel,
  getRequestFarmLabel,
  getRequestRoadLabel,
  getUnitLabel,
  translateValidationError,
  type Lang,
} from '../i18n';
import type { BuyOrder, PickupRequest, WeightUnit } from '../types';
import { parsePositiveNumber } from '../utils/arabicNumbers';
import { PilePhotoThumb } from './PilePhotoThumb';

interface CollectionSheetProps {
  lang: Lang;
  request: PickupRequest | null;
  activeBuyOrder?: BuyOrder | null;
  onClose: () => void;
  onConfirm: (requestId: string, amount: number, unit: WeightUnit, destination: string) => void;
}

export function CollectionSheet({
  lang,
  request,
  activeBuyOrder,
  onClose,
  onConfirm,
}: CollectionSheetProps) {
  const [amountInput, setAmountInput] = useState('');
  const [unit, setUnit] = useState<WeightUnit>('كجم');
  const [destination, setDestination] = useState<string>(DEFAULT_DESTINATION);
  const [submitted, setSubmitted] = useState(false);

  const isAr = lang === 'ar';

  useEffect(() => {
    if (request) {
      setAmountInput(String(request.defaultSampleWeightKg));
      setUnit('كجم');
      setDestination(activeBuyOrder?.facilityAr ?? DEFAULT_DESTINATION);
      setSubmitted(false);
    }
  }, [request, activeBuyOrder]);

  useEffect(() => {
    if (!request) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [request, onClose]);

  if (!request) return null;

  const validation = parsePositiveNumber(amountInput);
  const errorText = translateValidationError(validation.error, lang);
  const farmLabel = getRequestFarmLabel(request, lang);
  const roadLabel = getRequestRoadLabel(request, lang);
  const gradeLabel = `${MOISTURE_I18N[lang][request.grade.moisture]} · ${CLEANLINESS_I18N[lang][request.grade.cleanliness]}`;

  const enteredKg =
    validation.value !== null ? (unit === 'طن' ? validation.value * 1000 : validation.value) : 0;
  const estBuyerPayoutAed = Math.round(
    (enteredKg / 1000) * (activeBuyOrder?.payoutPerTonneAed ?? 280)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitted || validation.value === null) return;
    setSubmitted(true);
    onConfirm(request.id, validation.value, unit, destination);
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center bg-[#183526]/45 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="collection-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#FAF7F0] border border-[#DFD2BC] shadow-xl">
        {/* Handle bar on mobile */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1.5 rounded-full bg-[#D3C5AC]" />
        </div>

        <div className="p-5 space-y-4 pb-safe">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <PilePhotoThumb grade={request.grade} lang={lang} size="sm" />
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F6B43]">
                  <PackageCheck className="w-4 h-4" />
                  <span>{isAr ? 'تسجيل الجمع' : 'Record collection'}</span>
                  <span className="bidi-ltr rounded bg-[#E6F2EB] px-1.5 py-0.5 text-[11px]">
                    {request.id}
                  </span>
                </div>
                <h2 id="collection-sheet-title" className="text-lg font-bold text-[#183526] mt-0.5">
                  {farmLabel}
                </h2>
                <p className="text-xs text-[#4B6154] flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {roadLabel} · {ZONE_LABELS_I18N[lang][request.zone]}
                  </span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={isAr ? 'إغلاق نافذة تسجيل الجمع' : 'Close record collection sheet'}
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#4B6154] hover:bg-[#EFE7D8]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Request summary strip */}
          <div className="rounded-xl bg-white border border-[#E4DAC8] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs flex-wrap">
            <span className="text-[#5B7063]">
              {formatRequestQuantityI18n(request, lang)} ·{' '}
              <strong className="text-[#1F6B43]">{gradeLabel}</strong>
            </span>
            <span className="rounded-full bg-[#E6F2EB] text-[#1F6B43] px-2.5 py-0.5 font-bold shrink-0">
              {isAr ? (
                <>
                  عائد المشتري: ~<span className="bidi-ltr">{estBuyerPayoutAed}</span> د.إ
                </>
              ) : (
                <span className="bidi-ltr">Buyer payout: ~AED {estBuyerPayoutAed}</span>
              )}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Weight + Unit */}
            <div className="space-y-1.5">
              <label htmlFor="collected-amount-input" className="block text-sm font-bold text-[#183526]">
                {isAr ? 'الوزن الفعلي المجمّع' : 'Actual collected weight'}
              </label>
              <div className="flex items-stretch gap-2">
                <input
                  id="collected-amount-input"
                  type="text"
                  inputMode="decimal"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder={isAr ? 'مثال: 320' : 'e.g., 320'}
                  aria-invalid={Boolean(errorText)}
                  aria-describedby={errorText ? 'collected-amount-error' : undefined}
                  className={`flex-1 min-h-[48px] rounded-xl border px-3.5 text-lg font-bold bg-white text-[#183526] ${
                    errorText
                      ? 'border-[#B91C1C] bg-[#FEF2F2]'
                      : 'border-[#D8CBB4] focus:border-[#1F6B43]'
                  }`}
                />
                <div
                  role="radiogroup"
                  aria-label={isAr ? 'وحدة القياس' : 'Unit'}
                  className="grid grid-cols-2 rounded-xl bg-[#EFE7D8] p-1 border border-[#DFD2BC] shrink-0"
                >
                  {(['كجم', 'طن'] as WeightUnit[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      role="radio"
                      aria-checked={unit === u}
                      onClick={() => setUnit(u)}
                      className={`min-w-[52px] min-h-[38px] rounded-lg text-sm font-bold transition-colors ${
                        unit === u
                          ? 'bg-white text-[#183526] shadow-xs'
                          : 'text-[#5B7063] hover:text-[#183526]'
                      }`}
                    >
                      {getUnitLabel(u, lang)}
                    </button>
                  ))}
                </div>
              </div>
              {errorText ? (
                <p
                  id="collected-amount-error"
                  role="alert"
                  className="flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorText}</span>
                </p>
              ) : (
                <p className="text-[11px] text-[#5B7063]">
                  {isAr
                    ? 'ينعكس الوزن فورًا في إيصال المزارع وتقدم طلب الشراء وعدّاد الأثر البيئي.'
                    : 'Updates the farmer receipt, buy-order fulfillment, and Impact counter immediately.'}
                </p>
              )}
            </div>

            {/* Intended Destination */}
            <div className="space-y-1.5">
              <label htmlFor="destination-select" className="block text-sm font-bold text-[#183526]">
                {isAr ? 'وجهة التسليم (المشتري)' : 'Delivery buyer / destination'}
              </label>
              <select
                id="destination-select"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full min-h-[46px] rounded-xl border border-[#D8CBB4] bg-white px-3.5 text-sm font-semibold text-[#183526] focus:border-[#1F6B43]"
              >
                {DESTINATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {getDestinationLabel(opt, lang)}
                  </option>
                ))}
              </select>
              {destination === PERFUME_SUBSIDY_DESTINATION && (
                <p className="text-[11px] text-[#1F6B43] bg-[#E6F2EB] border border-[#C3DFCE] rounded-lg px-2.5 py-1.5">
                  {isAr
                    ? 'شريحة عائد إضافي (ألياف نظيفة وجافة لتغليف العطور) تساعد في تمويل تكلفة جمع الشاحنة.'
                    : 'Premium upside tier (clean dry fiber for perfume packaging) helping offset route hauling costs.'}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[48px] px-4 rounded-xl border border-[#D8CBB4] bg-white text-sm font-semibold text-[#183526] hover:bg-[#F3ECE0]"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={validation.value === null || submitted}
                className="flex-1 min-h-[48px] rounded-xl bg-[#1F6B43] hover:bg-[#185736] disabled:bg-[#9FB7A9] text-white text-base font-bold inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>{isAr ? 'تأكيد تسجيل الجمع' : 'Confirm collection'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
