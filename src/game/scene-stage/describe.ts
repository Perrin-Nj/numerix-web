import type { Locale, ResolvedScene } from './spec';

/** The accessible label: the spec's alt with the resolved numbers filled in. Every quantity is stated; nothing only by motion. */
export function describeScene(r: ResolvedScene, locale: Locale): string {
  const fill = (t: string) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(r.values[k] ?? ''));
  const base = fill(r.spec.alt[locale]);
  const extra = r.revealed && r.spec.alt.reveal ? ` ${fill(r.spec.alt.reveal[locale])}` : '';
  return (base + extra).replace(/\s+/g, ' ').trim();
}

/** Every number in an alt text must be a resolved value (validator rule, node runnable). Returns the strays. */
export function altNumbersAreBound(r: ResolvedScene, locale: Locale): string[] {
  const label = describeScene(r, locale);
  const known = new Set(Object.values(r.values).map(String));
  return (label.match(/\d+/g) ?? []).filter((n) => !known.has(n));
}
