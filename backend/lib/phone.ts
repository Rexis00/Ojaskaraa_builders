/** tel: link with Nepal's country code, so it also works from abroad. */
export function telHref(phone: string): string {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  return `tel:+${digits.startsWith("977") ? digits : `977${digits}`}`;
}

/** A WhatsApp chat with this number, with the message already typed in. */
export function whatsappHref(phone: string | null | undefined, text: string) {
  const digits = (phone ?? "").replace(/\D/g, "").replace(/^0+/, "");
  const number = digits.length === 10 ? `977${digits}` : digits;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
