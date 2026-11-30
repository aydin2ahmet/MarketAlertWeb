/** Solana fiyat alarmı sayfası (22. gün, A "Hap şeridi") sunucu tarafı verileri: ekran ölçüleri ve sunucunun push metni. */
import sizes from '../i18n/so-shots.json';
import srv from '../i18n/wh-app.json';
import { fill } from './tp';
export const SO_SHOT_VERSION = 'so1';
export const soSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/so-${k}.webp?v=${SO_SHOT_VERSION}`;
export const soSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
/** Push: başlık Push.Event.PriceAbove ("SOL 180 üstüne çıktı"), gövde PushNotificationTextBuilder simge satırı. */
export function soPush(code: string, loc: string): [string, string] {
  const n = (v: number, d = 0) => new Intl.NumberFormat(loc, { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
  return [fill((srv as any)[code].above, { 0: 'SOL', 1: n(180) }), `↑ ${n(180.12, 2)} $  │  > ${n(180)} $  ✓`];
}
