export const DROP_CODE_LENGTH = 6;

export function normalizeDropCode(raw: string): string {
  return raw.replace(/\D+/g, "").slice(0, DROP_CODE_LENGTH);
}

export function isValidDropCode(code: string): boolean {
  return new RegExp(`^\\d{${DROP_CODE_LENGTH}}$`).test(code);
}
