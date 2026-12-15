import { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Flame,
  Info,
  MapPin,
  Pencil,
  Sparkles,
  Trees,
  Truck,
} from 'lucide-react';
import {
  FARMER_GATES,
  PRUNING_DATE_OPTIONS,
  SAMPLE_COSTS,
  TIME_SLOTS,
} from '../data/fixtures';
import {
  PILE_SIZE_I18N,
  ZONE_LABELS_I18N,
  getGateText,
  getPickupDateLabel,
  getPruningDateText,
  translateValidationError,
  type Lang,
} from '../i18n';
import type { FarmerDraft, PileSize } from '../types';
import { formatAnnualRangeKg, formatNumber, parsePositiveInteger } from '../utils/arabicNumbers';
import { PalmFrondIllustration, PileSizeIllustration } from './Illustrations';
import { GatePickerMap } from './LiwaMap';

interface FarmerFlowProps {
  lang: Lang;
  draft: FarmerDraft;
  onUpdateDraft: (patch: Partial<FarmerDraft>) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

const PALM_PRESETS = [10, 20, 30, 50] as const;

export function FarmerFlow({ lang, draft, onUpdateDraft, onSubmit, isSubmitting }: FarmerFlowProps) {
  const [showCalcDetail, setShowCalcDetail] = useState(false);
  const [showCostDetails, setShowCostDetails] = useState(false);

  const isAr = lang === 'ar';
  const selectedGate = FARMER_GATES.find((g) => g.id === draft.gateId) ?? FARMER_GATES[0];
  const selectedGateText = getGateText(selectedGate.id, lang);

  const palmValidation = parsePositiveInteger(draft.palmCountInput);
  const palmError = translateValidationError(palmValidation.error, lang);
  const isStep2Valid = draft.quantityMode === 'pile' || palmValidation.value !== null;

  const savingsAed = SAMPLE_COSTS.selfHaul - SAMPLE_COSTS.pickup;
  const pickupDateLabel = getPickupDateLabel(lang);

  const handleNext = () => {
    if (draft.step === 1) {
      onUpdateDraft({ step: draft.returnToReview ? 3 : 2, returnToReview: false });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (draft.step === 2) {
      if (!isStep2Valid) return;
      onUpdateDraft({ step: 3, returnToReview: false });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onSubmit();
    }
  };

  const handleBack = () => {
    if (draft.step === 2) {
      onUpdateDraft({ step: 1, returnToReview: false });
    } else if (draft.step === 3) {
      onUpdateDraft({ step: 2, returnToReview: false });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stepLabels = [
    { num: 1 as const, label: isAr ? 'الموقع' : 'Entrance' },
    { num: 2 as const, label: isAr ? 'الكمية' : 'Pile' },
    { num: 3 as const, label: isAr ? 'الموعد والتكلفة' : 'Window & cost' },
  ];

  const primaryLabel =
    draft.step === 1
      ? draft.returnToReview
        ? isAr
          ? 'تأكيد والعودة للمراجعة'
          : 'Confirm & return to review'
        : isAr
          ? 'تأكيد الموقع'
          : 'Confirm location'
      : draft.step === 2
        ? draft.returnToReview
          ? isAr
            ? 'حفظ والعودة للمراجعة'
            : 'Save & return to review'
          : isAr
            ? 'التالي: الموعد والتكلفة'
            : 'Next: Window & cost'
        : isAr
          ? 'إرسال الطلب'
          : 'Submit request';

  const BackIcon = isAr ? ChevronRight : ChevronLeft;

  return (
    <div className="mx-auto w-full max-w-[520px] px-4 pt-4 pb-28 sm:pb-12">
      {/* Header with custom palm frond illustration */}
      <header className="flex items-center gap-3.5 mb-5">
        <PalmFrondIllustration className="w-13 h-13 shrink-0" />
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-[#183526] leading-tight">
            {isAr ? 'طلب جمع سعف النخيل' : 'Request palm frond pickup'}
          </h1>
          <p className="text-sm text-[#4B6154] mt-0.5">
            {isAr
              ? 'أرسل طلبك في ثلاث خطوات قصيرة دون الحاجة لتسجيل حساب'
              : 'Submit your request in three quick steps — no sign-up required'}
          </p>
        </div>
      </header>

      {/* Progress Indicator */}
      <nav aria-label={isAr ? 'مراحل الطلب' : 'Request steps'} className="mb-5">
        <ol className="grid grid-cols-3 gap-2">
          {stepLabels.map((item) => {
            const isCurrent = draft.step === item.num;
            const isDone = draft.step > item.num;
            return (
              <li
                key={item.num}
                aria-current={isCurrent ? 'step' : undefined}
                className={`flex items-center gap-2 rounded-xl px-2.5 py-2 border text-xs sm:text-sm font-medium transition-colors ${
                  isCurrent
                    ? 'bg-[#E6F2EB] border-[#1F6B43] text-[#183526]'
                    : isDone
                      ? 'bg-white border-[#CBE0D2] text-[#1F6B43]'
                      : 'bg-white/60 border-[#E4DAC8] text-[#6B7D72]'
                }`}
              >
                <span
                  className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold shrink-0 ${
                    isCurrent
                      ? 'bg-[#1F6B43] text-white'
                      : isDone
                        ? 'bg-[#1F6B43]/15 text-[#1F6B43]'
                        : 'bg-[#EDE5D6] text-[#6B7D72]'
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5 stroke-[2.75]" /> : item.num}
                </span>
                <span className="truncate">{item.label}</span>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Step Content Card */}
      <section className="rounded-2xl bg-white border border-[#E4DAC8] shadow-xs p-4 sm:p-5 space-y-5">
        {/* STEP 1: CHOOSE THE ENTRANCE */}
        {draft.step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#183526]">
                {isAr ? '1 · اختر بوابة المزرعة' : '1 · Choose the farm entrance'}
              </h2>
              <p className="text-sm text-[#4B6154] mt-0.5">
                {isAr
                  ? 'اختر إحدى البوابات التجريبية على الخريطة ليصل إليها الجامع مباشرة.'
                  : 'Tap one of the example farm gates on the map so the collector knows where to stop.'}
              </p>
            </div>

            <GatePickerMap
              lang={lang}
              gates={FARMER_GATES}
              selectedGateId={draft.gateId}
              onSelectGate={(gateId) => onUpdateDraft({ gateId })}
            />

            {/* Tappable Gate Pills */}
            <div
              className="grid grid-cols-1 gap-2"
              role="radiogroup"
              aria-label={isAr ? 'بوابات المزرعة التجريبية' : 'Example farm gates'}
            >
              {FARMER_GATES.map((gate) => {
                const isSelected = gate.id === draft.gateId;
                const gText = getGateText(gate.id, lang);
                return (
                  <button
                    key={gate.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onUpdateDraft({ gateId: gate.id })}
                    className={`w-full min-h-[52px] text-start rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                      isSelected
                        ? 'bg-[#E6F2EB] border-[#1F6B43] text-[#183526]'
                        : 'bg-[#FAF7F0]/70 border-[#E4DAC8] text-[#183526] hover:bg-[#F3ECE0]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex items-center justify-center w-8 h-8 rounded-full shrink-0 ${
                          isSelected
                            ? 'bg-[#1F6B43] text-white'
                            : 'bg-white border border-[#D8CBB4] text-[#4B6154]'
                        }`}
                      >
                        <MapPin className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm">{gText.farmLabel}</span>
                          {gate.recommended && (
                            <span className="rounded-full bg-[#1F6B43]/12 text-[#1F6B43] px-2 py-0.5 text-[11px] font-semibold">
                              {isAr ? 'موصى به للعرض' : 'Recommended'}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#4B6154] truncate mt-0.5">
                          {gText.roadLabel} · {ZONE_LABELS_I18N[lang][gate.zone]}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-[#1F6B43] bg-[#1F6B43] text-white' : 'border-[#C9BC9F]'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected gate summary strip */}
            <div className="rounded-xl bg-[#FAF7F0] border border-[#E4DAC8] px-3.5 py-2.5 text-xs text-[#4B6154] flex items-center gap-2">
              <Info className="w-4 h-4 text-[#1F6B43] shrink-0" />
              <span>
                {isAr ? 'الموقع المختار:' : 'Selected gate:'}{' '}
                <strong className="text-[#183526]">{selectedGateText.farmLabel}</strong> —{' '}
                {selectedGateText.roadLabel}
              </span>
            </div>
          </div>
        )}

        {/* STEP 2: DESCRIBE THE PILE */}
        {draft.step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#183526]">
                {isAr ? '2 · صف كمية السعف' : '2 · Describe the pile'}
              </h2>
              <p className="text-sm text-[#4B6154] mt-0.5">
                {isAr
                  ? 'اختر عدد النخيل المُقلّم أو حجم الكومة التقريبي وتاريخ التقليم.'
                  : 'Choose your pruned palm count or approximate pile size, plus the pruning date.'}
              </p>
            </div>

            {/* Mode Switcher */}
            <div
              role="tablist"
              aria-label={isAr ? 'طريقة وصف الكمية' : 'Quantity input mode'}
              className="grid grid-cols-2 rounded-xl bg-[#F2EADC] p-1 border border-[#E4DAC8]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={draft.quantityMode === 'palms'}
                onClick={() => onUpdateDraft({ quantityMode: 'palms' })}
                className={`min-h-[44px] rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
                  draft.quantityMode === 'palms'
                    ? 'bg-white text-[#183526] shadow-xs'
                    : 'text-[#4B6154] hover:text-[#183526]'
                }`}
              >
                <Trees className="w-4 h-4" />
                <span>{isAr ? 'عدد النخيل' : 'Palm count'}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={draft.quantityMode === 'pile'}
                onClick={() => onUpdateDraft({ quantityMode: 'pile' })}
                className={`min-h-[44px] rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
                  draft.quantityMode === 'pile'
                    ? 'bg-white text-[#183526] shadow-xs'
                    : 'text-[#4B6154] hover:text-[#183526]'
                }`}
              >
                <span>{isAr ? 'حجم الكومة' : 'Pile size'}</span>
              </button>
            </div>

            {/* Mode A: Palm Count */}
            {draft.quantityMode === 'palms' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#183526] mb-2">
                    {isAr ? 'عدد النخيل (اختر أو أدخل رقمًا)' : 'Number of palms (pick or enter)'}
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {PALM_PRESETS.map((count) => {
                      const isActive = palmValidation.value === count;
                      return (
                        <button
                          key={count}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => onUpdateDraft({ palmCountInput: String(count) })}
                          className={`min-h-[44px] rounded-xl border text-base font-bold transition-colors ${
                            isActive
                              ? 'bg-[#1F6B43] border-[#1F6B43] text-white shadow-xs'
                              : 'bg-[#FAF7F0] border-[#DFD2BC] text-[#183526] hover:bg-[#EFE7D8]'
                          }`}
                        >
                          <span className="bidi-ltr">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom integer input */}
                <div>
                  <label htmlFor="palm-count-input" className="block text-xs font-medium text-[#4B6154] mb-1.5">
                    {isAr
                      ? 'أو أدخل عددًا مخصصًا (يقبل الأرقام العربية والإنجليزية)'
                      : 'Or enter a custom positive whole number (Arabic or Western digits)'}
                  </label>
                  <input
                    id="palm-count-input"
                    type="text"
                    inputMode="numeric"
                    value={draft.palmCountInput}
                    onChange={(e) => onUpdateDraft({ palmCountInput: e.target.value })}
                    placeholder={isAr ? 'مثال: 30 أو ٣٠' : 'e.g., 30'}
                    aria-invalid={Boolean(palmError)}
                    aria-describedby={palmError ? 'palm-count-error' : undefined}
                    className={`w-full min-h-[46px] rounded-xl border px-3.5 text-base font-semibold bg-white text-[#183526] placeholder:text-[#8E9B93] ${
                      palmError
                        ? 'border-[#B91C1C] bg-[#FEF2F2]'
                        : 'border-[#D8CBB4] focus:border-[#1F6B43]'
                    }`}
                  />
                  {palmError && (
                    <p
                      id="palm-count-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{palmError}</span>
                    </p>
                  )}
                </div>

                {/* Live Annual Estimate Box */}
                {palmValidation.value !== null && (
                  <div className="rounded-xl bg-[#E6F2EB]/75 border border-[#C3DFCE] p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-[#1F6B43]">
                        {isAr ? 'تقدير الناتج السنوي التقريبي للسعف' : 'Estimated annual frond range'}
                      </span>
                      <span className="text-[11px] rounded-full bg-white/85 border border-[#C3DFCE] px-2 py-0.5 text-[#4B6154]">
                        {isAr ? 'تقدير سنوي · ليس وزن كومة اليوم' : "Annual estimate · not today's pile"}
                      </span>
                    </div>
                    <p className="text-xl font-bold text-[#183526]">
                      <span className="bidi-ltr">{formatAnnualRangeKg(palmValidation.value)}</span>{' '}
                      <span>{isAr ? 'كجم سنويًا' : 'kg/year'}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowCalcDetail((v) => !v)}
                      aria-expanded={showCalcDetail}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F6B43] hover:underline py-1"
                    >
                      <Info className="w-3.5 h-3.5" />
                      <span>{isAr ? 'كيف يُحسب هذا التقدير؟' : 'How is this calculated?'}</span>
                      {showCalcDetail ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                    {showCalcDetail && (
                      <p className="text-xs leading-relaxed text-[#355041] bg-white/80 rounded-lg p-2.5 border border-[#D4E7DB]">
                        {isAr ? (
                          <>
                            يستند هذا النطاق التقديري إلى دراسات منشورة في الدولة تذكر أن النخلة الواحدة تنتج
                            تقريبًا <span className="bidi-ltr font-semibold">15–35</span> كجم من السعف سنويًا
                            (تختلف القيمة باختلاف المصدر وعمر النخلة). هذا نطاق سنوي إرشادي فقط ولا يمثل الوزن
                            الفعلي لكومة اليوم.
                          </>
                        ) : (
                          <>
                            Based on published UAE studies citing a provisional{' '}
                            <span className="bidi-ltr font-semibold">15–35</span> kg of fronds per palm per year
                            (varies by source and tree age). This is an annual reference range, not the measured
                            weight of today&apos;s pile.
                          </>
                        )}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Mode B: Pile Size (Annual estimate hidden!) */}
            {draft.quantityMode === 'pile' && (
              <div
                className="space-y-2.5"
                role="radiogroup"
                aria-label={isAr ? 'حجم كومة السعف' : 'Frond pile size'}
              >
                {(['small', 'medium', 'large'] as PileSize[]).map((size) => {
                  const isSelected = draft.pileSize === size;
                  const meta = PILE_SIZE_I18N[lang][size];
                  return (
                    <button
                      key={size}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onUpdateDraft({ pileSize: size })}
                      className={`w-full min-h-[68px] text-start rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                        isSelected
                          ? 'bg-[#E6F2EB] border-[#1F6B43] text-[#183526]'
                          : 'bg-[#FAF7F0]/70 border-[#E4DAC8] text-[#183526] hover:bg-[#F3ECE0]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <PileSizeIllustration size={size} selected={isSelected} />
                        <div className="min-w-0">
                          <div className="font-bold text-sm">{meta.title}</div>
                          <div className="text-xs text-[#4B6154] mt-0.5">{meta.subtitle}</div>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-[#1F6B43] bg-[#1F6B43] text-white' : 'border-[#C9BC9F]'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Pruning Date Chips (Fixed demo calendar: 14, 15, 16 Dec 2026) */}
            <div className="pt-2 border-t border-[#EFE7D8]">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-[#183526] mb-2">
                <Calendar className="w-4 h-4 text-[#1F6B43]" />
                <span>{isAr ? 'تاريخ التقليم (ديسمبر 2026)' : 'Pruning date (Dec 2026)'}</span>
              </div>
              <div
                className="grid grid-cols-3 gap-2"
                role="radiogroup"
                aria-label={isAr ? 'تاريخ التقليم' : 'Pruning date'}
              >
                {PRUNING_DATE_OPTIONS.map((opt) => {
                  const isSelected = draft.pruningDate === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onUpdateDraft({ pruningDate: opt.value })}
                      className={`min-h-[48px] rounded-xl border px-2 py-2 text-center transition-colors ${
                        isSelected
                          ? 'bg-[#1F6B43] border-[#1F6B43] text-white shadow-xs'
                          : 'bg-[#FAF7F0] border-[#DFD2BC] text-[#183526] hover:bg-[#EFE7D8]'
                      }`}
                    >
                      <div className="text-base font-bold bidi-ltr">{opt.day}</div>
                      <div className={`text-[11px] ${isSelected ? 'text-[#D6F0E0]' : 'text-[#4B6154]'}`}>
                        {isAr ? 'ديسمبر 2026' : 'Dec 2026'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: PICK A WINDOW AND COMPARE COSTS */}
        {draft.step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#183526]">
                {isAr ? '3 · اختر الموعد وقارن التكلفة' : '3 · Pick a window & compare costs'}
              </h2>
              <p className="text-sm text-[#4B6154] mt-0.5">
                {isAr ? (
                  <>
                    حدد فترة الجمع المناسبة يوم <strong className="text-[#183526]">{pickupDateLabel}</strong>.
                  </>
                ) : (
                  <>
                    Choose a pickup slot on <strong className="text-[#183526]">{pickupDateLabel}</strong>.
                  </>
                )}
              </p>
            </div>

            {/* Time Slots */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-[#183526]">
                <Clock className="w-4 h-4 text-[#1F6B43]" />
                <span>{pickupDateLabel}</span>
              </div>
              <div
                className="grid grid-cols-1 sm:grid-cols-3 gap-2"
                role="radiogroup"
                aria-label={isAr ? 'فترات الجمع المتاحة' : 'Available pickup windows'}
              >
                {TIME_SLOTS.map((slot) => {
                  const isSelected = !slot.disabled && draft.window === slot.window;
                  const periodEn =
                    slot.id === 'morning' ? 'Morning' : slot.id === 'midday' ? 'Midday' : 'Afternoon';
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={slot.disabled}
                      onClick={() => slot.window && onUpdateDraft({ window: slot.window })}
                      className={`min-h-[58px] rounded-xl border px-3 py-2.5 text-start sm:text-center flex sm:flex-col items-center justify-between sm:justify-center gap-1 transition-colors ${
                        slot.disabled
                          ? 'bg-[#F3EFE8] border-[#E4DAC8] text-[#8B9690] cursor-not-allowed'
                          : isSelected
                            ? 'bg-[#1F6B43] border-[#1F6B43] text-white shadow-xs'
                            : 'bg-[#FAF7F0] border-[#DFD2BC] text-[#183526] hover:bg-[#EFE7D8]'
                      }`}
                    >
                      <span className="bidi-ltr text-sm font-bold">{slot.label}</span>
                      <span
                        className={`text-xs font-medium ${
                          slot.disabled
                            ? 'rounded-full bg-[#E5DDD0] text-[#6B7670] px-2 py-0.5'
                            : isSelected
                              ? 'text-[#D6F0E0]'
                              : 'text-[#4B6154]'
                        }`}
                      >
                        {slot.disabled ? (isAr ? slot.statusNote : 'Full') : isAr ? slot.periodLabel : periodEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Editable Request Summary */}
            <div className="rounded-xl bg-[#FAF7F0] border border-[#E4DAC8] divide-y divide-[#EAE0CF]">
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] text-[#5B7063]">{isAr ? 'البوابة' : 'Farm gate'}</div>
                  <div className="text-sm font-semibold text-[#183526] truncate">{selectedGateText.farmLabel}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateDraft({ step: 1, returnToReview: true })}
                  className="min-h-[36px] inline-flex items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#1F6B43] hover:bg-[#E6F2EB]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تعديل' : 'Edit'}</span>
                </button>
              </div>

              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] text-[#5B7063]">
                    {isAr ? 'الكمية وتاريخ التقليم' : 'Quantity & pruning date'}
                  </div>
                  <div className="text-sm font-semibold text-[#183526]">
                    {draft.quantityMode === 'palms' && palmValidation.value !== null ? (
                      isAr ? (
                        <>
                          <span className="bidi-ltr">{palmValidation.value}</span> نخلة
                          <span className="text-xs font-normal text-[#4B6154]">
                            {' '}
                            (تقدير سنوي: <span className="bidi-ltr">{formatAnnualRangeKg(palmValidation.value)}</span> كجم)
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="bidi-ltr">{palmValidation.value}</span> palms
                          <span className="text-xs font-normal text-[#4B6154]">
                            {' '}
                            (annual est.: <span className="bidi-ltr">{formatAnnualRangeKg(palmValidation.value)}</span> kg)
                          </span>
                        </>
                      )
                    ) : (
                      <span>{PILE_SIZE_I18N[lang][draft.pileSize].title}</span>
                    )}
                  </div>
                  <div className="text-xs text-[#4B6154] mt-0.5">
                    {isAr ? 'تاريخ التقليم:' : 'Pruned:'} {getPruningDateText(draft.pruningDate, lang)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateDraft({ step: 2, returnToReview: true })}
                  className="min-h-[36px] inline-flex items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#1F6B43] hover:bg-[#E6F2EB]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تعديل' : 'Edit'}</span>
                </button>
              </div>
            </div>

            {/* Cost Comparison Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="text-sm font-bold text-[#183526]">
                    {isAr ? 'مقارنة التكلفة التوضيحية لنفس الحمولة' : 'Illustrative cost comparison (same load)'}
                  </h3>
                  <p className="text-[11px] text-[#5B7063]">
                    {isAr ? 'أسعار تجريبية توضيحية وليست تسعيرة رسمية' : 'Sample demo prices — not official tariffs'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCostDetails((v) => !v)}
                  aria-expanded={showCostDetails}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F6B43] hover:underline py-1"
                >
                  <span>
                    {showCostDetails
                      ? isAr
                        ? 'إخفاء الافتراضات'
                        : 'Hide assumptions'
                      : isAr
                        ? 'عرض الافتراضات'
                        : 'Show assumptions'}
                  </span>
                  {showCostDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Savings highlight */}
              {savingsAed > 0 && (
                <div className="rounded-xl bg-[#E6F2EB] border border-[#BBDAC7] px-3.5 py-2.5 flex items-center gap-2 text-sm font-bold text-[#183526]">
                  <Sparkles className="w-4 h-4 text-[#1F6B43] shrink-0" />
                  <span>
                    {isAr
                      ? `وفّر ${formatNumber(savingsAed)} درهمًا مقارنة بالنقل الذاتي`
                      : `Save AED ${formatNumber(savingsAed)} compared with self-haul`}
                  </span>
                </div>
              )}

              {/* 3 Options */}
              <div className="space-y-2.5">
                {/* Pickup (Highlighted) */}
                <div className="rounded-xl border-2 border-[#1F6B43] bg-[#F4FBF6] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#1F6B43] text-white">
                        <Truck className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="font-bold text-sm text-[#183526]">
                          {isAr ? 'خدمة الجمع (الخيار المحدد)' : 'Pickup service (selected)'}
                        </div>
                        <span className="text-[11px] text-[#1F6B43] font-medium">
                          {isAr ? 'من بوابة المزرعة مباشرة' : 'Direct from your farm gate'}
                        </span>
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="text-lg font-bold text-[#183526]">
                        {isAr ? (
                          <>
                            <span className="bidi-ltr">{SAMPLE_COSTS.pickup}</span> درهم
                          </>
                        ) : (
                          <span className="bidi-ltr">AED {SAMPLE_COSTS.pickup}</span>
                        )}
                      </div>
                      <div className="text-[10px] text-[#5B7063]">{isAr ? 'سعر تجريبي' : 'Sample price'}</div>
                    </div>
                  </div>
                  {showCostDetails && (
                    <p className="mt-2.5 pt-2 border-t border-[#D3E9DB] text-xs text-[#355041]">
                      {isAr
                        ? 'رسوم ثابتة تجريبية للمزارع لهذه الحمولة (سعر عينة للعرض).'
                        : 'Illustrative flat farmer fee for this load (demo sample price).'}
                    </p>
                  )}
                </div>

                {/* Self-haul */}
                <div className="rounded-xl border border-[#E4DAC8] bg-white p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#F2EADC] text-[#6B573C]">
                        <Truck className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="font-semibold text-sm text-[#183526]">
                          {isAr ? 'النقل الذاتي' : 'Self-haul'}
                        </div>
                        <div className="text-[11px] text-[#5B7063]">
                          {isAr ? 'توصيل الحمولة بنفسك لنقطة التجميع' : 'Hauling to a collection point yourself'}
                        </div>
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="text-base font-bold text-[#183526]">
                        {isAr ? (
                          <>
                            <span className="bidi-ltr">{SAMPLE_COSTS.selfHaul}</span> درهم
                          </>
                        ) : (
                          <span className="bidi-ltr">AED {SAMPLE_COSTS.selfHaul}</span>
                        )}
                      </div>
                      <div className="text-[10px] text-[#5B7063]">{isAr ? 'سعر تجريبي' : 'Sample price'}</div>
                    </div>
                  </div>
                  {showCostDetails && (
                    <p className="mt-2.5 pt-2 border-t border-[#EFE7D8] text-xs text-[#4B6154]">
                      {isAr ? (
                        <>
                          افتراض توضيحي: <span className="bidi-ltr font-medium">20</span> كم لكل اتجاه (
                          <span className="bidi-ltr font-medium">40</span> كم ذهابًا وإيابًا) ×{' '}
                          <span className="bidi-ltr font-medium">2</span> درهم/كم +{' '}
                          <span className="bidi-ltr font-medium">5</span> دراهم رسوم لرحلة واحدة.
                        </>
                      ) : (
                        <>
                          Illustrative assumption: 20 km each way (40 km round trip) × AED 2/km + AED 5 fee for one
                          trip.
                        </>
                      )}
                    </p>
                  )}
                </div>

                {/* Burning (No action button) */}
                <div className="rounded-xl border border-[#E8DCD4] bg-[#FCF9F6] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#F9EAE4] text-[#9A3412]">
                        <Flame className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="font-semibold text-sm text-[#183526]">
                          {isAr ? 'الحرق في المزرعة' : 'Open burning'}
                        </div>
                        <div className="text-[11px] text-[#8A4A36]">
                          {isAr ? 'يسبّب دخانًا ويؤثر سلبًا في جودة الهواء' : 'Produces smoke that harms air quality'}
                        </div>
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="text-base font-bold text-[#183526]">
                        {isAr ? (
                          <>
                            <span className="bidi-ltr">{SAMPLE_COSTS.burning}</span> درهم
                          </>
                        ) : (
                          <span className="bidi-ltr">AED {SAMPLE_COSTS.burning}</span>
                        )}
                      </div>
                      <div className="text-[10px] text-[#5B7063]">
                        {isAr ? 'عمالة تقديرية' : 'Labor estimate'}
                      </div>
                    </div>
                  </div>
                  {showCostDetails && (
                    <p className="mt-2.5 pt-2 border-t border-[#EFE3DC] text-xs text-[#6B4A3E]">
                      {isAr
                        ? 'تكلفة عمالة تقديرية فقط. الحرق يطلق دخانًا وجسيمات دقيقة تؤثر في جودة الهواء المحيط.'
                        : 'Illustrative labor cost only. Burning releases smoke and particulate matter affecting local air quality.'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Desktop inline action bar */}
        <div className="hidden sm:flex items-center gap-3 pt-2 border-t border-[#EFE7D8]">
          {draft.step > 1 && (
            <button
              type="button"
              onClick={handleBack}
              className="min-h-[46px] px-4 rounded-xl border border-[#D8CBB4] bg-white text-sm font-semibold text-[#183526] hover:bg-[#FAF7F0] inline-flex items-center gap-1.5"
            >
              <BackIcon className="w-4 h-4" />
              <span>{isAr ? 'رجوع' : 'Back'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            disabled={(draft.step === 2 && !isStep2Valid) || isSubmitting}
            className="flex-1 min-h-[48px] rounded-xl bg-[#1F6B43] hover:bg-[#185736] disabled:bg-[#9FB7A9] disabled:cursor-not-allowed text-white text-base font-bold shadow-xs transition-colors"
          >
            {primaryLabel}
          </button>
        </div>
      </section>

      {/* Mobile sticky bottom action bar above safe area */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FAF7F0]/95 backdrop-blur-md border-t border-[#E4DAC8] px-4 pt-3 pb-safe">
        <div className="mx-auto max-w-[520px] flex items-center gap-2.5">
          {draft.step > 1 && (
            <button
              type="button"
              onClick={handleBack}
              className="min-h-[48px] px-4 rounded-xl border border-[#D8CBB4] bg-white text-sm font-semibold text-[#183526] inline-flex items-center gap-1"
            >
              <BackIcon className="w-4 h-4" />
              <span>{isAr ? 'رجوع' : 'Back'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            disabled={(draft.step === 2 && !isStep2Valid) || isSubmitting}
            className="flex-1 min-h-[48px] rounded-xl bg-[#1F6B43] active:bg-[#185736] disabled:bg-[#9FB7A9] text-white text-base font-bold shadow-sm transition-colors"
          >
            {primaryLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
