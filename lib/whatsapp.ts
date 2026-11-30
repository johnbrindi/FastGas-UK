/** Builds a wa.me click-to-chat link from a phone number in any format ("+44 7343 053226" → 447343053226). */
export function whatsappLink(number: string, text?: string): string | null {
  const digits = number.replace(/\D/g, "");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
