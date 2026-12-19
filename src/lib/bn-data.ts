/**
 * BNB fiyat alarmı sayfası (37. gün, tasarım C "Sayaç", 2026-12-19 Ahmet). Örnek fiyat yolu gerçek veri değildir; ölçek Binance
 * BNBUSDT 17 Aralık 2026 günlük mumu (430–448 $): 1 dakikalık 64 adım, 436,00'dan ~454'e çıkar (23. adımda 450'yi geçer), sonra ~427'ye iner
 * (60. adımda 430'un altı); 15 dakikada %2 yükseliş 15. adımda. Push başlığı sunucunun Push.Event.PriceAbove / PriceBelow / RollingUp metni (bn-app.json), gövde
 * PushNotificationTextBuilder biçiminde ("↑ 450,xx $  │  > 450 $  ✓", yüzde için "↑ %2,1  │  Δ%·15m  ✓").
 * Arz sayacı yalnız iki gerçek noktayı gösterir: 2017'de 200 milyon, Temmuz 2025'te (32. yakım) 139.289.514.
 */
import sizes from '../i18n/bn-shots.json';
import app from '../i18n/bn-app.json';
export const BN_SHOT_VERSION = 'bn1';
export const bnSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/bn-${k}.webp?v=${BN_SHOT_VERSION}`;
export const bnSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const bnApp = (code: string) => (app as any)[code] as { above: string; below: string; rollUp: string };
export const BN_P: number[] = (() => { const a: number[] = []; let p = 436; for (let i = 0; i < 64; i++) { const up = i < 30; p += up ? 0.6 + Math.sin(i * 1.7) * 0.62 : -0.8 + Math.sin(i * 1.3) * 0.55; a.push(+p.toFixed(2)); } return a; })();
/** Düğmeler: d 1 üstüne çıkınca, -1 altına inince, 0 yüzde değişim (15 dakikada t %). */
export const BN_V: { d: 1 | -1 | 0; t: number }[] = [{ d: 1, t: 450 }, { d: -1, t: 430 }, { d: 0, t: 2 }];
export const BN_MIN = 15;
export const BN_SUP = [200000000, 139289514];
export const bnPct = (i: number) => { const j = Math.max(0, i - BN_MIN); return (BN_P[i] - BN_P[j]) / BN_P[j] * 100; };
export const bnMet = (i: number, v: { d: number; t: number }) => (v.d > 0 ? BN_P[i] > v.t : v.d < 0 ? BN_P[i] < v.t : bnPct(i) >= v.t);
export const bnHit = (v: { d: number; t: number }) => BN_P.findIndex((_, i) => bnMet(i, v));
export const fill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? String(o[k]) : m));
/** Push metni (başlık, gövde); loc sayı biçimi için. */
export function bnPush(A: { above: string; below: string; rollUp: string }, loc: string, i: number, v: { d: number; t: number }): [string, string] {
  const f2 = (x: number) => new Intl.NumberFormat(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x);
  const fT = (x: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 2 }).format(x);
  const pc = (x: number, s: boolean) => new Intl.NumberFormat(loc, { style: 'percent', maximumFractionDigits: 2, signDisplay: s ? 'always' : 'auto' }).format(x / 100);
  if (v.d > 0) return [fill(A.above, { 0: 'BNB', 1: fT(v.t) }), `↑ ${f2(BN_P[i])} $  │  > ${fT(v.t)} $  ✓`];
  if (v.d < 0) return [fill(A.below, { 0: 'BNB', 1: fT(v.t) }), `↓ ${f2(BN_P[i])} $  │  < ${fT(v.t)} $  ✓`];
  return [fill(A.rollUp, { 0: 'BNB', 1: pc(v.t, false), 4: BN_MIN }), `↑ ${pc(Math.round(bnPct(i) * 100) / 100, true)}  │  Δ%·${BN_MIN}m  ✓`];
}
