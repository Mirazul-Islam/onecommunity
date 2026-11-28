/** Normalise a phone number to E.164. Bare 10-digit numbers are treated as Canada/US (+1). */
export function normalizePhone(input: string): string | null {
  const raw = (input || "").trim();
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+")) {
    if (digits.length < 8 || digits.length > 15) return null;
    if (digits.startsWith("1") && digits.length !== 11) return null;
    return `+${digits}`;
  }
  if (digits.length === 10 && /^[2-9]\d{2}[2-9]/.test(digits)) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1") && /^1[2-9]\d{2}[2-9]/.test(digits)) return `+${digits}`;
  return null;
}

/** +19025551234 → (902) 555-1234 */
export function formatPhone(e164: string): string {
  const m = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(e164);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : e164;
}

/** +19025551234 → (902) •••-1234 */
export function maskPhone(e164: string): string {
  const m = /^\+1(\d{3})\d{3}(\d{4})$/.exec(e164);
  return m ? `(${m[1]}) •••-${m[2]}` : e164.replace(/\d(?=\d{4})/g, "•");
}
