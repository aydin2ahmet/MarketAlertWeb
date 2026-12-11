/**
 * USDC paritelerinde alarm sayfası (30. gün, tasarım A "Makas / ray sistemi", 2026-12-10/11 Ahmet). Örnek veri (gerçek fiyat değil):
 * ETH, 1 dakikalık 60 adım; dört piyasa (Spot USDT, Spot USDC, Vadeli USDT, Vadeli USDC) aynı yolu küçük farklarla izler.
 * Her alarm tek piyasaya bakar (MarketPairConst, AlertRule.MarketPairCode). Push başlığı Spot USDT'de coin, diğerlerinde piyasa
 * etiketi (NotificationMarketLabel.Display: "ETH/USDC", vadelide "ETH/USDC Vadeli"); gövdede USD birimli karşı varlıklar "$"
 * (PushNotificationTextBuilder.DollarQuotes). Metinler uc-app.json (sunucu ve uygulama kataloğundan).
 */
import sizes from '../i18n/uc-shots.json';
import app from '../i18n/uc-app.json';
export const UC_SHOT_VERSION = 'uc1';
export const ucSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/uc-${k}.webp?v=${UC_SHOT_VERSION}`;
export const ucSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const ucApp = (code: string) => (app as any)[code] as { above: string; fut: string; spotName: string; futuresName: string };
/** Piyasalar: karşı varlık, vadeli mi, örnek fark ve dalga. */
export const UC_MK: { q: 'USDT' | 'USDC'; f: boolean; off: number; w: number }[] = [
  { q: 'USDT', f: false, off: 0, w: 0 }, { q: 'USDC', f: false, off: 2.6, w: .9 }, { q: 'USDT', f: true, off: -3.1, w: 1.3 }, { q: 'USDC', f: true, off: -0.7, w: 1.7 },
];
const BASE = (() => { const a: number[] = []; let p = 3472; for (let i = 0; i < 60; i++) { p += i < 40 ? 0.95 + Math.sin(i * 1.3) * 2.1 : -1.6 + Math.sin(i * 1.1) * 1.8; a.push(+p.toFixed(1)); } return a; })();
export const UC_PX: number[][] = UC_MK.map(m => BASE.map((v, i) => +(v + m.off + Math.sin(i * 0.9 + m.w * 3) * m.w).toFixed(1)));
export const UC_N = BASE.length;
export const UC_TG = 3500;
export const ucHit = (j: number) => UC_PX[j].findIndex(v => v > UC_TG);
/** Uygulamadaki piyasa adı: "Spot USDC", "Vadeli USDT". */
export const ucName = (code: string, j: number) => { const A = ucApp(code), m = UC_MK[j]; return (m.f ? A.futuresName : A.spotName).replace('{quote}', m.q); };
const fill = (s: string, o: Record<string, string>) => s.replace(/\{(\w+)\}/g, (x, k) => (k in o ? o[k] : x));
/** Push başlığı ve gövdesi (sunucu biçimi). */
export const ucPush = (code: string, loc: string, j: number, i: number): [string, string] => {
  const A = ucApp(code), m = UC_MK[j];
  const coin = j === 0 ? 'ETH' : `ETH/${m.q}${m.f ? ' ' + A.fut : ''}`;
  const f = (x: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 2 }).format(x);
  return [fill(A.above, { 0: coin, 1: f(UC_TG) }), `↑ ${f(UC_PX[j][i])} $  │  > ${f(UC_TG)} $  ✓`];
};
