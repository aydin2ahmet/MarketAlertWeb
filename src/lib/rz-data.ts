/**
 * RSI nedir sayfası (32. gün, ilk learn/ sayfası; tasarım A "Terazi", 2026-12-13 Ahmet seçti).
 * Örnek ETH kapanış serisi uydurmadır (gerçek piyasa değil); RSI sunucudaki RsiIndicatorCalculator ile aynı yolla hesaplanır:
 * ilk P değişimin basit ortalaması, sonra Wilder ortalaması (önceki × (P − 1) + yeni) ÷ P; ortalama düşüş 0 ise RSI 100.
 * Bildirim başlıkları rz-app.json (sunucu Push.Event.RsiBelow / RsiAbove), gövde PushNotificationTextBuilder biçiminde.
 * Ekranlar rz-shots.json (ui-katalog SCR-TPL-02-S02 şablon, SCR-AFRM-02-S05 RSI koşulu, SCR-AFRM-02-S06 doğrulama uyarısı).
 */
import sizes from '../i18n/rz-shots.json';
import app from '../i18n/rz-app.json';
export const RZ_SHOT_VERSION = 'rz1';
export const rzSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/rz-${k}.webp?v=${RZ_SHOT_VERSION}`;
export const rzSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const rzApp = (code: string) => (app as any)[code] as { below: string; above: string };
export const rzFill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (x, k) => (k in o ? String(o[k]) : x));
export const RZ_PERIODS = [7, 14, 21] as const;

/** Örnek kapanışlar: sakin, düşüş, toparlanma, yükseliş, geri çekilme (79 mum). */
export const RZ_CLOSES: number[] = (() => {
  let s = 7;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280 - .5; };
  const seg: [number, number, number][] = [[24, .0012, .010], [14, -.0065, .011], [10, .002, .010], [16, .0075, .010], [14, -.003, .011]];
  let p = 3500; const c = [p];
  for (const [n, m, v] of seg) for (let i = 0; i < n; i++) { p = p * (1 + m + rnd() * 2 * v); c.push(+p.toFixed(1)); }
  return c;
})();

/** Her mum için ortalama yükseliş (g), ortalama düşüş (l) ve RSI (r); ilk P mumda değer yok. */
export function rzWilder(P: number, c: number[] = RZ_CLOSES) {
  const g: (number | null)[] = Array(c.length).fill(null), l = g.slice(), r = g.slice();
  let G = 0, L = 0;
  for (let i = 1; i <= P; i++) { const d = c[i] - c[i - 1]; if (d > 0) G += d; else L -= d; }
  G /= P; L /= P; g[P] = G; l[P] = L; r[P] = L ? 100 - 100 / (1 + G / L) : 100;
  for (let i = P + 1; i < c.length; i++) {
    const d = c[i] - c[i - 1];
    G = (G * (P - 1) + (d > 0 ? d : 0)) / P; L = (L * (P - 1) + (d < 0 ? -d : 0)) / P;
    g[i] = G; l[i] = L; r[i] = L ? 100 - 100 / (1 + G / L) : 100;
  }
  return { g: g as number[], l: l as number[], r: r as number[] };
}
