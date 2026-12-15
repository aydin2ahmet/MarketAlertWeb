/**
 * Sessiz saatler sayfası (34. gün, features/quiet-hours; tasarım A "Ay kadranı", 2026-12-15 Ahmet seçti).
 * Gerçekler: mobil PushQuietHoursScreen (SCR-PUSH-05) ve sunucu PushSoundResolver. "Sessiz gelsin" push'u hemen, sessiz gönderir;
 * "Bitince gelsin" push'u sessiz saatin bitişine erteler (sesli, toplu). Telegram mesajı sessiz saatte bildirim sesi olmadan gider.
 * qh-app.json: kip adları ve ipuçları uygulama sözlüğü pushSound.quiet.*; push başlıkları sunucunun Push.Event metinleri.
 * Ekranlar qh-shots.json (ui-katalog SCR-PUSH-05-S02 her gün aynı, S05 bitince gelsin, S06 gün sayfası).
 */
import sizes from '../i18n/qh-shots.json';
import app from '../i18n/qh-app.json';
export const QH_SHOT_VERSION = 'qh1';
export const qhSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/qh-${k}.webp?v=${QH_SHOT_VERSION}`;
export const qhSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export interface QhApp { everyDay: string; silent: string; hold: string; silentHint: string; holdHint: string; above: string; below: string; rollUp: string; down: string; rsiBelow: string; rsiAbove: string }
export const qhApp = (code: string) => (app as any)[code] as QhApp;
const fill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (x, k) => (k in o ? String(o[k]) : x));
/** Günün altı bildirimi: [dakika, başlık, gövde]. Varsayılan 23:00–07:00'de ilk üçü sessiz saate düşer. */
export function qhEvents(A: QhApp, loc: string): [number, string, string][] {
  const n = (x: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 2 }).format(x);
  const p = (x: number) => new Intl.NumberFormat(loc, { style: 'percent', maximumFractionDigits: 1 }).format(x / 100);
  const b = (s: string) => `${s}/USDT · Binance Spot`;
  return [
    [130, fill(A.rsiBelow, { 0: 'ETH', 1: 30 }), b('ETH')],
    [275, fill(A.rollUp, { 0: 'SOL', 1: p(5), 4: 15 }), b('SOL')],
    [340, fill(A.above, { 0: 'BTC', 1: n(100000) }), b('BTC')],
    [555, fill(A.below, { 0: 'XRP', 1: n(2.5) }), b('XRP')],
    [930, fill(A.down, { 0: 'BNB', 1: p(4), 4: 5 }), b('BNB')],
    [1290, fill(A.rsiAbove, { 0: 'DOGE', 1: 70 }), b('DOGE')],
  ];
}
export const QH_S = 23 * 60, QH_E = 7 * 60;
export const qhHm = (m: number) => { m = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
export const qhIn = (m: number, s: number, e: number) => (s === e ? false : s < e ? m >= s && m < e : m >= s || m < e);
/** Kadran noktası: 00 üstte, saat yönünde. */
export const qhPt = (m: number, R: number): [number, number] => { const a = m / 1440 * Math.PI * 2; return [+(Math.sin(a) * R).toFixed(2), +(-Math.cos(a) * R).toFixed(2)]; };
export const qhArc = (s: number, e: number, R = 136) => { const [x1, y1] = qhPt(s, R), [x2, y2] = qhPt(e, R), len = (e - s + 1440) % 1440; return `M${x1} ${y1}A${R} ${R} 0 ${len > 720 ? 1 : 0} 1 ${x2} ${y2}`; };
export const qhCap = (A: QhApp, s: number, e: number, hold: boolean) => `${A.everyDay} ${qhHm(s)} → ${qhHm(e)} · ${hold ? A.holdHint : A.silentHint}`;
