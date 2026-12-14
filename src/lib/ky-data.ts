/**
 * Android bildirim gecikmesi rehberi (33. gün, guides/android-notifications-delayed; tasarım A "Kurye yolu", 2026-12-14 Ahmet seçti).
 * Bariyerler uygulamanın Bildirim sağlığı satırlarıdır (mobil NotificationHealthScreen, SETTINGS-009/021); adları guides.json `ky.gates`
 * = uygulama sözlüğü settings.health.*.title. Otomatik başlatma satırı yalnız Xiaomi/Redmi/POCO, OPPO/realme/OnePlus, vivo/iQOO,
 * Huawei/Honor ailesinde ve Alarm çalma süresi kullanılıyorsa çıkar. Bildirim başlığı ky-app.json (sunucu Push.Event.PriceAbove).
 * Ekranlar ky-shots.json (ui-katalog SCR-SET-11-S02 Bildirim sağlığı, SCR-SET-11-S07 otomatik başlatma satırı, SCR-PUSH-07-S04 kılavuz).
 */
import sizes from '../i18n/ky-shots.json';
import app from '../i18n/ky-app.json';
export const KY_SHOT_VERSION = 'ky1';
export const kySrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/ky-${k}.webp?v=${KY_SHOT_VERSION}`;
export const kySize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const kyApp = (code: string) => (app as any)[code] as { above: string };
export const kyFill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (x, k) => (k in o ? String(o[k]) : x));
export const KY_GATES = ['izin', 'kanal', 'pil', 'oto'] as const;
export const KY_BRANDS: [string, string][] = [['xiaomi', 'Xiaomi'], ['samsung', 'Samsung'], ['oppo', 'OPPO'], ['vivo', 'vivo'], ['huawei', 'Huawei'], ['pixel', 'Pixel']];
/** Otomatik başlatma satırı olan aileler. */
export const KY_AUTO = ['xiaomi', 'oppo', 'vivo', 'huawei'];
