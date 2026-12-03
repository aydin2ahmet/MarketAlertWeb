/**
 * İğne atınca alarm sayfası (24. gün, B "Balon"): ekran ölçüleri, uygulamanın ve sunucunun metinleri, örnek senaryolar.
 * Kural sunucudakiyle aynı (marketalert PriceThresholdWindowMatch): dokunuş = pencerenin en düşüğü ("altına inerse") ya da
 * en yükseği ("üzerine çıkarsa"), son = aynı penceredeki son işlem; tam hedef çalmaz (< ve > kesin). Kopan dakika
 * ConditionRecoveredPriceReader ile sonradan okunur. Çip adları uygulamanın NOTIF-005 B metinleri (ib-app.json).
 */
import sizes from '../i18n/ib-shots.json';
import app from '../i18n/ib-app.json';
import { fill } from './tp';
export const IB_SHOT_VERSION = 'ib1';
export const ibSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/ib-${k}.webp?v=${IB_SHOT_VERSION}`;
export const ibSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const ibApp = (code: string) => (app as any)[code] as Record<string, string>;
/** Dört örnek: yön (-1 altına, 1 üstüne), hedef, dokunuş, son (yoksa null), çalar mı, bağlantı kopuk mu. */
export const IB_SC = [
  { dir: -1, tgt: 85000, tv: 84980, lv: 85020, fire: true, gap: false },
  { dir: 1, tgt: 70000, tv: 70040, lv: 69980, fire: true, gap: false },
  { dir: -1, tgt: 85000, tv: 85000, lv: 85030, fire: false, gap: false },
  { dir: -1, tgt: 85000, tv: 84980, lv: null, fire: true, gap: true },
] as const;
/** Sunucunun push'u: başlık Push.Event.PriceBelow/PriceAbove, gövde PushNotificationTextBuilder simge satırı (dokunuş fiyatı). */
export function ibPush(code: string, loc: string): ([string, string] | null)[] {
  const A = ibApp(code), n = (v: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(v);
  return IB_SC.map(s => s.fire ? [fill(s.dir < 0 ? A.below : A.above, { 0: 'BTC', 1: n(s.tgt) }), `${s.dir < 0 ? '↓' : '↑'} ${n(s.tv)} $  │  ${s.dir < 0 ? '<' : '>'} ${n(s.tgt)} $  ✓`] : null);
}
