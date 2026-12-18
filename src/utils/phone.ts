const SYRIA = "963";

/**
 * بيوحّد الرقم لصيغة E.164 متل ما بيعمل الباك (App\Support\Phone::normalize):
 * - إذا بلّش بـ + أو 00: رقم دولي، بيضل مفتاحه متل ما هو (+49...).
 * - غير هيك منعتبره سوري: 0933123456 · 933123456 · 963933123456 → +963933123456
 * بيقبل الأرقام العربية الشرقية (٠٩٣٣...) والمسافات والشرطات.
 */
export function normalizePhone(input: string): string {
  const raw = input
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  let digits = raw.replace(/\D/g, "");

  const international = raw.startsWith("+") || digits.startsWith("00");
  digits = digits.replace(/^00/, "");

  if (international && !digits.startsWith(SYRIA)) {
    return digits ? `+${digits}` : "";
  }

  digits = digits.replace(new RegExp(`^${SYRIA}`), "").replace(/^0+/, "");
  return digits ? `+${SYRIA}${digits}` : "";
}

/** @deprecated استعمل normalizePhone */
export const normalizeSyrianPhone = normalizePhone;

/** إذا النص فيه @ منعتبره إيميل، غير هيك رقم موبايل */
export function isEmailIdentifier(input: string): boolean {
  return input.includes("@");
}
