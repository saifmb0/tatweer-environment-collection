import { useState } from 'react';
import {
  BookOpen,
  CloudOff,
  Download,
  Flame,
  Info,
  Leaf,
  Scale,
  Sprout,
} from 'lucide-react';
import { getDestinationLabel, getRequestFarmLabel, type Lang } from '../i18n';
import type { PickupRequest } from '../types';
import { formatNumber } from '../utils/arabicNumbers';
import { getStopWeightKg } from '../utils/routeEconomics';

interface ImpactViewProps {
  lang: Lang;
  requests: PickupRequest[];
}

/**
 * Cited open-burning emission factors for dry agricultural/crop residue:
 * - CO2: 1,515 g CO2 / kg dry matter burned (1.515 kg/kg) — Andreae & Merlet (2001), Global Biogeochemical Cycles, Table 1; IPCC 2006 Vol. 4 Ch. 2
 * - PM2.5 smoke particulates: 8.5 g PM2.5 / kg dry matter burned (0.0085 kg/kg) — Andreae & Merlet (2001) / FAO crop residue open-burning factor
 * - Palm annual yield range: 15–35 kg/palm/year — Masdar Institute / UAEU / University of Sharjah published UAE studies
 */
const CO2_KG_PER_KG_BURNED = 1.515;
const PM25_G_PER_KG_BURNED = 8.5;
const FROND_KG_PER_PALM_MID = 25; // midpoint of 15–35 kg/tree/year range

export function ImpactView({ lang, requests }: ImpactViewProps) {
  const isAr = lang === 'ar';
  // Editable real-anchor field for the tester farm's annual palms (fixes_palm.pdf Problem 1)
  const [testerFarmPalms, setTesterFarmPalms] = useState(120);

  const collectedRequests = requests.filter((r) => r.status === 'collected');
  const totalCollectedKg = collectedRequests.reduce((sum, r) => sum + getStopWeightKg(r), 0);
  const totalCollectedTonnes = totalCollectedKg / 1000;
  const burnsAvoided = collectedRequests.length;
  const co2AvoidedKg = Math.round(totalCollectedKg * CO2_KG_PER_KG_BURNED);
  const pm25AvoidedKg = (totalCollectedKg * PM25_G_PER_KG_BURNED) / 1000;

  // Real tester farm annual projection (15-35 kg/palm/yr)
  const testerLowKg = testerFarmPalms * 15;
  const testerHighKg = testerFarmPalms * 35;
  const testerMidKg = testerFarmPalms * FROND_KG_PER_PALM_MID;
  const testerMidCo2Kg = Math.round(testerMidKg * CO2_KG_PER_KG_BURNED);

  const handleExportProofJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      note: 'Demo session proof log with cited emission factors (Andreae & Merlet 2001; IPCC 2006).',
      demoTotals: {
        collectedStops: burnsAvoided,
        totalCollectedKg,
        estimatedCo2AvoidedKg: co2AvoidedKg,
        estimatedPm25AvoidedKg: Number(pm25AvoidedKg.toFixed(2)),
      },
      testerFarmAnnualAnchor: {
        palms: testerFarmPalms,
        annualFrondsKgRange: [testerLowKg, testerHighKg],
        midpointCo2AvoidedKg: testerMidCo2Kg,
      },
      requests: requests.map((r) => ({
        id: r.id,
        farmLabel: r.farmLabel,
        zone: r.zone,
        lat: r.lat,
        lng: r.lng,
        status: r.status,
        grade: `${r.grade.moisture}/${r.grade.cleanliness}`,
        collectedKg: r.status === 'collected' ? getStopWeightKg(r) : null,
        destination: r.intendedDestination ?? null,
        submittedAtIso: r.submittedAtIso ?? null,
        scheduledAtIso: r.scheduledAtIso ?? null,
        collectedAtIso: r.collectedAtIso ?? null,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `al-dhafra-frond-impact-log-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto w-full max-w-[920px] px-4 pt-5 pb-12 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4F1] border border-[#B2DDD4] px-2.5 py-0.5 text-xs font-bold text-[#0F766E]">
            <Leaf className="w-3.5 h-3.5" />
            <span>{isAr ? 'المسار الأول: حماية بيئة وهواء الظفرة' : 'Track 1: Protecting Al Dhafra’s air & nature'}</span>
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-[#183526] mt-1.5">
            {isAr ? 'الأثر البيئي والانبعاثات المتجنّبة' : 'Environmental Impact & Harm Avoided'}
          </h1>
          <p className="text-sm text-[#4B6154] mt-0.5 max-w-2xl">
            {isAr
              ? 'يحوّل كل جمع مسجّل السعف من الحرق المفتوح إلى سماد وألواح وألياف، مع إظهار كل افتراض ومصدر علمي بشفافية.'
              : 'Every collected load diverts palm fronds away from open field burning into compost, boards, and fiber — with every emission factor and source labeled.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportProofJson}
          className="min-h-[42px] px-3.5 rounded-xl bg-[#183526] hover:bg-[#1F4531] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>{isAr ? 'تصدير سجل الإثبات (JSON)' : 'Export proof log (JSON)'}</span>
        </button>
      </div>

      {/* 4 Live Demo Impact KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white border border-[#E4DAC8] p-4 space-y-1 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5B7063]">
            <Scale className="w-4 h-4 text-[#1F6B43]" />
            <span>{isAr ? 'السعف المجمّع' : 'Fronds collected'}</span>
          </div>
          <div className="text-2xl font-bold text-[#183526]">
            <span className="bidi-ltr">{totalCollectedTonnes.toFixed(2)}</span>{' '}
            <span className="text-sm font-semibold">{isAr ? 'طن' : 't'}</span>
          </div>
          <div className="text-[11px] text-[#4B6154] bidi-ltr">
            {formatNumber(totalCollectedKg)} kg ({isAr ? 'بيانات الجلسة' : 'demo session'})
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E4DAC8] p-4 space-y-1 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5B7063]">
            <Flame className="w-4 h-4 text-[#B42318]" />
            <span>{isAr ? 'عمليات حرق متجنّبة' : 'Open burns avoided'}</span>
          </div>
          <div className="text-2xl font-bold text-[#183526] bidi-ltr">{burnsAvoided}</div>
          <div className="text-[11px] text-[#4B6154]">
            {isAr ? '1 عملية حرق / كومة مجمّعة' : '1 farm burn per collected pile'}
          </div>
        </div>

        <div className="rounded-2xl bg-[#F4FBF6] border border-[#BBDAC7] p-4 space-y-1 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F6B43]">
            <CloudOff className="w-4 h-4 text-[#1F6B43]" />
            <span>{isAr ? 'CO₂ متجنّب (تقديري)' : 'Est. CO₂ avoided'}</span>
          </div>
          <div className="text-2xl font-bold text-[#1F6B43]">
            <span className="bidi-ltr">{formatNumber(co2AvoidedKg)}</span>{' '}
            <span className="text-sm font-semibold">{isAr ? 'كجم' : 'kg'}</span>
          </div>
          <div className="text-[11px] text-[#355041] bidi-ltr">1.515 kg CO₂ / kg (IPCC)</div>
        </div>

        <div className="rounded-2xl bg-[#E6F4F1] border border-[#B2DDD4] p-4 space-y-1 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
            <Leaf className="w-4 h-4 text-[#0F766E]" />
            <span>{isAr ? 'دخان PM₂.₅ متجنّب' : 'Est. PM₂.₅ smoke avoided'}</span>
          </div>
          <div className="text-2xl font-bold text-[#0F766E]">
            <span className="bidi-ltr">{pm25AvoidedKg.toFixed(2)}</span>{' '}
            <span className="text-sm font-semibold">{isAr ? 'كجم' : 'kg'}</span>
          </div>
          <div className="text-[11px] text-[#285A54] bidi-ltr">8.5 g PM₂.₅ / kg (FAO)</div>
        </div>
      </div>

      {/* Real Field Anchor: Tester Farm Annual Volume */}
      <section className="rounded-2xl bg-white border-2 border-[#1F6B43]/35 p-4 sm:p-5 space-y-3.5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#E6F2EB] text-[#1F6B43] flex items-center justify-center">
              <Sprout className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#183526]">
                {isAr
                  ? 'مرجع ميداني حقيقي: حجم السعف السنوي لمزرعة الاختبار في ليوا'
                  : 'Real Field Anchor: Liwa Tester Farm Annual Volume'}
              </h2>
              <p className="text-xs text-[#4B6154]">
                {isAr
                  ? 'منفصل عن بيانات العرض التجريبي — أدخل عدد نخيل مزرعة الاختبار لحساب الأثر السنوي المتوقع.'
                  : 'Kept separate from demo session loads — adjust to the tester farm’s palm count to model annual impact.'}
              </p>
            </div>
          </div>
          <label className="flex items-center gap-2 bg-[#FAF7F0] border border-[#DFD2BC] rounded-xl px-3 py-1.5 text-xs font-bold text-[#183526] shrink-0">
            <span>{isAr ? 'عدد النخيل:' : 'Palms:'}</span>
            <input
              type="number"
              min={10}
              max={5000}
              value={testerFarmPalms}
              onChange={(e) => setTesterFarmPalms(Math.max(10, Math.min(5000, Number(e.target.value) || 10)))}
              className="w-20 rounded-lg border border-[#D8CBB4] bg-white px-2 py-1 text-sm font-bold text-[#183526]"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-xl bg-[#FAF7F0] border border-[#E4DAC8] p-3">
            <div className="text-[#5B7063]">{isAr ? 'النطاق السنوي للسعف (15–35 كجم/نخلة)' : 'Annual fronds (15–35 kg/palm)'}</div>
            <div className="text-base font-bold text-[#183526] mt-0.5 bidi-ltr">
              {formatNumber(testerLowKg)}–{formatNumber(testerHighKg)} kg/yr
            </div>
          </div>
          <div className="rounded-xl bg-[#FAF7F0] border border-[#E4DAC8] p-3">
            <div className="text-[#5B7063]">{isAr ? 'CO₂ متجنّب سنويًا (متوسط 25 كجم/نخلة)' : 'Annual CO₂ avoided (25 kg midpoint)'}</div>
            <div className="text-base font-bold text-[#1F6B43] mt-0.5 bidi-ltr">
              ~{formatNumber(testerMidCo2Kg)} kg CO₂/yr
            </div>
          </div>
          <div className="rounded-xl bg-[#FAF7F0] border border-[#E4DAC8] p-3">
            <div className="text-[#5B7063]">{isAr ? 'دخان PM₂.₅ متجنّب سنويًا' : 'Annual PM₂.₅ smoke avoided'}</div>
            <div className="text-base font-bold text-[#0F766E] mt-0.5 bidi-ltr">
              ~{((testerMidKg * PM25_G_PER_KG_BURNED) / 1000).toFixed(1)} kg PM₂.₅/yr
            </div>
          </div>
        </div>
      </section>

      {/* Collected Loads Breakdown */}
      <section className="rounded-2xl bg-white border border-[#E4DAC8] p-4 sm:p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#183526]">
          {isAr ? 'الحمولات المسجلة في هذه الجلسة' : 'Collected loads logged in this session'}
        </h2>
        <div className="divide-y divide-[#EFE7D8]">
          {collectedRequests.map((req) => {
            const kg = getStopWeightKg(req);
            const co2 = Math.round(kg * CO2_KG_PER_KG_BURNED);
            return (
              <div key={req.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-[#183526]">
                    {getRequestFarmLabel(req, lang)}{' '}
                    <span className="bidi-ltr font-normal text-[#5B7063]">({req.id})</span>
                  </div>
                  <div className="text-[#4B6154]">
                    {getDestinationLabel(req.intendedDestination ?? '', lang)}
                  </div>
                </div>
                <div className="text-end shrink-0">
                  <div className="font-bold text-[#183526] bidi-ltr">{formatNumber(kg)} kg</div>
                  <div className="text-[11px] text-[#1F6B43] bidi-ltr">~{formatNumber(co2)} kg CO₂</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Cited Sources & Assumptions */}
      <section className="rounded-2xl bg-[#FAF7F0] border border-[#DFD2BC] p-4 space-y-2.5 text-xs text-[#355041]">
        <div className="flex items-center gap-1.5 font-bold text-[#183526]">
          <BookOpen className="w-4 h-4 text-[#1F6B43]" />
          <span>{isAr ? 'المصادر العلمية والافتراضات' : 'Cited Emission Factors & Assumptions'}</span>
        </div>
        <ul className="space-y-1.5 list-disc ps-5 leading-relaxed">
          <li>
            <strong>{isAr ? 'إنتاجية النخلة (15–35 كجم/سنة):' : 'Palm frond yield (15–35 kg/tree/yr):'}</strong>{' '}
            {isAr
              ? 'دراسات معهد مصدر وجامعة الإمارات وجامعة الشارقة المنشورة في الدولة.'
              : 'Published UAE figures from Masdar Institute, UAEU, and University of Sharjah.'}
          </li>
          <li>
            <strong>{isAr ? 'معامل CO₂ للحرق المفتوح (1.515 كجم/كجم):' : 'Open-burning CO₂ factor (1.515 kg/kg dry biomass):'}</strong>{' '}
            Andreae &amp; Merlet (2001), <em>Global Biogeochemical Cycles</em>; IPCC 2006 Guidelines Vol. 4 Ch. 2.
          </li>
          <li>
            <strong>{isAr ? 'معامل دخان PM₂.₅ (8.5 جم/كجم):' : 'Fine particulate smoke PM₂.₅ (8.5 g/kg dry biomass):'}</strong>{' '}
            Andreae &amp; Merlet (2001) &amp; FAO agricultural residue open-burning inventory.
          </li>
          <li className="flex items-start gap-1 list-none -ms-5 pt-1 text-[#5B7063]">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1F6B43]" />
            <span>
              {isAr
                ? 'تُفترض الأوزان المسجلة في هذا العرض التجريبي كبيانات تجريبية؛ يثبت القياس الميداني الفعلي نسبة الحرق المتجنّب بدقة.'
                : 'Session totals reflect demo weights; real field weighbridge tickets and farmer interviews validate exact diversion rates.'}
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}
