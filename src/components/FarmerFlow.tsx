import { useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Flame,
  Info,
  Leaf,
  MapPin,
  Pencil,
  ShieldCheck,
  Sparkles,
  Trees,
  Truck,
  Users,
} from 'lucide-react';
import {
  FARMER_GATES,
  GUARANTEED_LATEST_DATE_AR,
  GUARANTEED_LATEST_DATE_EN,
  MIN_DISPATCH_STOPS,
  PRUNING_DATE_OPTIONS,
  SAMPLE_COSTS,
  TIME_SLOTS,
  getPhotoPresetForGrade,
} from '../data/fixtures';
import {
  CLEANLINESS_I18N,
  MOISTURE_I18N,
  PILE_SIZE_I18N,
  ZONE_LABELS_I18N,
  getGateText,
  getPickupDateLabel,
  getPruningDateText,
  translateValidationError,
  type Lang,
} from '../i18n';
import type { FarmerDraft, PileCleanliness, PileMoisture, PileSize } from '../types';
import { formatAnnualRangeKg, formatNumber, parsePositiveInteger } from '../utils/arabicNumbers';
import { PalmFrondIllustration, PileSizeIllustration } from './Illustrations';
import { GatePickerMap } from './LiwaMap';
import { PilePhotoThumb } from './PilePhotoThumb';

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
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isAr = lang === 'ar';
  const selectedGate = FARMER_GATES.find((g) => g.id === draft.gateId) ?? FARMER_GATES[0];
  const selectedGateText = getGateText(selectedGate.id, lang);

  const palmValidation = parsePositiveInteger(draft.palmCountInput);
  const palmError = translateValidationError(palmValidation.error, lang);
  const isStep2Valid = draft.quantityMode === 'pile' || palmValidation.value !== null;

  // Dynamic self-haul cost from editable distance/rate assumptions
  const selfHaulRoundTripKm = draft.selfHaulOneWayKm * 2;
  const selfHaulCostAed = Math.round(
    selfHaulRoundTripKm * draft.selfHaulRateAedPerKm + SAMPLE_COSTS.selfHaulLoadingTimeAed
  );
  const savingsAed = selfHaulCostAed - SAMPLE_COSTS.farmerPickupFee;
  const pickupDateLabel = getPickupDateLabel(lang);
  const guaranteedDateLabel = isAr ? GUARANTEED_LATEST_DATE_AR : GUARANTEED_LATEST_DATE_EN;

  const isPremiumGrade =
    draft.grade.moisture === 'dry' && draft.grade.cleanliness === 'clean';

  const handleMoistureChange = (moisture: PileMoisture) => {
    onUpdateDraft({
      grade: {
        ...draft.grade,
        moisture,
        photoPreset: getPhotoPresetForGrade(moisture, draft.grade.cleanliness),
      },
    });
  };

  const handleCleanlinessChange = (cleanliness: PileCleanliness) => {
    onUpdateDraft({
      grade: {
        ...draft.grade,
        cleanliness,
        photoPreset: getPhotoPresetForGrade(draft.grade.moisture, cleanliness),
      },
    });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateDraft({
          grade: {
            ...draft.grade,
            photoDataUrl: reader.result,
          },
        });
      }
    };
    reader.readAsDataURL(file);
  };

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
    { num: 2 as const, label: isAr ? 'الكمية والفرز' : 'Pile & grade' },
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
          ? 'إرسال الطلب المجاني'
          : 'Submit free pickup request';

  const BackIcon = isAr ? ChevronRight : ChevronLeft;

  return (
    <div className="mx-auto w-full max-w-[540px] px-4 pt-4 pb-28 sm:pb-12">
      {/* Header with custom palm frond illustration */}
      <header className="flex items-center gap-3.5 mb-5">
        <PalmFrondIllustration className="w-13 h-13 shrink-0" />
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-[#183526] leading-tight">
            {isAr ? 'طلب جمع سعف النخيل' : 'Request palm frond pickup'}
          </h1>
          <p className="text-sm text-[#4B6154] mt-0.5">
            {isAr
              ? 'جمع مجاني من بوابة المزرعة بتمويل المشتري وتدوير — بدون تسجيل حساب'
              : 'Free farm-gate pickup funded by buyers & Tadweer — no sign-up required'}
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
                {isAr ? '1 · اختر بوابة المزرعة في ليوا' : '1 · Choose your Liwa farm entrance'}
              </h2>
              <p className="text-sm text-[#4B6154] mt-0.5">
                {isAr
                  ? 'اختر موقع البوابة على خريطة ليوا الحقيقية (OpenStreetMap) ليصل إليها الجامع مباشرة.'
                  : 'Pick a gate on the real Liwa Oasis OpenStreetMap so the hauler gets accurate road distances.'}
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
                {isAr ? 'الإحداثيات المختارة:' : 'Selected coordinates:'}{' '}
                <strong className="text-[#183526]">{selectedGateText.farmLabel}</strong> ·{' '}
                <span className="bidi-ltr font-mono text-[11px]">
                  {selectedGate.lat.toFixed(4)}°N, {selectedGate.lng.toFixed(4)}°E
                </span>
              </span>
            </div>
          </div>
        )}

        {/* STEP 2: DESCRIBE THE PILE + PHOTO & QUALITY GRADE */}
        {draft.step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#183526]">
                {isAr ? '2 · صف الكمية وصوّر الكومة' : '2 · Describe & grade the pile'}
              </h2>
              <p className="text-sm text-[#4B6154] mt-0.5">
                {isAr
                  ? 'حدّد عدد النخيل أو حجم الكومة، ثم اختر حالة السعف لتوجيهه للمشتري الأنسب قبل خروج الشاحنة.'
                  : 'Enter palm count or pile size, then add a quick photo & grade so the right buyer matches before dispatch.'}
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
                            يستند هذا النطاق التقديري إلى دراسات منشورة في الدولة (معهد مصدر وجامعة الإمارات وجامعة
                            الشارقة) تذكر أن النخلة الواحدة تنتج تقريبًا{' '}
                            <span className="bidi-ltr font-semibold">15–35</span> كجم من السعف سنويًا. هذا نطاق سنوي
                            إرشادي فقط ولا يمثل الوزن الفعلي لكومة اليوم.
                          </>
                        ) : (
                          <>
                            Based on published UAE studies (Masdar Institute, UAEU, Univ. of Sharjah) citing{' '}
                            <span className="bidi-ltr font-semibold">15–35</span> kg of fronds per palm per year. This
                            is an annual reference range, not the measured weight of today&apos;s pile.
                          </>
                        )}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Mode B: Pile Size */}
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

            {/* NEW: PILE PHOTO & QUALITY GRADE (Promised in Milestone 3 testing) */}
            <div className="pt-3 border-t border-[#EFE7D8] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#183526]">
                  <Camera className="w-4 h-4 text-[#1F6B43]" />
                  <span>{isAr ? 'صورة الكومة وتصنيف الجودة' : 'Pile photo & quality grade'}</span>
                </div>
                <span className="text-[10.5px] rounded-full bg-[#FAF7F0] border border-[#DFD2BC] px-2 py-0.5 text-[#5B7063]">
                  {isAr ? 'لتوجيهها للمشتري الأنسب' : 'Matches right buyer'}
                </span>
              </div>

              <div className="rounded-xl bg-[#FAF7F0] border border-[#E4DAC8] p-3 space-y-3">
                {/* Grade chips: Moisture + Cleanliness */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <div className="text-[11px] font-semibold text-[#5B7063] mb-1.5">
                      {isAr ? 'حالة الجفاف' : 'Moisture'}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['dry', 'green'] as PileMoisture[]).map((m) => {
                        const active = draft.grade.moisture === m;
                        return (
                          <button
                            key={m}
                            type="button"
                            aria-pressed={active}
                            onClick={() => handleMoistureChange(m)}
                            className={`min-h-[38px] rounded-lg border text-xs font-bold transition-colors ${
                              active
                                ? 'bg-[#1F6B43] border-[#1F6B43] text-white'
                                : 'bg-white border-[#DFD2BC] text-[#183526] hover:bg-[#EFE7D8]'
                            }`}
                          >
                            {MOISTURE_I18N[lang][m]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-semibold text-[#5B7063] mb-1.5">
                      {isAr ? 'نقاء الكومة' : 'Cleanliness'}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['clean', 'mixed'] as PileCleanliness[]).map((c) => {
                        const active = draft.grade.cleanliness === c;
                        return (
                          <button
                            key={c}
                            type="button"
                            aria-pressed={active}
                            onClick={() => handleCleanlinessChange(c)}
                            className={`min-h-[38px] rounded-lg border text-xs font-bold transition-colors ${
                              active
                                ? 'bg-[#1F6B43] border-[#1F6B43] text-white'
                                : 'bg-white border-[#DFD2BC] text-[#183526] hover:bg-[#EFE7D8]'
                            }`}
                          >
                            {CLEANLINESS_I18N[lang][c]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Photo preview + upload / sample */}
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#EAE0CF]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PilePhotoThumb grade={draft.grade} lang={lang} size="md" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#183526] flex items-center gap-1">
                        <Leaf className="w-3.5 h-3.5 text-[#1F6B43] shrink-0" />
                        <span className="truncate">
                          {MOISTURE_I18N[lang][draft.grade.moisture]} ·{' '}
                          {CLEANLINESS_I18N[lang][draft.grade.cleanliness]}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#4B6154] mt-0.5 leading-snug">
                        {isPremiumGrade
                          ? isAr
                            ? 'مؤهل لمصنع الألواح وتغليف العطور + مصنع تدوير للسماد'
                            : 'Matches DesertBoard, Perfume Packaging Pilot & Tadweer Compost'
                          : isAr
                            ? 'مؤهل لمصنع تدوير للسماد في ليوا ووحدة الفحم الحيوي'
                            : 'Matches Tadweer Liwa Compost Plant & Biochar'}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[38px] px-2.5 rounded-lg border border-[#C3DFCE] bg-white hover:bg-[#E6F2EB] text-[#1F6B43] text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{draft.grade.photoDataUrl ? (isAr ? 'تغيير' : 'Change') : isAr ? 'إرفاق صورة' : 'Add photo'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Pruning Date Chips */}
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

        {/* STEP 3: PICK A WINDOW AND COMPARE COSTS (FIXED PRICE STORY) */}
        {draft.step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#183526]">
                {isAr ? '3 · اختر الموعد وقارن الخيارات' : '3 · Pick a window & compare options'}
              </h2>
              <p className="text-sm text-[#4B6154] mt-0.5">
                {isAr ? (
                  <>
                    حدد الفترة المفضلة يوم <strong className="text-[#183526]">{pickupDateLabel}</strong>.
                  </>
                ) : (
                  <>
                    Choose your preferred slot on <strong className="text-[#183526]">{pickupDateLabel}</strong>.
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

              {/* Pooling threshold + guaranteed latest pickup note */}
              <div className="rounded-xl bg-[#FEF8EC] border border-[#EED7A7] px-3 py-2 flex items-start gap-2 text-xs text-[#6E4911]">
                <Users className="w-4 h-4 shrink-0 mt-0.5 text-[#B86B14]" />
                <span>
                  {isAr ? (
                    <>
                      تنطلق الشاحنة عند اكتمال <strong>{MIN_DISPATCH_STOPS} مزارع مجاورة</strong> لتقليل تكلفة الرحلة،
                      مع <strong>أقصى موعد مضمون للجمع: {guaranteedDateLabel}</strong>.
                    </>
                  ) : (
                    <>
                      Trucks dispatch once <strong>{MIN_DISPATCH_STOPS} nearby farms</strong> pool together, with a{' '}
                      <strong>guaranteed latest pickup by {guaranteedDateLabel}</strong>.
                    </>
                  )}
                </span>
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
                <div className="flex items-center gap-2.5 min-w-0">
                  <PilePhotoThumb grade={draft.grade} lang={lang} size="sm" />
                  <div className="min-w-0">
                    <div className="text-[11px] text-[#5B7063]">
                      {isAr ? 'الكمية والتصنيف' : 'Quantity & grade'}
                    </div>
                    <div className="text-sm font-semibold text-[#183526]">
                      {draft.quantityMode === 'palms' && palmValidation.value !== null ? (
                        isAr ? (
                          <>
                            <span className="bidi-ltr">{palmValidation.value}</span> نخلة
                          </>
                        ) : (
                          <>
                            <span className="bidi-ltr">{palmValidation.value}</span> palms
                          </>
                        )
                      ) : (
                        <span>{PILE_SIZE_I18N[lang][draft.pileSize].title}</span>
                      )}
                      <span className="text-xs font-normal text-[#1F6B43]">
                        {' '}
                        · {MOISTURE_I18N[lang][draft.grade.moisture]} /{' '}
                        {CLEANLINESS_I18N[lang][draft.grade.cleanliness]}
                      </span>
                    </div>
                    <div className="text-xs text-[#4B6154]">
                      {isAr ? 'تقليم:' : 'Pruned:'} {getPruningDateText(draft.pruningDate, lang)}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateDraft({ step: 2, returnToReview: true })}
                  className="min-h-[36px] shrink-0 inline-flex items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#1F6B43] hover:bg-[#E6F2EB]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تعديل' : 'Edit'}</span>
                </button>
              </div>
            </div>

            {/* Cost Comparison Section (Fixed Price Story) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="text-sm font-bold text-[#183526]">
                    {isAr ? 'مقارنة خيارات التخلص من السعف' : 'Disposal cost & risk comparison'}
                  </h3>
                  <p className="text-[11px] text-[#5B7063]">
                    {isAr
                      ? 'الجمع مموّل من المشتري/تدوير · رسوم المطامر معفاة للمزارعين منذ 2018'
                      : 'Pickup funded by buyer/Tadweer · Abu Dhabi waived farm landfill fees (2018)'}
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
                        ? 'تعديل الافتراضات'
                        : 'Edit assumptions'}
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
                      ? `وفّر ${formatNumber(savingsAed)} درهمًا مقارنة بالنقل الذاتي وتجنّب مخالفات الحرق`
                      : `Save AED ${formatNumber(savingsAed)} vs. self-haul & avoid burning fines`}
                  </span>
                </div>
              )}

              {/* 3 Options */}
              <div className="space-y-2.5">
                {/* Pickup (FREE for farmer — Buyer/Municipal funded) */}
                <div className="rounded-xl border-2 border-[#1F6B43] bg-[#F4FBF6] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#1F6B43] text-white">
                        <Truck className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="font-bold text-sm text-[#183526]">
                          {isAr ? 'الجمع المجمّع من البوابة (موصى به)' : 'Pooled farm-gate pickup (selected)'}
                        </div>
                        <span className="text-[11px] text-[#1F6B43] font-medium flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>
                            {isAr ? 'يدفع المشتري أو الشريك البلدي تكلفة النقل' : 'Hauling paid by buyer or municipal partner'}
                          </span>
                        </span>
                      </div>
                    </div>
                    <div className="text-end shrink-0">
                      <div className="text-lg font-bold text-[#1F6B43]">
                        {isAr ? '0 درهم' : 'AED 0'}
                      </div>
                      <div className="text-[10px] font-semibold text-[#1F6B43]">
                        {isAr ? 'مجاني للمزارع' : 'Free for farmer'}
                      </div>
                    </div>
                  </div>
                  {showCostDetails && (
                    <p className="mt-2.5 pt-2 border-t border-[#D3E9DB] text-xs text-[#355041]">
                      {isAr
                        ? 'تُغطّى تكلفة الشاحنة والسائق والوقود من طلب شراء تدوير (مصنع ليوا للسماد) أو مشتري الألواح وتغليف العطور.'
                        : 'Truck, driver, and fuel costs are funded by Tadweer Liwa Compost Plant buy-orders or private board/packaging buyers.'}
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
                          {isAr ? 'النقل الذاتي لنقطة التجميع' : 'Self-haul to collection point'}
                        </div>
                        <div className="text-[11px] text-[#5B7063]">
                          {isAr
                            ? `ذهاب وإياب ${selfHaulRoundTripKm} كم (وقود ووقت، بدون رسوم مطمر)`
                            : `${selfHaulRoundTripKm} km round trip (fuel & labor, AED 0 landfill fee)`}
                        </div>
                      </div>
                    </div>
                    <div className="text-end shrink-0">
                      <div className="text-base font-bold text-[#183526]">
                        {isAr ? (
                          <>
                            <span className="bidi-ltr">{formatNumber(selfHaulCostAed)}</span> درهم
                          </>
                        ) : (
                          <span className="bidi-ltr">AED {formatNumber(selfHaulCostAed)}</span>
                        )}
                      </div>
                      <div className="text-[10px] text-[#5B7063]">{isAr ? 'تقدير توضيحي' : 'Sample estimate'}</div>
                    </div>
                  </div>
                  {showCostDetails && (
                    <div className="mt-2.5 pt-2.5 border-t border-[#EFE7D8] space-y-2.5">
                      <div className="grid grid-cols-2 gap-2.5 text-xs">
                        <label className="space-y-1">
                          <span className="block text-[#4B6154] font-medium">
                            {isAr ? 'المسافة (كم لكل اتجاه)' : 'One-way distance (km)'}
                          </span>
                          <input
                            type="number"
                            min={1}
                            max={100}
                            value={draft.selfHaulOneWayKm}
                            onChange={(e) =>
                              onUpdateDraft({
                                selfHaulOneWayKm: Math.max(1, Math.min(100, Number(e.target.value) || 1)),
                              })
                            }
                            className="w-full min-h-[36px] rounded-lg border border-[#D8CBB4] px-2.5 font-bold text-[#183526] bg-[#FAF7F0]"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="block text-[#4B6154] font-medium">
                            {isAr ? 'تكلفة الكيلومتر (درهم)' : 'Cost per km (AED)'}
                          </span>
                          <input
                            type="number"
                            min={0.5}
                            max={10}
                            step={0.5}
                            value={draft.selfHaulRateAedPerKm}
                            onChange={(e) =>
                              onUpdateDraft({
                                selfHaulRateAedPerKm: Math.max(0.5, Math.min(10, Number(e.target.value) || 0.5)),
                              })
                            }
                            className="w-full min-h-[36px] rounded-lg border border-[#D8CBB4] px-2.5 font-bold text-[#183526] bg-[#FAF7F0]"
                          />
                        </label>
                      </div>
                      <p className="text-[11px] text-[#4B6154]">
                        {isAr
                          ? 'أعفت أبوظبي المزارعين من رسوم المطامر منذ 2018؛ العائق الحقيقي هو تكلفة الشاحنة والوقود والعمالة.'
                          : 'Abu Dhabi waived landfill fees for farmers in 2018; the real barrier is truck fuel and loading time.'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Open Burning — Fine risk + smoke harm (NOT priced as cheap AED 20!) */}
                <div className="rounded-xl border border-[#E7C6BC] bg-[#FDF5F3] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#FCE4DD] text-[#B42318]">
                        <Flame className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="font-semibold text-sm text-[#7A271A]">
                          {isAr ? 'الحرق المفتوح في المزرعة' : 'Open burning on farm'}
                        </div>
                        <div className="text-[11px] text-[#9A3412]">
                          {isAr
                            ? 'مخالف للأنظمة · دخان وجسيمات دقيقة تضر بالهواء والصحة'
                            : 'Fined by inspectors · smoke & PM₂.₅ harm air quality'}
                        </div>
                      </div>
                    </div>
                    <div className="text-end shrink-0">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#B42318] text-white px-2.5 py-0.5 text-[11px] font-bold">
                        <AlertTriangle className="w-3 h-3" />
                        <span>{isAr ? 'خطر غرامة' : 'Fine risk'}</span>
                      </span>
                      <div className="text-[10px] text-[#9A3412] mt-0.5">
                        {isAr ? 'غير قانوني' : 'Penalized'}
                      </div>
                    </div>
                  </div>
                  {showCostDetails && (
                    <p className="mt-2.5 pt-2 border-t border-[#F0D5CD] text-xs text-[#7A271A] leading-relaxed">
                      {isAr
                        ? 'حرّر المفتشون غرامات على حرق المخلفات الزراعية في مدينة زايد ومحاضر ليوا، كما يطلق الحرق دخانًا وجسيمات PM₂.₅ تضر بالعاملين والتربة المحيطة.'
                        : 'Inspectors have issued fines for burning farm waste in Madinat Zayed and Mahadir Liwa; burning also releases PM₂.₅ smoke harming workers and local air quality.'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Bottom Sticky Action Bar */}
      <div className="fixed sm:static bottom-0 inset-x-0 z-30 bg-[#FAF7F0]/95 sm:bg-transparent backdrop-blur-xs sm:backdrop-blur-none border-t sm:border-t-0 border-[#E4DAC8] px-4 sm:px-0 pt-3 pb-safe sm:mt-4">
        <div className="mx-auto max-w-[540px] flex items-center gap-2.5">
          {draft.step > 1 && (
            <button
              type="button"
              onClick={handleBack}
              className="min-h-[48px] px-4 rounded-xl border border-[#D8CBB4] bg-white hover:bg-[#F3ECE0] text-[#183526] text-sm font-bold inline-flex items-center justify-center gap-1 transition-colors"
            >
              <BackIcon className="w-4 h-4" />
              <span>{isAr ? 'السابق' : 'Back'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            disabled={(draft.step === 2 && !isStep2Valid) || isSubmitting}
            className="flex-1 min-h-[48px] rounded-xl bg-[#1F6B43] hover:bg-[#185736] disabled:bg-[#9FB7A9] text-white text-base font-bold shadow-xs transition-colors"
          >
            {primaryLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
