import {
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Info,
  MapPin,
  PackageCheck,
  Truck,
} from 'lucide-react';
import { DEFAULT_DESTINATION } from '../data/fixtures';
import {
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

interface FarmerReceiptProps {
  lang: Lang;
  request: PickupRequest;
  onViewAsCollector: () => void;
}

export function FarmerReceipt({ lang, request, onViewAsCollector }: FarmerReceiptProps) {
  const isAr = lang === 'ar';
  const isScheduled = request.status === 'scheduled' || request.status === 'collected';
  const isCollected = request.status === 'collected';

  const farmLabel = getRequestFarmLabel(request, lang);
  const roadLabel = getRequestRoadLabel(request, lang);
  const pickupDateLabel = getPickupDateLabel(lang);
  const destLabel = getDestinationLabel(request.intendedDestination ?? DEFAULT_DESTINATION, lang);
  const unitLabel = getUnitLabel(request.collectedUnit ?? 'كجم', lang);

  const statusMeta = isCollected
    ? {
        badge: isAr ? 'تم الجمع' : 'Collected',
        badgeClass: 'bg-[#E6F4F1] text-[#0F766E] border-[#B2DDD4]',
        title: isAr ? 'اكتمل جمع السعف' : 'Frond pickup complete',
        subtitle: isAr
          ? 'تم تسجيل حمولة طلبك في العرض التجريبي بنجاح.'
          : 'Your demo pickup load has been recorded.',
      }
    : isScheduled
      ? {
          badge: isAr ? 'تم تأكيد الموعد' : 'Scheduled',
          badgeClass: 'bg-[#E6F2EB] text-[#1F6B43] border-[#BBDAC7]',
          title: isAr ? 'تم تأكيد موعد الجمع' : 'Pickup window confirmed',
          subtitle: isAr
            ? 'أضاف الجامع مزرعتك إلى مسار الجمع المجدول.'
            : 'The collector added your farm to their scheduled route.',
        }
      : {
          badge: isAr ? 'بانتظار تأكيد الموعد' : 'Awaiting confirmation',
          badgeClass: 'bg-[#FEF6E7] text-[#9A5B13] border-[#F2D5A3]',
          title: isAr ? 'تم استلام طلبك' : 'Your request was received',
          subtitle: isAr
            ? 'سيظهر طلبك فورًا لدى الجامع لتأكيد الموعد ضمن المسار.'
            : 'Your request now appears in the collector view for route scheduling.',
        };

  const timelineSteps = [
    {
      key: 'received',
      title: isAr ? 'تم الاستلام' : 'Received',
      desc: isAr ? 'تم تسجيل الطلب في النظام التجريبي' : 'Request logged in local demo state',
      done: true,
    },
    {
      key: 'scheduled',
      title: isAr ? 'تم تحديد الموعد' : 'Scheduled',
      desc: isScheduled
        ? `${pickupDateLabel} · ${request.window}`
        : isAr
          ? 'بانتظار تجميع المسار وتأكيده من الجامع'
          : 'Waiting for collector route confirmation',
      done: isScheduled,
    },
    {
      key: 'collected',
      title: isAr ? 'تم الجمع' : 'Collected',
      desc:
        isCollected && request.collectedAmount !== undefined
          ? isAr
            ? `تم جمع ${formatNumber(request.collectedAmount)} ${unitLabel} (إدخال تجريبي)`
            : `Collected ${formatNumber(request.collectedAmount)} ${unitLabel} (demo entry)`
          : isAr
            ? 'سيتم تسجيل الكمية عند الجمع'
            : 'Amount will be recorded at pickup',
      done: isCollected,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[520px] px-4 pt-4 pb-12 space-y-4">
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
                  <Clock className="w-3.5 h-3.5" />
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

        {/* Scheduled Inline Simulated Reminder */}
        {request.status === 'scheduled' && (
          <div className="rounded-xl bg-[#E6F2EB] border border-[#BBDAC7] p-3.5 flex items-start gap-2.5">
            <Bell className="w-4 h-4 text-[#1F6B43] shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-[#183526]">
              <div className="font-bold">
                {isAr ? 'تذكير تجريبي بالموعد المؤكد' : 'Simulated pickup reminder'}
              </div>
              <p className="mt-0.5 text-[#355041]">
                {isAr ? (
                  <>
                    تم جدولة مرور الجامع يوم <strong>{pickupDateLabel}</strong> خلال الفترة{' '}
                    <strong className="bidi-ltr">{request.window}</strong> عند {farmLabel}.
                  </>
                ) : (
                  <>
                    Collector stop confirmed for <strong>{pickupDateLabel}</strong> during{' '}
                    <strong className="bidi-ltr">{request.window}</strong> at {farmLabel}.
                  </>
                )}
              </p>
            </div>
          </div>
        )}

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
              {isAr ? 'الوجهة المخططة:' : 'Intended destination:'} <strong>{destLabel}</strong>
            </div>
            <div className="flex items-start gap-1.5 text-[11px] text-[#355E58] bg-white/75 rounded-lg p-2 border border-[#CBE7E0]">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                {isAr ? (
                  <>
                    هذه الكمية <strong>إدخال تجريبي للعرض</strong> فقط، ولا تمثل شهادة تسليم أو قياسًا ميدانيًا
                    لأثر بيئي أو لتقليل الحرق.
                  </>
                ) : (
                  <>
                    This weight is a <strong>demo entry</strong> only — it does not claim verified delivery,
                    avoided burning, or measured environmental impact.
                  </>
                )}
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
              <span>{isAr ? 'الفترة المطلوبة' : 'Requested window'}</span>
            </dt>
            <dd className="text-end font-semibold text-[#183526]">
              <span className="bidi-ltr">{request.window}</span>
              <span className="block text-xs font-normal text-[#4B6154]">{pickupDateLabel}</span>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#EAE0CF]">
            <dt className="text-[#5B7063] flex items-center gap-1.5 shrink-0">
              <Calendar className="w-4 h-4 text-[#1F6B43]" />
              <span>{isAr ? 'الوصف والتقليم' : 'Quantity & pruning'}</span>
            </dt>
            <dd className="text-end font-semibold text-[#183526]">
              <span>{formatRequestQuantityI18n(request, lang)}</span>
              <span className="block text-xs font-normal text-[#4B6154]">
                {isAr ? 'تقليم:' : 'Pruned:'} {getPruningDateText(request.pruningDate, lang)}
              </span>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#EAE0CF]">
            <dt className="text-[#5B7063]">{isAr ? 'الرسوم التجريبية' : 'Sample fee'}</dt>
            <dd className="font-bold text-[#183526]">
              {isAr ? (
                <>
                  <span className="bidi-ltr">{request.sampleFeeAed}</span> درهم{' '}
                  <span className="text-xs font-normal text-[#5B7063]">(سعر تجريبي)</span>
                </>
              ) : (
                <>
                  <span className="bidi-ltr">AED {request.sampleFeeAed}</span>{' '}
                  <span className="text-xs font-normal text-[#5B7063]">(sample price)</span>
                </>
              )}
            </dd>
          </div>
        </dl>
      </section>

      {/* Demo-only shortcut to switch to Collector focused on DF-108 */}
      <div className="rounded-2xl bg-[#F2EADC]/80 border border-[#DFD2BC] p-3.5 flex items-center justify-between gap-3">
        <div className="text-xs text-[#4B6154]">
          <strong className="text-[#183526] block">
            {isAr ? 'اختصار العرض التجريبي' : 'Demo shortcut'}
          </strong>
          {isAr ? (
            <>
              انتقل مباشرة إلى شاشة الجامع لمشاهدة الطلب{' '}
              <span className="bidi-ltr font-semibold">{request.id}</span>.
            </>
          ) : (
            <>
              Jump directly to the collector view focused on{' '}
              <span className="bidi-ltr font-semibold">{request.id}</span>.
            </>
          )}
        </div>
        <button
          type="button"
          onClick={onViewAsCollector}
          className="min-h-[44px] shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#183526] hover:bg-[#1F4531] text-white px-3.5 text-xs sm:text-sm font-bold transition-colors"
        >
          <Eye className="w-4 h-4" />
          <span>{isAr ? 'عرض الطلب كجامع' : 'View as collector'}</span>
        </button>
      </div>
    </div>
  );
}
