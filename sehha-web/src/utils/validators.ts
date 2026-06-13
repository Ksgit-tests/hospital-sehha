export const MOROCCAN_CIN = /^[A-Z]{1,2}[0-9]{6,7}$/i;

export const MOROCCAN_PHONE = /^(\+212|0)[5-7][0-9]{8}$/;

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[0-9]).{8,}$/;

export function isValidCin(value: string): boolean {
  return MOROCCAN_CIN.test(value);
}

export function isValidPhone(value: string): boolean {
  return MOROCCAN_PHONE.test(value);
}

export function isStrongPassword(value: string): boolean {
  return value.length >= PASSWORD_MIN_LENGTH;
}

export function getPasswordStrength(value: string): "weak" | "medium" | "strong" {
  if (value.length < PASSWORD_MIN_LENGTH) return "weak";
  if (PASSWORD_REGEX.test(value) && value.length >= 12) return "strong";
  if (PASSWORD_REGEX.test(value)) return "medium";
  return "weak";
}
