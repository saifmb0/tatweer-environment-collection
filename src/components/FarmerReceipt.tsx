import { useState } from 'react';
import {
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Info,
  MapPin,
  MessageCircle,
  PackageCheck,
  Plus,
  Truck,
  Users,
} from 'lucide-react';
import {
  DEFAULT_DESTINATION,
  MIN_DISPATCH_STOPS,
} from '../data/fixtures';
import {
  CLEANLINESS_I18N,
  MOISTURE_I18N,
  ZONE_LABELS_I18N,
  formatRequestQuantityI18n,
  getDestinationLabel,
  getPickupDateLabel,
  getPruningDateText,
  getRequestFarmLabel,
  getRequestRoadLabel,
  getUnitLabel,
  type Lang,
} from '../i18n';
import type { PickupRequest } from '../types';
import { formatNumber } from '../utils/arabicNumbers';
import { PalmFrondIllustration } from './Illustrations';
import { PilePhotoThumb } from './PilePhotoThumb';

interface FarmerReceiptProps {
  lang: Lang;
  request: PickupRequest;
  /** Number of pending requests currently in the same zone + window (including this one) */
  matchingPoolCount: number;
  onViewAsCollector: () => void;
  onStartNewRequest: () => void;
}

export function FarmerReceipt({
  lang,
  request,
  matchingPoolCount,
  onViewAsCollector,
  onStartNewRequest,
}: FarmerReceiptProps) {
  const [copiedWa, setCopiedWa] = useState(false);

  const isAr = lang === 'ar';
  const isScheduled = request.status === 'scheduled' || request.status === 'collected';
  const isCollected = request.status === 'collected';

  const farmLabel = getRequestFarmLabel(request, lang);
  const roadLabel = getRequestRoadLabel(request, lang);
  const pickupDateLabel = getPickupDateLabel(lang);
  const guaranteedDate = isAr ? request.guaranteedLatestDateAr : request.guaranteedLatestDateEn;
  const destLabel = getDestinationLabel(request.intendedDestination ?? DEFAULT_DESTINATION, lang);
  const unitLabel = getUnitLabel(request.collectedUnit ?? 'كجم', lang);
  const gradeLabel = `${MOISTURE_I18N[lang][request.grade.moisture]} · ${CLEANLINESS_I18N[lang][request.grade.cleanliness]}`;

  const poolMet = matchingPoolCount >= MIN_DISPATCH_STOPS;

  const statusMeta = isCollected
    ? {
        badge: isAr ? 'تم الجمع' : 'Collected',
        badgeClass: 'bg-[#E6F4F1] text-[#0F766E] border-[#B2DDD4]',
        title: isAr ? 'اكتمل جمع السعف' : 'Frond pickup complete',
        subtitle: isAr
          ? 'تم تسجيل الحمولة وإضافتها إلى عدّاد الأثر البيئي.'
          : 'Your pickup load has been logged and added to the environmental impact counter.',
      }
    : isScheduled
      ? {
          badge: isAr ? 'تم تأكيد الموعد' : 'Scheduled',
          badgeClass: 'bg-[#E6F2EB] text-[#1F6B43] border-[#BBDAC7]',
          title: isAr ? 'تم تأكيد موعد الجمع' : 'Pickup window confirmed',
          subtitle: isAr
            ? 'أضاف الجامع مزرعتك إلى مسار مجدول مقابل طلب شراء مفعّل.'
            : 'The collector dispatched your farm on a pooled route backed by an active buy-order.',
        }
      : {
          badge: poolMet
            ? isAr
              ? 'الشاحنة مكتملة · بانتظار الإطلاق'
              : 'Truck threshold met · ready'
            : isAr
              ? 'بانتظار مزارع مجاورة'
              : 'Waiting for neighbors',
          badgeClass: poolMet
            ? 'bg-[#E6F2EB] text-[#1F6B43] border-[#BBDAC7]'
            : 'bg-[#FEF6E7] text-[#9A5B13] border-[#F2D5A3]',
          title: isAr ? 'تم استلام طلبك المجاني' : 'Your free request was received',
          subtitle: poolMet
            ? isAr
              ? `اكتمل نصاب الشاحنة (${matchingPoolCount}/${MIN_DISPATCH_STOPS} مزارع) — جاهز لإطلاق المسار من شاشة الجامع.`
              : `Truck pool reached (${matchingPoolCount}/${MIN_DISPATCH_STOPS} farms) — ready for collector dispatch.`
            : isAr
              ? `بانتظار مزارع مجاورة لملء الشاحنة (${matchingPoolCount}/${MIN_DISPATCH_STOPS}) · أقصى موعد مضمون: ${guaranteedDate}.`
              : `Waiting for nearby farms to fill a truck (${matchingPoolCount}/${MIN_DISPATCH_STOPS}) · Guaranteed latest pickup: ${guaranteedDate}.`,
        };

  const whatsappText = isAr
    ? `✅ تأكيد طلب جمع سعف النخيل (${request.id})\nالمزرعة: ${farmLabel}\nالفترة المفضلة: ${pickupDateLabel} (${request.window})\nأقصى موعد مضمون: ${guaranteedDate}\nالتصنيف: ${gradeLabel}\nالتكلفة على المزارع: 0 درهم (مموّل من المشتري/تدوير)\n⏰ تذكير قبل الموعد بيوم سيصلك تلقائيًا عبر واتساب.`
    : `✅ Palm Frond Pickup Confirmed (${request.id})\nFarm: ${farmLabel}\nPreferred window: ${pickupDateLabel} (${request.window})\nGuaranteed latest pickup: ${guaranteedDate}\nPile grade: ${gradeLabel}\nFarmer fee: AED 0 (buyer/Tadweer funded)\n⏰ Automated day-before WhatsApp reminder enabled.`;

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2000);
    } catch {
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2000);
    }
  };

  const timelineSteps = [
    {
      key: 'received',
      title: isAr ? 'تم الاستلام والفرز المبدئي' : 'Received & graded',
      desc: isAr
        ? `تصنيف الكومة: ${gradeLabel}`
        : `Pile grade: ${gradeLabel}`,
      done: true,
    },
    {
      key: 'scheduled',
      title: isAr ? 'اكتمال التجميع وتأكيد الموعد' : 'Pooled & scheduled',
      desc: isScheduled
        ? `${pickupDateLabel} · ${request.window}`
        : isAr
          ? `${matchingPoolCount}/${MIN_DISPATCH_STOPS} محطات في المنطقة · أقصى موعد مضمون: ${guaranteedDate}`
          : `${matchingPoolCount}/${MIN_DISPATCH_STOPS} stops in zone · guaranteed by ${guaranteedDate}`,
      done: isScheduled,
    },
    {
      key: 'collected',
      title: isAr ? 'تم الجمع وتحديث الأثر البيئي' : 'Collected & impact logged',
      desc:
        isCollected && request.collectedAmount !== undefined
          ? isAr
            ? `تم جمع ${formatNumber(request.collectedAmount)} ${unitLabel} → ${destLabel}`
            : `Collected ${formatNumber(request.collectedAmount)} ${unitLabel} → ${destLabel}`
          : isAr
            ? 'سيتم تسجيل الوزن الفعلي والوجهة عند الجمع'
            : 'Actual weight & buyer destination logged at pickup',
      done: isCollected,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[540px] px-4 pt-4 pb-12 space-y-4">
      {/* Top Hero Card */}
      <section className="rounded-2xl bg-white border border-[#E4DAC8] shadow-xs p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <PalmFrondIllustration className="w-12 h-12 shrink-0" />
            <div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusMeta.badgeClass}`}
              >
                {isCollected ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : isScheduled ? (
                  <Truck className="w-3.5 h-3.5" />
                ) : (
                  <Users className="w-3.5 h-3.5" />
                )}
                <span>{statusMeta.badge}</span>
              </span>
              <h1 className="text-xl font-bold text-[#183526] mt-1">{statusMeta.title}</h1>
            </div>
          </div>
          <div className="text-end shrink-0">
            <div className="text-[11px] text-[#5B7063]">{isAr ? 'رقم المرجع' : 'Reference'}</div>
            <div className="bidi-ltr text-base font-bold text-[#183526] bg-[#FAF7F0] border border-[#E4DAC8] rounded-lg px-2.5 py-0.5 mt-0.5">
              {request.id}
            </div>
          </div>
        </div>

        <p className="text-sm text-[#4B6154]">{statusMeta.subtitle}</p>

        {/* Dispatch Threshold Bar (when pending) */}
        {request.status === 'pending' && (
          <div className="rounded-xl bg-[#FAF7F0] border border-[#E4DAC8] p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#183526]">
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#1F6B43]" />
                <span>{isAr ? 'نصاب تجميع الشاحنة في منطقتك' : 'Neighborhood truck pool'}</span>
              </span>
              <span className="bidi-ltr text-[#1F6B43]">
                {Math.min(matchingPoolCount, MIN_DISPATCH_STOPS)}/{MIN_DISPATCH_STOPS}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#E6DCCB] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${poolMet ? 'bg-[#1F6B43]' : 'bg-[#D97706]'}`}
                style={{ width: `${Math.min(100, (matchingPoolCount / MIN_DISPATCH_STOPS) * 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-[#4B6154]">
              {isAr ? (
                <>
                  أقصى موعد مضمون للجمع حتى لو لم تكتمل الشاحنة: <strong>{guaranteedDate}</strong>.
                </>
              ) : (
                <>
                  Guaranteed latest pickup date even if pool is partial: <strong>{guaranteedDate}</strong>.
                </>
              )}
            </p>
          </div>
        )}

        {/* Simulated WhatsApp Confirmation & Day-Before Reminder (Promised in Milestone 3 testing) */}
        <div className="rounded-xl bg-[#ECFDF3] border border-[#A6E3BF] p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F5E34]">
              <MessageCircle className="w-4 h-4 text-[#16A34A]" />
              <span>
                {isAr
                  ? 'تأكيد واتساب وتذكير قبل الموعد بيوم (محاكاة)'
                  : 'WhatsApp confirmation & day-before reminder (simulated)'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyWhatsApp}
              className="min-h-[30px] px-2 rounded-lg bg-white border border-[#B2DFC4] text-[11px] font-bold text-[#0F5E34] hover:bg-[#DCFCE7] inline-flex items-center gap-1"
            >
              {copiedWa ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedWa ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ' : 'Copy'}</span>
            </button>
          </div>
          <div className="rounded-lg bg-white/90 border border-[#CBEBD7] p-2.5 text-xs text-[#183526] space-y-1 leading-relaxed">
            <div className="flex items-center gap-1.5 font-semibold text-[#166534]">
              <Bell className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isScheduled
                  ? isAr
                    ? `تم تأكيد مرور الشاحنة: ${pickupDateLabel} · ${request.window}`
                    : `Truck confirmed: ${pickupDateLabel} · ${request.window}`
                  : isAr
                    ? `تذكير تلقائي قبل الموعد بـ 24 ساعة (أقصى موعد مضمون: ${guaranteedDate})`
                    : `Auto-reminder 24h before pickup (guaranteed latest: ${guaranteedDate})`}
              </span>
            </div>
            <p className="text-[11px] text-[#4B6154]">
              {isAr
                ? 'محاكاة للعرض التجريبي فقط — لم تُرسل رسالة واتساب فعلية.'
                : 'Demo simulation only — no real WhatsApp message was sent.'}
            </p>
          </div>
        </div>

        {/* Collected Highlight Banner */}
        {isCollected && request.collectedAmount !== undefined && (
          <div className="rounded-xl bg-[#E6F4F1] border border-[#B2DDD4] p-4 space-y-2">
            <div className="flex items-center gap-2 text-[#0F766E]">
              <PackageCheck className="w-5 h-5 shrink-0" />
              <span className="text-lg font-bold">
                {isAr ? 'تم جمع' : 'Collected'}{' '}
                <span className="bidi-ltr">{formatNumber(request.collectedAmount)}</span> {unitLabel}
              </span>
            </div>
            <div className="text-xs text-[#183526]">
              {isAr ? 'الوجهة:' : 'Destination:'} <strong>{destLabel}</strong>
            </div>
            <div className="flex items-start gap-1.5 text-[11px] text-[#355E58] bg-white/75 rounded-lg p-2 border border-[#CBE7E0]">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                {isAr
                  ? 'تمت إضافة هذه الحمولة التجريبية إلى تبويب «الأثر» لحساب الدخان وCO₂ المتجنّب وفق معاملات انبعاث موثّقة.'
                  : 'Added to the Impact tab to compute estimated smoke & CO₂ avoided using cited emission factors (demo entry).'}
              </span>
            </div>
          </div>
        )}

        {/* 3-Stage Timeline */}
        <div className="pt-2 border-t border-[#EFE7D8]">
          <h2 className="text-xs font-bold text-[#5B7063] mb-3">
            {isAr ? 'متابعة حالة الطلب' : 'Request status timeline'}
          </h2>
          <ol className="space-y-3">
            {timelineSteps.map((step, idx) => (
              <li key={step.key} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <span
                    className={`flex items-center justify-center w-6 h-6 rounded-full border-2 text-xs font-bold ${
                      step.done
                        ? 'bg-[#1F6B43] border-[#1F6B43] text-white'
                        : 'bg-white border-[#D6C9B2] text-[#7A8A80]'
                    }`}
                  >
                    {step.done ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : idx + 1}
                  </span>
                  {idx < timelineSteps.length - 1 && (
                    <span
                      className={`w-0.5 h-5 mt-1 ${
                        timelineSteps[idx + 1].done ? 'bg-[#1F6B43]' : 'bg-[#E4DAC8]'
                      }`}
                    />
                  )}
                </div>
                <div className="min-w-0 pt-0.5">
                  <div
                    className={`text-sm font-bold ${
                      step.done ? 'text-[#183526]' : 'text-[#7A8A80]'
                    }`}
                  >
                    {step.title}
                  </div>
                  <div className="text-xs text-[#4B6154]">{step.desc}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Receipt Details Grid */}
        <dl className="rounded-xl bg-[#FAF7F0] border border-[#E4DAC8] p-3.5 space-y-2.5 text-sm">
          <div className="flex items-start justify-between gap-3">
            <dt className="text-[#5B7063] flex items-center gap-1.5 shrink-0">
              <MapPin className="w-4 h-4 text-[#1F6B43]" />
              <span>{isAr ? 'البوابة' : 'Gate'}</span>
            </dt>
            <dd className="text-end font-semibold text-[#183526]">
              <div>{farmLabel}</div>
              <div className="text-xs font-normal text-[#4B6154]">
                {roadLabel} · {ZONE_LABELS_I18N[lang][request.zone]}
              </div>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#EAE0CF]">
            <dt className="text-[#5B7063] flex items-center gap-1.5 shrink-0">
              <Clock className="w-4 h-4 text-[#1F6B43]" />
              <span>{isAr ? 'الفترة المفضلة' : 'Preferred window'}</span>
            </dt>
            <dd className="text-end font-semibold text-[#183526]">
              <span className="bidi-ltr">{request.window}</span>
              <span className="block text-xs font-normal text-[#4B6154]">{pickupDateLabel}</span>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#EAE0CF]">
            <dt className="text-[#5B7063] flex items-center gap-1.5 shrink-0">
              <Calendar className="w-4 h-4 text-[#1F6B43]" />
              <span>{isAr ? 'الوصف والصورة' : 'Pile & photo'}</span>
            </dt>
            <dd className="flex items-center gap-2.5 text-end font-semibold text-[#183526]">
              <div>
                <div>{formatRequestQuantityI18n(request, lang)}</div>
                <div className="text-xs font-normal text-[#1F6B43]">{gradeLabel}</div>
                <div className="text-[11px] font-normal text-[#4B6154]">
                  {isAr ? 'تقليم:' : 'Pruned:'} {getPruningDateText(request.pruningDate, lang)}
                </div>
              </div>
              <PilePhotoThumb grade={request.grade} lang={lang} size="sm" />
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#EAE0CF]">
            <dt className="text-[#5B7063]">{isAr ? 'التكلفة على المزارع' : 'Farmer fee'}</dt>
            <dd className="font-bold text-[#1F6B43]">
              {isAr ? '0 درهم (مجاني · مموّل من المشتري)' : 'AED 0 (free · buyer funded)'}
            </dd>
          </div>
        </dl>
      </section>

      {/* Demo shortcuts: jump to Collector or submit another farm */}
      <div className="rounded-2xl bg-[#F2EADC]/80 border border-[#DFD2BC] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-[#4B6154]">
          <strong className="text-[#183526] block">
            {isAr ? 'الخطوة التالية في العرض' : 'Next step in demo'}
          </strong>
          {isAr ? (
            <>
              انتقل إلى شاشة الجامع لتجميع الطلب{' '}
              <span className="bidi-ltr font-semibold">{request.id}</span> مع الجيران.
            </>
          ) : (
            <>
              Open the collector map to pool{' '}
              <span className="bidi-ltr font-semibold">{request.id}</span> with nearby farms.
            </>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onStartNewRequest}
            className="min-h-[42px] inline-flex items-center gap-1 rounded-xl border border-[#CBB99B] bg-white hover:bg-[#FAF7F0] text-[#183526] px-3 text-xs font-bold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{isAr ? 'طلب آخر' : 'New request'}</span>
          </button>
          <button
            type="button"
            onClick={onViewAsCollector}
            className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-[#183526] hover:bg-[#1F4531] text-white px-3.5 text-xs sm:text-sm font-bold transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>{isAr ? 'عرض كجامع' : 'View as collector'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
