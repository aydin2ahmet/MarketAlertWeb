/**
 * Alarmın canlı durumu sayfası (23. gün, B "Sıcak–soğuk"): ekran ölçüleri, uygulamanın canlı durum metinleri ve örnek seriler.
 * Yakınlık hesabı uygulamadakiyle aynı (marketalertapp validation/conditionLive.ts + hooks/alertSimpleStatus.ts):
 * fiyat hedefe %5 ve ötesi 0, RSI eşiğe 30 puan ve ötesi 0; 0,75+ Çok yakın, 0,5+ Yaklaşıyor; VE en uzak, VEYA en yakın koşul.
 */
import sizes from '../i18n/cd-shots.json';
import app from '../i18n/cd-app.json';
import srv from '../i18n/wh-app.json';
import rsi from '../i18n/rp-app.json';
import { fill } from './tp';
export const CD_SHOT_VERSION = 'cd1';
export const cdSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/cd-${k}.webp?v=${CD_SHOT_VERSION}`;
export const cdSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const cdApp = (code: string) => (app as any)[code] as Record<string, string>;
/** Örnek koşullar: BTC fiyat 70.000 üstü, SOL RSI(14)·1h 70 üstü, SOL fiyat 180 üstü (VE/VEYA'da RSI ile birlikte). */
export const CD_COND = {
  btc: { kind: 'price', coin: 'BTC', tgt: 70000, d: 0, s: [66500, 67400, 68100, 68880, 69420, 69800, 70120] },
  rsi: { kind: 'rsi', coin: 'SOL', tgt: 70, d: 1, s: [48, 53.5, 58.1, 61.9, 64.2, 67.4, 70.6] },
  r2: { kind: 'rsi', coin: 'SOL', tgt: 70, d: 1, s: [55, 60.1, 64.2, 66.8, 68.9, 70.4, 71] },
  p2: { kind: 'price', coin: 'SOL', tgt: 180, d: 2, s: [171.2, 174, 176.4, 177.9, 179.1, 179.6, 180.3] },
} as const;
export const CD_SC = [{ cs: ['btc'], lg: 0 }, { cs: ['rsi'], lg: 0 }, { cs: ['r2', 'p2'], lg: 1 }, { cs: ['r2', 'p2'], lg: 2 }] as const;
/** Sunucunun push'u: fiyatta Push.Event.PriceAbove, RSI'da Push.Event.RsiAbove; gövde PushNotificationTextBuilder simge satırı. */
export function cdPush(code: string, loc: string): [string, string][] {
  const n = (v: number, d = 0) => new Intl.NumberFormat(loc, { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
  return [
    [fill((srv as any)[code].above, { 0: 'BTC', 1: n(70000) }), `↑ ${n(70120)} $  │  > ${n(70000)} $  ✓`],
    [fill((rsi as any)[code].rsiAbove, { 0: 'SOL', 1: n(70) }), `RSI(14)·1h  ${n(70.6, 1)}  │  > ${n(70)}  ✓`],
  ];
}
/** Koşulun etiketi uygulamadaki Sade kart kalıbıyla: "Fiyat 70.000 üstü", "RSI 70 üstü". */
export function cdLabel(code: string, loc: string, k: keyof typeof CD_COND) {
  const A = cdApp(code), c = CD_COND[k];
  const v = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(c.tgt);
  return fill(A.above, { name: c.kind === 'price' ? A.price : 'RSI', value: v });
}
