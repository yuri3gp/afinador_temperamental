/**
 * Converte razão (ratio) para cents
 * Cents = 1200 * log2(ratio)
 */
export function ratioToCents(ratio: [number, number]): number {
  const [numerator, denominator] = ratio;
  return 1200 * Math.log2(numerator / denominator);
}

/**
 * Calcula a diferença em cents entre duas frequências
 * cents = 1200 * log2(f2 / f1)
 */
export function frequencyToCents(frequency1: number, frequency2: number): number {
  return 1200 * Math.log2(frequency2 / frequency1);
}

/**
 * Aplica um desvio em cents a uma frequência base
 * f_new = f_base * 2^(cents / 1200)
 */
export function applyCents(baseFrequency: number, cents: number): number {
  return baseFrequency * Math.pow(2, cents / 1200);
}

/**
 * Formata cents para exibição
 */
export function formatCents(cents: number): string {
  const sign = cents >= 0 ? '+' : '';
  return `${sign}${cents.toFixed(1)}¢`;
}

/**
 * Verifica se uma frequência está afinada dentro da tolerância
 */
export function isInTune(centsDeviation: number, tolerance: number = 3): boolean {
  return Math.abs(centsDeviation) <= tolerance;
}
