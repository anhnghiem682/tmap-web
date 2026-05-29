/**
 * Area formatting for lô chè (hectare/m2)
 */

export function formatArea(hectares: number): string {
  if (hectares >= 1) {
    return `${hectares.toFixed(2)} ha`;
  }
  const m2 = hectares * 10_000;
  return `${m2.toFixed(0)} m²`;
}

export function hectaresToM2(hectares: number): number {
  return hectares * 10_000;
}

export function m2ToHectares(m2: number): number {
  return m2 / 10_000;
}
