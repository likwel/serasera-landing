const EMAIL_PATTERN = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export const EMAIL_VALIDATION_MESSAGE = "Saisissez une adresse e-mail valide.";

/**
 * Converts compatibility glyphs (for example mathematical bold letters) to
 * their standard characters, then removes accidental surrounding spaces.
 */
export function normalizeEmailAddress(value: string) {
  const normalized = value.normalize("NFKC").replace(/[\u00A0\u2007\u202F]/g, " ").trim();
  const atIndex = normalized.lastIndexOf("@");
  if (atIndex < 0) return normalized;
  return normalized.toLocaleLowerCase("en-US");
}

/** Accepts standard addresses after Unicode compatibility normalization. */
export function isValidEmailAddress(value: string) {
  const email = normalizeEmailAddress(value);
  const [localPart = ""] = email.split("@");
  return email.length <= 320
    && localPart.length > 0
    && localPart.length <= 64
    && !localPart.startsWith(".")
    && !localPart.endsWith(".")
    && !email.includes("..")
    && EMAIL_PATTERN.test(email);
}
