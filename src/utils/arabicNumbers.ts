const ARABIC_DIGITS: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
  '٫': '.',
  '،': '.',
};

export function normalizeDigits(input: string): string {
  return input
    .trim()
    .replace(/[٠-٩۰-۹٫،]/g, (ch) => ARABIC_DIGITS[ch] ?? ch);
}

export function parsePositiveInteger(input: string): { value: number | null; error: string | null } {
  const normalized = normalizeDigits(input);
  if (!normalized) {
    return { value: null, error: 'أدخل عدد النخيل (رقم صحيح أكبر من صفر).' };
  }
  if (!/^\d+$/.test(normalized)) {
    return { value: null, error: 'يرجى إدخال رقم صحيح موجب فقط بدون كسور أو رموز.' };
  }
  const num = Number.parseInt(normalized, 10);
  if (!Number.isFinite(num) || num <= 0) {
    return { value: null, error: 'يجب أن يكون عدد النخيل 1 على الأقل.' };
  }
  if (num > 5000) {
    return { value: null, error: 'الحد الأقصى للعرض التجريبي هو 5,000 نخلة.' };
  }
  return { value: num, error: null };
}

export function parsePositiveNumber(input: string): { value: number | null; error: string | null } {
  const normalized = normalizeDigits(input);
  if (!normalized) {
    return { value: null, error: 'أدخل الكمية المجمّعة (رقم موجب).' };
  }
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return { value: null, error: 'يرجى إدخال رقم صحيح أو عشري موجب (مثال: 320 أو 285).' };
  }
  const num = Number.parseFloat(normalized);
  if (!Number.isFinite(num) || num <= 0) {
    return { value: null, error: 'يجب أن تكون الكمية أكبر من صفر.' };
  }
  if (num > 50000) {
    return { value: null, error: 'القيمة المدخلة كبيرة جدًا لحمولة تجريبية.' };
  }
  return { value: num, error: null };
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
  }).format(n);
}

export function formatAnnualRangeKg(palmCount: number): string {
  const min = palmCount * 15;
  const max = palmCount * 35;
  return `${formatNumber(min)}–${formatNumber(max)}`;
}
