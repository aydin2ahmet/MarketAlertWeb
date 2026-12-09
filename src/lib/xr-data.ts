/**
 * XRP fiyat alarmı sayfası (29. gün, tasarım A "Defter", 2026-12-09 Ahmet). Örnek fiyat yolu gerçek veri değildir: XRP/USDT
 * 1 dakikalık 64 adım, 2,1000'den 2,2071'e çıkar (27. adımda 2,20'yi geçer), sonra 1,9950'ye iner (62. adımda 2,00'ın altı);
 * 15 dakikada %2 yükseliş 12. adımda. Push başlığı sunucunun Push.Event.PriceAbove / PriceBelow / RollingUp metni (xr-app.json),
 * gövde PushNotificationTextBuilder biçiminde ("↑ 2,2044 $  │  > 2,2 $  ✓", yüzde için "↑ %2,1  │  Δ%·15m  ✓").
 */
import sizes from '../i18n/xr-shots.json';
import app from '../i18n/xr-app.json';
export const XR_SHOT_VERSION = 'xr1';
export const xrSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/xr-${k}.webp?v=${XR_SHOT_VERSION}`;
export const xrSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const xrApp = (code: string) => (app as any)[code] as { above: string; below: string; rollUp: string };
export const XR_P: number[] = (() => { const a: number[] = []; let p = 2.1; for (let i = 0; i < 64; i++) { const up = i < 30; p += up ? 0.00357 + Math.sin(i * 1.7) * 0.0042 : -0.0064 + Math.sin(i * 1.3) * 0.0038; a.push(+p.toFixed(4)); } return a; })();
/** Düğmeler: d 1 üstüne çıkınca, -1 altına inince, 0 yüzde değişim (15 dakikada t %). */
export const XR_V: { d: 1 | -1 | 0; t: number }[] = [{ d: 1, t: 2.2 }, { d: -1, t: 2.0 }, { d: 0, t: 2 }];
export const XR_MIN = 15, XR_ROWS = 8;
export const xrPct = (i: number) => { const j = Math.max(0, i - XR_MIN); return (XR_P[i] - XR_P[j]) / XR_P[j] * 100; };
export const xrMet = (i: number, v: { d: number; t: number }) => (v.d > 0 ? XR_P[i] > v.t : v.d < 0 ? XR_P[i] < v.t : xrPct(i) >= v.t);
export const xrHit = (v: { d: number; t: number }) => XR_P.findIndex((_, i) => xrMet(i, v));
export const xrTime = (i: number) => `${String(9 + Math.floor((i + 12) / 60)).padStart(2, '0')}:${String((i + 12) % 60).padStart(2, '0')}`;
export const fill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? String(o[k]) : m));
/** Push metni (başlık, gövde); loc sayı biçimi için. */
export function xrPush(A: { above: string; below: string; rollUp: string }, loc: string, i: number, v: { d: number; t: number }): [string, string] {
  const f4 = (x: number) => new Intl.NumberFormat(loc, { minimumFractionDigits: 4, maximumFractionDigits: 4 }).format(x);
  const fT = (x: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 4 }).format(x);
  const pc = (x: number, s: boolean) => new Intl.NumberFormat(loc, { style: 'percent', maximumFractionDigits: 2, signDisplay: s ? 'always' : 'auto' }).format(x / 100);
  if (v.d > 0) return [fill(A.above, { 0: 'XRP', 1: fT(v.t) }), `↑ ${f4(XR_P[i])} $  │  > ${fT(v.t)} $  ✓`];
  if (v.d < 0) return [fill(A.below, { 0: 'XRP', 1: fT(v.t) }), `↓ ${f4(XR_P[i])} $  │  < ${fT(v.t)} $  ✓`];
  return [fill(A.rollUp, { 0: 'XRP', 1: pc(v.t, false), 4: XR_MIN }), `↑ ${pc(Math.round(xrPct(i) * 100) / 100, true)}  │  Δ%·${XR_MIN}m  ✓`];
}
