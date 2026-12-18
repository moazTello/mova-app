export type Country = {
  code: string; // ISO، للمفتاح بالليست
  dial: string; // بدون +
  flag: string;
  ar: string;
  en: string;
  /** عدد أرقام الرقم المحلي (بدون المفتاح والصفر)، إذا معروف بالضبط */
  length?: number;
};

// سوريا أول وحدة لأنها الافتراضية، وبعدها الدول اللي فيها جاليات سورية كبيرة
export const COUNTRIES: Country[] = [
  { code: "SY", dial: "963", flag: "🇸🇾", ar: "سوريا", en: "Syria", length: 9 },
  { code: "LB", dial: "961", flag: "🇱🇧", ar: "لبنان", en: "Lebanon" },
  { code: "JO", dial: "962", flag: "🇯🇴", ar: "الأردن", en: "Jordan", length: 9 },
  { code: "IQ", dial: "964", flag: "🇮🇶", ar: "العراق", en: "Iraq", length: 10 },
  { code: "TR", dial: "90", flag: "🇹🇷", ar: "تركيا", en: "Türkiye", length: 10 },
  { code: "SA", dial: "966", flag: "🇸🇦", ar: "السعودية", en: "Saudi Arabia", length: 9 },
  { code: "AE", dial: "971", flag: "🇦🇪", ar: "الإمارات", en: "UAE", length: 9 },
  { code: "QA", dial: "974", flag: "🇶🇦", ar: "قطر", en: "Qatar", length: 8 },
  { code: "KW", dial: "965", flag: "🇰🇼", ar: "الكويت", en: "Kuwait", length: 8 },
  { code: "EG", dial: "20", flag: "🇪🇬", ar: "مصر", en: "Egypt", length: 10 },
  { code: "DE", dial: "49", flag: "🇩🇪", ar: "ألمانيا", en: "Germany" },
  { code: "NL", dial: "31", flag: "🇳🇱", ar: "هولندا", en: "Netherlands", length: 9 },
  { code: "SE", dial: "46", flag: "🇸🇪", ar: "السويد", en: "Sweden" },
  { code: "AT", dial: "43", flag: "🇦🇹", ar: "النمسا", en: "Austria" },
  { code: "FR", dial: "33", flag: "🇫🇷", ar: "فرنسا", en: "France", length: 9 },
  { code: "GB", dial: "44", flag: "🇬🇧", ar: "بريطانيا", en: "United Kingdom", length: 10 },
  { code: "US", dial: "1", flag: "🇺🇸", ar: "أمريكا / كندا", en: "USA / Canada", length: 10 },
];

export const DEFAULT_COUNTRY = COUNTRIES[0];

/** بيلاقي الدولة من رقم كامل (+49...)، بأطول مفتاح مطابق */
export function countryFromPhone(full: string): Country | undefined {
  const digits = full.replace(/\D/g, "");
  return [...COUNTRIES]
    .sort((a, b) => b.dial.length - a.dial.length)
    .find((c) => digits.startsWith(c.dial));
}
