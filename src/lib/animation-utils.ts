export function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4)
}

export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor
}
