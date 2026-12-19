import { CLEANLINESS_I18N, MOISTURE_I18N, type Lang } from '../i18n';
import type { PileGrade } from '../types';

interface PilePhotoThumbProps {
  grade: PileGrade;
  lang: Lang;
  size?: 'sm' | 'md';
}

export function PilePhotoThumb({ grade, lang, size = 'sm' }: PilePhotoThumbProps) {
  const isSm = size === 'sm';
  const dim = isSm ? 'w-14 h-12' : 'w-20 h-16';

  if (grade.photoDataUrl) {
    return (
      <img
        src={grade.photoDataUrl}
        alt={lang === 'ar' ? 'صورة كومة السعف' : 'Frond pile photo'}
        className={`${dim} rounded-lg object-cover border border-[#DFD2BC] shrink-0`}
      />
    );
  }

  const isDry = grade.moisture === 'dry';
  const isClean = grade.cleanliness === 'clean';

  // Crisp illustrated sample pile photo (works offline, visually distinguishes dry/green & clean/mixed)
  const bg = isDry ? '#F3E4C8' : '#DDF0DF';
  const frondPrimary = isDry ? '#A37A3A' : '#2C7A4B';
  const frondSecondary = isDry ? '#C59B56' : '#4BA36E';
  const accent = isClean ? '#1F6B43' : '#B86B14';

  return (
    <div
      className={`${dim} rounded-lg overflow-hidden border border-[#DFD2BC] shrink-0 relative`}
      title={`${MOISTURE_I18N[lang][grade.moisture]} · ${CLEANLINESS_I18N[lang][grade.cleanliness]}`}
    >
      <svg viewBox="0 0 80 60" className="w-full h-full block" aria-hidden="true">
        <rect width="80" height="60" fill={bg} />
        {/* Desert sand ground */}
        <path d="M0 44 Q40 38 80 45 L80 60 L0 60 Z" fill="#E3CFAF" />
        {/* Stacked palm frond bundle */}
        <g strokeLinecap="round" strokeWidth="2.8">
          <path d="M12 46 Q35 20 68 38" stroke={frondPrimary} fill="none" />
          <path d="M16 48 Q42 26 66 44" stroke={frondSecondary} fill="none" />
          <path d="M10 42 Q38 14 70 30" stroke={frondPrimary} fill="none" />
          <path d="M20 50 Q45 31 64 48" stroke={frondSecondary} fill="none" />
          <path d="M18 39 Q40 21 62 35" stroke={frondPrimary} fill="none" />
        </g>
        {/* Subtle mixed debris dots if mixed */}
        {!isClean && (
          <g fill="#7C5A3C" opacity="0.7">
            <circle cx="26" cy="48" r="2.2" />
            <circle cx="48" cy="46" r="2" />
            <circle cx="57" cy="49" r="2.3" />
          </g>
        )}
        {/* Grade dot badge */}
        <circle cx="69" cy="11" r="5" fill={accent} stroke="#fff" strokeWidth="1.5" />
      </svg>
    </div>
  );
}
