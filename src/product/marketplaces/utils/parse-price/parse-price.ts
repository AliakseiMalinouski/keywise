export function parseAmount(raw: string): number | null {
  const value = raw.trim();
  const hasComma = value.includes(',');
  const hasDot = value.includes('.');

  const normalized =
    hasComma && hasDot
      ? value.replace(/\./g, '').replace(',', '.')
      : hasComma
        ? value.replace(',', '.')
        : value;

  const amount = Number(normalized);
  return Number.isFinite(amount) ? amount : null;
}
